for (const trigger of document.querySelectorAll('button.grCut,button.grPart')) {
 const target=trigger.closest('[data-company-tech], [data-passport-profile]')||trigger;
 target.addEventListener('click',event=>{
  const active=event.target.closest('button')||trigger;
  const modal=trigger.nextElementSibling.content.firstElementChild.cloneNode(true);
  const image=trigger.querySelector('img').cloneNode();
  image.loading='eager';
  if(trigger.dataset.large)image.src=trigger.dataset.large;
  modal.querySelector('.grScene').prepend(image);
  modal.querySelector('button').onclick=()=>modal.close();
  modal.onclick=e=>{if(e.target!==modal)return; const r=modal.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()};
  modal.addEventListener('close',()=>{modal.remove();active.focus({preventScroll:true})},{once:true});
  document.body.append(modal);
  modal.showModal();
  if(trigger.dataset.motor){
   const play=modal.querySelector('.motorToggle');
   const scene=modal.querySelector('.grScene');
   const spring=modal.classList.contains('springDetail');
   let current;
   function stop(retry=false){
    const movie=current;
    current=null;
    if(spring)delete scene.dataset.stroke;
    if(movie){
     movie.pause();
     movie.remove();
     movie.removeAttribute('src');
     movie.load();
    }
    play.textContent=retry?'↻　Повторить':'▶　Показать движение';
   }
   function start(){
    const movie=current=document.createElement('video');
    movie.muted=movie.defaultMuted=true;
    movie.playsInline=true;movie.setAttribute('playsinline','');
    movie.poster=scene.querySelector('img').src;
    movie.setAttribute('aria-label','Вращение вала, подъём и опускание полотна');
    if(spring){
     movie.ontimeupdate=()=>{
      if(movie===current)scene.dataset.stroke=movie.currentTime<movie.duration/2?'up':'down';
     };
    }
    movie.onplaying=()=>{if(current===movie&&!movie.isConnected)scene.append(movie)};
    movie.onended=()=>{if(current===movie)stop()};
    const fail=()=>{if(current===movie)stop(true)};
    movie.onerror=fail;
    scene.append(movie);
    movie.src=trigger.dataset.motor;
    play.textContent='Ⅱ　Остановить';
    movie.play().catch(fail);
   }
   play.onclick=()=>current?stop():start();
   modal.addEventListener('close',()=>stop(),{once:true});
   start();
  }

 });
}