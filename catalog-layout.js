import {renderCatalogPassport} from "./catalog-passport.js";
import {renderCatalogEducation} from "./catalog-education.js";
import {renderCatalogPrice} from "./catalog-price.js";
import {renderCatalogWorks} from "./catalog-works.js";
import {renderCatalogFollowup} from "./catalog-followup.js";
import {renderCatalogJourney} from "./catalog-journey.js";

const benefits = [
  [
    "Замер без доплаты",
    "При оформлении заказа.",
    "M2 7h20v10H2zM6 7v5m4-5v3m4-3v5m4-5v3",
  ],
  [
    "Доставка без доплаты",
    "Если монтаж выполняет Glass Rollet.",
    "M5 18H2V5h13v13H9m6-10h4l3 5v5h-1m-6 0h2M5 18a2 2 0 1 0 4 0 2 2 0 0 0-4 0m12 0a2 2 0 1 0 4 0 2 2 0 0 0-4 0",
  ],
  [
    "Производим и устанавливаем с 2012 года",
    "Москва и Московская область.",
    "M2 21V10l7-5v5l7-5v5l6-4v15zM6 15h2m3 0h2m3 0h2",
  ],
  [
    "3 года гарантии на конструкцию",
    "Условия фиксируем в договоре.",
    "M12 2l9 4v6q-1 6-9 10-8-4-9-10V6zM8 12l3 3 5-6",
  ],
  [
    "Расчёт по вашим размерам",
    "Укажите габариты и комплектацию в 3D-студии.",
    "M4 2h16v20H4zM8 6h8v3H8zM8 13h1m3 0h1m3 0h1M8 17h1m3 0h1m3 0h1",
  ],
];
const highlights = [
  [
    "Собственное производство в Москве",
    "Изготавливаем конструкцию по размерам вашего проёма.",
  ],
  [
    "Опытные монтажные бригады",
    "Замеряем, устанавливаем и проверяем ход полотна на объекте.",
  ],
  ["Условия для постоянных клиентов", "Обсудим скидку на повторный заказ."],
];
const icon = (d) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`;

// Shared two-way contact panel, using the site's existing nextStep/bookingPanel design.
const contactPanel = (title, sectionId = "catalog-contact") => {
  const category=String(title).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const card=(cls,tag,heading,description,label,reason,path)=>`<div class="${cls}" data-catalog-contact-card>
    <div><small>${icon(path)} Glass Rollet / ${tag}</small><h2>${heading}</h2><p>${description}</p></div>
    <div class="catalogContactFields"><label>Номер телефона<input type="tel" inputmode="tel" autocomplete="tel" maxlength="25" placeholder="+7 (___) ___-__-__"></label>
    <button type="button" data-catalog-contact-action data-request="${reason}&#10;${category}">${label}</button></div></div>`;
  return `<section class="nextStep catalogContactPair" id="${sectionId}" aria-label="Консультация и замер">
    ${card('consultPanel','Консультация','Обсудим ваше решение?','Поможем подобрать комплектацию и ответим на вопросы. Укажите телефон для обратной связи.','Перезвоните мне','Обратный звонок','M7 3H4Q2 3 2 6q0 7 6 13 6 5 10 3l3-3-5-5-3 3q-4-2-6-6l3-3z')}
    ${card('bookingPanel','Выезд специалиста','Запланируем замер','Проверим размеры и особенности монтажа на вашем объекте. Оставьте телефон, чтобы согласовать время выезда.','Вызвать замерщика','Вызвать замерщика','M3 8h18v8H3zM6 8v5m4-5v3m4-3v5m4-5v3')}
  </section>`;
};

export function catalogLayout(
  id,
  copy,
  {
    image = "",
    studio = "configurator.html",
    index = "",
    mechanism = "",
    related = "",
    journey = null,
    products,
    hasPrices = false,
    pricePreview = false,
    calculator = "",
    newYear,
    requestOnly = false,
  },
) {
  const { title, intro, heading } = copy;
  const request = (label, reason = label, cls = "") =>
    `<button type="button" class="${cls}" data-request="${reason}&#10;${title}">${label}</button>`;
  const target = products
    ? id + ".html#configurations"
    : id === "catalog"
      ? "catalog.html#categories"
      : studio;
  const promotion = newYear
    ? `<aside class="miniHoliday" data-offer="new-year" ${newYear.active ? "" : "hidden"}>
 <small>НОВОГОДНЯЯ АКЦИЯ</small><strong>Скидка 30%</strong>
 ${request("Заказать со скидкой", "Новогодняя акция — Скидка 30%")}
 <a href="new-year.html">Условия акции</a></aside>`
    : "";
  const priceBlock = renderCatalogPrice(id,title,pricePreview);
  const mobileSections = [
    [products ? "configurations" : "categories","Комплектации"],
    ...(id==="standard"?[["steel-profiles","Стальные профили"]]:[]),
    ["catalog-calculator","Калькулятор"],
    ["catalog-works","Наши работы"],
    ...(priceBlock ? [["catalog-price","Таблица цен"]] : []),
    ["catalog-education","Полезная информация"],
    ["catalog-contact","Консультация"]
  ];
  const mobileJumps = `<nav class="mobileCatalogNav" aria-label="Быстрый переход по каталогу"><strong>К разделам страницы</strong><div>${mobileSections.map(([anchor,label])=>`<a href="${id}.html#${anchor}"><span>${label}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 5v14m-6-6 6 6 6-6"/></svg></a>`).join("")}</div></nav>`;
  return `<div class="catalogHead"><div class="catalogBackdrop" aria-hidden="true">${image}</div><section>
 <div class="catalogCover"><div>
 <small>${id === "catalog" ? "GLASS ROLLET" : '<a href="catalog.html">Каталог</a>　/　Glass Rollet'}</small>
 <h1>${title}</h1><p>${intro}</p>
 <div class="catalogActions">${request("Рассчитать стоимость", "Расчёт стоимости")}<a href="${target}">К комплектациям ↓</a>${id==="standard"?'<a href="standard.html#steel-profiles">Стальные профили ↓</a>':""}</div>
 </div></div>
 <ul class="catalogBenefits">${benefits.map(([label, text, path], i) => `<li>${icon(path)}<div><strong>${label}</strong>${i !== 4 ? text : requestOnly ? request("Уточнить стоимость", "Расчёт стоимости", "catalogBenefitRequest") : `<a href="${studio}">${text}</a>`}</div></li>`).join("")}</ul>
 </section></div>
 <section class="catalogHighlights">${mobileJumps}${highlights.map(([label, text], i) => `<div><small>0${i + 1}</small><h3>${label}</h3><p>${text}</p></div>`).join("")}${promotion}</section>
 ${products || `<section class="catalogJump" id="categories"><h2>Подберите комплектацию под ваш проём</h2>${index || `<a class="btn" href="${studio}">Открыть 3D-студию</a>`}</section>`}
 ${renderCatalogFollowup(id, title, {hasCards: Boolean(products), hasPrices})}
 ${calculator}
 ${renderCatalogWorks(id)}
 ${priceBlock}
 ${contactPanel(title)}
 ${renderCatalogEducation(id,title)}
 ${renderCatalogPassport(id,copy,{mechanism,studio,requestOnly})}
 ${contactPanel(title, "catalog-contact-after-passport")}
 ${id === "catalog" ? related : renderCatalogJourney(id,{...journey})}`;
}
