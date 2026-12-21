import fs from 'node:fs'
import {createHash} from 'node:crypto'
const labels=['Террасы','Веранды','Беседки и павильоны','Загородные дома','Классические рольставни','Крыльца']
const story=[
[1,'Каменные колонны и тёмный профиль'],[0,'Терраса в снегу'],[1,'Прозрачные рольставни для веранды в загородном доме',2],[0,'Садовая терраса под деревьями',13],[3,'Зимний двор'],[3,'Дом с балконом зимой'],[1,'Веранда у берёз'],[3,'Дом с высокой крышей'],[2,'Павильон с широким свесом',14],[1,'Веранда с белыми направляющими'],[1,'Веранда в белом профиле',11],[0,'Деревянная терраса крупным планом'],[1,'Вид изнутри на зимний сад'],[1,'Веранда с полосатыми перилами',18],null,[4,'Дневник монтажа'],[1,'За живой изгородью'],[5,'Прозрачные рольставни на крыльце · общий план',12],[0,'Угловая секция в саду'],[5,'Прозрачные рольставни на крыльце · второй ракурс',12],[1,'Веранда с деревянными перилами',33],[0,'Терраса с кирпичными опорами'],[3,'Прозрачные рольставни на фасаде'],[0,'Цветы под прозрачной кровлей',32],null,[0,'Свет на террасе после заката'],[0,'Ночная подсветка'],null,[0,'Вид на сад через полотно'],[1,'Прозрачные рольставни в вечернем свете'],[0,'Терраса под скатной крышей'],[2,'Павильон в сумерках'],[1,'Веранда с перекрёстными перилами'],[3,'Дом с открытым балконом'],[2,'Прозрачные рольставни под навесом']]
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
 const [k,name,album]=story[id],base='cinema/'+id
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
 return `<link rel="stylesheet" href="collection.css"><div class="gr ${film?'cin':'art'}">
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
 <script type="application/json" id="grData">${JSON.stringify(list)}</script></div><script type="module" src="collection.js"></script>`
 }
}
