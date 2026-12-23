const $=s=>document.querySelector('.gr '+s), all=s=>[...document.querySelectorAll('.gr '+s)]
const data=JSON.parse($('#grData').textContent),hero=$('.grHero video'),dialog=$('#grViewer'),stage=$('.grStage'),actions=$('.grActions'),links=$('.grLinks'),grid=$('.grGrid')
const find=id=>data.find(x=>x.id===Number(id))
let active=data, item, frame=0, slide=0, resume=false, rotation=0
function play(v){v.play().catch(()=>{})}
function add(parent,label,fn,href){
 const el=document.createElement(href?'a':'button');el.textContent=label
 if(href)el.href=href
 if(fn)el.onclick=fn
 parent.append(el);return el
}
if(hero){
 const sync=()=>{$('[data-pause]').textContent=hero.paused?'Продолжить':'Пауза'}
 hero.onpause=hero.onplay=sync
 hero.ontimeupdate=()=>$('.grHero progress').value=hero.currentTime/hero.duration||0
 $('[data-pause]').onclick=()=>hero.paused?play(hero):hero.pause()
 $('[data-sound]').onclick=e=>{hero.muted=!hero.muted;e.currentTarget.textContent=hero.muted?'Включить звук':'Выключить звук'}
 const change=d=>{slide=(slide+d+3)%3;const x=find([2,13,1][slide]);hero.poster=x.cover;hero.src=x.src;play(hero)}
 $('[data-next]').onclick=()=>change(1);$('[data-prev]').onclick=()=>change(-1)
 $('[data-watch]').onclick=()=>openItem(find([2,13,1][slide]))
 // Start the hero immediately, muted and inline, without a visitor gesture.
 // Keep the Pause and Enable sound controls available throughout playback.
 hero.defaultMuted=true;hero.muted=true;hero.playsInline=true;hero.autoplay=true
 hero.play().then(sync,sync)
 sync()
}else $('[data-layout]').onclick=e=>{
 const b=e.currentTarget,even=grid.classList.toggle('even');b.textContent=even?'◫　Коллекция':'⊞　Сетка';b.setAttribute('aria-pressed',even)
}
function arrange(){
 let n=0
 for(const b of grid.children){
 b.hidden=!active.includes(find(b.dataset.item))
 b.classList.toggle('wide',!b.hidden&&n++%7===0)
 }
 $('sup').textContent=active.length
}
arrange()
all('[data-filter]').forEach(b=>b.onclick=()=>{
 active=data.filter(x=>b.dataset.filter==='0'||x.kind===b.textContent||b.textContent==='С комплектацией'&&x.info)
 all('[data-filter]').forEach(t=>t.setAttribute('aria-pressed',t===b));arrange()
})
all('[data-item]').forEach(b=>{
 const x=find(b.dataset.item)
 let peek,timer
 function stop(){clearTimeout(timer);if(peek){peek.remove();peek=null}}
 b.onpointerenter=e=>{
 if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 timer=setTimeout(()=>{
 if(!hero&&!x.urls[1])return
 peek=document.createElement(hero?'video':'img');peek.className='grPeek'
 if(hero){peek.muted=true;peek.playsInline=true;peek.loop=true;peek.onplaying=()=>peek?.classList.add('ready')}
 else peek.onload=()=>peek?.classList.add('ready')
 peek.src=hero?x.src:x.urls[1];b.prepend(peek);if(hero)play(peek)
 },300)}
 b.onpointerleave=stop;b.onclick=()=>{stop();openItem(x)}
})
function openItem(x){
 if(!dialog.open){resume=hero&&!hero.paused;hero?.pause();dialog.showModal()}
 if(!active.includes(x)){$('[data-filter="0"]').click()}
 item=x;frame=0;render()
}
function move(d,album=false){
 if(!hero&&!album&&item.urls[frame+d]){frame+=d;render();return}
 openItem(active[(active.indexOf(item)+d+active.length)%active.length])
}
// Keep the fitted photo centered, then pan the enlarged image within its actual bounds.
let panX=0,panY=0,drag=null,dragged=false
function panPhoto(x,y){
 const img=stage.querySelector('img')
 if(!img?.naturalWidth)return
 const w=stage.clientWidth,h=stage.clientHeight,fit=Math.min(w/img.naturalWidth,h/img.naturalHeight)
 const maxX=Math.max(0,img.naturalWidth*fit-w/2),maxY=Math.max(0,img.naturalHeight*fit-h/2)
 panX=Math.max(-maxX,Math.min(maxX,x));panY=Math.max(-maxY,Math.min(maxY,y))
 img.style.setProperty('--pan-x',panX+'px');img.style.setProperty('--pan-y',panY+'px')
}
function resetPan(){panX=panY=0;drag=null;dragged=false;stage.classList.remove('dragging');panPhoto(0,0)}
stage.addEventListener('pointerdown',e=>{
 if(!stage.classList.contains('zoom')||!e.isPrimary||e.button!==0)return
 dragged=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,panX,panY}
 stage.setPointerCapture(e.pointerId)
})
stage.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!dragged&&Math.hypot(dx,dy)<5)return
 dragged=true;stage.classList.add('dragging');panPhoto(drag.panX+dx,drag.panY+dy)
})
function endDrag(e){if(drag?.id===e.pointerId){drag=null;stage.classList.remove('dragging')}}
for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,endDrag)
stage.addEventListener('wheel',e=>{
 if(!stage.classList.contains('zoom'))return
 e.preventDefault();panPhoto(panX-e.deltaX,panY-e.deltaY)
},{passive:false})

