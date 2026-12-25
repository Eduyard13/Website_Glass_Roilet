import {GEO_CITIES} from "./geo-cities.js";
import {renderCompany} from "./company-layout.js";
import {consentLabel,legalContact,legalFooter,privacyPage,consentPage,cookiesPage,termsPage} from "./legal-content.js";
import {gallery} from './gallery.js';
import {publishExtraProductPages} from './catalog-products.js';
import {navigation,meta,sitemap,publish,catalogPage,metadata,legacyTargets} from "./editorial.js";
import fs from "node:fs";
import sharp from "sharp";
import { build } from "esbuild";
import { createHash } from "node:crypto";
const read = (n) => JSON.parse(fs.readFileSync("data/" + n + ".json"));
const [m, p, g, v] = ["manifest", "projects", "gallery", "videos"].map(read);
const write = (n, s) => fs.writeFileSync("dist/" + n, s);
fs.mkdirSync("dist", { recursive: true });
for(const f of ["cookie-preferences.js","cookie-preferences.css"])write(f,fs.readFileSync(f));
for (const f of ["inter", "manrope"]) {
  const dir = "node_modules/@fontsource-variable/" + f + "/";
  write(f + ".txt", fs.readFileSync(dir + "LICENSE"));
  for (const lang of ["latin", "cyrillic"])
    write(
      f + lang + ".woff2",
      fs.readFileSync(dir + "files/" + f + "-" + lang + "-wght-normal.woff2"),
    );
}
for (const [i, x] of m.entries()) {
  const buf = fs.readFileSync("media/" + x.file);
  if (createHash("sha256").update(buf).digest("hex") !== x.sha256)
    throw Error(x.file);
  if (i < 3 || i > 96 || (i >= 26 && i < 44 && ![38, 41, 42].includes(i)))
    continue;
  x.set = [];
  for (const w of new Set([Math.min(540, x.width), Math.min(1920, x.width)])) {
    let file = i + "-" + w + ".webp";
    if (!fs.existsSync("dist/" + file))
      await sharp(buf)
        .resize(w)
        .webp({ quality: 86 })
        .toFile("dist/" + file);
    x.set.push(file + " " + w + "w");
    x.src = file;
  }
}
for (const file of fs.readdirSync("dist"))
  if (/^model-[A-Z0-9]+\.js$/.test(file)) fs.unlinkSync("dist/" + file);
