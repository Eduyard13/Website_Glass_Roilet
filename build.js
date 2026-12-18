import {navigation,meta,sitemap,publish,extraCatalog,reading,metadata} from "./editorial.js";
import fs from "node:fs";
import sharp from "sharp";
import { build } from "esbuild";
import { createHash } from "node:crypto";
const read = (n) => JSON.parse(fs.readFileSync("data/" + n + ".json"));
const [m, p, g, v] = ["manifest", "projects", "gallery", "videos"].map(read);
const write = (n, s) => fs.writeFileSync("dist/" + n, s);
fs.mkdirSync("dist", { recursive: true });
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
write("style.css", fs.readFileSync("style.css"));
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
  mail = '<a href="mailto:vdomrol@yandex.ru">vdomrol@yandex.ru</a>';
const messengers=`<div class="social">${["Telegram","WhatsApp","MAX"].map((n,i)=>`<button title="${n} · контактный номер" aria-label="${n} · контактный номер" data-chat="${n}"><img src="v3.1/${n.toLowerCase()}.svg" width="32" height="32" alt=""></button>`).join("")}</div>`;
const art=(i,alt)=>`<img src="v3.1/arch${i}.webp" alt="${alt}" width="619" height="619">`;
const cover=(h,t,i,buttons='',toggle=false)=>`<div class="cover"><div><small>GLASS ROLLET　 /　 МОСКВА И ОБЛАСТЬ</small><h1>${h}</h1><p>${t}</p>${buttons}</div><div class="visual">${art(i,h)}${toggle?art(1,"Классические рольставни")+'<div class="switch"><button aria-pressed="true">Прозрачные</button><button aria-pressed="false">Классические</button></div>':''}</div></div>`
const parts=[["Короб","Закрываем механизм и свёрнутое полотно защитным коробом.",17,33],["Вал","При подъёме полотно наматывается на вал внутри короба.",44,38],["Электропривод","Устанавливаем привод внутри вала. Он вращает вал по команде с кнопки или пульта.",60,34],["Полотно","Соединяем прозрачные ламели из монолитного поликарбоната горизонтальными профилями.",43,22],["Направляющая шина","Используем щёточный уплотнитель, чтобы уменьшить вибрацию и шум.",36,76],["Концевой профиль","Добавляем утяжелители, чтобы полотно плавно опускалось по направляющим.",51,62]]
const diagram=`<article><section id="scene" class="mechanism"><h2>Как устроена система</h2><div class="two"><div class="drawing"><img src="mechanism.png" alt="Разрез рольставни с внутривальным приводом" width="900" height="800">${parts.map(([name,,x,y],i)=>`<button style="left:${x}%;top:${y}%" data-node="${i}" aria-label="${name}">${i+1}</button>`).join("")}</div><div>${parts.map(([name,t],i)=>`<button class="part" data-node="${i}">0${i+1}　${name}</button><p hidden>${t}</p>`).join("")}</div></div></section></article>`
fs.copyFileSync("media/40520306.png","dist/mechanism.png")
const form = `<form><h2>Обсудим ваш проект?</h2><input placeholder="Ваше имя" aria-label="Ваше имя" maxlength="60" required><input type="tel" placeholder="Телефон" aria-label="Телефон" pattern="[+0-9 \\(\\)\\-]{7,25}" required><input placeholder="Населённый пункт" aria-label="Населённый пункт" maxlength="80" required><label><input type="checkbox" required> Согласен на обработку данных для ответа на заявку</label><p>Проверьте текст и отправьте письмо самостоятельно.</p><button>Посмотреть заявку</button></form>`;
// Add approved PDFs to legal/ to publish them in the shared footer.
const documents = [
  ["privacy","Политика конфиденциальности"],
  ["cookies","Политика использования cookie"],
  ["consent","Согласие на обработку персональных данных"],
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
<div>${logo}<p>Изготавливаем и устанавливаем рольставни в Москве и области.</p><small>С 2012 года</small></div>
<div class="directory"><b>Рольставни</b><a href="shutters.html">Прозрачные</a><a href="standard.html">Классические</a><a href="configurator.html">3D-студия</a><a href="catalog.html">Каталог</a><a href="services.html">Услуги</a></div>
<div class="directory"><b>Компания</b><a href="projects.html">Наши проекты</a><a href="company.html">О компании</a><a href="contacts.html">Контакты</a><a href="blog.html">Блог</a><a href="offers.html">Акции</a></div>
<div class="channels"><b>Связаться с нами</b>${phone(495)}${phone(985)}${mail}${messengers}</div>
</div>${divider}
<div class="credits"><div>© Glass Rollet, 2026</div><small>Москва · Московская область</small><a href="contacts.html#map">Зона выезда</a></div>
${documents?'<div class="documents">'+documents+'</div>':''}
</footer>`
const page = (name, original, description, body, title=metadata[name]?.title||original,desc=metadata[name]?.description||description) =>
  write(
    name + ".html",
    `<!doctype html><html lang="ru"><head><meta charset="utf-8"><base href="${process.env.SITE_URL?new URL(process.env.SITE_URL).pathname.replace(/\/?$/,"/"):"/Website_Glass_Roilet/"}"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} — Glass Rollet</title><meta name="description" content="${desc}">${meta(name,title,desc)}<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="https://eduyard13.github.io/Website_Glass_Roilet/${m[84].src}"><link rel="icon" href="icon.svg">${name==="contacts"?'<link rel="stylesheet" href="leaf/leaflet.css"><script defer src="leaf/leaflet.js"></script>':""}<link rel="stylesheet" href="style.css?v=27"><script type="module" src="app.js?v=25"></script></head><body><header><div>${logo}<nav id="primary" aria-label="Основное меню">${navigation(name)}${messengers}</nav><div class="direct">${phone(495)}${messengers}</div><button id="menu" aria-controls="primary" aria-label="Меню" aria-expanded="false">☰</button></div></header><main>${body}</main>${footer}<dialog id="request"><button class="close" aria-label="Закрыть">×</button>${form}</dialog><dialog id="popup"></dialog></body></html>`,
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
  '<div class="facts"><b><strong>С 2012</strong>года в Москве</b><b><strong>7</strong>монтажных бригад</b><b><strong>450+</strong>клиентов доверились нам</b><b><strong>2 года</strong>гарантии с нашим монтажом</b></div>';
const objects = ["Терраса", "Веранда", "Беседка"],
  uses = (full = false) =>
    `<section><h2>Где установить рольставни?</h2><div class="grid">${objects.map((o, i) => `<a class="card" id="place${i}" href="${cfg}?building=${i}">${img([8, 12, 46][i], o)}<h3>${o} &#8599;︎</h3>${full ? "<p>" + ["Закройте открытый край настила от косого дождя.", "Сохраните вид на сад и защитите обеденную зону от ветра.", "Выберите, какие стороны оставить открытыми для проветривания."][i] + "</p><b>Подобрать систему →</b>" : ""}</a>`).join("")}</div></section>`;
const faq = `<section class="answers"><small>GLASS ROLLET　 /　 КОНСУЛЬТАЦИЯ</small><h2>Частые вопросы</h2><div>${read("questions").map(([q,a,url,label],i)=>`<details><summary><span>${String(i+1).padStart(2,"0")}</span>${q}</summary><p>${a}</p><a href="${url}">${label} ↗</a></details>`).join("")}</div></section>`;
const cta = (id="catalog") => {
  const [title,copy,button] = {
    reviews:["Расскажите о результате","Как прошёл монтаж и удобно ли пользоваться рольставнями? Поделитесь впечатлениями от работы нашей команды.",'<a class="btn" href="mailto:vdomrol@yandex.ru?subject=Отзыв">Написать отзыв ↗</a>'],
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
const heroModel = i => {
  const [slug,name,tag,copy] = models[i];
  return `<div class="edition">${cover(name,copy,i?1:3,link(cfg+"?type="+i,"Настроить в 3D")+link(slug+".html#guide","Как выбрать ↓","btn line"))
    .replace("GLASS ROLLET　 /　 МОСКВА И ОБЛАСТЬ",'<a href="catalog.html">РОЛЬСТАВНИ</a>　 /　 0'+(i+1))}</div>`;
};
const guide = (heading,rows) => `<section class="guide" id="guide"><h2>${heading}</h2><div>${rows.map(([t,d],i)=>`<article><small>0${i+1}　 ───</small><h3>${t}</h3><p>${d}</p></article>`).join("")}</div></section>`;
const finish = i => `<section class="modelEnd"><div><small>GLASS ROLLET　 /　 МОСКВА И ОБЛАСТЬ</small><h2>Обсудим ваш проект?</h2><p>Укажите размеры проёмов или пригласите нас на замер. Мы подберём комплектацию и подготовим расчёт.</p>${link(cfg+"?type="+i+"#options","Получить расчёт")} ${measure}</div><a href="${models[1-i][0]}.html">${art(1-i,"")}<span>${models[1-i][1]} &#8599;︎</span></a></section>`;
page("catalog","Рольставни для дома и террасы","Сравните прозрачные и обычные рольставни для вашего дома в Москве и области.",
  `<div class="collectionHero"><div class="cover panorama"><div><small>GLASS ROLLET　 /　 КОЛЛЕКЦИЯ</small><h1>Какие рольставни выбрать?</h1>
<div aria-live="polite">${models.map(([slug,name,tag,copy],i)=>`<div data-option ${i?'hidden':''}><h2>${name}</h2><p>${copy}</p>${link(slug+'.html','Подробнее ↗')}${link(cfg+'?type='+i,'Настроить в 3D','btn line')}</div>`).join('')}</div></div>
<aside class="visual">${art(0,"Терраса с прозрачным полотном")}${art(1,"Та же терраса со сплошным полотном")}<div class="switch" role="group" aria-label="Тип рольставней"><button aria-pressed="true">Прозрачные</button><button aria-pressed="false">Классические</button></div></aside></div></div>
<noscript><section>${link("standard.html","Классические рольставни")}</section></noscript>`+extraCatalog()+facts+cta());
page(
  "shutters",
  "Прозрачные рольставни из монолитного поликарбоната",
  "Устройство прозрачной системы, оттенки полотна, управление и уход.",
  heroModel(0)+guide("Свет и обзор при закрытом полотне",[
    ["Поликарбонат","Мы соединяем прозрачные полосы горизонтальными профилями. При подъёме полотно наматывается на вал внутри короба."],
    ["Тихий ход","В боковые направляющие мы устанавливаем щёточный уплотнитель. Он уменьшает вибрацию и шум при движении полотна."],
    ["Ровное опускание","Мы добавляем утяжелители в нижний профиль, чтобы полотно плавно опускалось по направляющим."]])+diagram+
    `<section><h2>Оттенки полотна</h2><div class="grid">${["Прозрачный", "Бронза", "Серый"].map((t, i) => `<a class="card tone${i}" href="${cfg}?tone=${i}">${img(42, t)}<h3>${t}</h3></a>`).join("")}</div><p>Визуализация оттенков. На замере мы поможем подобрать цвет по образцу.</p><h2>Управление</h2><div class="four">${["Вручную", "Кнопкой", "С пульта", "Опция аварийного ручного подъёма"].map((t, i) => "<b>" + symbol(i) + t + "</b>").join("")}</div></section><div class="tabs">${objects.map((o, i) => link("shutters.html#place" + i, o, "btn line")).join("")}</div>` +
    uses(true) +
    reading("shutters")+faq + finish(0),
);
page("standard","Классические рольставни для дома","Подберём непрозрачные рольставни для окон, дверей и террас в Москве и области.",
  heroModel(1)+guide("Где нужен закрытый обзор",[
    ["Окна","Для спальни или кабинета на первом этаже мы подберём полотно под цвет фасада и проверим, где разместить короб."],
    ["Дверные проёмы","Уточним, куда открывается дверь и насколько выступает ручка. Выберем место для направляющих, чтобы оставить проход свободным."],
    ["Террасы","Если терраса просматривается со стороны дороги, мы можем закрыть только эту сторону и оставить открытым вид на сад."]])+
  facts + reading("standard")+
  `<section class="survey">${art(4,"Замер проёма под рольставни")}<div><small>ПЕРЕД МОНТАЖОМ</small><h2>Что мы проверим на замере</h2><p>Измерим проём в нескольких точках, проверим основание для крепежа и свободное место над проёмом.</p><p>Обсудим, откуда удобнее управлять полотном. Если выберете электропривод, согласуем место подвода питания.</p>${measure}</div></section>
  <section><h2>Частые вопросы</h2>
  <details><summary>Как подготовиться к расчёту?</summary><p>Сообщите примерную ширину и высоту каждого проёма и количество изделий. Если размеров пока нет, выберите «Не знаю размеры» в 3D-студии.</p></details>
  <details><summary>Можно ли сочетать два вида рольставней?</summary><p>Да, для разных проёмов мы можем подобрать разные полотна. Например, со стороны улицы установить непрозрачные рольставни, а со стороны сада — прозрачные.</p></details>
  <details><summary>Что влияет на стоимость?</summary><p>Мы учитываем размеры и количество проёмов, тип профиля, управление и условия монтажа. Итоговую комплектацию согласуем с вами после замера.</p></details></section>`+finish(1));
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
const albums=read("albums"), kinds=['Террасы','Беседки и павильоны','Веранды','Крыльца','Классические рольставни']
const categories=[[1,5,6,8,10,14,17,20,22,24,25,30,33],[2,4,9,15,21],[3,7,11,12,16,18,19,23,26,27,29,34],[13,28],[31,32,35,36,37]]
fs.cpSync('portfolio','dist/v3.1',{recursive:true})
fs.copyFileSync('showcase.js','dist/showcase.js')
fs.copyFileSync('showcase.css','dist/showcase.css')
for(const a of albums) await sharp('portfolio/'+a.pics[0]).resize({width:740,height:560,fit:'inside'}).webp({quality:79}).toFile('dist/v3.1/s-'+a.pics[0])
// Merge the existing Lenino cover and use distinct views from the original case studies.
const views=[[1,3],[1,2,3,0],[1,3,0],[0,1,3],[0,2],[1,0,3]]
p.forEach(({name,photos},i)=>{
 const pics=views[i].map(j=>'../'+m.find(x=>x.file===photos[j]).src)
 if(i===0)Object.assign(albums[15],{name:'Ленино · Веранда с цветником',pics:[...albums[15].pics,...pics],caseId:i})
 else {
   const n=albums.push({name,pics,caseId:i})
   categories[[0,2,0,2,2,0][i]].push(n)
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
page('photos','Фотогалерея проектов','Фотографии наших объектов с разных ракурсов, фильтрами и комплектациями.',
`<link rel="stylesheet" href="showcase.css?v=4"><div class="showcase"><section id="photos"><a href="projects.html">← Проекты</a><h1>Фотогалерея</h1><div class="kinds">${['Все объекты','С комплектацией',...kinds].map((k,i)=>`<button aria-pressed="${!i}">${k}</button>`).join('')}</div>
<div class="albums">${albums.map((a,i)=>tile(i+1)).join('')}</div></section>
<dialog id="viewer" aria-labelledby="objectTitle"><button id="exit" aria-label="Закрыть">×</button><div class="stage"><img id="large" alt=""><button id="back" aria-label="Назад">←</button><button id="forward" aria-label="Вперёд">→</button></div><div class="viewerinfo"><strong id="objectTitle"></strong><output id="count"></output><a id="caseLink" hidden>Комплектация ↗</a><button id="similar">Хочу похожий проект</button></div><div id="thumbs"></div></dialog></div><script type="module" src="showcase.js?v=3"></script>`)
page('videos','Видеогалерея проектов','Посмотрите, как поднимаются и опускаются рольставни на реальных объектах.',
`<link rel="stylesheet" href="showcase.css?v=4"><div class="showcase"><div id="video">${videos.replace('<h2>Рольставни в движении</h2>','<a href="projects.html">← Проекты</a><h1>Видеогалерея</h1>')}</div></div><script type="module" src="showcase.js?v=3"></script>`)
p.forEach((x, i) =>
  page(
    "project-" + i,
    "Рольставни • " + x.name,
    x.area + " — " + x.quantity + " рольставней, " + x.tint + ", " + x.control,
    `<section><a href="projects.html">← Все проекты</a><h1>${x.name}</h1><div class="two"><div class="strip">${photos(x.photos, x.name)}</div><div><h2>${x.area}</h2><p>Рольставни — ${x.quantity} шт.</p><p>Оттенок — ${x.tint}</p><p>Управление — ${x.control}</p><p>Изготовление — ${x.productionDays} дн.</p><p>Монтаж — ${x.installation}</p>${x.sideGables ? "<p>Зашивка фронтонов</p>" : ""}${link(cfg + "?project=" + i + "&tone=" + Number(x.tint === "бронза") + "&drive=" + Number(x.control === "пульт") * 2, "Рассчитать похожий проект")}</div></div></section>`,
  ),
);
page(
  "company",
  "О компании Glass Rollet",
  "Glass Rollet с 2012 года изготавливает рольставни в Москве. Собственное производство, инженерные решения и проекты в Подмосковье.",
  `<div class="panorama companyHero">${img(78,"Прозрачное полотно и цветущий сад за террасой",true)}<div><small>GLASS ROLLET　 /　 О КОМПАНИИ</small><h1>Glass Rollet</h1><p>С 2012 года мы производим рольставни в Москве. Наша специализация — прозрачные системы для террас, веранд и беседок, где важно сохранить дневной свет и вид на сад.</p>${link("projects.html","Наши проекты ↗")}${link("company.html#about","О производстве ↓","btn line")}</div></div>
${facts}
<section class="brandStory" id="about"><div><small>01　 /　 МОСКВА</small><h2>Собственное производство</h2><p>Наш цех и склад находятся в Москве. Здесь мы собираем системы под размеры каждого проёма. На объектах в Москве и Подмосковье работают семь наших монтажных бригад.</p><p>В частных домах мы часто сочетаем два типа полотна. Со стороны сада прозрачный поликарбонат сохраняет обзор, а со стороны улицы классические рольставни закрывают окна от посторонних взглядов.</p>${link("production.html","О производстве ↗")}</div>${img(83,"Вид с веранды через прозрачные рольставни")}</section>
<div class="brandEngineering"><section id="steps"><small>02　 /　 ИНЖЕНЕРНЫЕ РЕШЕНИЯ</small><h2>Как устроены наши рольставни</h2><div>
<div><h3>Направляющие</h3><p>Мы разработали усиленные шины со щёточным уплотнителем. Он смягчает контакт полотна с направляющими и уменьшает шум при движении.</p></div>
<div><h3>Нижний профиль</h3><p>В концевой профиль мы добавили утяжелители. Благодаря им полотно равномернее опускается под собственным весом.</p></div>
<div><h3>Намотка полотна</h3><p>При изменении температуры поликарбонат расширяется и сжимается. Мы учитываем это при намотке, чтобы снизить риск потёртостей на прозрачных секциях.</p></div>
</div>${link("equipment.html","Комплектация ↗","btn line")}</section></div>
<section class="brandStory" id="service">${img(52,"Терраса кирпичного дома после установки рольставней")}<div><small>03　 /　 НАШИ ОБЪЕКТЫ</small><h2>У каждого дома свой проект</h2><p>В Ленино мы установили девять бронзовых полотен с управлением от пульта. В КП Ламанш выбрали пять прозрачных секций, а боковые фронтоны закрыли листовым поликарбонатом.</p><p>При нашем монтаже гарантия составляет 2 года. После её окончания мы продолжаем обслуживать установленные системы.</p>${link("warranty.html","Гарантия и обслуживание ↗")}</div></section>` + cta()
);
fs.cpSync("node_modules/leaflet/dist","dist/leaf",{recursive:true,filter:f=>!f.endsWith(".map")&&!f.includes("leaflet-src")})
write("leaf/LICENSE.txt",fs.readFileSync("node_modules/leaflet/LICENSE"))
page("contacts","Контакты","Замер и монтаж в Москве и области",`<div class="residence">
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
<form><small>02　/　Ваш проект</small><h2>Обсудим детали</h2>
<label>01　 Ваше имя<input autocomplete="name" placeholder="Как к вам обращаться?" maxlength="60" required></label>
<label>02　 Телефон<input type="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" maxlength="25" required></label>
<label>03　 Место установки<input placeholder="Город или населённый пункт" maxlength="80" required></label>
<label>04　 Решение · по желанию<select name="solution"><option value="">Выберите направление</option><option>Прозрачные рольставни</option><option>Классические рольставни</option><option>Нужна консультация</option></select></label>
<label class="accept"><input type="checkbox" required>Согласен на обработку персональных данных для ответа на заявку.</label>
<button>Обсудить мой проект <span>↗︎</span></button>
<p>Покажем готовую заявку. Отправьте её из своей почты.</p>
</form></section></div><div class="geo"><section id="map">
<div class="geo-label">Glass Rollet　 /　03 <span>География работ</span></div>
<h2>Территория нашего присутствия</h2>
<p>Работаем в Москве и по всей Московской области. Приедем на замер, поможем выбрать рольставни и установим их на вашем объекте.</p>
<div class="places" role="group" aria-label="Выберите город">${[
["Москва и область",55.752,37.617],["Истра",55.915,36.86],["Солнечногорск",56.185,36.977],["Домодедово",55.438,37.768],["Ногинск",55.855,38.442],["Павловский Посад",55.78,38.65]
].map(([name,y,x],i)=>`<button data-city="${y},${x}" aria-pressed="${!i}">${name}</button>`).join("")}</div>
<div class="atlas"><div id="region" aria-label="Карта выезда специалистов" role="region"></div>
<div id="tile-note" hidden>Карта недоступна. Выберите город выше и откройте его по ссылке ниже.</div>
<a class="location" href="https://yandex.ru/maps/?ll=37.617%2C55.752&amp;z=8" target="_blank" rel="noopener">
<svg viewBox="0 0 24 24" width="30" fill="none" stroke="#a48762" stroke-width="1.5" aria-hidden="true"><path d="M12 22S4 14 4 10a8 8 0 1 1 16 0q0 4-8 12Z"/><circle cx="12" cy="10" r="3"/></svg>
<span aria-live="polite"><b>Москва и область</b>Выезд специалиста на объект</span><strong>Открыть в Яндекс Картах</strong><i aria-hidden="true"></i></a></div>
<div class="visit"><div><h3>Ваш проект начинается с замера.</h3>Согласуем удобное время выезда специалиста.</div>${measure}</div>
</section></div>`);
page(
  "404",
  "Страница не найдена",
  "Вернуться к подбору рольставней",
  "<section><h1>Страница не найдена</h1>" +
    link("index.html", "На главную") +
    "</section>",
);
fs.cpSync("assets", "dist/v3.1", { recursive: true });

for(const [name,index] of [["manual-case",3],["auto-case",2]]){
  const photo=m.find(item=>item.file===p[index].photos[1]);
  fs.copyFileSync("dist/"+photo.src,"dist/v3.1/"+name+".webp");
}
publish({page,card,p,faq,facts,cta,measure,diagram});
sitemap(write);
