import fs from 'node:fs';
import {previewDeduction} from './catalog-rates.js';

// Public, displayed prices use the category multiplier and round up to ₽10.
// The discount applies once to each displayed matrix cell. Blank source cells stay blank.
const rollerGrid=JSON.parse(fs.readFileSync('data/pd39-price-grid.json','utf8'));
const gateGrid=JSON.parse(fs.readFileSync('data/rolling-gate-price-grid.json','utf8'));
export const catalogPriceGrid=id=>id==='rolling-doors'?gateGrid:rollerGrid;
export const pricePages={
  catalog:[1.17,'PD/39N'],
  windows:[1.14,'PD/45N'],
  doors:[1.14,'PD/45N'],
  cottage:[1.18,'PD/39N'],
  shops:[1.13,'PD/39N'],
  standard:[1.19,'PD/39N','Таблица относится к базовым алюминиевым рольставням. Стальные конструкции рассчитываются индивидуально.'],
  'bathroom-shutters':[1.11,'PD/39N'],
  'alutech-shutters':[1.19,'PD/39N'],
  automatic:[1.17,'PD/39N'],
  shutters:[null,'PD/39N','Прозрачное полотно не входит в эту таблицу: ниже цены на базовую металлическую рольставню.'],
  'printed-shutters':[1.19,'PD/39N','Фотопечать не учтена в этой таблице: ниже цены на базовую металлическую рольставню.'],
  'rolling-doors':[1.18,''],
};
const drive={manual:'Ручное управление',motor:'Автоматическое управление'};
const currency=new Intl.NumberFormat('ru-RU');
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function gridAmount(base,multiplier) {
  return base==null ? null : (multiplier==null ? base : Math.ceil((base*multiplier)/10)*10)-previewDeduction;
}
export function renderCatalogPrice(id,title,withPrices) {
  if(!withPrices || !Object.hasOwn(pricePages,id))return '';
  const [multiplier,profile,context]=pricePages[id];
  const data=catalogPriceGrid(id);
  const heading=id==='rolling-doors'?'Стоимость рулонных ворот по размерам':context&&id!=='standard'?'Стоимость базовых металлических рольставней':'Стоимость рольставней по размерам';
  const mode=id==='automatic'?'motor':'manual';
  const w=data[mode].widths[0],h=data[mode].rows[0][0];
  const amount=gridAmount(data[mode].rows[0][1],multiplier);
  const number=amount=>currency.format(amount);
  const initialRequest=['Расчёт по таблице',title,...(profile?['Профиль: '+profile]:[]),'Размер: '+w+' × '+h+' мм',drive[mode],...(amount==null?[]:['Цена по таблице: '+number(amount)+' ₽'])].map(esc).join('&#10;');
  const options=values=>values.map(v=>`<option value="${v}">${v} мм</option>`).join('');
  const table=(kind,{widths,rows})=>`<div class="catalogPriceScroll" data-price-grid="${kind}" tabindex="0" role="region" aria-label="Таблица цен: ${drive[kind]}"${kind!==mode?' hidden':''}>
   <table><caption class="catalogPriceCaption">${drive[kind]}. Ширина и высота в миллиметрах, суммы в рублях.</caption>
   <thead><tr><th scope="col">Высота / ширина</th>${widths.map(v=>`<th scope="col" data-price-col="${v}">${v}</th>`).join('')}</tr></thead>
   <tbody>${rows.map(([height,...prices])=>`<tr data-price-row="${height}"><th scope="row">${height}</th>${prices.map((base,i)=>{
     const value=gridAmount(base,multiplier);
     return `<td data-price-col="${widths[i]}"${value==null?'':' data-price-amount="'+value+'"'}${kind===mode&&height===h&&widths[i]===w?' class="catalogPriceChosen"':''}>${value==null?'–':number(value)}</td>`;
   }).join('')}</tr>`).join('')}</tbody></table>
  </div>`;
  return `<section class="catalogPrice" id="catalog-price" data-catalog-price="${id}" data-price-title="${esc(title)}" data-price-profile="${profile}" aria-labelledby="catalog-price-title">
   <div class="catalogPriceIntro"><small>GLASS ROLLET · ЦЕНЫ ПО РАЗМЕРАМ</small><h2 id="catalog-price-title">${heading}</h2>
   <p>${profile?(context?context+' ':'')+`За основу взяли рольставни из профиля ${profile} в стандартном цвете: базовая комплектация, подвес на тяговых пружинах и встроенный способ монтажа.`:'В таблице цены для стандартных размеров въезда. Профиль, управление и способ монтажа подберём под ваш проём.'}</p></div>
   <div class="catalogPricePanel">
    <div class="catalogPriceChooser">
     <div class="catalogPriceSwitch" role="group" aria-label="Управление">${Object.entries(drive).map(([v,label])=>`<button type="button" data-price-mode="${v}" aria-pressed="${v===mode}">${label}</button>`).join('')}</div>
     <div class="catalogPriceSizes"><label>Ширина<select data-price-dimension="width">${options(data[mode].widths)}</select></label><label>Высота<select data-price-dimension="height">${options(data[mode].rows.map(r=>r[0]))}</select></label></div>
    </div>
    <div class="catalogPriceSummary"><small>СТОИМОСТЬ ЗА ИЗДЕЛИЕ</small><output data-price-output aria-live="polite">${amount==null?'По запросу':number(amount)+' ₽'}</output><span data-price-summary>${w} × ${h} мм${profile?' · '+profile:''}</span>
     <button type="button" data-price-request data-request="${initialRequest}">Уточнить стоимость</button></div>
   </div>
   <details class="catalogPriceDetails" data-price-details><summary>Посмотреть полную таблицу размеров</summary>
   <p class="catalogPriceAxes">Размеры в мм. По горизонтали — ширина, по вертикали — высота. Прочерк означает, что для размера нет цены в таблице.</p>
   ${Object.entries(data).map(([kind,grid])=>table(kind,grid)).join('')}</details>
   <p class="catalogPriceNote">Суммы указаны в рублях для ориентира. Точная стоимость зависит от комплектации вашего заказа.</p>
  </section>`;
}
