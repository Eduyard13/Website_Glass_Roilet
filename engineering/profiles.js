// The shared detail handler opens the annotated dialog before the click reaches document.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let current;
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
  if(current?.film===film&&!film.isConnected)host.append(film)
 };
 film.onended=()=>{if(current?.film===film)stop()};
 film.onerror=()=>{if(current?.film===film)stop(true)};
 if(control&&host.closest('dialog'))host.append(film);
 film.src=src;
 film.play().catch(film.onerror);
}

const observer=new IntersectionObserver(entries=>{
 if(entries.some(entry=>entry.target===current?.host&&!entry.isIntersecting))stop();
});
for(const button of document.querySelectorAll('button[data-profile-film]')){
 if(button.closest('#home-profiles')){
  const icon=document.createElement('span');
  icon.className='paInlinePlay';
  icon.setAttribute('aria-hidden','true');
  icon.innerHTML='<svg width="26" height="26" viewBox="0 0 26 26"><path fill="currentColor" d="M7 3L24 13 7 23Z"/></svg>';
  button.append(icon);
  button.setAttribute('aria-label','Открыть и воспроизвести — '+button.closest('[data-passport-profile]').querySelector('.grPartTitle').textContent);
  continue;
 }
 observer.observe(button);
 button.addEventListener('pointerenter',e=>{
  if(e.pointerType==='mouse'&&!reduced.matches&&!document.querySelector('dialog[open]'))play(button,button.dataset.profileFilm);
 });
 button.addEventListener('pointerleave',()=>{if(current?.host===button)stop()});
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-passport-profile]')?.querySelector('[data-profile-film]');
 const modal=document.querySelector('dialog.paDialog[open]');
 if(!button||!modal)return;

 stop();
 const host=modal.querySelector('.grScene');
 const control=modal.querySelector('.paPlay');
 const start=()=>play(host,button.dataset.profileFilm,control);
 control.onclick=()=>current?.host===host?stop():start();
 modal.addEventListener('close',()=>{if(current?.host===host)stop()},{once:true});
 if(button.closest('#home-profiles')){
  control.textContent='▶　Повторить показ';
  start();
 }else if(e.pointerType==='touch'&&e.target.closest('button')===button&&!reduced.matches)start();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
