import {renderMaterialSwitch,renderSteelCalculator} from "./metal-profiles.js";
import {metalQuote, metalRange, previewDeduction} from "./catalog-rates.js";

const routeCopy = {
  catalog: ['Рассчитайте рольставни по своим размерам','Укажите размеры проёма и сравните варианты металлического полотна. Для другой конструкции откройте нужную категорию.'],
  windows: ['Рассчитайте рольставни на окна','Введите ширину и высоту одного оконного проёма. Сравните монтаж на фасаде и внутри проёма.'],
  doors: ['Рассчитайте рольставни на дверь','Укажите размеры дверного проёма. При подборе проверим, какой просвет останется под коробом.'],
  cottage: ['Рассчитайте рольставни для загородного дома','Начните с одного окна или входа. Для проекта с несколькими проёмами соберём отдельную смету.'],
  shops: ['Рассчитайте рольставни для магазина','Введите размеры торгового проёма и сравните комплектации для входа. Для витрины с обзором выберите прозрачное или решётчатое полотно.'],
  standard: ['Рассчитайте металлические рольставни','Сравните пенонаполненное и экструдированное полотно в одном размере.'],
  'bathroom-shutters': ['Рассчитайте рольставни в санузел','Введите размеры ниши. Монтаж уточним с учётом доступа к кранам, счётчикам и фильтрам.'],
  shutters: ['Подберите прозрачные рольставни по размеру','Сравните типовые комплектации из каталога или укажите свои размеры для точного расчёта.'],
  'alutech-shutters': ['Рассчитайте рольставни ALUTECH','Выберите тип полотна и управление. Совместимость с конкретной серией подтвердим при расчёте.'],
  'parking-cabinets': ['Подберите роллетный шкаф под нишу','Введите ширину, высоту и глубину. Выберите полки и обшивку или начните с готовой комплектации.'],
  'grille-shutters': ['Подберите решётчатые рольставни','Сравните размеры и управление у решётчатых полотен. Для нестандартной витрины укажите свой проём.'],
  'printed-shutters': ['Рассчитайте рольставни с фотопечатью','Печать уже включена в расчёт. Введите размеры полотна, чтобы сравнить встроенный и накладной монтаж.'],
  'rolling-doors': ['Подберите рулонные ворота по размеру въезда','Сравните готовые комплектации для въезда. Для своего размера укажите свободный проём и способ управления.'],
  automatic: ['Рассчитайте автоматические рольставни','Сравните управление с настенной кнопки и с пульта для одного проёма.'],
  terrace: ['Подберите прозрачные секции для террасы','Начните с одного пролёта. В итоговой смете можно объединить несколько секций в один проект.'],
  veranda: ['Подберите рольставни для веранды','Укажите размеры между стойками. Для примеров ниже используются прозрачные полотна.'],
  gazebo: ['Подберите рольставни для беседки','Измерьте одну открытую сторону. Остальные пролёты можно обсудить при замере.'],
  business: ['Рассчитайте рольставни для рабочего проёма','Сравните металлические полотна и способы управления под ваш режим работы.'],
  cafe: ['Подберите рольставни для площадки кафе','Начните с одной прозрачной секции. В заявке можно обсудить монтаж нескольких пролётов и свободные проходы.'],
  manual: ['Рассчитайте рольставни с ручным управлением','Введите размеры и сравните профили. Удобство ручного подъёма проверим при подборе системы.'],
  equipment: ['Соберите комплектацию и сравните цены','Посмотрите, как профиль, управление, монтаж и отделка меняют стоимость одного изделия.'],
};
const metalFields = [
 ['profile','Профиль',[['foam','Пенозаполненный'],['extruded','Экструдированный (усиленный)']]],
 ['drive','Управление',[['manual','Ручное'],['switch','Электропривод с кнопкой'],['remote','Электропривод с пультом']]],
 ['mount','Вид монтажа',[['overlay','Накладной'],['inset','Встроенный']]],
 ['finish','Цвет и отделка',[['white','Белый'],['brown','Коричневый'],['silver','Серебристый'],['grey','Серый'],['beige','Бежевый'],['ral','Покраска в RAL'],['print','Фотопечать']]],
];
const metalDefaults = {
  windows:[700,1300,'inset','white'],doors:[800,2200,'inset','white'],
  cottage:[1300,1400,'inset','brown'],shops:[630,400,'overlay','beige'],
  standard:[1000,1500,'inset','grey'],automatic:[1300,1400,'inset','white','switch'],
  'bathroom-shutters':[600,1300,'inset','white'],
  'alutech-shutters':[1300,1400,'inset','white'],'printed-shutters':[700,1400,'inset','print'],
  business:[1800,2300,'inset','silver','switch'],equipment:[900,1600,'overlay','white'],
};
export const specialtyCatalog = {
  shutters:'shutters','parking-cabinets':'parking-cabinets','grille-shutters':'grille-shutters','rolling-doors':'rolling-doors',
  terrace:'shutters',veranda:'shutters',gazebo:'shutters',cafe:'shutters',
};
const clearRoutes = new Set(['shutters','terrace','veranda','gazebo','cafe']);
const firstUpper = value => value.charAt(0).toUpperCase()+value.slice(1);
const clean = value => firstUpper(value.replace(/\s*\(на выбор\)\s*$/i,'').trim());
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const currency = new Intl.NumberFormat('ru-RU');
const u = value => Number(value)||0;
const displaySpec = value => value && value!=='_' ? value : null;

