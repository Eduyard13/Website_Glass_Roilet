// Keeps the established aluminium calculator unmodified. Steel selection
// has its own fields and no guessed prices or unsupported 3D geometry.
const root=document.querySelector('#catalog-calculator[data-catalog-calculator="standard"]');
if(root){
 const alu=root.querySelector('.catalogCalcGrid'), steel=root.querySelector('[data-steel-calculator]');
 const switcher=root.querySelector('[data-steel-switch]');
 const buttons=[...switcher.querySelectorAll('[data-material]')];
 const field=key=>steel.querySelector('[data-steel-field="'+key+'"]');
 const request=steel.querySelector('[data-steel-request]');
 const query=new URLSearchParams(location.search);
 let steelVisited=false;
 const size=key=>{
  const n=Number(field(key).value);
  return Number.isInteger(n)&&n>0&&n<=20000?n:null;
 };
 function update(){
  const perforated=field('profile').value==='perforated';
  const profile=perforated?'Перфорированный':'Сплошной', thickness=perforated?'1':'0,8';
  for(const node of steel.querySelectorAll('[data-steel-diagram]'))node.hidden=node.dataset.steelDiagram!==field('profile').value;
  steel.querySelector('[data-steel-heading]').textContent=profile+' профиль';
  steel.querySelector('[data-steel-detail]').textContent='73 × 12 мм · сталь '+thickness+' мм';
  const width=size('width'),height=size('height');
  request.dataset.request=['Расчёт стальных рольставней','Материал: сталь','Профиль: '+profile+'; 73 × 12 мм; толщина '+thickness+' мм',width?'Ширина проёма: '+width+' мм':'Ширина: уточнить',height?'Высота проёма: '+height+' мм':'Высота: уточнить','Управление: '+field('drive').value,'Монтаж: '+field('mount').value,'Желаемый цвет: '+(field('finish').value.trim()||'согласовать'),'Стоимость: индивидуальный расчёт'].join('\n');
 }
 function select(material,profile){
  const isSteel=material==='steel';
  if(isSteel&&!steelVisited){
   for(const dim of ['width','height'])field(dim).value=alu.querySelector('[data-calc-field="'+dim+'"]').value;
   steelVisited=true;
  }
  if(isSteel&&['solid','perforated'].includes(profile))field('profile').value=profile;
  alu.hidden=isSteel;steel.hidden=!isSteel;
  for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.material===material));
  if(isSteel)update();
 }
 for(const button of buttons)button.addEventListener('click',()=>{
  select(button.dataset.material);
  const url=new URL(location.href);
  if(button.dataset.material==='steel'){url.searchParams.set('material','steel');url.searchParams.set('steelProfile',field('profile').value);}
  else{url.searchParams.delete('material');url.searchParams.delete('steelProfile');}
  history.replaceState(null,'',url);
 });
 for(const element of steel.querySelectorAll('[data-steel-field]')) {
  element.addEventListener('input',update);element.addEventListener('change',update);
 }
 for(const a of document.querySelectorAll('[data-select-steel]'))a.addEventListener('click',event=>{
  if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();select('steel',a.dataset.selectSteel);
  root.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  switcher.querySelector('[data-material="steel"]').focus({preventScroll:true});
  // Keep the material choice in the shareable URL without navigating/reloading.
  const url=new URL(location.href);url.searchParams.set('material','steel');url.searchParams.set('steelProfile',a.dataset.selectSteel);url.hash='catalog-calculator';history.replaceState(null,'',url);
 });
 if(query.get('material')==='steel')select('steel',query.get('steelProfile'));
 else select('aluminium');
 update();
}
