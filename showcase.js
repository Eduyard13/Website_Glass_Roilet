const root=document.querySelector('.showcase')
const $=s=>root.querySelector(s)
const cards=[...root.querySelectorAll('.albums button')]
const modal=$('#viewer'), photo=$('#large'), thumbs=$('#thumbs')
let current,slide,series
function show(i){
 slide=(i+series.length)%series.length
 photo.src='v3.1/'+series[slide]
 photo.alt=current.dataset.name+' — фото '+(slide+1)
 $('#count').textContent=(slide+1)+' / '+series.length
 thumbs.querySelectorAll('button').forEach((el,k)=>el.setAttribute('aria-pressed',k===slide))
}
function openObject(el){
 current=el
 $('#spec').hidden=!el.dataset.case
 if(el.dataset.case)$('#spec').href='project-'+el.dataset.case+'.html'
 series=el.dataset.pics.split(',')
 $('#objectTitle').textContent=el.dataset.name
 $('#similar').dataset.request='Похожий проект — '+el.dataset.name
 thumbs.innerHTML=series.map((f,i)=>`<button aria-label="Ракурс ${i+1}"><img src="v3.1/${f}" alt=""></button>`).join('')
 ;[...thumbs.children].forEach((b,i)=>b.onclick=()=>show(i))
 modal.classList.toggle('single',series.length===1)
 show(0)
 if(!modal.open)modal.showModal()
}
root.querySelectorAll('[data-pics]').forEach(b=>b.onclick=()=>openObject(b))
$('#exit').onclick=()=>modal.close()
$('#similar').onclick=()=>modal.close()
function step(d){
 if(slide+d>=0 && slide+d<series.length)return show(slide+d)
 const set=current.closest('.picks')?[...root.querySelectorAll('.picks button')]:cards.filter(b=>!b.hidden)
 openObject(set[(set.indexOf(current)+d+set.length)%set.length])
 if(d<0)show(series.length-1)
}
$('#back').onclick=()=>step(-1)
$('#forward').onclick=()=>step(1)
modal.onkeydown=e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}
let start
photo.ontouchstart=e=>start=e.touches[0].clientX
photo.ontouchend=e=>{const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>55)step(dx<0?1:-1)}
const filters=[...root.querySelectorAll('.kinds button')]
filters.forEach((b,i)=>b.onclick=()=>{
 filters.forEach(x=>x.setAttribute('aria-pressed',x===b))
 cards.forEach(c=>c.hidden=i===1?!c.dataset.case:i>1&&c.dataset.kind!==b.textContent)
})
function gallery(){
 const video=location.hash==='#video'
 $('#video').hidden=!video
 $('#photos').hidden=video
 root.querySelectorAll('.portals a').forEach(a=>a.setAttribute('aria-current',a.hash===(video?'#video':'#photos')))
 if(['#video','#photos'].includes(location.hash))requestAnimationFrame(()=>$(location.hash).scrollIntoView({behavior:'instant'}))
 if(!video)root.querySelectorAll('.film iframe').forEach(f=>f.replaceWith(originals.get(f.parentNode).cloneNode(true)))
}
const originals=new Map([...root.querySelectorAll('.film')].map(f=>[f,f.querySelector('.video')]))
window.addEventListener('hashchange',gallery)
gallery()
const rail=$('#video .grid')
rail.insertAdjacentHTML('beforebegin','<div class="railnav"><button aria-label="Предыдущие видео">←</button><output></output><button aria-label="Следующие видео">→</button></div>')
function range(){
 if(!rail.clientWidth)return
 const clips=[...rail.children],step=clips[1].offsetLeft-clips[0].offsetLeft
 const first=Math.round(rail.scrollLeft/step)+1
 const last=Math.min(clips.length,first+Math.round(rail.clientWidth/step)-1)
 $('.railnav output').value=first===last?first+' / '+clips.length:first+' – '+last+' / '+clips.length
}
rail.onscroll=range
new ResizeObserver(range).observe(rail)
root.querySelectorAll('.railnav button').forEach((b,i)=>b.onclick=()=>{
 const dx=rail.children[1].offsetLeft-rail.children[0].offsetLeft
 const end=rail.scrollWidth-rail.clientWidth
 rail.scrollTo({left:i?(rail.scrollLeft>=end-2?0:rail.scrollLeft+dx):(rail.scrollLeft<2?end:rail.scrollLeft-dx),behavior:'smooth'})
})