function makeSpecialty(id, cards, priced) {
  const cabinets=id==='parking-cabinets';
  const panes=clearRoutes.has(id);
  const defs = cabinets
   ? [['shelf','Наполнение','Наполнение',['Без полок','1 полка','5 полок и более']],['cladding','Обшивка','Обшивка',['Подберём по задаче']],['front','Фасад','Фасад',['Роллета, ручное управление']]]
   : [['profile',panes?'Полотно':'Профиль','Профиль',panes?['Прозрачный поликарбонат']:id==='rolling-doors'?['Подберём под размер въезда']:['Подберём под проём']],['drive','Управление','Управление',['Ручное, замок','Автоматическое, клавиша','Автоматическое, пульт']],['mount','Вид монтажа','Тип монтажа',['Накладной']],['finish',panes?'Цвет профиля':'Цвет и отделка','Цвет',['Белый','Коричневый','Серебристый','Серый','Бежевый','Покраска в RAL']]];
  const rows = cards.map(c=>{
    const [width,height,depth] = c.specs['Размер'].match(/\d+/g).map(Number);
    const entries = defs.map(([key,,spec])=>[key,c.specs[spec] ? clean(c.specs[spec]) : panes&&key==='profile'?'Прозрачный поликарбонат':'_']);
    return {...Object.fromEntries(entries),width,height,...(cabinets?{depth}:{}),
      id:c.id,
      price:c.glassPrice??(priced && c.price!=null ? c.price-previewDeduction : null)};
  });
  const fields = defs.map(([key,label,,extras])=>[key,label,[...new Set([...rows.map(r=>r[key]),...extras])].map(value=>[value,value==='_'?'Уточнить':value])]);
  if(panes)fields.push(['tint','Оттенок полотна',[['_','Согласовать при расчёте'],['Прозрачный','Прозрачный'],['Бронзовый','Бронзовый'],['Серый','Серый']]]);
  return {type:'examples',fields,rows,base:{...rows[0],tint:'_'},figure:cabinets?'cabinet':panes?'glass':id==='grille-shutters'?'grille':'gate',priced,depth:cabinets};
}
function makeMetal(id,priced) {
  const fields = metalFields.map(([key,label,raw])=>[key,label,raw.filter(([v])=>
    key==='drive' ? id==='automatic' ? v!=='manual' : id==='manual'||id==='bathroom-shutters' ? v==='manual' : true
    : key==='profile' && ['bathroom-shutters','printed-shutters'].includes(id) ? v==='foam'
    : key==='finish' && id==='printed-shutters' ? v==='print' : true)]);
  const [width,height,mount,finish,drive='manual'] = metalDefaults[id] || [900,1500,'overlay','white'];
  return {type:'metal',fields,base:{width,height,mount,finish,drive,profile:'foam'},figure:id==='printed-shutters'?'print':'metal',priced};
}
export function catalogQuoteConfig(id,cards,priced) {
  if (!Object.hasOwn(routeCopy,id)) throw Error('Missing product calculator: '+id);
  if(specialtyCatalog[id] && !cards?.length) throw Error('Missing calculator offers: '+id);
  return {...(specialtyCatalog[id] ? makeSpecialty(id,cards,priced) : makeMetal(id,priced)),id};
}
export function catalogQuoteResult(config,values) {
  if(config.type==='metal') return config.priced ? metalQuote(values) : null;
  const keys=['width','height',...(config.depth?['depth']:[]),...config.fields.map(([key])=>key).filter(key=>key!=='tint')];
  if(displaySpec(values.tint)) return null;
  return config.rows.find(r=>keys.every(k=>r[k]===values[k]))?.price??null;
}
const formatPrice = sum => sum==null ? 'По запросу' : currency.format(sum)+' ₽';
const notes = (config, amount) => amount!=null
  ? 'Стоимость изделия. Итог с монтажом и доставкой уточним после замера.'
  : config.type==='examples' ? 'Для этой комплектации подготовим индивидуальный расчёт.' : 'Уточним стоимость с учётом вашего проёма и условий монтажа.';
