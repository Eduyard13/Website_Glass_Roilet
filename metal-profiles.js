// Profile references supplied by Glass Rollet. Dimensions refer to the profile,
// not the size of the finished shutter. Steel prices and grades are not supplied.
const aluminium=[
 ['AR/41 eco','41 × 8,5 мм','Пенонаполненный алюминий','foam'],
 ['AR/55 eco','55 × 11,5 мм','Пенонаполненный алюминий','foam'],
 ['AER44/S','44 × 9 мм','Усиленный экструдированный алюминий','extruded'],
 ['AER55/S','55 × 13,5 мм','Усиленный экструдированный алюминий','extruded'],
 ['AG/77','77 × 19 мм','Алюминиевый профиль для ворот','gate','rolling-doors.html'],
 ['AEG56','56 × 13,5 мм','Алюминиевый решётчатый профиль','grille','grille-shutters.html']
];
const steel=[
 ['solid','Сплошной стальной профиль','0,8 мм','Закрытое полотно без отверстий. Для помещений, где важно ограничить обзор.'],
 ['perforated','Перфорированный стальной профиль','1 мм','Полотно с отверстиями: сохраняет частичный обзор и пропускает свет.']
];
function esc(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
function arrow(){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 19 19 5M6 5h13v13"/></svg>'}

// An original schematic of the supplied steel lamella (not a fabrication drawing).
// The face and its perforation are illustrative; only the supplied dimensions are stated.
function steelDiagram(key,perforated){
 const a=key+'-metal', b=key+'-holes';
 return `<svg class="mpDiagram" viewBox="0 0 400 230" role="img" aria-label="${perforated?'Перфорированный':'Сплошной'} стальной профиль: 73 на 12 мм, толщина ${perforated?'1':'0,8'} мм">
 <defs>
  <linearGradient id="${a}" x1="0" y1="0" x2="0.14" y2="1"><stop stop-color="#f8faf8"/><stop offset=".23" stop-color="#c5cecb"/><stop offset=".55" stop-color="#eef0ef"/><stop offset=".81" stop-color="#a1afac"/><stop offset="1" stop-color="#647c78"/></linearGradient>
  <pattern id="${b}" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2.1" cy="2.1" r="1.4" fill="#42605b"/><circle cx="5.6" cy="5.6" r="1.4" fill="#42605b"/></pattern>
 </defs>
 <g fill="none" stroke="#c8b69b" stroke-width=".7" opacity=".65"><path d="M15 30h370M15 200h370M40 14v202M325 14v202" stroke-dasharray="3 5"/></g>
 <g transform="translate(38 32) skewY(10)">
   ${[0,72].map(y=>`<g transform="translate(0 ${y})">
    <path d="M12 5Q17 0 24 5H238Q252 5 251 12Q250 18 239 18H27Q22 39 27 59H239Q249 59 251 66Q252 72 240 72H22Q12 72 12 65Q12 59 22 58Q16 38 22 19Q11 19 9 13Q7 7 12 5Z" fill="url(#${a})" stroke="#59736e" stroke-width="1.1"/>
    <path d="M27 21H239Q234 36 239 56H27Q23 37 27 21Z" fill="${perforated?'url(#'+b+')':'url(#'+a+')'}" opacity="${perforated?'1':'.84'}"/>
    <path d="M25 14H241M25 65H241" stroke="#fff" stroke-opacity=".72"/>
    <path d="M240 5Q263 7 251 18Q245 39 251 59Q263 65 250 72" fill="none" stroke="#264b48" stroke-width="1.5"/>
   </g>`).join('')}
 </g>
 <g fill="none" stroke="#866340" stroke-width="1.3"><path d="M336 62V135M330 62h12M330 135h12M310 49h17M310 43v12m17-12v12"/><path d="M248 120l62 50h26" stroke-dasharray="3 3"/></g>
 <g font-size="12" font-family="Manrope, sans-serif" font-weight="700" fill="#795332"><text x="342" y="103">73 мм</text><text x="306" y="37">12 мм</text><text x="337" y="176">${perforated?'1':'0,8'} мм</text></g>
 </svg>`;
}
function aluDiagram(kind,key){
 const id='mp-alu-'+key;
 const solid=kind==='extruded',grid=kind==='grille';
 const scale=[.80,1.04,.86,1.04,1.28,1.06][key];
 return `<svg viewBox="0 0 170 120" class="mpAluDiagram" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f7faf9"/><stop offset=".48" stop-color="#c5d0ca"/><stop offset="1" stop-color="#79928a"/></linearGradient></defs>
 <g transform="translate(18 14) skewY(-9) scale(1 ${scale})"><path d="M5 14Q1 8 8 5H125Q140 5 140 12H20L15 43Q19 50 12 57H128Q140 57 139 63H12Q3 63 5 57L8 42Q4 26 5 14Z" fill="url(#${id})" stroke="#6b837a" stroke-width="1.2"/><path d="M13 18H130V53H13Z" fill="url(#${id})"/>${grid?'<rect x="34" y="25" width="74" height="20" rx="4" fill="#f3efe6" stroke="#6b837a"/>':solid?'<path d="M15 30h115M15 42h115" stroke="#6b837a" stroke-width="1.5" opacity=".6"/>':'<path d="M15 20h115v30H15Z" fill="#e1c999" opacity=".52"/>'}<path d="M12 57H131M15 15H130" stroke="#f8fbf8"/></g><path d="M19 97h130M19 92v11m130-11v11" stroke="#b48b60" stroke-width=".8"/></svg>`;
}
export function renderProfiles(){
 return `<div class="mpShowcase" id="metal-profiles" role="region" aria-labelledby="mp-showcase-title">
 <div class="mpIntro"><small>GLASS ROLLET · ИНЖЕНЕРИЯ ПОЛОТНА</small><h2 id="mp-showcase-title">Металл в двух исполнениях</h2><p>Алюминиевые и стальные ламели — разные по конструкции решения. Подберём материал под назначение проёма, требуемые габариты, частоту использования и внешний вид.</p><div class="mpJump"><a href="standard.html#aluminium-profiles">Алюминиевые профили ↓</a><a href="standard.html#steel-profiles">Стальные профили ↓</a></div></div>
 <div id="aluminium-profiles" class="mpAluminium"><div class="mpSubhead"><div><small>01 / АЛЮМИНИЙ</small><h3>Профили для классических систем</h3></div><p>Пенонаполненные, усиленные, воротные и решётчатые решения. Конкретную серию и применимость согласуем при подборе.</p></div>
 <div class="mpAluGrid">${aluminium.map(([name,dimensions,type,kind,href],i)=>`<article class="mpAluCard">${aluDiagram(kind,i)}<div><small>${esc(type)}</small><h4>${esc(name)}</h4><strong>${dimensions}</strong>${href?`<a href="${href}">К разделу ${arrow()}</a>`:''}</div></article>`).join('')}</div>
 <p class="mpFine">Размеры указаны по схеме профилей. Для комплектаций PD и AER44m/S в каталоге сохраняются собственные артикулы и цены; они не являются взаимозаменяемыми автоматически.</p></div>
 <div id="steel-profiles" class="mpSteel"><div class="mpSubhead"><div><small>02 / СТАЛЬ</small><h3>Стальные рольставни</h3></div><p>Сплошное или перфорированное полотно. Размер проёма, покрытие, цвет и управление подбираются индивидуально.</p></div>
 <div class="mpSteelGrid">${steel.map(([id,title,thickness,description],i)=>`<article class="mpSteelCard" data-steel-profile="${id}"><div class="mpSteelVisual"><small>ПРОФИЛЬ 0${i+1} · СТАЛЬ</small>${steelDiagram('card-'+id,id==='perforated')}</div><div class="mpSteelBody"><h3>${title}</h3><p>${description}</p><dl><div><dt>Высота ламели</dt><dd>73 мм</dd></div><div><dt>Глубина</dt><dd>12 мм</dd></div><div><dt>Толщина металла</dt><dd>${thickness}</dd></div><div><dt>Цвет и покрытие</dt><dd>По согласованию</dd></div></dl><div class="mpSteelAction"><div><small>Стоимость</small><strong>По запросу</strong></div><a class="btn" href="standard.html?material=steel&amp;steelProfile=${id}#catalog-calculator" data-select-steel="${id}">Рассчитать ${arrow()}</a></div></div></article>`).join('')}</div>
 <p class="mpFine">Геометрия показана схематично. Точные марки стали, артикул, допустимые размеры полотна и доступные покрытия уточняются в спецификации заказа.</p></div>
 </div>`;
}
export function renderSteelLink(route){
 if(!['grille-shutters','rolling-doors'].includes(route))return '';
 const grille=route==='grille-shutters';
 return `<aside class="mpCrosslink"><div><small>GLASS ROLLET · ДРУГОЕ РЕШЕНИЕ</small><h3>${grille?'Нужна стальная перфорация?':'Рассматриваете полотно из стали?'}</h3><p>${grille?'Перфорированная сталь отличается от алюминиевого решётчатого профиля AEG56.':'Сравните сплошной и перфорированный стальной профиль отдельно от алюминиевых воротных систем.'}</p></div><a href="standard.html#steel-profiles">Стальные рольставни ${arrow()}</a></aside>`;
}
export function renderMaterialSwitch(){
 return `<div class="mpMaterialSwitch" role="group" aria-label="Материал полотна" data-steel-switch><button type="button" aria-pressed="true" data-material="aluminium">Алюминиевые</button><button type="button" aria-pressed="false" data-material="steel">Стальные</button></div>`;
}
export function renderSteelCalculator(){
 return `<div class="mpSteelCalculator" data-steel-calculator hidden>
 <div class="mpCalcVisual"><small>01 / ВЫБРАННЫЙ ПРОФИЛЬ</small><div data-steel-diagram="solid">${steelDiagram('calculator-solid',false)}</div><div data-steel-diagram="perforated" hidden>${steelDiagram('calculator-perforated',true)}</div><h3 data-steel-heading>Сплошной профиль</h3><p data-steel-detail>73 × 12 мм · сталь 0,8 мм</p><p class="mpFine">Инженерная схема ламели. Конструкция и размеры изделия уточняются при расчёте.</p></div>
 <div class="mpCalcOptions"><small>02 / КОМПЛЕКТАЦИЯ</small><div class="mpCalcSizes"><label>Ширина проёма, мм<input type="number" inputmode="numeric" min="1" max="20000" step="1" value="1000" data-steel-field="width"></label><label>Высота проёма, мм<input type="number" inputmode="numeric" min="1" max="20000" step="1" value="1500" data-steel-field="height"></label></div>
 <label>Профиль<select data-steel-field="profile"><option value="solid">Сплошной · 0,8 мм</option><option value="perforated">Перфорированный · 1 мм</option></select></label>
 <label>Управление<select data-steel-field="drive"><option>Подобрать</option><option>Ручное</option><option>Электропривод с кнопкой</option><option>Электропривод с пультом</option></select></label>
 <label>Монтаж<select data-steel-field="mount"><option>Подобрать</option><option>Накладной</option><option>Встроенный</option></select></label>
 <label>Желаемый цвет / RAL<input type="text" data-steel-field="finish" maxlength="60" placeholder="Например, графит"></label>
 <p class="mpFine">Цвет, управление и способ монтажа согласуем по размерам.</p></div>
 <div class="mpCalcTotal"><small>03 / СТОИМОСТЬ</small><output>По запросу</output><p>Сталь рассчитывается отдельно: учтём габариты, материал, покрытие и совместимость комплектующих.</p><button type="button" data-steel-request data-request="Расчёт стальных рольставней">Получить точный расчёт</button><a class="phone" href="tel:+74952335855">+7 (495) 233-58-55</a></div>
 </div>`;
}
