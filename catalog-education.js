// Original technical illustrations for the catalogue. Geometry is explanatory,
// not an installation drawing. Certificate previews are unmodified official pages.
export const certificateFiles=[
 ['130128','Соответствие ГОСТ Р 52502-2012','Жалюзи-роллеты ALUTECH: серии и размеры, перечисленные в сертификате.','19.05.2025–18.05.2028'],
 ['18367','Показатели пожарной опасности','Пенонаполненные алюминиевые профили, в том числе PD/39N, PD/45N, PD/55mN и PD/77.','31.05.2023–30.05.2028'],
 ['134830','Экструдированные профили','Показатели пожарной опасности профилей AER и AEG производства АлюминТехно.','20.03.2026–19.03.2031'],
];
export const official='https://alutech-group.com/tdc/file/';
const colors=[['white','Белый','#f5f2ea','#c9cbc6'],['beige','Бежевый','#dfcbb1','#ac967c'],['grey','Серый','#91a09c','#49565a'],['brown','Коричневый','#846451','#3d312a'],['silver','Серебро','#cbd0d0','#788488']];
const line='#244e4c', brass='#9b6946';
const svg=(body,viewBox='0 0 360 236')=>`<svg viewBox="${viewBox}" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
export function mountDrawing(mode,clear=false){
 const name=mounts[mode][0]+' монтаж';
 const points={
  overlay:[[730,358],[481,402],[548,555],[882,730]],
  inset:[[590,485],[376,530],[473,678],[735,697]],
  combined:[[590,311],[376,356],[473,505],[735,697]]
 }[mode];
 const ends=[[1070,265],[112,415],[182,730],[1040,780],[1050,110]];
 const src='engineering/'+mode+'-'+(clear?'clear':'metal')+'.webp';
 const alt=name+' • '+(clear?'прозрачное':'алюминиевое')+' полотно';
 return `<button class="grCut" type="button" aria-haspopup="dialog" aria-label="Увеличить разрез — ${alt}"><img width="1200" height="900" loading="lazy" src="${src}" alt="${alt}"><span aria-hidden="true">⤢</span></button>
 <template><dialog class="grDetail" aria-label="${alt}"><div class="grBar"><strong>${name}</strong><button type="button" aria-label="Закрыть разрез">×</button></div>
 <div class="grScene"><svg viewBox="0 0 1200 900" aria-hidden="true">${[...points,[778,181]].map(([x,y],i)=>{
 const [a,b]=ends[i];
 return `<path d="M${x} ${y} L${a} ${b}" stroke="#fff9ed" stroke-width="8"/><path d="M${x} ${y} L${a} ${b}" stroke="#926b40" stroke-width="4"/><circle cx="${x}" cy="${y}" r="9" stroke="#fff" stroke-width="3" fill="#946537"/><circle cx="${a}" cy="${b}" r="35" fill="#103c3d"/><text x="${a}" y="${b+15}" fill="white" text-anchor="middle" font-size="44">${i+1}</text>`;
 }).join('')}</svg></div>
 <ol><li>Защитный короб</li><li>Вал</li><li>${clear?'Прозрачное':'Алюминиевое'} полотно</li><li>Направляющая</li><li>Стена</li></ol>
 <p>${mounts[mode][1]} Показан фрагмент со стороны улицы. Размеры и крепления уточняются при замере.</p></dialog></template>`;
}
const controls = [
 ['spring','Пружинно-инерционный','Лёгкость без электропривода','Поднимайте полотно за нижнюю ручку. Пружина на валу компенсирует часть веса.'],
 ['belt','Ленточный','Открывайте из помещения','Потяните ленту на себя и вниз. Она поворачивает вал, и полотно поднимается. Укладчик выбирает свободную ленту.'],
 ['crank','Карданный','Высоту задаёте вы','Поворачивайте рукоятку. Кардан передаёт вращение на редуктор, и полотно поднимается.'],
 ['switch','Настенная кнопка','Один нажим у выхода','Клавиши на стене управляют электроприводом. Удобно, когда вы открываете рольставни по пути на террасу.'],
 ['remote','Дистанционный пульт','Открывайте с удобного места','Управляйте одной рольставней или целой группой, если привод и пульт поддерживают такую настройку.']
];
function controlCard([key,title,benefit,copy],i){
 const file='engineering/ci-'+key;
 return `<div class="ciCard">
 <button type="button" class="ciDemo" data-demo="${file}.mp4?v=2" aria-label="Показать в движении — ${title}">
 <img src="${file}.webp?v=2" srcset="${file}-sm.webp?v=2 800w, ${file}.webp?v=2 1440w" sizes="(max-width:980px) 90vw, ${i<3?'33vw':'50vw'}" width="1440" height="1080" loading="lazy" decoding="async" alt="${title}">
 <span>▶　В движении</span></button>
 <div class="ciCopy"><small>0${i+1}　/　${i<3?'МЕХАНИКА':'АВТОМАТИКА'}</small><h5>${title}</h5><strong>${benefit}</strong><p>${copy}</p></div></div>`;
}
function controlGuide(id){
 const note=id==='automatic'?'Для этой категории подходят кнопка и пульт. Механика показана для сравнения.':
 ['manual','bathroom-shutters'].includes(id)?'Здесь подбираем ручной механизм. Автоматика показана для сравнения.':
 'Сравните способы подъёма полотна. Совместимость проверим по размеру проёма, весу и типу рольставней.';
 return `<div class="ciGuide"><small>GLASS ROLLET　/　CONTROL INTELLIGENCE</small>
 <h3>Управляйте комфортом. Выбирайте свободу.</h3><p>${note}</p>
 <h4>Ручное управление</h4><div class="ciGrid">${controls.slice(0,3).map(controlCard).join('')}</div>
 <h4>Автоматическое управление</h4><div class="ciGrid ciAuto">${controls.slice(3).map((item,i)=>controlCard(item,i+3)).join('')}</div>
 <div class="ciEnd"><div><strong>Какой механизм подойдёт вам?</strong><p>Расскажите, где установят рольставни и как часто вы будете их открывать. Подберём управление под ваш объект.</p></div>
 <button type="button" data-request="Подбор управления рольставнями">Подобрать управление ↗</button></div>
 <a href="control.html">Подробнее об управлении</a></div>`;
}
const mounts={
 overlay:['Накладной','Короб над проёмом, направляющие на фасаде. Хороший вариант, когда отделка уже готова.'],
 inset:['Встроенный','Короб и направляющие в пределах проёма: меньше выступают, но занимают часть его высоты и ширины.'],
 combined:['Комбинированный','Короб размещается в заранее подготовленной нише над проёмом, направляющие согласуются с рамой и отделкой.'],
};
const mountModes=[
 ['overlay','Накладной','Короб над проёмом, направляющие на стене.','Подходит для готового фасада, если есть место для крепления.'],
 ['inset','Встроенный','Короб и шины располагаются в пределах проёма.','Минимум выступающих деталей; учитываем уменьшение чистого просвета.'],
 ['combined','Комбинированный','Короб в подготовленной нише, шины согласуются с рамой.','Для интеграции с отделкой; геометрию проверяем заранее.'],
];
// Keep the approved engineering cards identical in services and every catalog.
export function renderMountCards(clear=false,{catalog=false}={}){
 const tag=catalog?'h4':'h3';
 return `<div class="serviceMountGrid">${mountModes.map(([mode,title,desc,extra])=>`<article data-mount-mode="${mode}">${mountDrawing(mode,clear)}<div><${tag}>${title}</${tag}><p>${desc}</p><small>${extra}</small></div></article>`).join('')}</div>`;
}
const tabs=[['colour','Палитра'],['drive','Управление'],['mount','Монтаж'],['docs','Документы'],['delivery','Доставка и оплата']];
export function finishStudio(transparent){
 const intro=transparent?'Выберите цвет алюминиевых направляющих и короба. Для прозрачного полотна отдельно доступны согласованные оттенки: бесцветный, бронзовый и серый.':'Пять базовых отделок алюминиевого полотна и профилей. Подберите оттенок в тон фасада, оконных рам или интерьера.';
 return `<div class="finishStudio" data-finish-studio="${transparent?'clear':'wall'}">
 <div class="fsLabel">GLASS ROLLET　/　MATERIAL STUDIO</div>
 <h3>Палитра, которая работает с архитектурой</h3><p>${intro}</p>
 <div class="fsViews">
  <div class="fsFacade"><img src="engineering/finish/${transparent?'clear':'wall'}3.webp" alt="Коричневый · ${transparent?'профили прозрачной рольставни':'рольставня на фасаде'}" width="1440" height="960" loading="lazy"></div>
  <div class="fsSample"><div aria-live="polite"><small>Отделка алюминия</small><strong>Коричневый</strong></div>
   <button type="button" class="fsZoom" aria-haspopup="dialog"><img src="engineering/finish/macro3.webp" width="960" height="720" alt="" loading="lazy"><span>Рассмотреть покрытие ↗</span></button>
  </div>
 </div>
 <div class="fsChoices" role="group" aria-label="Цвет алюминия">${colors.map(([,label],i)=>`<button type="button" data-finish="${i}" aria-pressed="${i===3}"><img src="engineering/finish/macro${i}.webp" width="960" height="720" alt="" loading="lazy"><span>${label}</span></button>`).join('')}</div>
 <p class="fsNote">На экране оттенок может отличаться от реального образца.${transparent?' На крупном плане показан пример покрытия алюминия.':''}</p></div>`;
}
export function homeControlStudio(){
 return `<div class="ciGuide homeControlGuide"><small>GLASS ROLLET　/　CONTROL INTELLIGENCE</small><h3>Управляйте одним движением.</h3><p>Выберите механизм и посмотрите, как он открывает рольставни.</p>
 <div class="homeMechanismChoices" role="group" aria-label="Механизмы управления">${controls.map(([key,title],i)=>`<button type="button" data-home-mechanism="${i}" aria-pressed="${i===0}"><small>0${i+1}</small>${title}</button>`).join('')}</div>
 <div class="homeMechanismStage">${controls.map((item,i)=>`<div data-home-mechanism-panel="${i}"${i===0?'':' hidden'}>${controlCard(item,i)}</div>`).join('')}</div>
 <div class="homeShowcaseActions"><a href="standard.html#guide-tab-drive">Все механизмы управления ↗</a><button type="button" data-request="Подбор управления рольставнями">Подобрать управление ↗</button></div></div>`;
}
export function renderCatalogEducation(id,title){
 const transparent=['shutters','terrace','veranda','gazebo','cafe'].includes(id);
 const bodies={
 colour:finishStudio(transparent)+`
 <div class="catalogGuideDetail"><div><img class="fsArt" loading="lazy" src="engineering/finish/ral.webp" width="1200" height="720" alt="Веер оттенков и образцы металлических профилей"><h4>Особый цвет по RAL</h4><p>Если нужен индивидуальный оттенок, согласуем образец, возможность окраски, её стоимость и сроки до изготовления.</p><a href="colours.html">Подбор оттенка</a></div><div><img class="fsArt" loading="lazy" src="engineering/finish/print.webp" width="1200" height="720" alt="Горный пейзаж на лицевой поверхности ламелей"><h4>Фотопечать на полотне</h4><p>Согласуйте рисунок или логотип под ваш интерьер. Узнайте, как подготавливается макет для печати.</p><a href="printed-shutters.html">Рольставни с фотопечатью</a></div></div>`,
 drive:controlGuide(id),
 mount:`<h3>Монтаж, продуманный до миллиметра</h3><p>Нажмите на разрез, чтобы рассмотреть короб, полотно и направляющие. Выбираем вариант при замере с учётом основания, наличников и необходимого просвета.</p>${renderMountCards(transparent,{catalog:true})}<p>Схемы показывают принцип расположения, не служат инструкцией по сборке. Подготовку ниши согласуйте до отделки.</p><a href="mounting.html">Подробнее о монтаже</a>`,
 docs:`<h3>Документы и инструкции производителя</h3>
 <div class="catalogGuideDocs">${certificateFiles.map(([id,name,desc,date])=>`<a href="${official+id}/" target="_blank" rel="noopener"><img src="v3.1/technical/alutech-${id}.webp" width="430" height="608" loading="lazy" decoding="async" alt="Сертификат производителя: ${name}"><div><strong>${name}</strong><span>${desc}</span><small>Срок по документу: ${date}</small><b>Открыть PDF</b></div></a>`).join('')}</div>
 <h4>Руководства по эксплуатации</h4><div class="catalogGuideManuals">
 <a href="${official}136529/" target="_blank" rel="noopener">Инструкция по монтажу роллетных систем</a>
 <a href="${official}84525/" target="_blank" rel="noopener">Ручное управление: руководство</a>
 <a href="${official}2959/" target="_blank" rel="noopener">Автоматическое управление: руководство</a>