const rulerSvg = `<svg viewBox="0 0 360 236" aria-hidden="true">
 <defs>
   <pattern id="quote-lamellas" width="14" height="9" patternUnits="userSpaceOnUse"><path d="M0 8.5H14" fill="none" stroke="#1b4040" stroke-opacity=".20"/></pattern>
   <pattern id="quote-grid" width="15" height="13" patternUnits="userSpaceOnUse"><path d="M0 0V13M0 0H15" fill="none" stroke="#194345" stroke-opacity=".78"/></pattern>
 </defs>
 <path d="M28 117H332M180 20V216" stroke="currentColor" stroke-opacity=".16" stroke-dasharray="3 7"/>
 <g data-diagram-frame>
   <rect x="0" y="0" width="210" height="137" rx="4" fill="none" stroke="currentColor" stroke-opacity=".33" data-diagram-outline/>
   <rect x="7" y="22" width="196" height="110" fill="currentColor" data-diagram-panel/>
   <rect x="7" y="22" width="196" height="110" fill="url(#quote-lamellas)" data-diagram-pattern/>
   <rect x="0" y="0" width="210" height="22" rx="3" fill="currentColor" data-diagram-box/>
   <rect x="0" y="22" width="7" height="113" fill="currentColor" data-diagram-left/>
   <rect x="203" y="22" width="7" height="113" fill="currentColor" data-diagram-right/>
   <rect x="7" y="129" width="196" height="6" fill="currentColor" data-diagram-base/>
   <path data-diagram-ruler fill="none" stroke="#835534" stroke-width="1" stroke-linecap="round"/>
 </g></svg>`;

