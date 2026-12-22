import fs from 'node:fs';
import {catalogQuoteConfig,renderCatalogCalculator} from './catalog-calculator.js';
import {referencePreview,pagesPreview} from './catalog-products.js';
import {contact} from './services-layout.js';
import {diagram} from './anatomy.js';
import {profileGrid} from './catalog-passport.js';
import {finishStudio,homeControlStudio} from './catalog-education.js';

const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const img=(src,alt,cls='')=>`<img class="${cls}" src="${src}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
const arrow='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" width="21" height="21" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>';
const btn=(href,label,cls='btn')=>`<a class="${cls}" href="${href}">${label} ${arrow}</a>`;
const request=(text,label,cls='')=>`<button type="button" class="${cls}" data-request="${esc(text)}">${label} ${arrow}</button>`;
const label=(n,t)=>`<small class="showroomEyebrow">GLASS ROLLET <span></span> ${n} / ${t}</small>`;
const heading=(n,t,h,desc='')=>`<div class="showroomHead">${label(n,t)}<h2>${h}</h2>${desc?`<p>${desc}</p>`:''}</div>`;

const productGroups=[
 ['shutters','01','Прозрачные рольставни','Вид на сад, свет и защита от непогоды. Для террас, веранд и беседок.','v3.1/03-1.webp','Смотреть прозрачные'],
 ['standard','02','Классические рольставни','Приватность и защита проёмов. Для окон, дверей, витрин и других задач.','images/catalog/na-okna-2.webp','Смотреть классические'],
];
const categories=[
 ['terrace','Террасы','Открытое пространство','v3.1/s-01-1.webp','home'],
 ['veranda','Веранды','Свет и комфорт','v3.1/s-12-1.webp','home'],
 ['gazebo','Беседки','Отдых в любую погоду','v3.1/s-09-1.webp','home'],
 ['windows','Окна','Приватность и защита','v3.1/s-31-1.webp','home'],
 ['doors','Двери','Защита входных проёмов','v3.1/s-35-1.webp','home'],
 ['shops','Магазины','Защита витрин и входов','images/catalog/v-magazin-1.webp','business'],
 ['cafe','Кафе и рестораны','Пространство для гостей','v3.1/cafe.webp','business'],
 ['rolling-doors','Рулонные ворота','Гаражи и въезды','images/catalog/rulonnye-vorota-1.webp','business'],
 ['parking-cabinets','Шкафы в паркинг','Организация хранения','images/catalog/rolletnye-shkafy-1.webp','business'],
];
const systems=()=>`<section class="showroomSection" id="home-collections">${heading('01','Коллекции','Два характера. Один стандарт качества.','Выберите привычную приватность или открытый вид. Подберём конструкцию под архитектуру и задачу.')}<div class="showroomCollections">${productGroups.map(([route,num,title,copy,photo,action])=>`<a class="showroomCollection" href="${route}.html">${img(photo,title)}<div class="showroomCollectionCopy"><small>КОЛЛЕКЦИЯ ${num}</small><h3>${title}</h3><p>${copy}</p><strong>${action} ${arrow}</strong></div></a>`).join('')}</div>
 <div class="showroomCategoryHead"><h3>Решения для вашего объекта</h3><div class="showroomFilters" role="group" aria-label="Направление"><button type="button" data-home-filter="all" aria-pressed="true">Все</button><button type="button" data-home-filter="home" aria-pressed="false">Для дома</button><button type="button" data-home-filter="business" aria-pressed="false">Для бизнеса</button></div></div>
 <div class="showroomCategories">${categories.map(([route,title,copy,photo,group])=>`<a class="showroomCategory" data-home-category="${group}" href="${route}.html">${img(photo,title)}<div><h4>${title}</h4><p>${copy}</p>${arrow}</div></a>`).join('')}</div>${btn('catalog.html','Весь каталог','btn line')}</section>`;

const studio=()=>`<section class="showroomSection showroomStudio" id="home-studio">${heading('02','3D-студия','Попробуйте сами.','Поверните модель террасы, опустите полотно и сравните оттенки. Затем откройте полный конфигуратор для своего проекта.')}${studioSteps()}
 <div class="showroomStudioStage"><div class="showroomStudioPreview" data-home-studio-poster><div><small>ИНТЕРАКТИВНАЯ ВИЗУАЛИЗАЦИЯ</small><h3>Архитектура в движении</h3><p>Интерактивная модель запускается автоматически.</p><div class="showroomStudioLoading" role="status" data-home-studio-loading>Подготовка 3D-модели…</div><a href="configurator.html">Сразу в полный конфигуратор ${arrow}</a></div><img src="v3.1/arch0.webp" alt="Визуализация террасы с прозрачными рольставнями" loading="lazy"></div>
 <div data-home-studio-live hidden><div id="scene" data-mode="mini" data-home-studio><h3>Интерактивная модель террасы</h3><div id="tools"></div><div class="studio"><div id="view"></div><div id="parts"></div></div><div id="controls"></div></div><p data-home-studio-error hidden>Не удалось запустить 3D на этом устройстве. ${btn('configurator.html','Открыть конфигуратор')}</p></div></div>
 <div class="showroomStudioHints"><span>01 · Вращение 360°</span><span>02 · Подъём и опускание</span><span>03 · Оттенки полотна</span></div></section>`;

const studioSteps=()=>`<nav class="homeStudioSteps" aria-label="Интерактивный шоурум">${[['01','home-studio','Управляйте террасой'],['02','home-anatomy','Исследуйте конструкцию'],['03','home-configure','Создайте свой проект'],['04','home-profiles','Сравните профили'],['05','home-design','Выберите стиль']].map(([n,id,t])=>`<a href="index.html#${id}"><small>${n}</small><strong>${t}</strong>${arrow}</a>`).join('')}</nav>`;
const anatomy=()=>`<section class="homeShowcase homeShowcaseDark" id="home-anatomy"><div class="showroomSection"><div class="homeShowcaseHead"><small>GLASS ROLLET　/　02.1 · ИНЖЕНЕРИЯ В ДВИЖЕНИИ</small><h2>Откройте больше, чем видит глаз.</h2><p>Изучите устройство прозрачной рольставни. Нажмите на любую деталь или поднимите полотно сами.</p></div><div class="homeAnatomyCard">${diagram.replace('id="scene"','id="home-anatomy-scene"')}</div><div class="homeShowcaseActions"><a href="shutters.html#scene">Подробнее о прозрачных рольставнях ${arrow}</a><a href="index.html#home-configure">Спроектировать свои рольставни ${arrow}</a></div></div></section>`;
const design=()=>`<section class="showroomSection homeDesign" id="home-design">${heading('02.4','Студия выбора','Ваш стиль. Ваше управление.','Примерьте оттенок на фасаде и выберите, как вам удобнее открывать рольставни.')}
 <div class="catalogEducation homeShowcaseTabs" data-catalog-education="home" aria-label="Студия выбора"><div class="catalogEducationShell"><div class="catalogEducationTabs" role="tablist" aria-label="Настройка рольставней"><button type="button" role="tab" id="guide-tab-colour" aria-controls="guide-panel-colour" aria-selected="true" tabindex="0" data-guide-tab="colour"><small>01</small> Цвет и фактура</button><button type="button" role="tab" id="guide-tab-drive" aria-controls="guide-panel-drive" aria-selected="false" tabindex="-1" data-guide-tab="drive"><small>02</small> Управление в движении</button></div>
 <div class="catalogEducationPanel" role="tabpanel" id="guide-panel-colour" aria-labelledby="guide-tab-colour">${finishStudio(true)}<div class="homeShowcaseActions"><a href="standard.html#guide-tab-colour">Палитра классических рольставней ${arrow}</a><a href="index.html#home-configure">Перейти к своему проекту ${arrow}</a></div></div>
 <div class="catalogEducationPanel" role="tabpanel" id="guide-panel-drive" aria-labelledby="guide-tab-drive" hidden>${homeControlStudio()}</div></div></div></section>`;
const configure=()=>{
 const priced=pagesPreview||referencePreview;
 const cards=JSON.parse(fs.readFileSync('data/catalog-products.json','utf8')).find(x=>x.slug==='prozrachnye').cards;
 const types=[['glass','shutters','Прозрачные рольставни',cards],['metal','standard','Классические рольставни',null]];
 return `<section class="homeShowcase homeShowcaseDark" id="home-configure"><div class="showroomSection"><div class="homeShowcaseHead"><small>GLASS ROLLET　/　02.2 · DESIGN STUDIO</small><h2>Спроектируйте свои рольставни.</h2><p>Укажите размеры, поворачивайте конструкцию, сравнивайте комплектации и посмотрите, как она работает.</p></div>
 <div class="homeCalcSwitch" role="tablist" aria-label="Тип конструкции">${types.map(([key,,title],i)=>`<button role="tab" id="home-calc-tab-${key}" aria-controls="home-calc-panel-${key}" aria-selected="${i===0}" tabindex="${i===0?0:-1}" type="button" data-home-calc="${key}">${title}</button>`).join('')}</div>
 ${types.map(([key,route,title,items],i)=>`<div class="homeCalcPanel" id="home-calc-panel-${key}" role="tabpanel" aria-labelledby="home-calc-tab-${key}"${i===0?'':' hidden'}>${renderCatalogCalculator(route,title,catalogQuoteConfig(route,items,priced),'home-calc-'+key)}<div class="homeShowcaseActions"><a href="${route}.html#configurations">Смотреть готовые комплектации ${arrow}</a><a href="${route}.html#catalog-calculator">Открыть в каталоге ${arrow}</a><a href="index.html#home-profiles">Сравнить профили ${arrow}</a></div></div>`).join('')}
 </div></section>`;
};
const profiles=()=>`<section class="showroomSection homeProfiles" id="home-profiles">${heading('02.3','Инженерная точность','Точность в каждом миллиметре.','Сравните два профиля для рулонных ворот: посмотрите, как соединяются ламели, из чего состоит полотно и чем отличаются размеры сечений.')}
 <div class="homeProfilesPanel"><div class="homeProfilesHint"><div><small>GLASS ROLLET　/　PROFILE ARCHITECTURE</small><p>Демонстрация начинается автоматически и повторяется, пока модели на экране. Нажмите на модель, чтобы рассмотреть детали крупнее.</p></div><button type="button" class="homeProfileAuto" data-profile-autoplay hidden>Ⅱ Пауза</button></div>
 ${profileGrid(['gate55','gate77'])}
 <p class="homeProfilesNote">Номинальные размеры профилей. Для конкретного проёма подберём совместимую конструкцию по размеру и нагрузке.</p>
 <div class="homeShowcaseActions"><a href="rolling-doors.html#profile-architecture">Подробнее о рулонных воротах ${arrow}</a><a href="index.html#home-design">Выбрать цвет и управление ${arrow}</a></div></div></section>`;
const quoteObject=[
 ['terrace','Терраса','terrace','standard'],['veranda','Веранда','veranda','standard'],['gazebo','Беседка','gazebo','standard'],['windows','Окна','shutters','windows'],['doors','Двери','shutters','doors'],['shops','Магазин / витрина','shutters','shops'],['cafe','Кафе / ресторан','cafe','business'],['business','Другой объект','shutters','business']
];
const option=(v,t)=>`<option value="${v}">${t}</option>`;
const quote=()=>{
 const model=catalogQuoteConfig('standard',null,pagesPreview||referencePreview);
 return `<section class="showroomSection showroomQuote" id="home-quote">${heading('03','Персональный расчёт','Сколько стоит ваш проект?','Выберите основные параметры одного проёма. Остальные детали согласуем при замере.')}
 <div class="showroomQuoteGrid"><div class="showroomQuoteForm">
 <div class="showroomQuoteFields">
 <label>Тип рольставней<select data-home-quote="type">${option('glass','Прозрачные')}${option('metal','Классические')}${option('unknown','Пока не определился')}</select></label>
 <label>Объект<select data-home-quote="object">${quoteObject.map(([v,t])=>option(v,t)).join('')}</select></label>
 <label>Ширина проёма, мм<input type="number" min="1" max="20000" step="1" inputmode="numeric" placeholder="Например, 2000" data-home-quote="width"></label>
 <label>Высота проёма, мм<input type="number" min="1" max="20000" step="1" inputmode="numeric" placeholder="Например, 2200" data-home-quote="height"></label>
 <label>Управление<select data-home-quote="drive">${option('','Подобрать с инженером')}${option('manual','Ручное')}${option('switch','Электропривод с кнопкой')}${option('remote','Электропривод с пультом')}</select></label>
 <label>Количество проёмов<input type="number" min="1" max="100" step="1" value="1" inputmode="numeric" data-home-quote="quantity"></label></div>
 <label class="showroomUnknown"><input type="checkbox" data-home-quote="unknown"> Пока не знаю размеры</label>
 <details class="showroomQuoteAdvanced" data-home-metal hidden><summary>Комплектация металлических рольставней</summary><div class="showroomQuoteFields">${model.fields.filter(([key])=>key!=='drive').map(([key,l,opts])=>`<label>${l}<select data-home-quote="${key}">${opts.map(([v,t])=>`<option value="${v}"${v===model.base[key]?' selected':''}>${esc(t)}</option>`).join('')}</select></label>`).join('')}</div></details>
 </div><aside class="showroomQuoteResult"><small>ВАШ ИНДИВИДУАЛЬНЫЙ РАСЧЁТ</small><output data-home-quote-total aria-live="polite">По запросу</output><p data-home-quote-note>Уточним стоимость прозрачной системы с учётом размеров, монтажа и управления.</p>${request('Расчёт проекта с главной страницы','Получить расчёт','showroomQuoteAsk')}<a data-home-quote-link href="shutters.html#catalog-calculator">Подробный калькулятор ${arrow}</a><a class="homeVisualQuoteLink" href="index.html#home-configure" data-home-visual-quote>Открыть визуальный 3D-расчёт ${arrow}</a></aside></div>
 <script type="application/json" data-home-quote-config>${JSON.stringify({metal:model,objects:quoteObject}).replaceAll('<','\\u003c')}</script></section>`;
};
const realProjects=(p,card)=>`<section class="showroomSection showroomProof" id="home-projects">${heading('04','Реальные объекты','Так выглядит результат.','Наши решения уже стали частью архитектуры загородных домов, террас и других объектов.')}
 <div class="showroomCases">${[0,2,5].map(i=>{let x=p[i];const photo={0:'4-1280.webp',2:'12-1280.webp',5:'23-1280.webp'}[i];return `<article class="showroomCase"><a href="project-${i}.html">${img(photo,x.name)}<div><small>${esc(x.area)}</small><h3>${esc(x.name)}</h3><p>${x.quantity} изделий · ${esc(x.tint)} · ${esc(x.control)}</p><p><b>${x.productionDays} дней</b> изготовление · монтаж ${esc(x.installation)}</p></div></a>${request('Хочу похожий проект — '+x.name,'Хочу похожий проект','showroomCaseAsk')}</article>`}).join('')}</div>
 <div class="showroomProjectLinks">${btn('projects.html','Все проекты','btn line')}${btn('photos.html','Фотогалерея','btn line')}${btn('videos.html','Видеообзоры','btn line')}</div>
 <div class="grExhibit" role="region" aria-labelledby="exhibit-title">
 <div class="grIntro"><small>GLASS ROLLET · АРХИТЕКТУРА КОМФОРТА</small><h2 id="exhibit-title">Свобода открытого пространства</h2><p>Оцените эстетику и функциональность наших конструкций на реализованных объектах.</p></div>
 <div class="grPair">
 <div class="grDemo"><small>01 / ТРАНСФОРМАЦИЯ</small><h3>Два состояния</h3>
 <div class="grFrame"><img data-home-compare-image src="v3.1/28-1.webp" alt="Прозрачные рольставни в угловых проёмах загородного дома опущены" loading="lazy"><img data-raised src="v3.1/28-2.webp" alt="Прозрачные рольставни в угловых проёмах загородного дома подняты" aria-hidden="true" loading="lazy"></div>
 <div class="grBar grSwitch" role="group" aria-label="Положение полотна"><button type="button" data-home-compare="closed" aria-pressed="true">Опущены</button><button type="button" data-home-compare="open" aria-pressed="false">Подняты</button></div>
 <p>Защита без потери ощущения открытого пространства.</p></div>
 <div class="grDemo"><small>02 / В ДВИЖЕНИИ</small><h3>Работа конструкции</h3>
 <div class="grFrame"><video muted playsinline controls preload="metadata" poster="cinema/33.webp" aria-label="Подъём прозрачных рольставней на веранде"><source src="cinema/33.mp4" type="video/mp4"></video></div>
 <div class="grBar grPlayer" hidden><button type="button" data-gr-play><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3v18l15-9z"/></svg><span>Смотреть видео</span></button><time>00:23</time>
 <button type="button" data-gr-sound aria-label="Включить звук"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path class="grMute" d="m16 9 6 6m0-6-6 6"/><path class="grWaves" d="M16 8q4 4 0 8m3-11q7 7 0 14"/></svg></button>
 <button type="button" data-gr-full aria-label="На весь экран"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg></button></div>
 <p>Плавное движение. Полное освобождение проёмов.</p></div></div>
 <div class="grSeal">Реальные объекты. Реальные конструкции.</div></div></section>`;

const engineering=()=>`<section class="showroomEngineering" id="home-engineering"><div>${label('05','Инженерия')}<h2>Качество в каждой детали.</h2><p>Изготавливаем рольставни на заказ по индивидуальным размерам на собственном производстве в Москве. Проектируем систему под конкретный проём, подбираем профиль, цвет и управление, доставляем и устанавливаем конструкции под ключ.</p><div class="showroomEngineeringPoints"><a href="company.html#production"><b>01</b><span>Собственное производство<small>Точная комплектация и контроль качества</small></span>${arrow}</a><a href="company.html#steps"><b>02</b><span>Продуманная конструкция<small>Профили, направляющие и механизм намотки</small></span>${arrow}</a><a href="services.html"><b>03</b><span>Монтаж и обслуживание<small>Замер, изготовление, доставка, установка</small></span>${arrow}</a><a href="company.html#warranty"><b>04</b><span>3 года гарантии на конструкции<small>С нашим монтажом, условия в договоре</small></span>${arrow}</a></div></div>${img('83-1280.webp','Детали прозрачной роллетной системы на нашем объекте')}</section>`;
const geography=()=>`<section class="showroomSection showroomCoverage" id="home-geography">${heading('06','География работ','Ваш объект в нашей географии.','Выезжаем на замер, доставляем и монтируем в шести направлениях. Согласуем возможность выезда по вашему адресу.')}<div class="showroomCities">${['Москва и МО','Тверь','Тула','Калуга','Рязань','Владимир'].map((name,i)=>`<a href="contacts.html#map"><span>${String(i+1).padStart(2,'0')}</span>${name}${arrow}</a>`).join('')}</div>${btn('contacts.html#map','Открыть карту выезда','btn line')}</section>`;
const seoIntro=()=>`<section class="showroomSection showroomSearch" id="home-selection">${heading('07','Выбор системы','Рольставни для вашего дома и бизнеса')}
 <div class="showroomSearchGrid"><div><h3>Прозрачные рольставни для террас и веранд</h3><p>Полотно из монолитного поликарбоната сохраняет дневной свет и обзор. Подбираем секции для веранды, беседки, навеса и загородного дома с учётом размеров, расположения стоек и условий эксплуатации.</p><a href="shutters.html">Выбрать прозрачные рольставни ${arrow}</a></div>
 <div><h3>Классические рольставни для окон и дверей</h3><p>Алюминиевые конструкции подходят для оконных, дверных и коммерческих проёмов. Выбираем профиль и способ управления по габаритам изделия. Цена зависит от размера, полотна, монтажа и комплектации.</p><a href="standard.html">Выбрать классические рольставни ${arrow}</a></div></div>
 <p class="showroomSearchEnd">Заказать рольставни с монтажом можно в Москве, Московской области, а также по согласованию в Твери, Туле, Калуге, Рязани и Владимире. <a href="index.html#home-quote">Рассчитайте свой проект.</a></p></section>`;
const questions=()=>{const q=JSON.parse(fs.readFileSync('data/questions.json','utf8'));return `<section class="showroomSection showroomQuestions" id="home-questions">${heading('08','Полезная информация','Ответы перед заказом.')}<div class="showroomFAQ">${[0,1,2,4,8,9].map((i,n)=>{let [question,answer,url,l]=q[i];return `<details><summary><span>${String(n+1).padStart(2,'0')}</span>${esc(question)}<i aria-hidden="true">+</i></summary><p>${esc(answer)}</p><a href="${url}">${esc(l)} ${arrow}</a></details>`}).join('')}</div><div class="showroomJournal"><div><h3>Журнал Glass Rollet</h3><p>Советы по выбору, уходу и эксплуатации рольставней.</p></div>${btn('blog.html','Читать журнал','btn line')}</div></section>`};
const perks=[
 ['measure','Замер','0 ₽','При оформлении заказа','M4 20 20 4l-3-3L1 17ZM4 14l3 3m1-7 3 3m1-7 3 3'],
 ['delivery','Доставка','0 ₽','При нашем монтаже','M2 5h13v13H2zm13 4h4l3 5v4h-7M6 22a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm13 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z'],
 ['experience','С 2012 года','','Изготавливаем и устанавливаем','M4 5h16v16H4zM4 10h16M8 3v4m8-4v4M8 14l3 3 5-5'],
 ['warranty','3 года гарантии','','На конструкции с нашим монтажом','M12 2 21 6v6c0 5-4 8-9 10-5-2-9-5-9-10V6ZM8 12l3 3 5-6'],
 ['production','Собственное производство','','Изделия по индивидуальным размерам','M3 21V10l7-4v4l6-4v4h5v11H3Zm4-6h3m4 0h3m-10 3h3m4 0h3'],
];
const heroPerks=(company=false)=>`<ul class="${company?'showroomCredentials':'showroomPerks'}" aria-label="${company?'О производителе':'Условия заказа'}">${perks.filter(([, ,amount])=>company?!amount:!!amount).map(([id,title,amount,copy,path])=>`<li data-showroom-perk="${id}" class="${amount?'showroomPerkFree':''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg><div><b>${title}${amount?` <strong>${amount}</strong>`:''}</b><small>${copy}</small></div></li>`).join('')}</ul>`;
const scaleFacts='<div class="facts"><b><strong>7</strong>монтажных бригад</b><b><strong>450+</strong>клиентов доверились нам</b><b><strong>6</strong>направлений выезда</b></div>';
export function renderHome({promo,facts,p,card}){
 return `<div class="showroom"><div class="showroomHero" id="home-hero"><img class="showroomHeroPhoto" src="v3.1/05-1.webp" alt="Реальный объект Glass Rollet: прозрачные рольставни для протяжённой террасы загородного дома" fetchpriority="high" decoding="async"><div class="showroomHeroInner"><small class="showroomEyebrow">GLASS ROLLET <span></span> АРХИТЕКТУРА КОМФОРТА</small><h1>Рольставни под заказ от производителя под ключ</h1><p>Прозрачные и классические рольставни для дома и бизнеса. Замер, изготовление, доставка и монтаж.</p>${heroPerks()}<div class="showroomHeroActions">${btn('index.html#home-quote','Рассчитать стоимость')}${btn('index.html#home-studio','Открыть 3D-шоурум ↓','btn line')}</div></div></div>
 <div class="showroomFacts">${scaleFacts}${heroPerks(true)}</div><section class="front showroomSeason" id="home-offer">${promo}</section>
 ${systems()}${studio()}${anatomy()}${configure()}${profiles()}${design()}${quote()}${realProjects(p,card)}${engineering()}${geography()}${seoIntro()}${questions()}${contact('home','Ваш проект Glass Rollet').replace('id="service-contact"','id="home-contact"')}</div>`;
}
