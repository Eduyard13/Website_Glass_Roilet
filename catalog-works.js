import fs from 'node:fs';

const read = name => JSON.parse(fs.readFileSync('data/'+name+'.json','utf8'));
const albums = read('albums'), projects = read('projects'), manifest = read('manifest');
const catalog = read('catalog-products');

function album(id,title,description,role) {
  const item=albums[id-1];
  if(!item) throw Error('Missing portfolio album: '+id);
  return {id:'album-'+id,type:'photo',title,description,role,thumb:'v3.1/s-'+item.pics[0],pics:item.pics.map(f=>'v3.1/'+f)};
}
function original(name,width) {
  const i=manifest.findIndex(r=>r.file===name);
  if(i<0) throw Error('Missing approved original: '+name);
  return i+'-'+Math.min(width,manifest[i].width)+'.webp';
}
function caseStudy(id,title,description) {
  const data=projects[id];
  const {photos,quantity,tint,control,area}=data;
  // Lenino's landscape frame is easier to read in a small card.
  const order=id===0?[photos[1],photos[0],...photos.slice(2)]:photos;
  return {id:'case-'+id,type:'photo',title,description,role:area,thumb:original(order[0],540),
    pics:order.map(f=>original(f,1920)),meta:[quantity+' секц.',tint,control],link:'project-'+id+'.html'};
}
function archive(id,title,description,role,files) {
  return {id,type:'photo',title,description,role,thumb:original(files[0],540),pics:files.map(f=>original(f,1920))};
}
function pictureConcept(id,title,description,role) {
  if(!catalog.some(g=>g.cards.some(c=>c.id===id))) throw Error('Missing catalogue visualization: '+id);
  const image='images/catalog/'+id+'.webp?v=2';
  return {id,type:'concept',title,description,role,thumb:image,pics:[image]};
}

const p = {
  lenino:caseStudy(0,'Бронзовые рольставни на веранде в Ленино','Несколько пролётов собраны в линию под общей крышей. Управление с пульта.'),
  nefte:caseStudy(1,'Деревянная веранда в СНТ Нефтехимик','Короба и направляющие размещены между стойками. Прозрачные секции оставляют вид на участок.'),
  lamansh:caseStudy(2,'Терраса в КП Ламанш','Прозрачные полотна в угловых пролётах. Рольставни управляются с пульта.'),
  barybino:caseStudy(3,'Беседка в Барыбино','Три прозрачные секции с ручным управлением и замком. На снимках видны направляющие и открытый проход.'),
  dubrava:caseStudy(4,'Терраса загородного дома в КП Дубрава-3','Бронзовые полотна с пультом закрывают открытые пролёты рядом с входом.'),
  istra:caseStudy(5,'Четыре секции в КП Истра-Кантри-Клаб-3','Прозрачные рольставни с дистанционным управлением. На фото видны короб, направляющие и стык секций.'),
  terrace:album(5,'Терраса с видом на газон','Прозрачные полотна между стойками закрывают длинный фасад террасы, сохраняя вид на участок.','Терраса'),
  corner:album(1,'Терраса кирпичного дома','Угловой монтаж под балконом: несколько секций на двух сторонах террасы.','Терраса'),
  veranda:album(12,'Веранда с белыми направляющими','Белые короба и направляющие в тон оконным рамам. Сквозь полотно виден интерьер.','Веранда'),
  stone:album(26,'Веранда с каменными колоннами','Каждый пролёт закрыт отдельным полотном, а между секциями остаются открытые каменные опоры.','Веранда'),
  garden:album(9,'Беседка у голубой ели','Угловые секции в тёмном профиле. Направляющая проходит по стойке на углу настила.','Беседка'),
  pavilion:album(15,'Павильон с широким свесом крыши','Прозрачные рольставни в боковых пролётах оставляют вид на участок.','Садовый павильон'),
  light:album(6,'Крытая площадка с подсветкой','Прозрачное полотно сохраняет вид внутрь после закрытия, когда на площадке включён свет.','Крытая площадка'),
  evening:album(30,'Терраса с деревянными арками','Прозрачные секции сохраняют вид на освещённый интерьер.','Терраса с подсветкой'),
  porch:album(28,'Крыльцо кирпичного коттеджа','Прозрачные секции закрывают боковые пролёты рядом с входом.','Входная группа дома'),
  logPorch:album(13,'Крыльцо бревенчатого дома','Прозрачные полотна закреплены по сторонам крыльца, а проход выделен отдельно.','Входная группа дома'),
  window:album(31,'Оконная рольставня на деревянном фасаде','Сплошное полотно закрывает оконный проём. Короб и направляющие видны снаружи.','Окно · сплошное полотно'),
  woodNiche:album(32,'Роллета под дерево во внутренней нише','Короб встроен в проём, полотно поднимается вверх и не занимает место перед нишей.','Интерьерная ниша'),
  whiteNiche:album(35,'Белая встроенная рольставня','Светлое сплошное полотно закрывает проём внутри помещения. Направляющие расположены по краям ниши.','Внутренний проём'),
  opaque:album(36,'Серая рольставня на зимней террасе','Сплошное полотно закрывает обзор снаружи. Видно, как короб размещён под краем крыши.','Терраса · сплошное полотно'),
  wide:album(20,'Широкие проёмы на зимней террасе','В одном фасаде несколько секций. Пример того, как разделить широкий проём на части.','Терраса с широкими проёмами'),
  commercial:archive('commercial-opening','Широкий проём в коммерческом помещении','Прозрачное полотно сохраняет обзор по обе стороны. Два ракурса показывают полотно и крепление у проёма.','Коммерческий объект',['39684539.jpg','39684537.jpg']),
  detail:archive('guides-detail','Короб и направляющие вблизи','Крупные планы прозрачных ламелей, места примыкания к стене и направляющих.','Детали монтажа',['39475130.jpg','39475126.jpg']),
  printInside:pictureConcept('s-fotopechatyu-2','Ботанический рисунок для интерьера','Графика на светлом полотне в цвет отделки. Пример оформления, не выполненный заказ.','Интерьер'),
  printBrand:pictureConcept('s-fotopechatyu-6','Фирменная графика для входа','Пример размещения логотипа на закрытом полотне. Визуализация, не фотография объекта.','Входная группа'),
};