export function renderCatalogCalculator(id,title,config,domId="catalog-calculator") {
  const svg=domId==="catalog-calculator"?rulerSvg:rulerSvg.replaceAll("quote-lamellas",domId+"-lamellas").replaceAll("quote-grid",domId+"-grid");
  const [heading,summary] = routeCopy[id];
  const base=config.base, amount=catalogQuoteResult(config,base);
  const steelEnabled=id==="standard" && domId==="catalog-calculator";
  const dimensions = [[id==='parking-cabinets'?'Ширина ниши, мм':'Ширина проёма, мм','width'],[id==='parking-cabinets'?'Высота ниши, мм':'Высота проёма, мм','height'],...(config.depth?[['Глубина ниши, мм','depth']]:[])];
  const configJson = JSON.stringify({...config,title}).replaceAll('<','\\u003c');
  const specialtyExample = config.type==='examples' ? `<label class="catalogCalcPreset">Комплектация из каталога<select data-calc-preset><option value="">Свои размеры и опции</option>${config.rows.map((r,i)=>{
    const description=config.depth?r.shelf:r.drive;
    return `<option value="${r.id}"${i===0?' selected':''}>${r.width} × ${r.height}${r.depth?' × '+r.depth:''} мм · ${escape(description)}</option>`;
  }).join('')}</select></label>` : '';
  const compare = id==='catalog' || id==='shops' ? `<div class="catalogCalcLinks"><a href="shutters.html#catalog-calculator">Прозрачные</a><a href="grille-shutters.html#catalog-calculator">Решётчатые</a>${id==='catalog'?'<a href="rolling-doors.html#catalog-calculator">Рулонные ворота</a><a href="parking-cabinets.html#catalog-calculator">Шкафы</a>':''}</div>` : '';
  return `<section class="catalogCalc" id="${domId}" data-catalog-calculator="${id}" aria-labelledby="${domId}-title">
  <div class="catalogCalcIntro"><small>GLASS ROLLET · КАЛЬКУЛЯТОР</small><h2 id="${domId}-title">${heading}</h2><p>${steelEnabled?"Сравните алюминиевые варианты по размерам или выберите сталь для индивидуального расчёта.":summary}</p>${compare}${steelEnabled?renderMaterialSwitch():""}</div>
  <div class="catalogCalcGrid">
   <div class="catalogCalcDrawing" data-calc-figure="${config.figure}">
    <small>01 / ВАША КОНСТРУКЦИЯ</small>

    <div class="qStudio" data-state="loading">
     <div class="qModes" role="group" aria-label="Режим просмотра">${['Фасад','Разрез','Движение','Профиль'].map((m,i)=>i===2 && domId.startsWith('home-calc-') ? '' : `<button type="button" aria-pressed="${!i}" data-mode-index="${i}">${m}</button>`).join('')}</div>
     <div class="qViewport"><canvas aria-label="Модель изделия. Перетаскивайте по горизонтали или используйте стрелки клавиатуры" tabindex="0"></canvas><svg aria-hidden="true"></svg><button type="button" class="qDevice" hidden><i>⌃</i><i>▪</i><i>⌄</i></button>
    <div class="catalogCalcScheme" hidden>${svg}<span data-calc-size>${base.width} × ${base.height}${base.depth?' × '+base.depth:''} мм</span></div>
      <div class="qWait" role="status">
       <svg viewBox="0 0 144 96" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M32 77V20h80v57M39 77V31h66v46M32 31h80M40 38h64m-64 7h64m-64 7h64m-64 7h64"/>
        <path stroke="#e8c794" stroke-width="1.5" d="M17 20v57m-5-57h10M12 77h10M32 88h80M32 83v10m80-10v10M27 8h90M27 3v10m90-10v10"/>
       </svg>
       <small>GLASS ROLLET</small>
       <strong>Подготовка модели</strong>
       <div>Предпросмотр появится здесь</div>
      </div>
     </div>
     <div class="qAngles"><button type="button" data-face>Вид спереди</button><button type="button" data-turn>Повернуть ↻</button></div>
     <div class="qLift"><button type="button" data-lift>Поднять</button><input type="range" min="0" max="100" value="0" aria-label="Подъём полотна"><b>0%</b></div>
     <p class="qDescription"></p>
     <p class="qDisclaimer">Предварительный вид. Сечение профиля, размер короба, фурнитуру и оттенок уточняем по спецификации после замера.</p>
    </div>

   </div>
   <div class="catalogCalcOptions">
    <small>02 / КОМПЛЕКТАЦИЯ</small>${specialtyExample}
    <div class="catalogCalcDimensions">${dimensions.map(([label,field])=>`<label>${label}<input type="number" inputmode="numeric" min="1" max="20000" step="1" data-calc-field="${field}" value="${base[field]}"></label>`).join('')}</div>
    <p data-calc-range>${config.type==='metal'?'Укажите габариты одного изделия.':'Для нескольких проёмов начните с одного.'}</p>
    <div class="catalogCalcFields">${config.fields.map(([key,label,options])=>`<label>${label}<select data-calc-field="${key}">${options.map(([value,label])=>`<option value="${escape(value)}"${base[key]===value?' selected':''}>${escape(label)}</option>`).join('')}</select></label>`).join('')}</div>
   </div>
   <div class="catalogCalcTotal">
    <small>03 / СТОИМОСТЬ</small>
    <output data-calc-total aria-live="polite">${formatPrice(amount)}</output>
    <p data-calc-note>${notes(config,amount)}</p>
    <button type="button" class="catalogCalcAsk" data-request="Расчёт комплектации&#10;${escape(title)}">Получить точный расчёт</button>
    <a class="catalogCalcPhone phone" href="tel:+74952335855">+7 (495) 233-58-55</a>
   </div>
   <button type="button" class="qMini" hidden></button>
  </div>
  ${steelEnabled?renderSteelCalculator():""}
  <script type="application/json" data-calc-config>${configJson}</script>
 </section>`;
}
const palette = {
 white:'#ede9df',brown:'#735344',silver:'#aeb9b6',grey:'#727d80',beige:'#daceba',ral:'#7b977f',print:'#cdaa87',
};
const colorId = (value='') => ({Белый:'white',Коричневый:'brown',Серебристый:'silver',Серый:'grey',Бежевый:'beige','Покраска в RAL':'ral',Фотопечать:'print'}[value] || value);
function draw(root, config, values) {
  const {width,height,depth} = values;
  const scheme=root.querySelector('.catalogCalcScheme');
  const look = root.querySelector('.catalogCalcDrawing');
  look.dataset.calcFigure=config.figure==='metal' && values.finish==='print'?'print':config.figure;
  look.dataset.calcMount=values.mount==='Встроенный'||values.mount==='inset'?'inset':'overlay';
  look.style.setProperty('--calc-paint',palette[colorId(values.finish)] || '#c3c9bf');
  const label=root.querySelector('[data-calc-size]');
  label.textContent=width>0&&height>0 ? [width,height,...(depth>0?[depth]:[])].join(' × ')+' мм' : 'Размеры проёма';
  const ratio=Math.max(.31, Math.min(3.9,(width||config.base.width)/(height||config.base.height)));
  const w=Math.min(253,151*ratio), h=Math.min(151,253/ratio), left=(360-w)/2, top=(214-h)/2;
  const set=(part,props)=>{
    const node=scheme.querySelector('[data-diagram-'+part+']');
    for(const [k,v] of Object.entries(props))node.setAttribute(k,v);
  };
  set('frame',{transform:`translate(${left},${top})`});
  set('outline',{width:w,height:h});
  set('box',{width:w});
  for(const name of ['panel','pattern']) set(name,{width:w-14,height:h-24});
  set('left',{height:h-22});set('right',{height:h-22,x:w-7});
  set('base',{width:w-14,y:h-6});
  set('ruler',{d:`M0 ${h+12}h${w}M0 ${h+8}v8m${w} -8v8M-10 0v${h}m-4 0h8M-14 0h8`});
  set('pattern',{fill:'url(#'+scheme.querySelectorAll('pattern')[config.figure==='grille'?1:0].id+')'});
}
export function mountCatalogCalculator(root) {
  const config = JSON.parse(root.querySelector('[data-calc-config]').textContent);
  const controls = [...root.querySelectorAll('[data-calc-field]')];
  const preset = root.querySelector('[data-calc-preset]');
  const total = root.querySelector('[data-calc-total]'), note=root.querySelector('[data-calc-note]');
  const range = root.querySelector('[data-calc-range]');
  const ask = root.querySelector('.catalogCalcAsk');
  const mini=root.querySelector('.qMini');
  mini.onclick=()=>{ask.scrollIntoView({block:'center'});ask.focus({preventScroll:true})};
  new IntersectionObserver(([entry])=>mini.hidden=entry.isIntersecting).observe(total);
  const labels=Object.fromEntries(config.fields.map(([key,label,opts])=>[key,{label,options:Object.fromEntries(opts)}]));
  let latest,view;
  const scheme=root.querySelector('.catalogCalcScheme'), studio=root.querySelector('.qStudio');
  let unavailable=false,editing=false,settle;
  const wait=studio.querySelector('.qWait');
  const fallback=()=>{unavailable=true;studio.dataset.flat="";view=null;refreshView()};
  const observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return;
    observer.disconnect();
    import('./quote-view.js').then(({createView})=>{

      view=createView(studio,config,fallback);
      refreshView();
    }).catch(fallback);
  },{rootMargin:'240px'});
  observer.observe(root);
  function refreshView(){
    const valid=latest && Math.min(latest.width,latest.height,latest.depth||Infinity)>=200 &&
      Math.max(latest.width,latest.height,latest.depth||0)<=7000;
    const state=editing||!valid?'editing':unavailable?'fallback':view?'ready':'loading';
    studio.dataset.state=state;
    scheme.hidden=state!=='fallback';
    wait.hidden=state==='ready'||state==='fallback';
    if(!wait.hidden){
      wait.querySelector('strong').textContent=state==='loading'?'Подготовка модели':'Укажите размеры';
      wait.lastElementChild.textContent=state==='loading'?'Предпросмотр появится здесь':
        !editing&&latest?'Для 3D-просмотра нужны размеры от 200 до 7 000 мм':
        config.depth?'Введите ширину, высоту и глубину в мм':'Введите ширину и высоту проёма в мм';
    }
    if(state==='ready'){
      try{view(latest)}catch{fallback()}
    }
  }
  function chooseSize(node,key,state){
    if(node instanceof HTMLInputElement){
      const size=u(node.value);
      state[key]=Number.isInteger(size)&&size>0&&size<=20000?size:0;
    } else state[key]=node.value;
    return state;
  }
  function update(event) {
    clearTimeout(settle);
    editing=event?.type==='input' && event.target instanceof HTMLInputElement;
    if(editing)settle=setTimeout(()=>{editing=false;refreshView()},380);
    const values=controls.reduce((acc,node)=>chooseSize(node,node.dataset.calcField,acc),{});
    const amount=catalogQuoteResult(config,values);
    if(preset){
      const chosen=config.rows.find(row=>controls.every(node=>{
        const key=node.dataset.calcField;
        return key==='tint'? values.tint==='_': row[key]===values[key];
      }));
      preset.value=chosen?.id||'';
    }
    const sizeOk=Boolean(values.width&&values.height&&(!config.depth||values.depth));
    const previous=total.textContent;
    total.textContent=sizeOk?formatPrice(amount):'Укажите размеры';
    if(total.animate&&previous!==total.textContent&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
      total.animate([{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:240});
    mini.textContent=total.textContent+' · К расчёту ↓';
    note.textContent=sizeOk?notes(config,amount):'Можно оставить заявку и уточнить размеры позже.';
    if(config.type==='metal'){
      const limit=metalRange(values.drive);
      range.textContent=`Онлайн-расчёт: ширина ${limit.minWidth}–${limit.maxWidth}, высота 400–${limit.maxHeight} мм. Другие размеры рассчитаем по заявке.`;
    }
    const dimensions=[['Ширина',values.width],['Высота',values.height],['Глубина',values.depth]];
    const selected=(config.fields.map(([key])=>displaySpec(values[key]) ? labels[key].label+': '+labels[key].options[values[key]] : '').filter(Boolean));
    ask.dataset.request=['Расчёт комплектации',config.title,...dimensions.filter(([,v])=>v).map(([k,v])=>k+': '+v+' мм'),...selected,...(amount!=null?['Расчёт калькулятора: '+formatPrice(amount)]:[])].join('\n');
    draw(root,config,values);
    latest=sizeOk?{...values,color:palette[colorId(values.finish)]||'#bbc1bd',finishId:colorId(values.finish),inset:root.querySelector('.catalogCalcDrawing').dataset.calcMount==='inset',summary:selected.join(' · ')}:null;
    refreshView();
  }
  for(const node of controls){node.addEventListener('input',update);node.addEventListener('change',update);}
  preset?.addEventListener('change',()=>{
    const row=config.rows.find(r=>r.id===preset.value);
    if(row) for(const node of controls) node.value=row[node.dataset.calcField]??'_';
    else root.querySelector('[data-calc-field="width"]').value='';
    update();
    if(!row)root.querySelector('[data-calc-field="width"]').focus();
  });
  const query=new URLSearchParams(location.search);
  if(query.get('fromHome')==='1'){
    for(const node of controls){
      const value=query.get(node.dataset.calcField);
      if(query.get('unknown')==='1'&&node instanceof HTMLInputElement){node.value='';continue;}
      if(value===null)continue;
      if(node instanceof HTMLInputElement){
        const n=Number(value);
        if(Number.isInteger(n)&&n>=1&&n<=20000)node.value=String(n);
      }else if([...node.options].some(o=>o.value===value))node.value=value;
    }
  }
  update();
}
