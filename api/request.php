<?php
declare(strict_types=1);
// No browser-supplied recipient, mail headers, filenames or secrets.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function respond(int $status, array $response): void {
    http_response_code($status);
    echo json_encode($response, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST'); respond(405,['ok'=>false]);
}
$secure = isset($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off' && $_SERVER['HTTPS'] !== '';
if (!$secure && (int)($_SERVER['SERVER_PORT'] ?? 0) !== 443) respond(426,['ok'=>false]);
// Enable only after the actual domain mailbox has received a transport test.
if (!is_file(dirname(__DIR__,3).'/.glass-request-mail-ready')) respond(503,['ok'=>false]);
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (!in_array($origin,['https://glass-rollet.ru','https://www.glass-rollet.ru'],true)) respond(403,['ok'=>false]);
if (strtolower(trim(explode(';',$_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') respond(415,['ok'=>false]);
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 16000) respond(413,['ok'=>false]);
$payload = file_get_contents('php://input',false,null,0,16001);
if ($payload === false || strlen($payload)>16000) respond(413,['ok'=>false]);
$data = json_decode($payload,true,8);
if (!is_array($data)||($data['consent']??null)!==true||($data['revision']??null)!=='2026-12-24') respond(422,['ok'=>false]);

function field(array $data,string $key,int $max,bool $required=false): ?string {
    if (!isset($data[$key])) return $required?null:'';
    if (!is_string($data[$key]) || strlen($data[$key])>$max || !preg_match('//u',$data[$key])) return null;
    $value=trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u','',$data[$key]));
    return $required && $value===''?null:$value;
}
$kind = $data['kind']??'';
if(!is_string($kind)||!in_array($kind,['concierge','request','contact','offer'],true))respond(422,['ok'=>false]);
$name=field($data,'name',400,true);$tel=field($data,'tel',25,true);
$city=field($data,'city',320,in_array($kind,['request','contact'],true));
$topic=field($data,'topic',6000);$solution=field($data,'solution',350);$page=field($data,'page',200,true);
if(in_array(null,[$name,$tel,$city,$topic,$solution,$page],true)||!preg_match('/^[+0-9 ()-]+$/D',$tel)||!preg_match('/^\d{7,15}$/D',preg_replace('/\D/','',$tel))||!preg_match('~^/(?:[A-Za-z0-9_-]+\.html)?$~D',$page))respond(422,['ok'=>false]);

// Limit automated submits; store only short-lived keyed hashes and counters outside web root.
$ratefile=dirname(__DIR__,3).'/.glass-request-rate-20261224.json';
$fp=@fopen($ratefile,'c+');
if(!$fp||!flock($fp,LOCK_EX))respond(503,['ok'=>false]);
@chmod($ratefile,0600);
$state=json_decode(stream_get_contents($fp),true);
if(!is_array($state)||!is_string($state['key']??null)||!is_array($state['buckets']??null))$state=['key'=>bin2hex(random_bytes(32)),'buckets'=>[]];
$now=time();$key=hash_hmac('sha256',$_SERVER['REMOTE_ADDR']??'unknown',$state['key']);
$state['buckets']=array_filter($state['buckets'],static function($b)use($now){return is_array($b)&&($b['start']??0)>$now-3600;});
$b=$state['buckets'][$key]??['start'=>$now,'count'=>0];
if($b['count']>=10||count($state['buckets'])>=3000){flock($fp,LOCK_UN);fclose($fp);respond(429,['ok'=>false]);}
$b['count']++;$state['buckets'][$key]=$b;
rewind($fp);$stored=ftruncate($fp,0)&&fwrite($fp,json_encode($state))!==false&&fflush($fp);flock($fp,LOCK_UN);fclose($fp);
if(!$stored)respond(503,['ok'=>false]);

$labels=['concierge'=>'Быстрая консультация','request'=>'Заявка по товару или услуге','contact'=>'Контакты','offer'=>'Акция'];
$id=bin2hex(random_bytes(6));
$body=implode("\r\n",[
  'Glass Rollet — новая заявка', 'Номер: '.$id,'Тип: '.$labels[$kind],
  'Дата: '.gmdate('Y-m-d H:i:s').' UTC','Страница: https://glass-rollet.ru'.$page,
  'Имя: '.$name,'Телефон: '.$tel,'Место установки: '.($city?:'Не указано'),
  'Запрос: '.($topic?:'Обратная связь'),'Решение: '.($solution?:'Не указано'),
  'Отдельное согласие на обработку персональных данных: дано (24.12.2026).'
]);
$address='info@glass-rollet.ru';
$subject='=?UTF-8?B?'.base64_encode('Новая заявка Glass Rollet № '.$id).'?=';
$headers="From: Glass Rollet <".$address.">\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64";
if(!@mail($address,$subject,chunk_split(base64_encode($body)),$headers,'-f'.$address))respond(503,['ok'=>false]);
respond(200,['ok'=>true,'id'=>$id]);