await build({
  entryPoints: ["app.js"],
  bundle: true,
  format: "esm",
  splitting: true,
  outdir: "dist",
  minify: true,
});
fs.cpSync('engineering','dist/engineering',{recursive:true});
if(process.env.SITE_URL && new URL(process.env.SITE_URL).hostname==='glass-rollet.ru')fs.cpSync('api','dist/api',{recursive:true});
write("style.css", fs.readFileSync("style.css"));
write("geo-map.css", fs.readFileSync("geo-map.css"));
for(const f of ["geo-map-runtime.js","geo-cities.js"])write(f,fs.readFileSync(f));
write("mobile-touch.css", fs.readFileSync("mobile-touch.css"));
write("home-showroom.css",fs.readFileSync("home-showroom.css"));
write(
  "icon.svg",
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path stroke="#b87343" stroke-width="5" d="M2 9H38M2 20H38M2 31H38"/></svg>',
);
const img = (id, a, fast = false) => {
  const x = typeof id === "number" ? m[id] : m.find((x) => x.file === id);
  return `<img src="${x.src}" srcset="${x.set.join(",")}" sizes="(max-width:760px) 100vw, ${fast ? "100vw" : "50vw"}" width="${x.width}" height="${x.height}" alt="${a}" ${fast ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
};
const link = (h, t, c = "btn") => `<a class="${c}" href="${h}">${t}</a>`,
  cfg = "configurator.html",
  calc = link(cfg + "#options", "Рассчитать стоимость"),
  see = link(cfg, "Смотреть в 3D", "btn line"),
  measure = '<button data-request="Замер">Вызвать замерщика</button>';
const logo = '<a class="brand" href="index.html"><svg viewBox="0 0 184 180" fill="currentColor" aria-hidden="true"><path d="M55 1H183L169 19H37ZM33 24H181L166 42H14ZM17 47H180L164 65H1ZM15 70H73V88H1ZM15 93H73V111H1ZM15 116H73V134H1ZM15 139H153V157H1ZM15 162H157L142 180H1ZM123 93H180V111H107Z"/><path fill="#C77C55" d="M157 111H180V139L157 162Z"/></svg>Glass Rollet</a>',
  phone = (n) =>
    `<a class="phone" href="tel:+7${n}2335855">+7 (${n}) 233-58-55</a>`,
  mail = '<a href="mailto:info@glass-rollet.ru">info@glass-rollet.ru</a>';
const messengerUrls = {
  Telegram: "https://t.me/glasssrollet",
  WhatsApp: "https://wa.me/79164259777",
  MAX: "https://max.ru/u/f9LHodD0cOJDeeNgCfSu2YSgLH57P-ZJk_jSyR7zNR41sjA42rsT_OR5SKU"
};
const messengerLink = (n, labelled=false) => `<a data-messenger="${n}" href="${messengerUrls[n]}" target="_blank" rel="noopener noreferrer" title="Написать в ${n}" aria-label="Написать в ${n}"><img src="v3.1/${n.toLowerCase()}.svg" width="${labelled?27:32}" height="${labelled?27:32}" alt="">${labelled?n:''}</a>`;
const messengers=`<div class="social">${Object.keys(messengerUrls).map(n=>messengerLink(n)).join("")}</div>`;
const art=(i,alt)=>`<img src="v3.1/arch${i}.webp" alt="${alt}" width="619" height="619">`;
const cover=(h,t,i,buttons='',toggle=false)=>`<div class="cover"><div><small>GLASS ROLLET　 /　 МОСКВА И ОБЛАСТЬ</small><h1>${h}</h1><p>${t}</p>${buttons}</div><div class="visual">${art(i,h)}${toggle?art(1,"Классические рольставни")+'<div class="switch"><button aria-pressed="true">Прозрачные</button><button aria-pressed="false">Классические</button></div>':''}</div></div>`
import {diagram} from "./anatomy.js";
const concierge = `<aside id="grConcierge" aria-label="Персональный сервис">
<button type="button" class="grLaunch" aria-expanded="false" aria-controls="grConsult" aria-label="Обсудить проект">
<span class="grMedal"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h18v13H11l-5 4v-4H3zM7 9h10M7 12h6"/></svg></span>
<span style="color:#ffdc94">Обсудить проект<small>Персональный сервис</small></span><span class="grUp" aria-hidden="true">↗</span></button>
<div id="grConsult" role="dialog" aria-labelledby="grQuestion" inert hidden>
<button type="button" class="grDismiss" aria-label="Закрыть консультацию">×</button>
<div class="grBrand">Glass Rollet</div><h2 id="grQuestion">Обсудим ваш проект?</h2>
<p>Подберём индивидуальное решение для вашего дома или коммерческого объекта.</p>
<form data-concierge data-lead method="post" action="https://glass-rollet.ru/api/request.php">
<input name="name" autocomplete="name" placeholder="Введите ваше имя" aria-label="Введите ваше имя" required maxlength="60" pattern=".*\\S.*">
<input type="tel" name="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" aria-label="Номер телефона" maxlength="25" required>
<button class="grSend" type="submit">Получить консультацию <span aria-hidden="true">↗</span></button>
<label class="legalConsent"><input type="checkbox" required>${consentLabel}</label>
</form>
<div class="grDirect"><div>Прямая связь со специалистом</div>${phone(495)}
<div class="grChats">${Object.keys(messengerUrls).map(n=>messengerLink(n,true)).join('')}</div></div>
</div></aside>`;
const form = `<form data-lead method="post" action="https://glass-rollet.ru/api/request.php"><h2>Обсудим ваш проект?</h2><input name="name" autocomplete="name" placeholder="Ваше имя" aria-label="Ваше имя" maxlength="60" required><input name="tel" type="tel" autocomplete="tel" placeholder="Телефон" aria-label="Телефон" pattern="[+0-9 \\(\\)\\-]{7,25}" required><input name="city" placeholder="Населённый пункт" aria-label="Населённый пункт" maxlength="80" required><label class="legalConsent"><input type="checkbox" required>${consentLabel}</label><p>Отправим заявку специалисту. Он свяжется с вами по указанному номеру.</p><button>Отправить заявку</button></form>`;
// Add approved PDFs to legal/ to publish them in the shared footer.
const documents = [
  ["cookies","Политика использования cookie"],
  ["terms","Пользовательское соглашение"]
].map(([key,title])=>{
  const file = 'legal/'+key+'.pdf'
  if(!fs.existsSync(file)) return ''
  fs.mkdirSync('dist/legal',{recursive:true})
  fs.copyFileSync(file,'dist/'+file)
  return `<a href="${file}" target="_blank" rel="noopener">${title}</a>`
}).join('')
const divider='<div class="fillet" aria-hidden="true"></div>'
const footer=`<footer id="signature">
<svg class="facade" aria-hidden="true" viewBox="0 0 640 410" fill="none" stroke="currentColor">
<path d="M5 410V151L350 24L633 135V410M5 169L350 42L633 153M350 24V410M342 45V410M358 45V410M170 108V410M492 98V410"/>
${Array.from({length:19},(_,i)=>`<path d="M5 ${183+14*i}L350 ${56+19*i}L633 ${167+15*i}"/>`).join('')}
</svg>
<div class="invitation"><div><small>Архитектура комфорта</small><p>Открывайте пространство.<br>Сохраняйте комфорт.</p></div>
<button data-request="Обсудить ваш проект">Обсудить ваш проект<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" aria-hidden="true"><path d="M2 16L16 2M4 2H16V14"/></svg></button></div>
${divider}
<div class="bottom">
<div>${logo}<p>Изготавливаем и устанавливаем рольставни в Москве, Подмосковье и соседних городах.</p><small>С 2012 года</small></div>
<div class="directory"><b>Рольставни</b><a href="shutters.html">Прозрачные</a><a href="standard.html">Классические</a><a href="configurator.html">3D-студия</a><a href="catalog.html">Каталог</a><a href="services.html">Услуги</a></div>
<div class="directory"><b>Компания</b><a href="projects.html">Наши проекты</a><a href="company.html">О компании</a><a href="contacts.html">Контакты</a><a href="blog.html">Блог</a><a href="offers.html">Акции</a></div>
<div class="channels"><b>Связаться с нами</b>${phone(495)}${phone(985)}${mail}${messengers}</div>
</div>${divider}
<div class="credits"><div>© Glass Rollet, 2026</div><small>Москва и МО · Тверь · Тула · Калуга · Рязань · Владимир</small><a href="contacts.html#map">Зона выезда</a></div>
${legalFooter}
${documents?'<div class="documents">'+documents+'</div>':''}
</footer>`
// Keep short Russian linking words with the next word. Keep semantic phrases
// together when they fit; the phrase itself may wrap on very narrow screens.
const mastheadPhrases = [
  "с ручным управлением", "для коммерческих помещений", "для магазинов",
  "и торговых центров", "для дачи", "и загородного дома",
  "и специальные предложения", "персональных данных",
  "до безупречной установки", "в которых хочется жить",
  "СНТ Кузьминский лес", "КП Истра-Кантри-Клаб-3",
  "от косого дождя", "стоимость рольставней",
  "для летней площадки кафе", "или мягкие окна?"
];
const formatMasthead = body => body.replace(/<h1>([\s\S]*?)<\/h1>/,(_,title)=>{
  for (const phrase of mastheadPhrases)
    title = title.replace(phrase, '<span class="mastheadPhrase">'+phrase+'</span>');
  return '<h1>' + title.replace(/(?<![\p{L}\p{N}-])(в|во|к|ко|с|со|у|о|об|от|до|за|из|на|над|под|по|при|без|для|и|а|но|или|не|КП|СНТ) +(?=[\p{L}\p{N}])/giu,'$1&nbsp;') + '</h1>';
});
const page = (name, original, description, body, title=metadata[name]?.title||original,desc=metadata[name]?.description||description) =>
  write(
    name + ".html",
    `<!doctype html><html lang="ru"><head><meta charset="utf-8"><base href="${process.env.SITE_URL?new URL(process.env.SITE_URL).pathname.replace(/\/?$/,"/"):"/Website_Glass_Roilet/"}"><meta name="viewport" content="width=device-width,initial-scale=1">${Object.hasOwn(legacyTargets,name)?`<meta http-equiv="refresh" content="0;url=${legacyTargets[name]}">`:""}<title>${title} — Glass Rollet</title><meta name="description" content="${desc}">${meta(name,title,desc)}<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="https://eduyard13.github.io/Website_Glass_Roilet/${m[84].src}"><link rel="icon" href="icon.svg">${name==="contacts"?'<link rel="stylesheet" href="leaf/leaflet.css"><script defer src="leaf/leaflet.js"></script>':""}<link rel="stylesheet" href="style.css?v=72">${name==="contacts"?'<link rel="stylesheet" href="geo-map.css?v=4">':""}${["standard","grille-shutters","rolling-doors"].includes(name)?'<link rel="stylesheet" href="engineering/metal-profiles.css?v=1">':""}${name==="standard"?'<script type="module" src="engineering/metal-profiles.js?v=1"></script>':""}${body.includes('class="ciGuide')?'<link rel="stylesheet" href="engineering/controls.css">':''}<link rel="stylesheet" href="cookie-preferences.css?v=1"><script defer src="cookie-preferences.js?v=1"></script><script type="module" src="app.js?v=${body.includes('data-catalog-calculator=')?'54':'47'}&amp;legal=1${name==="contacts"?"&amp;geo=2":""}" ></script>${name==="contacts"?'<script type="module" src="geo-map-runtime.js?v=1"></script>':""}${/class="gr(Cut|Part)"/.test(body)?'<link rel="stylesheet" href="engineering/detail.css"><script type="module" src="engineering/detail.js?v=5"></script>':''}${body.includes('class="grPart"')?'<link rel="stylesheet" href="engineering/parts.css?v=2">':''}${body.includes('class="miPros"')?'<link rel="stylesheet" href="engineering/material.css">':''}${body.includes('data-catalog-calculator=')?'<link rel="stylesheet" href="engineering/quote.css?v=3">':''}${body.includes('data-finish-studio')?'<link rel="stylesheet" href="engineering/finish.css?v=4"><script type="module" src="engineering/finish.js?v=3"></script>':''}${body.includes('data-anatomy')?'<link rel="stylesheet" href="engineering/anatomy.css?v=3"><script type="module" src="engineering/anatomy.js?v=2"></script>':''}${body.includes('data-profile-film=')?'<link rel="stylesheet" href="engineering/profiles.css"><script type="module" src="engineering/profiles.js?v=7"></script>':''}${body.includes('id="storage-architecture"')?'<link rel="stylesheet" href="engineering/storage.css"><script type="module" src="engineering/storage.js?v=2"></script>':''}${body.includes('class="siCard')?'<link rel="stylesheet" href="engineering/structural.css?v=2"><script type="module" src="engineering/structural.js?v=4"></script>':''}${body.includes('data-motor=')?'<link rel="stylesheet" href="engineering/motor.css' + (body.includes('id="spring-drive"')?'?v=2':'') + '">':''}${/(data-profile-film=|data-demo=|data-motor=|class="siCard|class="saView")/.test(body)?'<link rel="stylesheet" href="engineering/play.css?v=2">':''}${name==="index"?'<link rel="stylesheet" href="home-showroom.css?v=9">':''}<link rel="stylesheet" media="(max-width:1024px)" href="mobile-touch.css?v=3"></head><body><header><div>${logo}<nav id="primary" aria-label="Основное меню">${navigation(name)}${messengers}</nav><div class="direct">${phone(495)}${messengers}</div><button id="menu" aria-controls="primary" aria-label="Меню" aria-expanded="false">☰</button></div></header><main>${name==="index"?body:formatMasthead(body)}</main>${footer}<dialog id="request"><button class="close" aria-label="Закрыть">×</button>${form}</dialog><dialog id="popup"></dialog>${concierge}</body></html>`.replace(/href="(measure|fabrication|installation|service|production|warranty|reviews)\.html"/g,(_,id)=>`href="${legacyTargets[id]}"`),
  );
const symbol = (i) =>
  `<svg width="54" height="54" viewBox="0 0 48 48" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="${
    [
      "M8 5H40V28H8ZM8 10H40M8 16H40M8 22H40M15 28V40L11 36M15 40L19 36M33 42V31L29 35M33 31L37 35",
      "M7 5H41V43H7ZM24 5V43M11 24L16 18L21 24M27 21L32 27L37 21",
      "M15 14H33V44H15ZM19 19H29V24H19ZM20 33H28M24 29V37M15 9Q24 1 33 9M19 12Q24 7 29 12",
      "M20 5H28V17L24 21V32L34 38V43M13 21A13 13 0 1 0 35 21M35 14L39 23L30 21",
      "M4 12H44V36H4ZM10 12V24M17 12V19M24 12V24M31 12V19M38 12V24",
      "M12 4H36V36H12ZM7 10V42H30M17 14H31M17 21H31M17 28H26",
      "M4 42V20L16 12V20L28 12V20L40 12V42ZM10 29H18V36H10ZM26 29H34V36H26Z",
      "M30 6L23 13L12 9L17 4Q5 3 6 16L13 23L33 43L42 34L22 15Z",
    ][i]
  }"/></svg>`;
const facts =
  '<div class="facts"><b><strong>С 2012</strong>года в Москве</b><b><strong>7</strong>монтажных бригад</b><b><strong>450+</strong>клиентов доверились нам</b><b><strong>3 года</strong>гарантии на конструкцию с нашим монтажом</b></div>';
const objects = ["Терраса", "Веранда", "Беседка"],
  uses = (full = false) =>
    `<section><h2>Где установить рольставни?</h2><div class="grid">${objects.map((o, i) => `<a class="card" id="place${i}" href="${cfg}?building=${i}">${img([8, 12, 46][i], o)}<h3>${o} &#8599;︎</h3>${full ? "<p>" + ["Закройте открытый край настила от косого дождя.", "Сохраните вид на сад и защитите обеденную зону от ветра.", "Выберите, какие стороны оставить открытыми для проветривания."][i] + "</p><b>Подобрать систему →</b>" : ""}</a>`).join("")}</div></section>`;
const faqItems = read("questions");
const faq = `<section class="answers"><small>GLASS ROLLET　 /　 КОНСУЛЬТАЦИЯ</small><h2>Частые вопросы</h2><div>${faqItems.map(([q,a,url,label],i)=>`<details><summary><span>${String(i+1).padStart(2,"0")}</span>${q}</summary><p>${a}</p><a href="${url}">${label} ↗</a></details>`).join("")}</div></section>`;
const cta = (id="catalog") => {
  const [title,copy,button] = {
    reviews:["Расскажите о результате","Как прошёл монтаж и удобно ли пользоваться рольставнями? Поделитесь впечатлениями от работы нашей команды.",'<a class="btn" href="mailto:info@glass-rollet.ru?subject=Отзыв">Написать отзыв ↗</a>'],
    service:["Обсудить ремонт","Расскажите, что изменилось в работе полотна или привода. Уточним модель и согласуем осмотр.",'<button data-request="Сервис и ремонт">Запросить осмотр</button>'],
    warranty:["Задать вопрос о гарантии","Подготовьте номер договора и дату монтажа. Так мы быстрее найдём комплектацию вашего заказа.",'<button data-request="Вопрос о гарантии">Связаться с нами</button>'],
    offers:["Уточнить условия заказа","Укажите, где планируете установить рольставни и когда нужен монтаж. Проверим доступные предложения.",'<button data-request="Условия заказа">Узнать условия</button>']
  }[id] || ["Запланировать замер","Согласуем время выезда. На месте проверим размеры проёмов, основание для креплений и расположение короба.",measure];
  const region = id==="index" ? `<div class="regionPanel"><small>География работ</small><h2>Москва и область</h2><p>Выезжаем на замер и монтаж в Москве и Подмосковье. Посмотрите на карте, где работает наша команда.</p><div><a href="contacts.html#map">Карта выезда ↗</a><a href="reviews.html">Оставить отзыв ↗</a></div></div>` : "";
  return `<section class="nextStep">${region}<div class="bookingPanel"><div><small>Glass Rollet　 /　 ${["service","warranty","reviews","offers"].includes(id)?"Обратная связь":"Выезд специалиста"}</small><h2>${title}</h2><p>${copy}</p></div>${button}</div></section>`;
};
const scene = (mode) =>
  `<article><section id="scene" data-mode="${mode}"><h2>${mode === "part" ? "Как устроена система" : mode === "mini" ? "Посмотрите, как это работает" : "Визуализация"}</h2><div id="tools"></div><div class="studio"><div id="view"></div><div id="parts"></div></div><div id="controls"></div></section></article>`;
const videos = `<section><h2>Рольставни в движении</h2><div class="grid">${v.map(({ url, poster }, i) => `<div class="film"><button class="video" data-id="${url.split("=")[1]}">${img(poster, "Воспроизвести видео " + (i + 1))}</button><a href="${url}" target="_blank" rel="noopener"><span>Видео ${String(i+1).padStart(2,"0")}</span> YouTube ↗</a></div>`).join("")}</div></section>`;
const card = (x, i) =>
  `<a href="project-${i}.html" class="card project" data-tint="${x.tint}">${img(x.photos[0],x.name,i===0)}<div><small>${x.area}</small><h3>${x.name}</h3><span>${x.quantity} шт.　·　${x.tint}　·　${x.control}</span><i>↗</i></div></a>`;
const lead =
    "Изготавливаем и устанавливаем рольставни для террас, веранд и беседок в Москве и области",
  title = "Прозрачные рольставни из поликарбоната";
const models = [
  ["shutters","Прозрачные рольставни","Вид на сад","Закрываем террасу от ветра и дождя. Через прозрачное полотно вы видите сад, а в помещение по-прежнему поступает дневной свет."],
  ["standard","Классические рольставни","Приватность","Если окна выходят на дорогу или соседний участок, мы подберём непрозрачное полотно. В закрытом положении оно перекроет обзор с улицы."]
];
page("catalog","Рольставни для дома и террасы","Сравните прозрачные и обычные рольставни для вашего дома в Москве и области.",
  catalogPage("catalog",{related:
  `<div class="collectionHero"><div class="cover panorama"><div><small>GLASS ROLLET　 /　 КОЛЛЕКЦИЯ</small>
<div aria-live="polite">${models.map(([slug,name,tag,copy],i)=>`<div data-option ${i?'hidden':''}><h2>${name}</h2><p>${copy}</p>${link(slug+'.html','Подробнее ↗')}${link(cfg+'?type='+i,'Настроить в 3D','btn line')}</div>`).join('')}</div></div>
<aside class="visual">${art(0,"Терраса с прозрачным полотном")}${art(1,"Та же терраса со сплошным полотном")}<div class="switch" role="group" aria-label="Тип рольставней"><button aria-pressed="true">Прозрачные</button><button aria-pressed="false">Классические</button></div></aside></div></div>
<noscript><section>${link("standard.html","Классические рольставни")}</section></noscript>`}));
page(
  "shutters",
  "Прозрачные рольставни из монолитного поликарбоната",
  "Устройство прозрачной системы, оттенки полотна, управление и уход.",
  catalogPage("shutters",{image:art(3,models[0][1]),studio:cfg+"?type=0",mechanism:diagram.replace('<article><section','<div').replace('</section></article>','</div>'),journey:{questions:{items:faqItems}}}),
);
page("standard","Металлические рольставни: алюминиевые и стальные","Алюминиевые и стальные рольставни по размерам проёмов. Сплошные и перфорированные полотна, индивидуальный подбор в Москве и области.",
  catalogPage("standard",{image:art(1,models[1][1]),studio:cfg+"?type=1",journey:{questions:{items:[["Как подготовиться к расчёту?", "Сообщите примерную ширину и высоту каждого проёма и количество изделий. Если размеров пока нет, выберите «Не знаю размеры» в 3D-студии."], ["Можно ли сочетать два вида рольставней?", "Да, для разных проёмов мы можем подобрать разные полотна. Например, со стороны улицы установить непрозрачные рольставни, а со стороны сада — прозрачные."], ["Что влияет на стоимость?", "Мы учитываем размеры и количество проёмов, тип профиля, управление и условия монтажа. Итоговую комплектацию согласуем с вами после замера."]]}}}));
page(
  "configurator",
  "Рольставни в 3D",
  "Выберите строение, проёмы и размеры для расчёта.",
  scene("full").replace(
    "<h2>Визуализация</h2>",
    "<h1>Рольставни в 3D</h1><p>Соберите свою конструкцию, настройте размеры, стороны и управление.</p>",
  ) + '<section id="options"></section>',
);
function collages() {
  const groups = [
    ["Терраса кирпичного дома", 9, 10, 11, 12],
    ["Панорамные проёмы", 17, 18, 37, 41],
    ["Деревянная веранда", 5, 6, 7, 8],
    ["Остекление в саду", 25, 26, 31, 34],
    ["Террасы и балконы", 30, 38, 39],
    ["Вид изнутри", 16, 13, 40, 15],
    ["Зимние объекты", 3, 4],
    ["Коммерческие помещения", 2, 1],
    ["Угловые конструкции", 28, 27, 29, 24],
    ["Свет и отражения", 20, 19, 14, 32],
    ["Детали монтажа", 22, 21, 23, 33],
    ["Вид на сад", 35, 36],
  ];
  const ids = groups.flatMap(([, ...a]) => a);
  if (
    new Set(ids).size !== g.length ||
    ids.length !== g.length ||
    ids.some((i) => !g[i - 1])
  )
    throw Error("gallery");
  return `<div class="album" role="region" aria-label="Коллажи объектов"><button aria-label="Предыдущий коллаж">←</button><div class="gallery" tabindex="0">${groups
    .map(
      ([name, ...list]) =>
        `<div class="spread count${list.length}" aria-label="${name}" role="group">${photos(
          list.map((i) => g[i - 1]),
          name,
        )}</div>`,
    )
    .join(
      "",
    )}</div><button aria-label="Следующий коллаж">→</button><div id="caption" aria-live="polite"></div></div>`;
}
const photos = (arr, a) =>
  arr
    .map(
      (f, i) =>
        `<button class="photo">${img(f, a + " • фото " + (i + 1), !i)}</button>`,
    )
    .join("");
const albums=read("albums"), kinds=['Террасы','Беседки и павильоны','Веранды','Крыльца','Классические рольставни','Загородные дома','Навесы']
const categories=[[1,5,8,10,14,17,20,22,24,25,30,33,36,37],[4,9,15,21],[3,7,11,12,18,19,23,26,28,29,34],[13],[31,32,35],[2,16,27],[6]]
fs.cpSync('portfolio','dist/v3.1',{recursive:true})
fs.copyFileSync('showcase.js','dist/showcase.js')
fs.copyFileSync('showcase.css','dist/showcase.css')
for(const a of albums) await sharp('portfolio/'+a.pics[0]).resize({width:740,height:560,fit:'inside'}).webp({quality:79}).toFile('dist/v3.1/s-'+a.pics[0])
// Merge the existing Lenino cover and use distinct views from the original case studies.
const views=[[1,3],[1,2,3,0],[1,3,0],[0,1,3],[0,2],[1,0,3]]
p.forEach(({name,photos},i)=>{
 const pics=views[i].map(j=>'../'+m.find(x=>x.file===photos[j]).src)
 if(i===0)Object.assign(albums[15],{name:'Прозрачные рольставни для коттеджа в деревне Ленино',pics:[...albums[15].pics,...pics],caseId:i})
 else {
   const n=albums.push({name,pics,caseId:i})
   categories[5].push(n)
 }
})
const tile=(n,featured=false)=>{
 const {pics,name}=albums[n-1],kind=kinds[categories.findIndex(set=>set.includes(n))]
 const album=albums[n-1],coverSrc=pics[0].startsWith('../')?pics[0].slice(3):'v3.1/'+(featured?'':'s-')+pics[0]
 return `<button data-case="${album.caseId??''}" data-kind="${kind}" data-name="${name}" data-pics="${pics.join(',')}"><img loading="lazy" src="${coverSrc}" alt=""><span><small>${pics.length} ФОТО</small>${name}</span><i aria-hidden="true">↗</i></button>`
}
page('projects','Реализованные проекты','Показываем рольставни на террасах, верандах и в беседках Москвы и Подмосковья. Фотографии и видео с объектов Glass Rollet.',
`<link rel="stylesheet" href="showcase.css?v=4"><div class="showcase">
<div class="opening"><section><small>GLASS ROLLET　 /　 ПОРТФОЛИО</small><h1>Наши проекты</h1><p>Пространства, в которых хочется жить.</p><a class="btn" href="photos.html">Фотогалерея ↗</a> <a class="btn line" href="videos.html">Видеогалерея ↗</a></section></div>
${facts}
<section><h2>Избранные проекты</h2><div class="picks">${[3,1,2,6,4].map(n=>tile(n,true)).join('')}</div></section>
<article><section><h2>Вдохновитесь нашими работами</h2>
<div class="portals"><a href="photos.html">Фотогалерея <b>${albums.flatMap(a=>a.pics).length} фотографий ↘</b></a><a href="videos.html">Видеогалерея <b>Системы в движении ↘</b></a></div>
</section></article>
<dialog id="viewer" aria-labelledby="objectTitle"><button id="exit" aria-label="Закрыть">×</button><div class="stage"><img id="large" alt=""><button id="back" aria-label="Назад">←</button><button id="forward" aria-label="Вперёд">→</button></div><div class="viewerinfo"><strong id="objectTitle"></strong><output id="count"></output><a id="caseLink" hidden>Комплектация ↗</a><button id="similar">Хочу похожий проект</button></div><div id="thumbs"></div></dialog></div><script type="module" src="showcase.js?v=3"></script>`)
const renderGallery=gallery(albums,categories,kinds,p)
page('photos','Фотогалерея проектов','Фотографии наших объектов с разных ракурсов, фильтрами и комплектациями.',renderGallery(false))
page('videos','Видеогалерея проектов','Посмотрите, как поднимаются и опускаются рольставни на реальных объектах.',renderGallery(true))
p.forEach((x, i) =>
  page(
    "project-" + i,
    "Рольставни • " + x.name,
    x.area + " — " + x.quantity + " рольставней, " + x.tint + ", " + x.control,
    `<section><a href="projects.html">← Все проекты</a><h1>${x.name}</h1><div class="two"><div class="strip">${photos(x.photos, x.name)}</div><div><h2>${x.area}</h2><p>Рольставни — ${x.quantity} шт.</p><p>Оттенок — ${x.tint}</p><p>Управление — ${x.control}</p><p>Изготовление — ${x.productionDays} дн.</p><p>Монтаж — ${x.installation}</p>${x.sideGables ? "<p>Зашивка фронтонов</p>" : ""}${link(cfg + "?project=" + i + "&tone=" + Number(x.tint === "бронза") + "&drive=" + Number(x.control === "пульт") * 2, "Рассчитать похожий проект")}</div></div></section>`,
  ),
);
page("company","О компании Glass Rollet","Собственное производство с 2012 года, инженерные решения, гарантия, документы и реальные проекты.",renderCompany({p,card}));
page("privacy","Политика обработки персональных данных","Политика обработки персональных данных Glass Rollet.",privacyPage());
page("consent","Согласие на обработку персональных данных","Отдельное согласие для обработки обращения через сайт Glass Rollet.",consentPage());
page("cookies","Политика использования cookies","Настройки cookies Glass Rollet.",cookiesPage());
page("terms","Условия использования сайта","Условия использования сайта Glass Rollet.",termsPage());
fs.cpSync("node_modules/leaflet/dist","dist/leaf",{recursive:true,filter:f=>!f.endsWith(".map")&&!f.includes("leaflet-src")})
write("leaf/LICENSE.txt",fs.readFileSync("node_modules/leaflet/LICENSE"))
page("contacts","Контакты","Замер и монтаж в Москве, Подмосковье, Твери, Туле, Калуге, Рязани и Владимире",`<div class="residence">
<img src="v3.1/residence.webp" alt="Терраса загородного дома с прозрачными рольставнями" fetchpriority="high">
<section><small>GLASS ROLLET　 /　 КОНТАКТЫ</small>
<h1>Ваше пространство.<br>Наше внимание<br>к деталям.</h1>
<p>От первой идеи до готового архитектурного решения. Обсудим ваш проект и подберём индивидуальную систему.</p>
<a href="contacts.html#consult">Связаться с нами　</a></section></div>
<div class="sand"><section id="consult">
<div class="office">
<small>01　/　Персональная консультация</small>
<h2>Начнём с вашей идеи.</h2>
<p>Поможем подобрать решение, ответим на вопросы и согласуем удобное время замера.</p>
<small>Телефоны</small>${phone(495)}${phone(985)}
<small>Электронная почта</small>${mail}
<p>Часы работы с 09:00 до 20:00</p>${messengers}
</div>
<form data-lead method="post" action="https://glass-rollet.ru/api/request.php"><small>02　/　Ваш проект</small><h2>Обсудим детали</h2>
<label>01　 Ваше имя<input name="name" autocomplete="name" placeholder="Как к вам обращаться?" maxlength="60" required></label>
<label>02　 Телефон<input name="tel" type="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" maxlength="25" required></label>
<label>03　 Место установки<input name="city" placeholder="Город или населённый пункт" maxlength="80" required></label>
<label>04　 Решение · по желанию<select name="solution"><option value="">Выберите направление</option><option>Прозрачные рольставни</option><option>Классические рольставни</option><option>Нужна консультация</option></select></label>
<label class="accept legalConsent"><input type="checkbox" required>${consentLabel}</label>
<button>Обсудить мой проект <span>↗︎</span></button>
<p>Заявка будет отправлена напрямую специалисту.</p>
</form></section></div>${legalContact}<div class="geo"><section id="map">
<div class="geo-label">Glass Rollet　 /　03 <span>География работ</span></div>
<div class="geoIntro"><div><h2>Ваш объект.<br>В нашей географии.</h2><p>Проектируем, изготавливаем и устанавливаем рольставни в Москве, Подмосковье и соседних регионах. Выберите город в пределах 210 км от Москвы; согласуем возможность выезда специалиста на ваш объект.</p></div><div class="geoStat"><strong>${GEO_CITIES.length}</strong><span>городов<br>на карте</span></div></div>
<div class="atlas"><div id="region" data-expanded-map aria-label="Интерактивная карта географии выезда специалистов" role="region"></div>
<div class="geoLegend"><span></span>География выезда</div><button type="button" class="geoReset" aria-label="Показать все направления"><span class="geoResetText">Все направления</span> <span class="geoResetIcon" aria-hidden="true">↺</span></button>
<div id="tile-note" hidden>Подложка карты недоступна. Выберите направление ниже или откройте его в Яндекс Картах.</div>
<div class="geoSelection">
<div class="geoDirectory">
<div class="geoKey" aria-label="Условные обозначения"><span><i class="geoKeyDot large" aria-hidden="true"></i>Крупные · от 100 тыс.</span><span><i class="geoKeyDot medium" aria-hidden="true"></i>Средние · 50–100 тыс.</span><span><i class="geoKeyDot small" aria-hidden="true"></i>Малые · 20–50 тыс.</span><span class="geoKeyHint">Число на маркере — группа городов</span></div>
<div class="geoSearchRow"><label class="geoSearch"><span>Найти город</span><input id="geoCitySearch" type="search" placeholder="Например, Истра" autocomplete="off" aria-controls="geoCityList"></label><button class="geoExpand" type="button" aria-expanded="false" aria-controls="geoCityList">Все ${GEO_CITIES.length} городов <span aria-hidden="true">⌄</span></button></div>
<div id="geoCityList" class="places" role="group" aria-label="Выберите направление выезда">${GEO_CITIES.map(([name,label,y,x,p,tier],i)=>`<button type="button" data-city="${y},${x}" data-label="${label}" data-tier="${tier}" data-population="${p}" aria-pressed="${!i}"${i<6?' data-featured="true"':' hidden'}><span class="geoDot" aria-hidden="true"></span>${name}</button>`).join("")}</div><p class="geoEmpty" hidden>Город не найден. Попробуйте другое название.</p>
</div>
<div class="geoSelected"><div aria-live="polite"><small>Выбранное направление</small><h3 id="region-name">Москва и МО</h3><p>Замер, доставка и монтаж на вашем объекте.</p></div><div class="geoActions"><button type="button" data-geo-request data-request="Вызов специалиста — Москва и МО">Вызвать специалиста ↗</button><a class="location" href="https://yandex.ru/maps/?ll=37.617%2C55.752&amp;z=10" target="_blank" rel="noopener">Открыть в Яндекс Картах <i aria-hidden="true"></i></a></div></div></div></div>
<div class="visit"><div><h3>Ваш проект начинается с замера.</h3>Согласуем удобное время и возможность выезда по вашему адресу.</div></div>
</section></div>`);
page(
  "404",
  "Страница не найдена",
  "Вернуться к подбору рольставней",
  "<section><h1>Страница не найдена</h1>" +
    link("index.html", "На главную") +
    "</section>",
);
fs.cpSync("assets", "dist/v3.1", { recursive: true, filter: source=>source!=="assets/catalog" });
fs.mkdirSync("dist/images", { recursive: true });
fs.cpSync("assets/catalog", "dist/images/catalog", { recursive: true });
publishExtraProductPages(page, catalogPage);

for(const [name,index] of [["manual-case",3],["auto-case",2]]){
  const photo=m.find(item=>item.file===p[index].photos[1]);
  fs.copyFileSync("dist/"+photo.src,"dist/v3.1/"+name+".webp");
}
publish({page,card,p,faq,facts,cta,measure,diagram});
sitemap(write);