const pages = {
  catalog:['Избранные работы Glass Rollet','Реальные объекты: от панорамной террасы до оконной рольставни и коммерческого проёма.',['corner','window','commercial']],
  terrace:['Рольставни на наших террасах','Посмотрите, как выглядят длинные и угловые секции на открытой террасе.',['terrace','lamansh','corner']],
  veranda:['Рольставни на наших верандах','Веранды с разными опорами и отделкой: белый профиль, камень и тёмное дерево.',['veranda','stone','lenino']],
  gazebo:['Беседки и павильоны с рольставнями','Реальные объекты с прозрачными секциями: отдельно стоящий павильон, угловая беседка и ручная система.',['garden','pavilion','barybino']],
  cottage:['Рольставни в загородных домах','Три задачи на реальных объектах: закрыть террасу, оконный проём или боковые пролёты у входа.',['dubrava','window','logPorch']],
  windows:['Как рольставни смотрятся на фасаде','Оконная рольставня на деревянном доме и близкий пример сплошного полотна на другом фасаде.',['window'],['opaque']],
  doors:['Рольставни у входа и во внутренних проёмах','В портфолио есть близкие решения: боковые секции у входа и встроенное полотно в проёме.',[],['porch','whiteNiche']],
  shops:['Близкие решения для входа и витрины','Показываем коммерческий проём с обзором и сплошное полотно для закрытия проёма. Это не фотографии магазинов.',[],['commercial','whiteNiche']],
  standard:['Металлические рольставни на наших объектах','Сплошные полотна на фасаде и в готовой нише. Сравните, как выглядит короб при разных способах установки.',['window','opaque','whiteNiche']],
  'bathroom-shutters':['Как рольставни закрывают интерьерную нишу','Близкие примеры монтажа внутри помещения. По этим фото нельзя определить назначение ниши.',[],['woodNiche','whiteNiche']],
  shutters:['Прозрачные рольставни на реальных объектах','Прозрачное и бронзовое полотно на террасах и верандах. Для этих объектов в портфолио указана комплектация.',['lamansh','istra','lenino']],
  'alutech-shutters':['Близкие примеры классических рольставней','Показываем форму короба, направляющие и посадку полотна. Марка и серия на этих объектах не подтверждены.',[],['window','whiteNiche']],
  'parking-cabinets':['Похожая механика: роллеты для ниш','В портфолио нет подтверждённых фото шкафов для паркинга. Эти работы показывают, как полотно закрывает нишу без распашной дверцы.',[],['woodNiche','whiteNiche']],
  'grille-shutters':['Похожие решения, которые сохраняют обзор','На фото прозрачные полотна, не решётки. Они показывают, как вход или проём может оставаться видимым после закрытия.',[],['commercial','light']],
  'printed-shutters':['Как может выглядеть фотопечать','Для этой категории нет подходящих снимков из портфолио. Показываем два варианта оформления, не выдавая их за монтаж у заказчика.',[],[],['printInside','printBrand']],
  'rolling-doors':['Похожие решения для широких проёмов','На фотографиях рольставни, а не ворота. Посмотрите, как вертикальное полотно и отдельные секции закрывают широкий проём.',[],['commercial','wide']],
  automatic:['Рольставни с управлением с пульта','Три выполненных проекта, где дистанционное управление подтверждено комплектацией.',['istra','dubrava','lenino']],
  business:['Рольставни на коммерческих объектах','Широкий проём с прозрачным полотном и близкий пример крытой площадки с отдельными секциями.',['commercial'],['light']],
  cafe:['Похожие решения для открытой площадки','Это крытые террасы и павильоны из портфолио, а не объекты кафе. На них видно, как секции сохраняют обзор после закрытия.',[],['light','pavilion','evening']],
  manual:['Проект с ручным управлением','В Барыбино установили три прозрачные секции с ручным управлением и замком.',['barybino']],
  equipment:['Детали рольставней на реальных объектах','Крупные планы короба, ламелей и направляющих плюс проект с указанной комплектацией.',['detail','istra','window']],
};

