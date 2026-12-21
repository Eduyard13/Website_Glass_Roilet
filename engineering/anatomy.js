for(const root of document.querySelectorAll('[data-anatomy]')) init(root);

function init(root){
 const q=s=>root.querySelector(s), stage=q('.amStage'), marks=q('.amMarks'), busy=q('.amProgress');
 const poster=q('.amPoster'), info=q('#am-info'), expand=q('.amExpand');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const descriptions=[[info.firstChild.textContent,info.lastChild.textContent],
  ...Array.from(root.querySelectorAll('.amIndex button'),b=>[b.childNodes[1].textContent,b.nextElementSibling.content.textContent]),
  ['Полотно поднято','Полотно свернулось в короб. Нажмите «Опустить», чтобы вернуть его в направляющие.']];
 const path='engineering/anatomy/';
 const dialog=document.createElement('dialog'), parent=root.parentNode;
 dialog.className='amFull';
 dialog.setAttribute('aria-label','Как устроена система');
 document.body.append(dialog);
 let shown=0,wanted=0,running=false,hover;
 function fullscreen(open){
  parent.style.minHeight=open?parent.offsetHeight+'px':'';
  (open?dialog:parent).append(root);
  expand.lastElementChild.textContent=open?'Закрыть':'На весь экран';
  expand.setAttribute('aria-label',open?'Закрыть':'Развернуть на весь экран');
  if(open){dialog.showModal();if(!shown)poster.src=path+'0.webp'}
  expand.focus({preventScroll:true});
 }
 expand.onclick=()=>dialog.open?dialog.close():fullscreen(true);
 dialog.onclose=()=>fullscreen(false);

 // Each movie contains both directions, separated by a short stationary interval.
 function animate(k,reverse){
  return new Promise(resolve=>{
   const v=document.createElement('video');
   v.muted=true;v.playsInline=true;v.setAttribute('aria-hidden','true');
   let frame,finished=false;
   const timeout=setTimeout(done,10000);
   function done(){
    if(finished)return;
    finished=true;clearTimeout(timeout);cancelAnimationFrame(frame);v.pause();
    motion.removeEventListener('change',done);
    resolve(()=>{v.remove();v.removeAttribute('src');v.load()});
   }
   function tick(){
    if(!reverse&&v.currentTime>=v.duration/2-.04)done();
    else if(!finished)frame=requestAnimationFrame(tick);
   }
   function play(){if(!finished)v.play().catch(done)}
   v.onloadedmetadata=()=>{
    if(reverse){v.onseeked=()=>{v.onseeked=null;play()};v.currentTime=v.duration/2}
    else play();
   };
   v.onplaying=()=>{if(!finished){stage.insertBefore(v,marks);busy.hidden=true;cancelAnimationFrame(frame);tick()}};
   v.onerror=v.onended=done;
   motion.addEventListener('change',done);
   v.src=path+k+'.mp4';
  });
 }
 // A single linear timeline drives the slider, the two buttons and the demo.
 // Decode only the requested WebP, keeping memory independent of frame count.
 const rail=q('.amRail'), slider=q('.amRail input'), canvas=document.createElement('canvas');
 canvas.width=1280;canvas.height=720;canvas.hidden=true;
 canvas.setAttribute('aria-hidden','true');stage.insertBefore(canvas,marks);
 const ctx=canvas.getContext('2d'), up=q('[data-action=up]'), down=q('[data-action=down]');
 rail.hidden=false;
 let frames,position=0,revision=0,manual=false,visible=false,demo=false;
 let painting=false,requested=-1,last=-1,ready,active=0;
 function loadFrames(){
  if(!ready)ready=fetch(path+'lift.bin').then(async response=>{
   if(!response.ok)throw Error('frames');
   const bytes=await response.arrayBuffer(),view=new DataView(bytes),items=[];
   for(let offset=0;offset<bytes.byteLength;){
    const len=view.getUint32(offset,true);offset+=4;
    items.push(new Blob([new Uint8Array(bytes,offset,len)],{type:'image/webp'}));offset+=len;
   }
   if(items.length!==121)throw Error('length');
   frames=items;
  }).catch(err=>{ready=null;throw err});
  return ready;
 }
 function feedback(n){
  root.querySelectorAll('.amIndex button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.am===n)));
  info.firstChild.textContent=descriptions[n][0];info.lastChild.textContent=descriptions[n][1];
 }
 function resetCanvas(){
  requested=-1;last=-1;canvas.hidden=true;
 }
 function fail(){
  resetCanvas();busy.hidden=true;marks.hidden=false;
  info.lastChild.textContent='Не удалось загрузить движение. Повторите попытку.';
 }
 async function paint(){
  if(painting||!frames)return;
  painting=true;
  try{
   while(requested>=0&&last!==requested){
    const index=requested;
    let img,url;
    // Explicitly release decoded frames on mobile browsers.
    if(window.createImageBitmap)img=await createImageBitmap(frames[index]);
    else{url=URL.createObjectURL(frames[index]);img=new Image();img.src=url}
    try{
     if(url)await img.decode();
     if(requested<0)break;
     ctx.drawImage(img,0,0);last=index;canvas.hidden=false;
    }finally{if(url)URL.revokeObjectURL(url);else img.close()}
   }
  }catch{fail()}finally{painting=false}
 }
 function height(value){
  position=value;
  requested=Math.round(value);
  slider.value=requested;
  const percent=Math.round(value*100/120)+'%';
  slider.style.setProperty('--level',percent);
  slider.setAttribute('aria-valuetext','Открыто на '+percent);
  marks.hidden=value>0||active!==0;
  paint();
 }
 function interrupt(){
  clearTimeout(hover);manual=true;revision++;active=0;
  up.removeAttribute('aria-pressed');down.removeAttribute('aria-pressed');
  busy.hidden=true;
 }
 function wait(ms){return new Promise(resolve=>setTimeout(resolve,ms))}
 async function prepare(token){
  const timer=setTimeout(()=>{if(token===revision)busy.hidden=false},180);
  try{await loadFrames();return token===revision}
  catch{if(token===revision)fail();return false}
  finally{clearTimeout(timer);if(token===revision)busy.hidden=true}
 }
 async function move(target,token,travelTime=4000){
  if(!await prepare(token))return false;
  const from=position,duration=travelTime*Math.abs(target-from)/120;
  active=target>from?1:-1;
  const button=active===1?up:down;
  button.setAttribute('aria-pressed','true');
  marks.hidden=true;
  let elapsed=0,prev=performance.now();
  while(elapsed<duration){
   const now=await new Promise(requestAnimationFrame);
   if(token!==revision)return false;
   if(manual||visible&&!document.hidden)elapsed+=Math.min(70,now-prev);
   prev=now;
   const t=Math.min(1,elapsed/duration);
   height(from+(target-from)*(1-Math.cos(Math.PI*t))/2);
  }
  active=0;button.removeAttribute('aria-pressed');height(target);
  feedback(target?7:0);
  return true;
 }
 function exitDetail(){
  shown=wanted=0;delete stage.dataset.detail;
  poster.src=path+'0.webp';poster.alt='Прозрачная рольставня в разрезе';
  rail.hidden=false;feedback(0);
 }
 async function control(target){
  const stopping=active===(target?1:-1);
  interrupt();
  if(stopping){feedback(0);marks.hidden=position>0;return}
  if(shown||running){const token=revision;wanted=0;while(running&&token===revision)await wait(25);if(token!==revision)return;exitDetail()}
  if(target===position){marks.hidden=position>0;return}
  await move(target,revision);
 }
 slider.onpointerdown=()=>{interrupt();feedback(0);marks.hidden=position>0};
 slider.onkeydown=e=>{if(e.key.startsWith('Arrow')||['Home','End','PageUp','PageDown'].includes(e.key))interrupt()};
 slider.oninput=async()=>{
  interrupt();const token=revision;
  feedback(0);height(+slider.value);
  if(!frames&&await prepare(token))paint();
 };
 async function select(n){
  interrupt();const token=revision;
  wanted=n;
  if(position){
   if(!motion.matches)await move(0,token,750);
   if(token!==revision)return;
   height(0);
  }
  resetCanvas();rail.hidden=true;
  feedback(n);
  if(running)return;
  running=true;
  while(shown!==wanted){
   marks.hidden=true;
   delete stage.dataset.detail;
   const next=shown&&!motion.matches?0:wanted;
   const img=new Image();img.src=path+next+'.webp';
   const timer=setTimeout(()=>busy.hidden=false,260);
   const still=img.decode().then(()=>true,()=>false);
   const clean=motion.matches?null:await animate(shown||next,!!shown);
   const ok=await still;
   clearTimeout(timer);busy.hidden=true;
   if(ok){poster.src=img.src;poster.alt=descriptions[next].join('. ');await poster.decode().catch(()=>{})}
   clean?.();
   if(!ok){info.lastChild.textContent='Не удалось загрузить изображение. Повторите выбор.';break}
   shown=next;stage.dataset.detail=String(next);
  }
  marks.hidden=rail.hidden=shown!==0;running=false;
 }
 for(const b of root.querySelectorAll('[data-am]')){
  b.onpointerenter=e=>{
   if(e.pointerType==='mouse'&&!motion.matches)hover=setTimeout(()=>select(+b.dataset.am),250);
  };
  b.onpointerleave=()=>clearTimeout(hover);
  b.onclick=()=>{
   if(marks.contains(b))q('.amIndex [data-am="'+b.dataset.am+'"]').focus({preventScroll:true});
   select(+b.dataset.am);
  };
 }
 up.onclick=()=>control(120);down.onclick=()=>control(0);
 q('[data-action=home]').onclick=()=>select(0);
 motion.addEventListener('change',()=>{if(motion.matches)interrupt()});
 new IntersectionObserver(async ([entry])=>{
  visible=entry.intersectionRatio>=.45;
  if(!visible||demo||manual||motion.matches)return;
  demo=true;
  const token=revision;
  await Promise.all([wait(1000),loadFrames().catch(()=>{})]);
  if(manual||!frames||!await move(120,token))return;
  await wait(1000);
  if(!manual)await move(0,token);
 },{threshold:[0,.45]}).observe(stage);
}
