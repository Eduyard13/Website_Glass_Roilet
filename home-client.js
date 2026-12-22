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
 mountExhibit(root.querySelector('.grExhibit'));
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
 const calcTabs=all('[data-home-calc]');
 function showCalc(key,focus=false){
  calcTabs.forEach(tab=>{
   const selected=tab.dataset.homeCalc===key;
   tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;
   $('#'+tab.getAttribute('aria-controls')).hidden=!selected;
   if(focus&&selected)tab.focus({preventScroll:true});
  });
 }
 calcTabs.forEach((tab,i)=>{
  tab.onclick=()=>showCalc(tab.dataset.homeCalc);
  tab.onkeydown=e=>{
   const next={ArrowLeft:1-i,ArrowRight:1-i,Home:0,End:1}[e.key];
   if(next!==undefined){e.preventDefault();showCalc(calcTabs[next].dataset.homeCalc,true);}
  };
 });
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
 $('[data-home-visual-quote]')?.addEventListener('click',()=>{
  const key=fields.type.value==='metal'?'metal':'glass';
  showCalc(key);
  const panel=$('#home-calc-panel-'+key);
  const map=key==='metal'?{}:{manual:'Ручное, замок',switch:'Автоматическое, клавиша',remote:'Автоматическое, пульт'};
  panel.querySelectorAll('[data-calc-field]').forEach(node=>{
   const field=node.dataset.calcField,source=fields[field];
   if(!source || (key==='glass'&&['profile','mount','finish'].includes(field)))return;
   if(fields.unknown.checked&&node instanceof HTMLInputElement){node.value='';node.dispatchEvent(new Event('change'));return;}
   const value=map[source.value]||source.value;
   if(!value)return;
   if(node instanceof HTMLInputElement||[...node.options].some(o=>o.value===value)){
    node.value=value;node.dispatchEvent(new Event('change'));
   }
  });
 });
 Object.values(fields).forEach(el=>{el.addEventListener('input',update);el.addEventListener('change',update);});
 update();
}

// Preserve the original calendar, form controls, consent and animated ribbon.
export function mountHomeOffer(){
 const section=document.querySelector('.showroom #home-offer');
 const inner=document.querySelector('.showroomHeroInner');
 const gift=section?.querySelector('form.gift');
 const ribbon=gift?.querySelector('.ribbon[data-banner="new-year"]');
 if(!inner||!ribbon||typeof HTMLDialogElement==='undefined')return;
 const phone=gift.querySelector('input[type="tel"]');
 phone?.addEventListener('input',()=>{
   const digits=phone.value.replace(/\D/g,'').replace(/^[78]/,'').slice(0,10);
   const parts=[digits.slice(0,3),digits.slice(3,6),digits.slice(6,8),digits.slice(8)];
   phone.value=digits?'+7 ('+parts[0]+(parts[1]?') '+parts.slice(1).filter(Boolean).join('-'):''):'';
 });
 const original=document.createComment('home offer');
 section.before(original);
 const dialog=document.createElement('dialog');
 dialog.className='seasonRequest';
 dialog.id='season-request';
 dialog.setAttribute('aria-labelledby','season-title');
 dialog.innerHTML='<button type="button" class="seasonClose" aria-label="Закрыть">×</button><h2 id="season-title">Скидка 30%</h2>';
 const open=document.createElement('button');
 open.type='button';
 open.className='seasonOpen';
 open.setAttribute('aria-haspopup','dialog');
 open.setAttribute('aria-controls',dialog.id);
 open.setAttribute('aria-label','Новогодняя акция. Заказать со скидкой 30%');
 const fields=[...gift.children].filter(el=>!el.hasAttribute('data-banner'));
 open.onclick=()=>dialog.showModal();
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{
   if(e.target!==dialog)return;
   const r=dialog.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
 });
 function sync(){
   if(ribbon.hidden){
     if(dialog.open)dialog.close();
     open.remove();
     gift.append(...fields);
     dialog.remove();
     original.after(section);
     return;
   }
   inner.append(section);
   ribbon.append(open);
   dialog.append(...fields);
   gift.append(dialog);
 }
 new MutationObserver(()=>{if(ribbon.hidden===dialog.isConnected)sync()}).observe(ribbon,{attributes:true,attributeFilter:['hidden']});
 sync();
}

function mountExhibit(section){
 if(!section)return;
 const get=q=>section.querySelector(q);
 const raised=get('[data-raised]'),closed=get('[data-home-compare-image]');
 const tabs=section.querySelectorAll('[data-home-compare]');
 for(const tab of tabs)tab.onclick=()=>{
  const open=tab.dataset.homeCompare==='open';
  raised.setAttribute('aria-hidden',String(!open));
  closed.setAttribute('aria-hidden',String(open));
  tabs.forEach(b=>b.setAttribute('aria-pressed',String(b===tab)));
 };
 const video=get('video'),play=get('[data-gr-play]'),sound=get('[data-gr-sound]'),full=get('[data-gr-full]');
 let hold=false,inView=false;
 video.muted=true;
 video.controls=false;
 get('.grPlayer').hidden=false;
 function update(){
  const paused=video.paused;
  play.querySelector('span').textContent=paused?'Смотреть видео':'Пауза';
  play.querySelector('path').setAttribute('d',paused?'M6 3v18l15-9z':'M5 4h5v16H5zM14 4h5v16h-5z');
  sound.setAttribute('aria-label',video.muted?'Включить звук':'Выключить звук');
  sound.classList.toggle('audible',!video.muted);
  if(Number.isFinite(video.duration)){
   const sec=Math.ceil(video.duration);
   get('time').textContent=[Math.floor(sec/60),sec%60].map(n=>String(n).padStart(2,'0')).join(':');
  }
 }
 for(const event of ['play','pause','volumechange','loadedmetadata'])video.addEventListener(event,update);
 video.onended=()=>{hold=true;update()};
 const start=()=>video.play().catch(update);
 play.onclick=video.onclick=()=>{
  hold=!video.paused;
  if(hold)video.pause();else start();
 };
 sound.onclick=()=>{video.muted=!video.muted;update()};
 full.hidden=!(video.requestFullscreen||video.webkitEnterFullscreen);
 full.onclick=async()=>{
  video.controls=true;
  try{if(video.requestFullscreen)await video.requestFullscreen();else video.webkitEnterFullscreen()}
  catch{video.controls=true}
 };
 document.addEventListener('fullscreenchange',()=>{video.controls=document.fullscreenElement===video});
 video.addEventListener('webkitendfullscreen',()=>{video.controls=false});
 update();
 function sync(){
  if(!inView||document.hidden){video.pause();return}
  if(!hold&&video.paused){video.muted=true;start()}
 }
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(([entry])=>{
   inView=entry.isIntersecting&&entry.intersectionRatio>=.3;
   sync();
  },{threshold:[0,.3]});
  observer.observe(video);
  document.addEventListener('visibilitychange',sync);
  const reveal=new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting){section.classList.add('grVisible');reveal.disconnect()}
  });
  reveal.observe(section);
 }
}
