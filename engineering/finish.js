const reduced=matchMedia('(prefers-reduced-motion: reduce)');
for(const root of document.querySelectorAll('[data-finish-studio]')){
 const find=s=>root.querySelector(s), face=find('.fsFacade'), zoom=find('.fsZoom');
 const label=find('.fsSample strong'), buttons=[...root.querySelectorAll('[data-finish]')];
 const suffix=face.firstElementChild.alt.split(' · ')[1];
 let revision=0;
 function swap(parent,img){
  parent.querySelectorAll('.fsFade').forEach(el=>el.remove());
  const old=parent.querySelector('img');
  old.replaceWith(img);
  if(!reduced.matches){
   const fade=old.cloneNode();
   fade.alt='';fade.className='fsFade';parent.append(fade);
   const transition=fade.animate([{opacity:1},{opacity:0}],{duration:420,easing:'ease-out'});
   transition.onfinish=()=>fade.remove();
  }
 }
 if(root.closest("#home-design"))boutique(root);else
 for(const button of buttons){
  button.onclick=async()=>{
   const request=++revision;
   const name=button.textContent,index=button.dataset.finish;
   if(button.getAttribute('aria-pressed')==='true')return;
   const img=new Image(),sample=new Image();
   img.alt=name+' · '+suffix;sample.alt='';
   img.src='engineering/finish/'+root.dataset.finishStudio+index+'.webp';
   sample.src=button.querySelector('img').src;
   try{await Promise.all([img.decode(),sample.decode()])}
   catch{if(request===revision)find('.fsNote').textContent='Не удалось загрузить образец. Повторите выбор. На экране оттенок может отличаться от реального образца.';return}
   if(request!==revision)return;
   for(const b of buttons)b.setAttribute('aria-pressed',String(b===button));
   label.textContent=name;swap(face,img);swap(zoom,sample);
  };
 }
 const dialog=document.createElement('dialog');
 dialog.className='fsModal';dialog.setAttribute('aria-label','Покрытие алюминия');
 dialog.innerHTML='<form method="dialog"><strong></strong><button aria-label="Закрыть">×</button></form><img alt="">';
 document.body.append(dialog);
 zoom.onclick=()=>{
  dialog.querySelector('strong').textContent=label.textContent+' · Отделка алюминия';
  dialog.querySelector('img').src=zoom.querySelector('img').src;
  dialog.showModal();
 };
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 new IntersectionObserver(([entry],observer)=>{
  if(entry.isIntersecting){
   if(!reduced.matches)root.animate([{opacity:.4,filter:'brightness(.94)'},{opacity:1,filter:'brightness(1)'}],{duration:480});
   observer.disconnect();
  }
 }).observe(root);
}
function boutique(root){
 const q=s=>root.querySelector(s), face=q('.fsFacade'), zoom=q('.fsZoom'), note=q('.fsNote');
 const colors=['#f3f1e9','#d6c1a6','#747d80','#865638','#c6cbcd'];
 const names=['Прозрачный','Бронзовый','Серый'];
 const buttons=[...root.querySelectorAll('[data-finish]')];
 const choices=(key,items)=>'<div class="bsTabs" role="group" aria-label="'+(key==='kind'?'Тип рольставней':'Оттенок полотна')+'">'+items.map((s,i)=>'<button type="button" data-'+key+'="'+i+'" aria-pressed="'+(i===0)+'">'+s+'</button>').join('')+'</div>';
 q('h3').textContent='Архитектура в вашем цвете';
 q('p').textContent='Выберите рольставни и примерьте отделку к витрине бутика.';
 q('.fsViews').insertAdjacentHTML('beforebegin',choices('kind',['Прозрачные','Классические']));
 q('.fsChoices').insertAdjacentHTML('beforebegin','<h4>01　/　Цвет алюминия</h4>');
 q('.fsChoices').insertAdjacentHTML('afterend','<div class="bsGlass"><h4>02　/　Оттенок прозрачного полотна</h4>'+choices('shade',['Бесцветный','Бронзовый','Серый'])+'</div>');
 note.insertAdjacentHTML('beforebegin','<button class="bsApply" type="button">Применить к своему проекту　↗</button><span class="bsStatus" role="status"></span>');
 const stage=document.createElement('div');
 stage.className='bsStage';
 face.before(stage);stage.append(face);
 stage.insertAdjacentHTML('beforeend',`<label class="bsRail"><b>0%</b><input type="range" min="0" max="100" value="0" aria-label="Открытие полотна, %"></label>`);
 const arrow='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11l7-7 7 7M5 19l7-7 7 7"/></svg>';
 stage.insertAdjacentHTML('afterend',`<div class="bsTools">
 <button type="button" data-pad="up">${arrow}<span>Поднять</span></button>
 <label class="bsOrbit">
 <svg class="bsArc" viewBox="0 0 200 48" preserveAspectRatio="none" fill="none" stroke="#eac88d" stroke-width="1.5" aria-hidden="true"><path d="M8 14Q100 50 192 14M14 24 8 14 20 11M186 24 192 14 180 11"/></svg>
 <span class="bsCamera"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11H2V8Z"/><circle cx="12" cy="13" r="4"/></svg></span>
 <input type="range" min="-100" max="100" value="0" aria-label="Повернуть камеру влево или вправо">
 <span class="bsCaption">Ракурс　<b>0°</b></span></label>
 <button type="button" data-pad="down">${arrow}<span>Опустить</span></button></div>`);
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 canvas.width=1440;canvas.height=960;canvas.setAttribute('role','img');
 const angle={value:0},lift={value:0},status=q('.bsStatus');
 let wanted=[0,3,0],kind=0,shade=0,index=3,base,room,revision=0;
 const cache=new Map();
 function asset(key){
  if(!cache.has(key))cache.set(key,new Promise((resolve,reject)=>{
   const img=new Image();
   img.onload=()=>resolve(img);
   img.onerror=()=>{cache.delete(key);reject(Error(key))};
   img.src='engineering/finish/'+key+'.webp';
  }));
  return cache.get(key);
 }
 const backdrop=document.createElement('canvas');
 backdrop.width=732;backdrop.height=1024;
 const layer=backdrop.getContext('2d');
 let lastAngle;
 function draw(){
  if(!base||!room)return;
  const a=angle.value/100,up=lift.value/100;
  ctx.setTransform(2,0,0,2,0,0);
  ctx.drawImage(base,0,0,720,480);
  ctx.save();
  ctx.beginPath();ctx.moveTo(185,93);ctx.lineTo(548,93);ctx.lineTo(542,450);ctx.lineTo(189,420);ctx.closePath();ctx.clip();
  // The central aisle is deeper than the racks. Vary the sampling offset across the photograph.
  if(a!==lastAngle){
   lastAngle=a;
   for(let x=0;x<732;x++){
   const d=(x-366)/366;
   const sx=768+d*555+a*(97+90*(1-d*d));
   layer.drawImage(room,sx,0,1.9,1024,x,0,1,1024);
   }
  }
  ctx.drawImage(backdrop,182,93,366,358);
  const shadow=ctx.createLinearGradient(185,0,548,0);
  shadow.addColorStop(0,'#1c120f80');shadow.addColorStop(.045,'transparent');shadow.addColorStop(.95,'transparent');shadow.addColorStop(1,'#1c120f80');
  ctx.fillStyle=shadow;ctx.fillRect(180,93,370,360);
  // Project the same rise onto the near and far rails.
  const shift=up*315;
  ctx.transform(1,-shift*.092/356,0,1,0,-shift+189*shift*.092/356);
  ctx.beginPath();ctx.moveTo(180,90);ctx.lineTo(551,90);ctx.lineTo(551,451);ctx.lineTo(180,419);ctx.closePath();ctx.clip();
  if(kind)ctx.drawImage(base,360,182,740,718,180,91,370,359);
  else{
   ctx.fillStyle=['#bddbdb27','#94522060','#29384472'][shade];
   ctx.fillRect(180,90,370,360);
   const sheen=ctx.createLinearGradient(195,90,520,380);
   ['#ffffff33','#ffffff07','#ffffff30','#ffffff05'].forEach((v,i)=>sheen.addColorStop(i/3,v));
   ctx.fillStyle=sheen;ctx.fillRect(180,90,370,360);
   for(let j=1;j<=15;j++){
    const y=93+j*19.7;
    ctx.beginPath();ctx.moveTo(183,y);ctx.lineTo(549,y+j*1.83);
    ctx.strokeStyle=colors[index];ctx.lineWidth=2.6;ctx.stroke();
    ctx.translate(0,1);ctx.strokeStyle='#27180d88';ctx.lineWidth=.85;ctx.stroke();ctx.translate(0,-1);
   }
  }
  ctx.beginPath();ctx.moveTo(180,407);ctx.lineTo(550,437);ctx.lineTo(550,455);ctx.lineTo(180,424);ctx.closePath();ctx.clip();
  ctx.drawImage(base,0,0,720,480);
  ctx.restore();
  canvas.style.transform='perspective(950px) rotateY('+a*13+'deg) scale(1.16)';
 }
 const pad=q('.bsTools'),percent=q('.bsRail b'),degrees=q('.bsOrbit b');
 const camera=q('.bsOrbit input'),rail=q('.bsRail input'),knob=q('.bsCamera');
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 let motion,frame,drag;
 function display(){
  const deg=Math.round(angle.value*.13),x=angle.value/100;
  degrees.textContent=(deg>0?'+':'')+deg+'°';
  camera.value=angle.value;
  camera.setAttribute('aria-valuetext',degrees.textContent);
  knob.style.left='calc('+((x+1)*50)+'% - '+(x*20)+'px)';
  knob.style.top=(32-14*x*x)+'px';
  rail.value=lift.value;
  rail.style.setProperty('--open',lift.value+'%');
  percent.textContent=Math.round(lift.value)+'%';
  for(const key of pad.querySelectorAll('button')){
   const up=key.dataset.pad==='up',running=motion?.end===(up?100:0);
   key.classList.toggle('bsLit',running);
   const label=running?'Стоп':up?'Поднять':'Опустить';
   if(key.lastElementChild.textContent!==label)key.lastElementChild.textContent=label;
  }
  draw();
 }
 function tick(now){
  frame=0;
  if(motion){
   // Start on the first frame and never skip the travel after a background tab or stall.
   motion.elapsed+=clamp(now-(motion.last??now),0,50);
   motion.last=now;
   const t=Math.min(1,motion.elapsed/motion.duration);
   lift.value=motion.start+(motion.end-motion.start)*t*t*(3-2*t);
   if(t===1)motion=null;
  }
  display();
  if(motion)request();
 }
 function request(){if(!frame)frame=requestAnimationFrame(tick)}
 for(const key of pad.querySelectorAll('button'))key.onclick=()=>{
  const end=key.dataset.pad==='up'?100:0;
  if(motion?.end===end)motion=null;
  else if(lift.value!==end)motion={start:lift.value,end,elapsed:0,duration:Math.max(260,Math.abs(end-lift.value)*34)};
  else motion=null;
  request();
 };
 rail.onpointerdown=()=>{motion=null;request()};
 rail.oninput=()=>{motion=null;lift.value=+rail.value;request()};
 camera.oninput=()=>{angle.value=+camera.value;request()};
 face.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  drag={x:e.clientX,a:angle.value,id:e.pointerId};
  face.setPointerCapture(e.pointerId);
 };
 face.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  angle.value=clamp(drag.a+(e.clientX-drag.x)*280/face.clientWidth,-100,100);
  request();
 };
 face.onlostpointercapture=()=>drag=null;
 async function select(k,i,t){
  wanted=[k,i,t];
  q('.bsApply').disabled=true;
  const token=++revision;
  status.textContent='';
  const get=key=>asset(key).catch(()=>asset(key));
  try{
   const [scene,photo,macro]=await Promise.all([get((k?'wall':'clear')+i),get('boutique'),get('macro'+i)]);
   if(token!==revision)return;
   if(base&&!reduced.matches){
    const old=canvas.cloneNode();old.getContext('2d').drawImage(canvas,0,0);
    face.querySelector('.bsOld')?.remove();old.className='bsOld';old.setAttribute('aria-hidden','true');face.append(old);
    old.animate([{opacity:1},{opacity:0}],{duration:360,fill:'forwards'}).onfinish=()=>old.remove();
   }
   kind=k;shade=t;index=i;base=scene;room=photo;
   if(!canvas.isConnected){
    face.replaceChildren(canvas);
    stage.parentElement.querySelectorAll('[data-pad],.bsOrbit input,.bsRail input').forEach(el=>el.disabled=false);
   }
   draw();
   for(const [key,val] of [['kind',k],['shade',t],['finish',i]])root.querySelectorAll('[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset[key]===val)));
   q('.bsGlass').hidden=!!k;
   const name=buttons[i].textContent.trim();
   q('.fsSample strong').textContent=name;
   canvas.setAttribute('aria-label',(k?'Классические':'Прозрачные')+' рольставни, '+name+(k?'':', полотно — '+names[t]));
   zoom.querySelector('img').src=macro.src;
  }catch{if(token===revision){wanted=[kind,index,shade];status.textContent='Не удалось загрузить отделку. Нажмите на образец ещё раз.'}}
  finally{if(token===revision)q('.bsApply').disabled=!base}
 }
 root.querySelectorAll('[data-kind],[data-shade],[data-finish]').forEach(b=>b.onclick=()=>select(+(b.dataset.kind??wanted[0]),+(b.dataset.finish??wanted[1]),+(b.dataset.shade??wanted[2])));
 q('.bsApply').onclick=()=>{
  const key=kind?'metal':'glass';
  document.getElementById('home-calc-tab-'+key).click();
  const panel=document.getElementById('home-calc-panel-'+key);
  function set(field,value){
   const el=panel.querySelector('[data-calc-field="'+field+'"]');
   el.value=value;el.dispatchEvent(new Event('change',{bubbles:true}));
  }
  set('finish',kind?['white','beige','grey','brown','silver'][index]:['Белый','Бежевый','Серый','Коричневый','Серебристый'][index]);
  if(!kind)set('tint',names[shade]);
  panel.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
 };
 const near=new IntersectionObserver(entries=>{
  if(!entries.some(e=>e.isIntersecting))return;
  near.disconnect();
  for(const key of ['wall3','clear3','boutique',...buttons.map((_,i)=>'macro'+i)])asset(key).catch(()=>{});
  if(!revision)select(0,3,0);
 },{rootMargin:'800px'});
 q('.bsApply').disabled=true;
 root.querySelectorAll('[data-pad],.bsOrbit input,.bsRail input').forEach(el=>el.disabled=true);
 near.observe(root);
}