// A dialog itself cannot enter the Fullscreen API. Fullscreen the video stage instead,
// with a clearly visible exit button and an in-viewport fallback when the browser refuses.
let nativeFull=false,fullButton=null,fullExit=null
function fullscreenElement(){return document.fullscreenElement||document.webkitFullscreenElement}
function sizeVideo(){
 const v=stage.querySelector('video');if(!v)return
 const swap=rotation%180!==0
 v.style.transform='rotate('+rotation+'deg)'
 v.style.width=swap?stage.clientHeight+'px':'100%'
 v.style.height=swap?stage.clientWidth+'px':'100%'
}
function setFull(on){
 dialog.classList.toggle('grFullscreen',on)
 const v=stage.querySelector('video');if(v)v.controls=on
 if(fullExit)fullExit.hidden=!on
 if(fullButton)fullButton.setAttribute('aria-pressed',String(on))
 sizeVideo()
}
function restoreFull(){
 const wasFull=dialog.classList.contains('grFullscreen');nativeFull=false;setFull(false)
 if(wasFull&&dialog.open)fullButton?.focus({preventScroll:true})
}
function syncFull(){
 const f=fullscreenElement()
 if(f&&(f===stage||stage.contains(f))){nativeFull=true;setFull(true)}
 else if(nativeFull)restoreFull()
}
document.addEventListener('fullscreenchange',syncFull)
document.addEventListener('webkitfullscreenchange',syncFull)
async function enterFull(v){
 setFull(true)
 try{
  if(stage.requestFullscreen&&document.fullscreenEnabled!==false){await stage.requestFullscreen();syncFull()}
  else if(stage.webkitRequestFullscreen){stage.webkitRequestFullscreen()}
  else if(v.webkitEnterFullscreen){v.webkitEnterFullscreen()}
 }catch{ /* The expanded viewport remains available even if native fullscreen is blocked. */ }
}
async function leaveFull(){
 const v=stage.querySelector('video')
 try{
  const f=fullscreenElement()
  if(f&&(f===stage||stage.contains(f))){
   if(document.exitFullscreen)await document.exitFullscreen()
   else document.webkitExitFullscreen?.()
  }else if(v?.webkitDisplayingFullscreen)v.webkitExitFullscreen?.()
 }catch{ /* Return to the visible viewer if the browser blocks programmatic exit. */ }finally{restoreFull()}
}
new ResizeObserver(()=>{
 if(stage.classList.contains('zoom'))panPhoto(panX,panY)
 else sizeVideo()
}).observe(stage)
function render(){
 restoreFull();stage.replaceChildren();actions.replaceChildren();links.replaceChildren();stage.classList.remove('zoom');resetPan();fullButton=fullExit=null;stage.onclick=null
 $('.grBar strong').textContent=item.name+(hero?'':'　'+(frame+1)+'\u00a0/\u00a0'+item.urls.length)
 if(hero){
 const v=document.createElement('video');v.src=item.src;v.poster=item.cover;v.playsInline=true;stage.append(v);rotation=0
 const pause=add(actions,'Смотреть',()=>v.paused?play(v):v.pause())
 v.onclick=()=>{if(!dialog.classList.contains('grFullscreen'))pause.onclick()};v.onplay=()=>pause.textContent='Пауза';v.onpause=()=>pause.textContent='Смотреть'
 const range=(label,max,value,fn)=>{
 const el=document.createElement('input');el.type='range';el.setAttribute('aria-label',label);el.min=0;el.max=max;el.step=.01;el.value=value;el.oninput=()=>fn(+el.value);actions.append(el);return el}
 const seek=range('Позиция',item.d,0,t=>v.currentTime=t);seek.className='seek';v.ontimeupdate=()=>seek.value=v.currentTime
 const mute=add(actions,'Без звука',()=>{v.muted=!v.muted;mute.textContent=v.muted?'Включить звук':'Без звука'})
 range('Громкость',1,1,n=>v.volume=n)
 add(actions,'Повернуть',()=>{rotation+=90;sizeVideo()})
 fullButton=add(actions,'На весь экран',()=>enterFull(v));fullButton.setAttribute('aria-pressed','false')
 fullExit=add(stage,'Выйти из полноэкранного режима ×',leaveFull);fullExit.className='grFullExit';fullExit.hidden=true
 v.addEventListener('webkitbeginfullscreen',()=>{nativeFull=true;setFull(true)})
 v.addEventListener('webkitendfullscreen',restoreFull)
 if(item.album!=null)add(links,'Фото объекта ↗',null,'photos.html?album='+item.album)
 add(links,'О конструкции ↗',null,item.kind==='Классические рольставни'?'standard.html':'glass.html')
 play(v)
 }else{
 const img=new Image();img.src=item.urls[frame];img.alt=item.name;img.draggable=false;stage.append(img)
 const zoom=add(links,'Увеличить',()=>{
  const on=stage.classList.toggle('zoom');resetPan()
  zoom.textContent=on?'Уменьшить':'Увеличить';zoom.setAttribute('aria-pressed',String(on))
 });zoom.setAttribute('aria-pressed','false')
 stage.onclick=e=>{if(dragged){dragged=false;return}if(e.target===img||stage.classList.contains('zoom'))zoom.onclick()}
 item.urls.forEach((url,i)=>{const b=add(actions,'',()=>{frame=i;render()});const thumb=new Image();thumb.src=url;thumb.alt='Фото '+(i+1);b.append(thumb);b.setAttribute('aria-pressed',i===frame)})
 if(item.movie!=null)add(links,'Смотреть видео ↗',null,'videos.html?film='+item.movie)
 if(item.info)add(links,item.info+' ↗',null,'project-'+item.caseId+'.html')
 add(links,'Следующий объект →',()=>move(1,true))
 }
 add(links,'Хочу похожий проект',()=>{dialog.close();const b=$('.grFoot button');b.dataset.request='Хочу похожий проект\n'+item.name;b.click();b.dataset.request='Обсудить проект'})
}
$('[data-exit]').onclick=()=>dialog.close()
$('[data-back]').onclick=()=>move(-1);$('[data-forward]').onclick=()=>move(1)
dialog.onclose=()=>{if(dialog.classList.contains('grFullscreen'))leaveFull();stage.replaceChildren();resetPan();if(resume)play(hero)}
dialog.addEventListener('cancel',e=>{if(dialog.classList.contains('grFullscreen')){e.preventDefault();leaveFull()}})
dialog.onkeydown=e=>{
 if(dialog.classList.contains('grFullscreen')||e.target.tagName==='INPUT')return
 if(stage.classList.contains('zoom')&&['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)){
  e.preventDefault();panPhoto(panX+(e.key==='ArrowLeft'?60:e.key==='ArrowRight'?-60:0),panY+(e.key==='ArrowUp'?60:e.key==='ArrowDown'?-60:0));return
 }
 if(['ArrowRight','ArrowLeft'].includes(e.key))move(e.key==='ArrowRight'?1:-1)
}
let start
stage.ontouchstart=e=>start=e.touches[0]
stage.ontouchend=e=>{const t=e.changedTouches[0],dx=t.clientX-start.clientX;if(!dialog.classList.contains('grFullscreen')&&!stage.classList.contains('zoom')&&Math.abs(dx)>Math.max(55,Math.abs(t.clientY-start.clientY)))move(dx<0?1:-1)}
const id=new URLSearchParams(location.search).get(hero?'film':'album')
if(id!==null&&find(id))openItem(find(id))
