import fs from 'node:fs'
import {createHash} from 'node:crypto'
const labels=['Террасы','Веранды','Беседки и павильоны','Загородные дома','Монтаж','Крыльца','Навесы']
const story=[[1,"",25],[0,"Прозрачные рольставни на террасе зимой"],[1,"",2],[0,"",13],[3,"Работа рольставней в проёме загородного дома зимой"],[4,"Монтаж рольставней в проёме дома"],[1,"Прозрачные рольставни на веранде с перекрёстными перилами · ракурс 1"],[3,"Прозрачные рольставни на фасаде загородного дома"],[2,"",14],[1,"",22],[1,"",11],[5,"Прозрачные рольставни у входа на веранду"],[1,"Прозрачные рольставни в проёмах веранды зимой"],[1,"",18],null,[4,"Монтаж роллетной конструкции"],[1,"Прозрачные рольставни на веранде с перекрёстными перилами · ракурс 2"],[5,"общий план",12],[0,"Прозрачные рольставни на террасе дома"],[5,"второй ракурс",12],[1,"",33],[0,"Прозрачные рольставни в проёмах террасы между колоннами"],[3,"Прозрачные рольставни в широких проёмах загородной постройки"],[0,"",32],null,[2,"Прозрачные рольставни в проёмах отдельно стоящей постройки вечером"],[0,"Прозрачные рольставни на освещённой террасе"],null,[0,"Прозрачные рольставни на террасе, вид изнутри"],[4,"Монтаж прозрачных рольставней в проёме"],[0,"Прозрачные рольставни на террасе с отдельными секциями"],[2,"Прозрачные рольставни для беседки в вечернее время"],[1,"Прозрачные рольставни на веранде с перекрёстными перилами · ракурс 3"],[1,"Прозрачные рольставни в угловых проёмах веранды"],[6,"вид изнутри",5]]
export function gallery(albums,categories,kinds,projects){
 fs.mkdirSync('dist/cinema',{recursive:true})
 const media=JSON.parse(fs.readFileSync('data/film-media.json'))
 for(const [name,{sha256,parts}] of Object.entries(media)){
  const content=parts?Buffer.concat(parts.map(part=>fs.readFileSync('cinema/'+part))):fs.readFileSync('cinema/'+name)
  if(createHash('sha256').update(content).digest('hex')!==sha256)throw Error('Cinema integrity: '+name)
  fs.writeFileSync('dist/cinema/'+name,content)
 }
 for(const f of ['collection.css','collection.js'])fs.copyFileSync(f,'dist/'+f)
 const movies=JSON.parse(fs.readFileSync('data/films.json')).map(([id,d,w,h])=>{
 const [k,caption,album]=story[id],base='cinema/'+id
 const name=album==null?caption:albums[album].name+(caption?' · '+caption:'');
 return {id,d,name,album,kind:labels[k],src:base+'.mp4',cover:base+'.webp',portrait:w<h,time:Math.floor(Math.ceil(d)/60)+':'+String(Math.ceil(d)%60).padStart(2,'0')}
 })
 const photos=albums.map(({name,pics,caseId},id)=>{
 const project=projects[caseId],urls=pics.map(f=>f.startsWith('../')?f.slice(3):'v3.1/'+f)
 return {id,name,caseId,kind:kinds[categories.findIndex(a=>a.includes(id+1))],cover:project?urls[0]:'v3.1/s-'+pics[0],urls,pics,info:project?[project.quantity+' шт.',project.tint,project.control].join(' · '):'',movie:movies.find(m=>m.album===id)?.id}
 })
 return function render(film){
 const list=film?movies:photos, picks=film?[2,13,1]:[2,14,20,11,7]
 const card=(item,featured=false)=>{
 const {id,kind,name,cover,time,info,portrait,urls}=item
 return `<button class="grTile ${portrait?'tall':''}" data-item="${id}" ${film||featured?'':`data-pics="${item.pics.join(',')}" data-case="${item.caseId??''}"`}>
 <img loading="lazy" src="${cover}" alt="">
 <em>${time||urls.length+' фото'}</em><i aria-hidden="true">${film?'▷':'↗'}</i>
 <span><small>${kind}</small><strong>${name}</strong>${info?'<b>'+info+'</b>':''}</span></button>`
 }
 return `<link rel="stylesheet" href="collection.css?v=6"><div class="gr ${film?'cin':'art'}">
 <div class="grHero">${film?'<video playsinline muted autoplay loop poster="cinema/2.webp" src="cinema/2.mp4"></video>':'<img src="v3.1/06-1.webp" alt="Панорамная терраса в сумерках">'}
 <div><small>GLASS ROLLET　 /　 ${film?'Видеогалерея':'Фотогалерея'}</small>
 <h1>${film?'Архитектура<br>в движении':'Пространства, в которых хочется жить'}</h1>
 <p>${film?'Посмотрите, как меняется вид с террасы, когда опускаются рольставни. Снято на наших объектах.':'От уютных загородных беседок до просторных панорамных террас. '+photos.length+' объекта в Москве и области.'}</p>
 ${film?'<button class="grBtn" data-watch>▷　Смотреть видео</button>':'<a class="grBtn" href="videos.html">Видеогалерея ↗</a>'}
 <a href="${film?'videos':'photos'}.html#collection">Смотреть коллекцию ↓</a></div>
 ${film?'<aside><button data-pause>Пауза</button><button data-sound>Включить звук</button><button data-prev aria-label="Предыдущий ролик">←</button><button data-next aria-label="Следующий ролик">→</button></aside><progress max="1" value="0"></progress>':''}</div>
 <div class="grWrap"><small>01　 /　 Избранное</small><h2>${film?'Три истории':'Выбор редакции'}</h2>
 <div class="grPicks">${picks.map(id=>card(list.find(x=>x.id===id),true)).join('')}</div></div>
 <div id="collection" class="grWrap"><small>02　 /　 Портфолио</small><h2>${film?'Видеогалерея':'Фотогалерея'} <sup>${list.length}</sup></h2>
 <div class="grTools">${[film?'Все видео':'Все объекты',...film?[]:['С комплектацией'],...new Set(list.map(x=>x.kind))].map((k,i)=>`<button data-filter="${i}" aria-pressed="${!i}">${k}</button>`).join('')}${film?'':'<button data-layout aria-pressed="false">⊞　Сетка</button>'}</div>
 <div class="grGrid">${list.map(x=>card(x)).join('')}</div></div>
 <div class="grFoot grWrap"><small>Glass Rollet　 /　 Ваш проект</small><h2>Вдохновились одним из проектов?</h2><p>Подберём конструкцию, цвет и комплектацию специально для вашего пространства.</p><button class="grBtn" data-request="Обсудить проект">Обсудить проект ↗</button><a href="configurator.html">Настроить в 3D ↗</a></div>
 <dialog id="grViewer"><div class="grBar"><button data-back aria-label="Назад">←</button><strong></strong><button data-forward aria-label="Вперёд">→</button><button data-exit aria-label="Закрыть">×</button></div><div class="grStage"></div><div class="grBar grActions"></div><div class="grBar grLinks"></div></dialog>
 <script type="application/json" id="grData">${JSON.stringify(list)}</script></div><script type="module" src="collection.js?v=2"></script>`
 }
}
