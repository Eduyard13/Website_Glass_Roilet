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
 async function select(n){
  clearTimeout(hover);wanted=n;
  root.querySelectorAll('.amIndex button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.am===n)));
  info.firstChild.textContent=descriptions[n][0];info.lastChild.textContent=descriptions[n][1];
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
   shown=next;
   stage.dataset.detail=String(next);
  }
  marks.hidden=shown!==0;running=false;
 }
 for(const b of root.querySelectorAll('[data-am]')){
  b.onpointerenter=e=>{
   if(e.pointerType==='mouse'&&!motion.matches)hover=setTimeout(()=>select(+b.dataset.am),220);
  };
  b.onpointerleave=()=>clearTimeout(hover);
  b.onclick=()=>{
   if(marks.contains(b))q('.amIndex [data-am="'+b.dataset.am+'"]').focus({preventScroll:true});
   select(+b.dataset.am);
  };
 }
 for(const b of root.querySelectorAll('[data-action]'))b.onclick=()=>select(b.dataset.action==='up'?7:0);
}
