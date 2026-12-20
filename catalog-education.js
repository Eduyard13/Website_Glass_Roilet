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
const swatch=(id,light,dark)=>svg(`<defs><linearGradient id="gc-${id}" x2="0" y2="1"><stop stop-color="${dark}"/><stop offset=".13" stop-color="${light}"/><stop offset=".42" stop-color="${light}"/><stop offset=".92" stop-color="${dark}"/><stop offset="1" stop-color="${dark}"/></linearGradient><linearGradient id="gf-${id}" x2="1" y2="0"><stop stop-color="${dark}"/><stop offset=".5" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>
<rect width="360" height="236" fill="#e9e2d6"/><path d="M56 32H298V211H56Z" fill="#a08e7b" opacity=".18"/>
${Array.from({length:7},(_,i)=>`<rect x="45" y="${18+i*27}" width="270" height="28" rx="3" fill="url(#gc-${id})" stroke="${dark}" stroke-width=".5"/>`).join('')}
<rect x="36" y="12" width="18" height="204" rx="2" fill="url(#gf-${id})"/><rect x="306" y="12" width="18" height="204" rx="2" fill="url(#gf-${id})"/>`);
const arrow=(x,y1,y2)=>`<path d="M${x} ${y1}V${y2}m-6 7 6-7 6 7M${x-6} ${y1-7}l6 7 6-7" fill="none" stroke="${brass}" stroke-width="2.4" stroke-linejoin="round"/>`;
function controlDrawing(type) {
 const shell=`<rect width="360" height="236" rx="4" fill="#eee9de"/><path d="M20 30H335M20 203H335" stroke="#d4c5af" stroke-dasharray="3 7"/>
 <rect x="42" y="27" width="167" height="185" fill="#d5ddda" stroke="${line}" stroke-width="1.3"/><rect x="53" y="38" width="145" height="164" fill="#bbcfc8" stroke="#a1b9b1"/><path d="M65 190l115-140M100 202l96-113" stroke="#eef4ec" stroke-width="7" opacity=".5"/>
 <rect x="33" y="21" width="185" height="28" rx="4" fill="#234f4d"/><path d="M37 24H215" stroke="#75958b" stroke-width="2"/>
 ${Array.from({length:7},(_,i)=>`<rect x="51" y="${49+i*12}" width="149" height="12.5" rx="1" fill="${i%2?'#b1bdb9':'#cbd2cb'}" stroke="#718a85" stroke-width=".8"/>`).join('')}
 <rect x="42" y="47" width="10" height="165" fill="#496965"/><rect x="200" y="47" width="10" height="165" fill="#496965"/>
 <rect x="52" y="133" width="148" height="8" fill="#234f4d"/>`;
 const hardware={
 spring:`<path d="M106 137v12q20 16 40 0v-12" fill="none" stroke="${brass}" stroke-width="6" stroke-linecap="round"/>${arrow(249,183,91)}<path d="M223 140h-64" stroke="${brass}" stroke-width="2" stroke-dasharray="4 4"/>`,
 belt:`<rect x="233" y="154" width="32" height="43" rx="6" fill="#d4b68f" stroke="${line}" stroke-width="1.7"/><path d="M207 34q33 0 42 21v99" fill="none" stroke="#7b654d" stroke-width="9"/><path d="M207 34q33 0 42 21v99" fill="none" stroke="#d1bea2" stroke-width="4"/>${arrow(286,145,86)}`,
 crank:`<path d="M209 34h37v86l34 0v52" fill="none" stroke="${line}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><rect x="272" y="150" width="15" height="33" rx="6" fill="#b68e64"/><path d="M292 172a34 23 0 1 1-22-43l-7-8m7 8-11 0" fill="none" stroke="${brass}" stroke-width="2.5"/>`,
 switch:`<rect x="248" y="76" width="67" height="95" rx="8" fill="#faf6ed" stroke="${line}" stroke-width="2"/><path d="M257 124h49" stroke="#bcae93"/><path d="M271 111l10-11 10 11m-20 27 10 11 10-11" fill="none" stroke="${line}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="281" cy="106" r="20" fill="none" stroke="${brass}" stroke-width="1.6" stroke-dasharray="4 4"/>`,
 remote:`<g transform="rotate(-13 277 129)"><rect x="250" y="76" width="50" height="112" rx="10" fill="#faf6ed" stroke="${line}" stroke-width="2"/><circle cx="275" cy="100" r="11" fill="#e2e8df"/><circle cx="275" cy="130" r="11" fill="#e2e8df"/><circle cx="275" cy="159" r="11" fill="#e2e8df"/><path d="M269 103l6-6 6 6m-12 53 6 6 6-6M272 127h6v6h-6Z" fill="none" stroke="${line}" stroke-width="1.8"/></g><path d="M245 66l-8-7m0 22L222 78m34-15-2-14" stroke="${brass}" stroke-width="2.5" stroke-linecap="round"/>`,
 };
 return svg(shell+hardware[type]);
}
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
const drawings={
 spring:['Пружинно-инерционный','Пружина компенсирует вес полотна; поднимается и опускается за нижний профиль.'],
 belt:['Ленточный','Плоская лента приводит вал в движение; свободная часть убирается в укладчик.'],
 crank:['Карданный','Вращение рукоятки передаётся через карданный привод на вал.'],
 switch:['Настенная кнопка','Открывайте и закрывайте полотно со стационарного переключателя.'],
 remote:['Дистанционный пульт','Управляйте одной или группой совместимых роллет из удобного места.'],
};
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
export function renderCatalogEducation(id,title){
 const transparent=['shutters','terrace','veranda','gazebo','cafe'].includes(id);
 const intro=transparent?'Выберите цвет алюминиевых направляющих и короба. Для прозрачного полотна отдельно доступны согласованные оттенки: бесцветный, бронзовый и серый.':'Пять базовых отделок алюминиевого полотна и профилей. Подберите оттенок в тон фасада, оконных рам или интерьера.';
 const bodies={
 colour:`<h3>Палитра, которая работает с архитектурой</h3><p>${intro} На экране оттенок может отличаться от реального образца.</p><div class="catalogGuideSwatches">${colors.map(([key,label,light,dark])=>`<figure>${swatch(key,light,dark)}<figcaption>${label}</figcaption></figure>`).join('')}</div>
 <div class="catalogGuideDetail"><div><h4>Особый цвет по RAL</h4><p>Если нужен индивидуальный оттенок, согласуем образец, возможность окраски, её стоимость и сроки до изготовления.</p><a href="colours.html">Подбор оттенка</a></div><div><h4>Фотопечать на полотне</h4><p>Согласуйте рисунок или логотип под ваш интерьер. Узнайте, как подготавливается макет для печати.</p><a href="printed-shutters.html">Рольставни с фотопечатью</a></div></div>`,
 drive:`<h3>Комфорт управления в любом сценарии</h3><p>Выбор механизма зависит от размеров, веса полотна и интенсивности использования. Сравните ручные и автоматические решения.</p>
 <h4>Ручное управление</h4><div class="catalogGuideDiagramGrid">${['spring','belt','crank'].map(k=>`<figure>${controlDrawing(k)}<figcaption><strong>${drawings[k][0]}</strong><span>${drawings[k][1]}</span></figcaption></figure>`).join('')}</div>
 <h4>Автоматическое управление</h4><div class="catalogGuideDiagramGrid automatic">${['switch','remote'].map(k=>`<figure>${controlDrawing(k)}<figcaption><strong>${drawings[k][0]}</strong><span>${drawings[k][1]}</span></figcaption></figure>`).join('')}</div><p>При совместимой комплектации можно настроить групповое управление несколькими полотнами. Специалист проверит возможность установки выбранного механизма.</p><a href="control.html">Подробнее об управлении</a>`,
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
