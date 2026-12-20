import {catalogQuoteResult} from './catalog-calculator.js';

const labels={glass:'Прозрачные рольставни',metal:'Классические рольставни',unknown:'Требуется подбор'};
const driveLabels={'':'Подобрать с инженером',manual:'Ручное',switch:'Электропривод с кнопкой',remote:'Электропривод с пультом'};
const size=v=>{const n=Number(v);return Number.isInteger(n)&&n>=1&&n<=20000?n:0};
const price=v=>new Intl.NumberFormat('ru-RU').format(v)+' ₽';

export function mountHome(ask){
 const root=document.querySelector('.showroom');
 if(!root)return;
 const $=q=>root.querySelector(q),all=q=>[...root.querySelectorAll(q)];
 const filters=all('[data-home-filter]'),cards=all('[data-home-category]');
 filters.forEach(b=>b.onclick=()=>{
  const selected=b.dataset.homeFilter;
  filters.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  cards.forEach(x=>x.hidden=selected!=='all'&&x.dataset.homeCategory!==selected);
 });
 const compare=$('[data-home-compare-image]');
 all('[data-home-compare]').forEach(b=>b.onclick=()=>{
  const open=b.dataset.homeCompare==='open';
  compare.src='v3.1/28-'+(open?'2':'1')+'.webp';
  compare.alt='Прозрачные рольставни '+(open?'подняты':'опущены')+' на крыльце кирпичного коттеджа';
  all('[data-home-compare]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 });
 const poster=$('[data-home-studio-poster]'),live=$('[data-home-studio-live]'),loading=$('[data-home-studio-loading]');
 let started=false;
 async function startStudio(){
  if(started)return;
  started=true;loading.textContent='Загружаем интерактивную модель…';
  try{
   const model=await import('./model.js');
   poster.hidden=true;live.hidden=false;
   model.start(ask);
  }catch{
   poster.hidden=true;live.hidden=false;
   $('#scene').hidden=true;$('[data-home-studio-error]').hidden=false;
  }
 }
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();startStudio();}
  },{rootMargin:'320px',threshold:0});
  observer.observe($('#home-studio'));
 }else startStudio();
 const cfg=JSON.parse($('[data-home-quote-config]').textContent);
 const fields=Object.fromEntries(all('[data-home-quote]').map(el=>[el.dataset.homeQuote,el]));
 const total=$('[data-home-quote-total]'),note=$('[data-home-quote-note]'),link=$('[data-home-quote-link]'),request=$('.showroomQuoteAsk'),advanced=$('[data-home-metal]');
 function update(){
  const type=fields.type.value,object=cfg.objects.find(x=>x[0]===fields.object.value);
  const unknown=fields.unknown.checked;
  fields.width.disabled=fields.height.disabled=unknown;
  advanced.hidden=type!=='metal';
  const w=unknown?0:size(fields.width.value),h=unknown?0:size(fields.height.value),qty=Math.min(100,Math.max(1,Math.trunc(Number(fields.quantity.value)||1))),drive=fields.drive.value;
  const values={width:w,height:h,drive,profile:fields.profile.value,mount:fields.mount.value,finish:fields.finish.value};
  const amount=type==='metal'&&w&&h&&drive?catalogQuoteResult(cfg.metal,values):null;
  total.textContent=amount==null?'По запросу':price(amount*qty);
  note.textContent=amount!=null?'Расчёт '+qty+' '+(qty===1?'изделия':'изделий')+' · '+fields.profile.selectedOptions[0].textContent+' · '+fields.mount.selectedOptions[0].textContent+' · '+fields.finish.selectedOptions[0].textContent+'. Без доставки и монтажа.':
      type==='metal'?'Укажите размеры и способ управления. Сумму подтвердим после замера.':'Для этой системы подготовим индивидуальный расчёт после уточнения комплектации.';
  const txt=el=>el.selectedOptions[0]?.textContent.trim()||'';
  const lines=['Расчёт проекта с главной страницы',labels[type],'Объект: '+object[1],'Количество проёмов: '+qty,unknown?'Размеры: пока не знаю':w&&h?'Один проём: '+w+' × '+h+' мм':'Размеры: '+(w?'ширина '+w+' мм ':'')+(h?'высота '+h+' мм':'уточнить'),'Управление: '+driveLabels[drive]];
  if(type==='metal')lines.push('Профиль: '+txt(fields.profile),'Монтаж: '+txt(fields.mount),'Отделка: '+txt(fields.finish));
  if(amount!=null)lines.push('Расчёт изделий: '+price(amount*qty)+' (без доставки и монтажа)');
  request.dataset.request=lines.join('\n');
  const route=type==='metal'?object[3]:type==='glass'?object[2]:'catalog',params=new URLSearchParams({fromHome:'1'});
  if(w)params.set('width',w);if(h)params.set('height',h);if(unknown)params.set('unknown','1');
  if(drive)params.set('drive',type==='glass'?{manual:'Ручное, замок',switch:'Автоматическое, клавиша',remote:'Автоматическое, пульт'}[drive]:drive);
  if(type==='metal')for(const k of ['profile','mount','finish'])params.set(k,values[k]);
  link.href=type==='unknown'?'catalog.html':route+'.html?'+params+'#catalog-calculator';
  link.firstChild.textContent=type==='unknown'?'Перейти в каталог ':'Подробный калькулятор ';
 }
 Object.values(fields).forEach(el=>{el.addEventListener('input',update);el.addEventListener('change',update);});
 update();
}
