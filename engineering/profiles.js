// The shared detail handler opens the annotated dialog before the click reaches document.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let current,showroom;
function stop(error=false){
 if(!current)return;
 const {film,control,label}=current;
 current=null;
 film.pause();
 film.remove();
 film.removeAttribute('src');
 film.load();
 if(control)control.textContent=error?'↻　Повторить':label;
}
function play(host,src,control){
 stop();
 const film=document.createElement('video');
 film.muted=true;
 film.defaultMuted=true;
 film.playsInline=true;
 film.setAttribute('playsinline','');
 film.setAttribute('aria-hidden','true');
 current={host,film,control,label:control?.textContent};
 if(control)control.textContent='Ⅱ　Остановить';
 film.onplaying=()=>{
  if(current?.film===film)host.append(film)
 };
 film.onended=()=>{if(current?.film===film)stop()};
 film.onerror=()=>{if(current?.film===film)stop(true)};
 film.src=src;
 film.play().catch(film.onerror);
}

// Prefer the original 30 fps clips. WebP frames cover autoplay restrictions.
function setupShowroom(root){
 const buttons=[...root.querySelectorAll('button[data-profile-film]')];
 const toggle=root.querySelector('[data-profile-autoplay]');
 if(!buttons.length||!toggle)return null;
 const ratios=buttons.map(()=>0);
 const WIDTH=800,HEIGHT=450,PER_SHEET=12,FRAMES=76,FPS=12;
 let next=0,enabled=!reduced.matches,timer,active;

 const clips=buttons.map(host=>{
  const v=document.createElement('video');
  v.muted=v.defaultMuted=v.playsInline=true;
  v.setAttribute('muted','');
  v.setAttribute('playsinline','');
  v.setAttribute('aria-hidden','true');
  v.preload='auto';
  return v;
 });
 function warm(i){
  const v=clips[i];
  if(!v.src)v.src=buttons[i].dataset.profileFilm;
  return v;
 }
 function updateLabel(){
  toggle.textContent=enabled?'Ⅱ Пауза':'▶ Продолжить показ';
  toggle.setAttribute('aria-label',enabled?'Остановить автоматическую анимацию':'Продолжить автоматическую анимацию');
 }
 function schedule(delay=200){
  clearTimeout(timer);
  timer=setTimeout(run,delay);
 }
 function stopFrames(){
  if(!active)return;
  const previous=active;
  active=null;
  clearTimeout(previous.timer);
  cancelAnimationFrame(previous.raf);
  if(previous.video){
   const v=previous.video;
   v.onplaying=v.onerror=v.onended=v.ontimeupdate=null;
   v.pause();v.remove();
  }
  previous.cache.clear();
  previous.canvas?.remove();
  delete previous.host.dataset.profilePlaying;
 }
 function loadSheet(state,number){
  if(!state.cache.has(number)){
   const pending=new Promise((resolve,reject)=>{
    const image=new Image();
    image.onload=()=>resolve(image);
    image.onerror=()=>reject(Error('profile frame'));
    image.src='engineering/profile-frames/'+state.key+'-'+String(number+1).padStart(2,'0')+'.webp';
   });
   // The next sheet is prefetched; handle a failure until it is actually needed.
   pending.catch(()=>{});
   state.cache.set(number,pending);
  }
  return state.cache.get(number);
 }
 function begin(index){
  const host=buttons[index],video=warm(index);
  if(video.error||!video.canPlayType('video/mp4'))return frames(index);
  const state=active={index,host,video,cache:new Map()};
  function fallback(){
   if(active!==state)return;
   stopFrames();
   if(enabled&&!document.hidden&&ratios[index]>.05)frames(index);
  }
  video.onerror=fallback;
  video.onended=()=>{
   if(active!==state)return;
   stopFrames();next=(index+1)%buttons.length;schedule(120);
  };
  video.onplaying=()=>{
   if(active!==state)return;
   clearTimeout(state.timer);
   state.timer=setTimeout(fallback,2200);
   warm((index+1)%buttons.length);
  };
  video.ontimeupdate=()=>{
   if(active!==state)return;
   clearTimeout(state.timer);
   if(!video.ended)state.timer=setTimeout(fallback,2200);
  };
  // Inline video must be in the visible document before play (WebKit).
  host.append(video);host.dataset.profilePlaying='true';
  state.timer=setTimeout(fallback,2200);
  if(video.currentTime)video.currentTime=0;
  video.play().catch(fallback);
 }
 function frames(index){
  const host=buttons[index];
  const key=host.dataset.profileFilm.match(/pa-(gate55|gate77)\.mp4$/)?.[1];
  if(!key)return;
  const canvas=document.createElement('canvas');
  canvas.width=WIDTH;canvas.height=HEIGHT;canvas.className='paAutoCanvas';
  canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const state=active={index,key,host,canvas,cache:new Map(),frame:0,timer:null};
  async function draw(){
   if(active!==state||!enabled)return;
   if(document.hidden||ratios[index]<.06){stopFrames();schedule();return}
   if(state.frame>=FRAMES){
    stopFrames();
    next=(index+1)%buttons.length;
    schedule(320);
    return;
   }
   const number=Math.floor(state.frame/PER_SHEET),slot=state.frame%PER_SHEET;
   try{
    const sheet=await loadSheet(state,number);
    if(active!==state||!enabled||document.hidden)return;
    ctx.drawImage(sheet,(slot%4)*WIDTH,Math.floor(slot/4)*HEIGHT,WIDTH,HEIGHT,0,0,WIDTH,HEIGHT);
    canvas.dataset.frame=String(state.frame);
    if(!canvas.isConnected){host.append(canvas);host.dataset.profilePlaying='true'}
    if(slot===0){
     for(const old of state.cache.keys())if(old<number)state.cache.delete(old);
     if((number+1)*PER_SHEET<FRAMES)loadSheet(state,number+1);
    }
    state.frame++;
    state.due=Math.max(performance.now(),(state.due||performance.now())+1000/FPS);
    function tick(now){
     if(active!==state)return;
     if(now>=state.due)draw();
     else state.raf=requestAnimationFrame(tick);
    }
    state.raf=requestAnimationFrame(tick);
   }catch{
    if(active!==state)return;
    stopFrames();
    next=(index+1)%buttons.length;
    schedule(1200);
   }
  }
  draw();
 }
 function run(){
  if(!enabled||active||document.hidden||document.querySelector('dialog[open]'))return;
  if(current){schedule(250);return}
  // Desktop: alternate continuously. Mobile: wait for a visible card; do not
  // play the second model somewhere below the visitor's screen.
  const index=ratios[next]>=.2?next:ratios.findIndex(value=>value>=.2);
  if(index!==-1)begin(index);
 }
 function pause(){
  enabled=false;
  clearTimeout(timer);
  stopFrames();
  updateLabel();
 }
 toggle.hidden=false;
 updateLabel();
 toggle.onclick=()=>{
  if(enabled){pause();return}
  enabled=true;next=0;
  if(current)stop();
  updateLabel();
  schedule();
 };
 const visibility=new IntersectionObserver(entries=>{
  for(const entry of entries)ratios[buttons.indexOf(entry.target)]=entry.intersectionRatio;
  if(active&&ratios[active.index]<.06){next=(active.index+1)%buttons.length;stopFrames()}
  if(ratios.every(value=>value<.06)){next=0;clearTimeout(timer);return}
  run();
 },{threshold:[0,.06,.2,.5],rootMargin:'-80px 0px 0px 0px'});
 const near=new IntersectionObserver(entries=>{
  if(enabled)for(const e of entries)if(e.isIntersecting)warm(buttons.indexOf(e.target));
 },{rootMargin:'650px 0px'});
 buttons.forEach(button=>{near.observe(button);visibility.observe(button)});
 document.addEventListener('close',()=>schedule(0),true);
 window.addEventListener('pageshow',()=>schedule(0));
 const preferenceChanged=()=>{if(reduced.matches)pause()};
 if(reduced.addEventListener)reduced.addEventListener('change',preferenceChanged);
 else reduced.addListener?.(preferenceChanged);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){clearTimeout(timer);stopFrames();next=0}
  else schedule();
 });
 return {suspend:stopFrames,has:button=>buttons.includes(button)};
}
showroom=document.querySelector('#home-profiles')?setupShowroom(document.querySelector('#home-profiles')):null;

const observer=new IntersectionObserver(entries=>{
 if(entries.some(entry=>entry.target===current?.host&&!entry.isIntersecting))stop();
});
for(const button of document.querySelectorAll('button[data-profile-film]')){
 observer.observe(button);
 button.addEventListener('pointerenter',e=>{
  if(showroom?.has(button))return;
  if(e.pointerType==='mouse'&&!reduced.matches&&!document.querySelector('dialog[open]'))play(button,button.dataset.profileFilm);
 });
 button.addEventListener('pointerleave',()=>{if(current?.host===button)stop()});
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-passport-profile]')?.querySelector('[data-profile-film]');
 const modal=document.querySelector('dialog.paDialog[open]');
 if(!button||!modal)return;
 if(showroom?.has(button))showroom.suspend();
 stop();
 const host=modal.querySelector('.grScene');
 const control=modal.querySelector('.paPlay');
 const start=()=>play(host,button.dataset.profileFilm,control);
 control.onclick=()=>current?.host===host?stop():start();
 modal.addEventListener('close',()=>{if(current?.host===host)stop()},{once:true});
 if(e.pointerType==='touch'&&e.target.closest('button')===button&&!reduced.matches)start();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
