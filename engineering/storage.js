const labels=[
 [['Защитный короб',318,71,440,29],['Направляющая',429,181,523,142],['Полотно',242,171,122,127],['Нижняя планка',291,256,219,303]],
 [['Стойка каркаса',402,149,374,34],['Поперечина',365,200,289,166],['Профлист',469,156,542,114],['Точка крепления',466,226,544,261]],
 [['Стойка',314,186,256,152],['Полка',410,239,518,194],['Зона хранения',228,262,118,226]]
];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let current;
function stop(error=false){
 if(!current)return;
 const {video,control}=current;
 current=null;
 video.pause();
 video.remove();
 video.removeAttribute('src');
 video.load();
 if(control)control.textContent=error?'↻　Повторить':'▶　Показать в движении';
}
function run(scene,index,control){
 stop();
 const video=document.createElement('video');
 video.muted=true;
 video.playsInline=true;
 video.setAttribute('aria-hidden','true');
 current={scene,video,control};
 if(control)control.textContent='Ⅱ　Остановить';
 video.onplaying=()=>{if(current?.video===video)scene.append(video)};
 video.onended=()=>{if(current?.video===video)stop()};
 video.onerror=()=>{if(current?.video===video)stop(true)};
 video.src='engineering/storage-'+index+'.mp4';
 video.play().catch(video.onerror);
}
const observer=new IntersectionObserver(entries=>{
 if(entries.some(entry=>entry.target===current?.scene&&!entry.isIntersecting))stop();
});
for(const button of document.querySelectorAll('#storage-architecture .saView')){
 const index=Number(button.dataset.scene);
 observer.observe(button);
 button.onpointerenter=e=>{
  if(e.pointerType==='mouse'&&!reduced.matches&&!document.querySelector('dialog[open]'))run(button,index);
 };
 button.onpointerleave=()=>{if(current?.scene===button)stop()};
 button.onclick=e=>{
  stop();
  const dialog=button.parentElement.querySelector('template').content.firstElementChild.cloneNode(true);
  const scene=dialog.querySelector('.grScene');
  const control=dialog.querySelector('.saPlay');
  scene.querySelector('img').src='engineering/storage-'+index+'-hd.webp';
  const lines=document.createElementNS('http://www.w3.org/2000/svg','svg');
  lines.setAttribute('viewBox','0 0 640 360');
  lines.setAttribute('aria-hidden','true');
  scene.append(lines);
  labels[index].forEach(([name,x,y,a,b],i)=>{
   lines.insertAdjacentHTML('beforeend',`<path d="M${x} ${y}L${a} ${b}" stroke="#fff4d8" stroke-width="2.6"/><path d="M${x} ${y}L${a} ${b}" stroke="#906237"/><circle cx="${x}" cy="${y}" r="3" stroke="#fff4d8" fill="#946537"/>`);
   const marker=document.createElement('span');
   marker.style.left=a/6.4+'%';
   marker.style.top=b/3.6+'%';
   marker.textContent=i+1;
   marker.setAttribute('aria-hidden','true');
   scene.append(marker);
   const item=document.createElement('li');
   item.textContent=name;
   dialog.querySelector('ol').append(item);
  });
  control.onclick=()=>current?.scene===scene?stop():run(scene,index,control);
  dialog.querySelector('.grBar button').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{
   if(current?.scene===scene)stop();
   dialog.remove();
   button.focus({preventScroll:true});
  },{once:true});
  dialog.onclick=event=>{
   if(event.target!==dialog)return;
   const r=dialog.getBoundingClientRect();
   if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
  };
  document.body.append(dialog);
  dialog.showModal();
  if(e.pointerType==='touch'&&!reduced.matches)run(scene,index,control);
 };
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
