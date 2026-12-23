const buttons=document.querySelectorAll('.siPlay');
let current;
function stop(retry=false){
 if(!current)return;
 const {button,video,label}=current;
 current=null;
 video.pause();
 video.remove();
 video.removeAttribute('src');
 video.load();
 button.querySelector('span').textContent='';
 button.setAttribute('aria-label',retry?label.replace('Принцип работы','Повторить'):label);
}
const observer=new IntersectionObserver(entries=>{
 if(entries.some(entry=>entry.target===current?.button&&!entry.isIntersecting))stop();
});
for(const button of buttons){
 button.dataset.playLabel=button.getAttribute('aria-label');
 observer.observe(button);
 button.addEventListener('click',()=>{
  if(current?.button===button)return stop();
  stop();
  const video=document.createElement('video');
  const label=button.dataset.playLabel;
  const session=current={button,video,label};
  const badge=button.querySelector('span');
  const fail=()=>{if(current===session)stop(true)};
  video.muted=video.defaultMuted=true;
  video.playsInline=true;video.setAttribute('playsinline','');
  video.poster=button.querySelector('img')?.currentSrc||button.querySelector('img')?.src||'';
  video.setAttribute('aria-hidden','true');
  video.onplaying=()=>{if(current===session&&!video.isConnected)button.insertBefore(video,badge)};
  video.onended=()=>{if(current===session)stop()};
  video.onerror=fail;
  button.insertBefore(video,badge);
  video.src=button.dataset.film;
  badge.textContent='';
  button.setAttribute('aria-label',label.replace('Принцип работы','Остановить'));
  video.play().catch(fail);
 });
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')stop()});