</div>`,
 delivery:`<h3>От изготовления до установки</h3><p>Организуем выезд, изготовление и монтаж в Москве и Московской области. Договор, комплектность и стоимость согласуем до начала работ.</p>
 <div class="catalogGuideDetail catalogGuideDelivery"><div><h4>Доставка по Москве</h4><p>Доставка без доплаты, если монтаж выполняет Glass Rollet. Для самостоятельной установки стоимость доставки согласуем отдельно.</p></div><div><h4>Московская область</h4><p>Заранее согласуем маршрут, дату и условия доставки по вашему адресу. Размер и количество изделий важны для расчёта.</p></div><div><h4>Установка</h4><p>После изготовления согласуем удобный день, проверим работу конструкции и покажем, как ею пользоваться. Замер без доплаты при оформлении заказа.</p></div><div><h4>Самовывоз</h4><p>Если хотите получить комплект самостоятельно, уточним возможность, адрес и время выдачи.</p></div><div><h4>Оплата</h4><p>Способ оплаты, сумму и график платежей согласуем при оформлении договора.</p></div><div><h4>Сопровождение</h4><p>Обсудим требования к основанию и питанию заранее. Условия гарантии и комплектации зафиксируем в договоре.</p><a href="services.html">Наши услуги</a></div></div>`,
 };
 return `<section class="catalogEducation" id="catalog-education" data-catalog-education="${id}" aria-labelledby="catalog-education-title">
 <div class="catalogEducationHeading"><small>GLASS ROLLET · ИНЖЕНЕРНЫЙ ГИД</small><h2 id="catalog-education-title">Полезная информация</h2><p>Всё, что стоит знать перед выбором рольставней: от материалов и управления до монтажа и документов.</p></div>
 <div class="catalogEducationShell"><div class="catalogEducationTabs" role="tablist" aria-label="Разделы технического гида">${tabs.map(([k,label],i)=>`<button type="button" role="tab" id="guide-tab-${k}" aria-controls="guide-panel-${k}" aria-selected="${i===0}" tabindex="${i===0?0:-1}" data-guide-tab="${k}"><small>0${i+1}</small>${label}</button>`).join('')}</div>
 ${tabs.map(([k],i)=>`<div class="catalogEducationPanel" role="tabpanel" id="guide-panel-${k}" aria-labelledby="guide-tab-${k}"${i===0?'':' hidden'}>${bodies[k]}</div>`).join('')}</div>
 </section>`;
}
