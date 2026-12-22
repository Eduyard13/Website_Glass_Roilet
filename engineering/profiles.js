// The shared detail handler opens the annotated dialog before the click reaches document.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let current,showroom;
function stop(error=false,reason='interrupt'){
 if(!current)return;
 const {host,film,control,label,complete}=current;
 current=null;
 delete host.dataset.profilePlaying;
 film.pause();
 film.remove();
 film.removeAttribute('src');
 film.load();
 if(control)control.textContent=error?'↻　Повторить':label;
 complete?.(error?'error':reason);
}
function play(host,src,control,complete){
 stop();
 const film=document.createElement('video');
 film.muted=true;
 film.defaultMuted=true;
 film.playsInline=true;
 film.setAttribute('playsinline','');
 film.setAttribute('aria-hidden','true');
 current={host,film,control,label:control?.textContent,complete};
 if(control)control.textContent='Ⅱ　Остановить';
 film.onplaying=()=>{
  if(current?.film===film){
   host.append(film);
   if(complete)host.dataset.profilePlaying='true';
  }
 };
 film.onended=()=>{if(current?.film===film)stop(false,'ended')};
 film.onerror=()=>{if(current?.film===film)stop(true)};
 film.src=src;
 film.play().catch(film.onerror);
}

// Homepage only: one muted film at a time, in DOM order. On narrow screens
// the second waits until its image is visible instead of playing below the fold.
function setupShowroom(root){
 const buttons=[...root.querySelectorAll('button[data-profile-film]')];
 const toggle=root.querySelector('[data-profile-autoplay]');
 if(!buttons.length||!toggle)return null;
 const ratios=buttons.map(()=>0);
 let next=0,enabled=!reduced.matches,timer;
 const owns=button=>buttons.includes(button)&&enabled&&next<buttons.length;
 function updateLabel(){
  toggle.textContent=next>=buttons.length?'↻ Повторить автопоказ':enabled?'Ⅱ Остановить автопоказ':'▶ Запустить автопоказ';
 }
 function schedule(){
  clearTimeout(timer);
  timer=setTimeout(run,180);
 }
 function run(){
  if(!enabled||next>=buttons.length||current||document.hidden||document.querySelector('dialog[open]'))return;
  // A fast mobile scroll should never force the visitor back to an already passed card.
  // Normal desktop viewing runs both films left-to-right without a restart.
  if(ratios[next]<.4&&ratios[next+1]>=.4&&buttons[next].getBoundingClientRect().bottom<=90)next++;
  if(ratios[next]<.4)return;
  const index=next,button=buttons[index];
  play(button,button.dataset.profileFilm,null,reason=>{
   if(reason==='ended'||reason==='error')next=index+1;
   else if(reason==='out'&&ratios[index+1]>=.4&&button.getBoundingClientRect().bottom<=90)next=index+1;
   updateLabel();
   schedule();
  });
 }
 function pause(){
  enabled=false;
  clearTimeout(timer);
  if(current?.complete)stop();
  updateLabel();
 }
 toggle.hidden=false;
 updateLabel();
 toggle.onclick=()=>{
  if(enabled&&next<buttons.length){pause();return}
  if(next>=buttons.length)next=0;
  enabled=true;
  updateLabel();
  schedule();
 };
 const visibility=new IntersectionObserver(entries=>{
  for(const entry of entries)ratios[buttons.indexOf(entry.target)]=entry.intersectionRatio;
  if(current?.complete&&ratios[buttons.indexOf(current.host)]<.15)stop(false,'out');
  schedule();
 },{threshold:[0,.15,.4],rootMargin:'-80px 0px 0px 0px'});
 buttons.forEach(button=>visibility.observe(button));
 reduced.addEventListener('change',()=>{if(reduced.matches)pause()});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&current?.complete)stop(false,'out');
  if(!document.hidden)schedule();
 });
 return {owns,pause,has:button=>buttons.includes(button)};
}
showroom=document.querySelector('#home-profiles')?setupShowroom(document.querySelector('#home-profiles')):null;

const observer=new IntersectionObserver(entries=>{
 if(!current?.complete&&entries.some(entry=>entry.target===current?.host&&!entry.isIntersecting))stop();
});
for(const button of document.querySelectorAll('button[data-profile-film]')){
 observer.observe(button);
 button.addEventListener('pointerenter',e=>{
  if(showroom?.owns(button))return;
  if(e.pointerType==='mouse'&&!reduced.matches&&!document.querySelector('dialog[open]'))play(button,button.dataset.profileFilm);
 });
 button.addEventListener('pointerleave',()=>{if(current?.host===button&&!current.complete)stop()});
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-passport-profile]')?.querySelector('[data-profile-film]');
 const modal=document.querySelector('dialog.paDialog[open]');
 if(!button||!modal)return;
 if(showroom?.has(button))showroom.pause();
 stop();
 const host=modal.querySelector('.grScene');
 const control=modal.querySelector('.paPlay');
 const start=()=>play(host,button.dataset.profileFilm,control);
 control.onclick=()=>current?.host===host?stop():start();
 modal.addEventListener('close',()=>{if(current?.host===host)stop()},{once:true});
 if(e.pointerType==='touch'&&e.target.closest('button')===button&&!reduced.matches)start();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!current?.complete)stop()});