const e = x => String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function renderCatalogWorks(id) {
  if(!Object.hasOwn(pages,id)) throw Error('Missing catalogue portfolio: '+id);
  const [heading,intro,exact,near=[],concepts=[]]=pages[id];
  const entries=[...(exact.map(key=>[key,'exact'])),...near.map(key=>[key,'related']),...concepts.map(key=>[key,'concept'])];
  if(!entries.length||new Set(entries.map(([key])=>key)).size!==entries.length)throw Error('Missing or repeated examples: '+id);
  const cards=entries.map(([key,match])=>{
    const item=p[key];
    if(!item||(match==='concept')!==(item.type==='concept')) throw Error('Incorrect portfolio attribution: '+id+'/'+key);
    return {...item,match};
  });
  const imageIcon='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7 3H3v4m14-4h4v4M3 17v4h4m10 0h4v-4"/></svg>';
  return `<section class="catalogWorks" id="catalog-works" data-catalog-works="${id}" aria-labelledby="catalog-works-title">
 <div class="catalogWorksIntro"><div><small>GLASS ROLLET · ${concepts.length?'ВИЗУАЛИЗАЦИИ':'ПОРТФОЛИО'}</small><h2 id="catalog-works-title">${heading}</h2><p>${intro}</p></div><a href="photos.html#collection">Все фотографии работ</a></div>
 <div class="catalogWorksGrid">${cards.map((item,i)=>`<article class="catalogWorkCard" data-work-match="${item.match}">
  <button type="button" class="catalogWorkPhoto" data-catalog-work="${i}" aria-label="Открыть: ${e(item.title)}"><img alt="${e(item.title)}" src="${item.thumb}" width="740" height="560" decoding="async" loading="lazy"><span>${imageIcon} ${item.match==='concept'?'Смотреть':item.pics.length===1?'Фото':item.pics.length+' фото'}</span></button>
  <div class="catalogWorkText"><small>${e(item.role)}</small><h3>${e(item.title)}</h3><p>${e(item.description)}</p>
  ${item.meta?`<p class="catalogWorkMeta">${item.meta.map(e).join(' · ')}</p>`:''}
  ${item.match==='related'?'<small class="catalogWorkMark">Близкий пример</small>':item.match==='concept'?'<small class="catalogWorkMark">Визуализация</small>':''}
  ${item.link?`<a href="${item.link}">Комплектация проекта</a>`:''}</div></article>`).join('')}</div>
 <dialog class="catalogWorkViewer" aria-labelledby="catalog-work-view-title"><div class="catalogWorkBar"><h3 id="catalog-work-view-title"></h3><button type="button" data-work-close autofocus aria-label="Закрыть фото">×</button></div><img class="catalogWorkLarge" alt="">
 <div class="catalogWorkBar catalogWorkControls"><button type="button" data-work-prev aria-label="Предыдущее фото">←</button><output aria-live="polite"></output><button type="button" data-work-next aria-label="Следующее фото">→</button></div></dialog>
 <script type="application/json" data-work-data>${JSON.stringify(cards).replaceAll('<','\\u003c')}</script>
 </section>`;
}
