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
const nav = `<details><summary>Рольставни ⌄</summary><aside><a href="shutters.html">Прозрачные</a><a href="standard.html">Обычные</a></aside></details><a href="${cfg}">3D-обзор</a><a href="projects.html">Проекты</a><a href="company.html">О компании</a><a href="contacts.html">Контакты</a>`;
const logo = '<a class="logo" href="index.html">Glass Rollet</a>',
  phone = (n) =>
    `<a class="phone" href="tel:+7${n}2335855">+7 (${n}) 233-58-55</a>`,
  mail = '<a href="mailto:vdomrol@yandex.ru">vdomrol@yandex.ru</a>';
const form = `<form><h2>Обсудим ваш проект?</h2><input placeholder="Ваше имя" aria-label="Ваше имя" maxlength="60" required><input type="tel" placeholder="Телефон" aria-label="Телефон" pattern="[+0-9 \\(\\)\\-]{7,25}" required><input placeholder="Населённый пункт" aria-label="Населённый пункт" maxlength="80" required><label><input type="checkbox" required> Согласен на обработку данных для ответа на заявку</label><p>Проверьте текст и отправьте письмо самостоятельно.</p><button>Посмотреть заявку</button></form>`;
const page = (name, title, desc, body) =>
  write(
    name + ".html",
    `<!doctype html><html lang="ru"><head><meta charset="utf-8"><base href="/Website_Glass_Roilet/"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} — Glass Rollet</title><meta name="description" content="${desc}"><meta name="robots" content="noindex,nofollow"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="https://eduyard13.github.io/Website_Glass_Roilet/${m[84].src}"><link rel="icon" href="icon.svg"><link rel="stylesheet" href="style.css?v=3.1"><script type="module" src="app.js?v=3.1"></script></head><body><header><div>${logo}<nav>${nav}</nav>${link(cfg + "#options", "Расчёт")}<button id="menu" aria-label="Меню" aria-expanded="false">☰</button></div></header><main>${body}</main><footer><div>${logo} Москва и область ${phone(495)} ${mail}</div><nav>${nav}</nav></footer><dialog id="request"><button class="close" aria-label="Закрыть">×</button>${form}</dialog><dialog id="popup"></dialog></body></html>`,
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
  '<div class="facts"><b>С 2012 года</b><b>7 монтажных бригад</b><b>450+ клиентов</b></div>';
const objects = ["Терраса", "Веранда", "Беседка"],
  uses = (full = false) =>
    `<section><h2>Где установить рольставни?</h2><div class="grid">${objects.map((o, i) => `<a class="card" id="place${i}" href="${cfg}?building=${i}">${img([8, 12, 46][i], o)}<h3>${o} ↗</h3>${full ? "<p>" + ["Закройте открытый край настила от косого дождя.", "Сохраните вид на сад и защитите обеденную зону от ветра.", "Выберите, какие стороны оставить открытыми для проветривания."][i] + "</p><b>Подобрать систему →</b>" : ""}</a>`).join("")}</div></section>`;
const faq =
  "<section><h2>Частые вопросы</h2>" +
  [
    [
      "Как ухаживать за полотном?",
      "Смойте пыль водой, протрите мягкой влажной тканью без абразивов.",
    ],
    [
      "Можно ли использовать зимой?",
      "Не двигайте обледеневшее полотно. Дождитесь оттаивания и очистите направляющие.",
    ],
    [
      "Что делать с царапинами?",
      "Не шлифуйте защитный слой. Покажите повреждение специалисту.",
    ],
    [
      "Сколько занимает монтаж?",
      "Срок зависит от количества и размеров проёмов. В карточках проектов указаны фактические сроки.",
    ],
    [
      "Сохранится ли тепло?",
      "Защита от дождя и ветра не заменяет тёплое остекление.",
    ],
  ]
    .map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`)
    .join("") +
  "</section>";
const cta = `<article><div><h2>Запланировать замер</h2>${measure}</div></article>`;
const scene = (mode) =>
  `<article><section id="scene" data-mode="${mode}"><h2>${mode === "part" ? "Как устроена система" : mode === "mini" ? "Посмотрите, как это работает" : "Визуализация"}</h2><div id="tools"></div><div class="studio"><div id="view"></div><div id="parts"></div></div><div id="controls"></div></section></article>`;
const videos = `<section><h2>Рольставни в движении</h2><div class="grid">${v.map(({ url, poster }, i) => `<div><button class="video" data-id="${url.split("=")[1]}">${img(poster, "Воспроизвести видео " + (i + 1))}</button><a href="${url}" target="_blank" rel="noopener">Смотреть на YouTube ↗</a></div>`).join("")}</div></section>`;
const card = (x, i) =>
  `<a href="project-${i}.html" class="card" data-tint="${x.tint}">${img(x.photos[0], "Рольставни • " + x.name, i === 0)}<div><h3>${x.name} ↗</h3>${!i ? `<p>9 рольставней</p><p>Пульт</p><p>Изготовление за 14 дней</p><p>Монтаж за один день</p>` : ""}</div></a>`;
const hero = (title, text, buttons) =>
  `<div class="hero">${img(title.startsWith("О компании") ? 8 : 84, "Рольставни на загородном объекте", true)}<section><h1>${title}</h1><p>${text}</p>${buttons}</section></div>`;
const lead =
    "Изготавливаем и устанавливаем рольставни для террас, веранд и беседок в Москве и области",
  title = "Прозрачные рольставни из поликарбоната";
page(
  "index",
  title,
  lead,
  hero(
    title,
    lead,
    calc + see + '<p><a href="standard.html">Обычные рольставни →</a></p>',
  ) +
    `<div class="tabs">${link("shutters.html", "Прозрачные")}${link("standard.html", "Обычные", "btn line")}</div>` +
    facts +
    uses() +
    scene("full").replace(
      "<h2>Визуализация</h2>",
      "<h2>Рольставни в 3D</h2><p>Соберите свою конструкцию, настройте размеры, стороны и управление</p>",
    ) +
    '<section id="options"></section>' +
    `<section><h2>Наши проекты</h2><div class="two">${card(p[0], 0) + card(p[2], 2)}</div>${link("projects.html", "Все проекты")}</section><section class="two">${img(42, "Соединительные профили")}<div><h2>Конструкция</h2><p>Полосы монолитного поликарбоната соединены горизонтальными профилями. При подъёме полотно наматывается на вал внутри короба.</p>${link("shutters.html#scene", "Открыть разрез")}</div></section>` +
    videos
      .replace('<div class="grid">', '<div class="grid short">')
      .replace(
        "</section>",
        link("projects.html#video", "Все видео") + "</section>",
      ) +
    faq +
    cta,
);
page(
  "shutters",
  "Монолитный поликарбонат для открытых проёмов",
  "Устройство прозрачной системы, оттенки полотна, управление и уход.",
  `<div class="split"><div><small>ПРОЗРАЧНЫЕ РОЛЛЕТНЫЕ СИСТЕМЫ</small><h1>${title}</h1><p>Защита и комфорт для открытых пространств в Москве и области</p>${calc + see}</div>${img(42, "Прозрачное полотно и направляющая", true)}</div>` +
    facts +
    scene("part") +
    `<section><h2>Оттенки полотна</h2><div class="grid">${["Прозрачный", "Бронза", "Серый"].map((t, i) => `<a class="card tone${i}" href="${cfg}?tone=${i}">${img(42, t)}<h3>${t}</h3></a>`).join("")}</div><p>Визуализация оттенков. Сверьте цвет по образцу.</p><h2>Управление</h2><div class="four">${["Вручную", "Кнопкой", "С пульта", "Опция аварийного ручного подъёма"].map((t, i) => "<b>" + symbol(i) + t + "</b>").join("")}</div></section><div class="tabs">${objects.map((o, i) => link("shutters.html#place" + i, o, "btn line")).join("")}</div>` +
    uses(true) +
    faq +
    cta,
);
page(
  "standard",
  "Обычные рольставни",
  "Подбор непрозрачных систем для окон, дверей и открытых пролётов.",
  `<section><h1>Обычные рольставни</h1><p>Чтобы закрыть обзор с улицы, выберите непрозрачное полотно. Сравните видимость в двух режимах модели.</p>${link(cfg + "?type=1", "Подобрать обычные рольставни")}</section>` +
    scene("standard") +
    '<section><h2>Как выбрать систему</h2><p>Для окна укажите размеры проёма, для двери — направление открывания. На террасе отметьте пролёты, где нужна приватность. Варианты крепления и управления уточнит специалист после замера.</p><button data-request="Обычные рольставни">Запросить консультацию</button></section>',
);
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
page(
  "projects",
  "Реализованные проекты",
  "Объекты в Москве и Московской области. Сроки, характеристики и фотографии.",
  `<section><h1>Реализованные проекты</h1><p>Москва и Московская область</p><div id="filters"><button>Все</button><button class="line">Прозрачные</button><button class="line">Бронза</button></div><div class="two portfolio">${p.map(card).join("")}${link(cfg, "Рассчитать мой проект →")}</div></section><section><h2>Фотографии установленных систем</h2>${collages()}</section><div id="video">${videos}</div>`,
);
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
  "Производство и склад в Москве, монтаж и обслуживание.",
  hero(
    "О компании Glass Rollet",
    "Производим и устанавливаем рольставни с 2012 года",
    link("company.html#about", "Подробнее") +
      link("projects.html", "Наши проекты", "btn line"),
  ) +
    `<section id="about" class="two"><div><h2>Собственное производство в Москве</h2><p>Производство и склад расположены в Москве. Изготавливаем системы по индивидуальным размерам для частных клиентов и организаций. Нам доверились более 450 клиентов.</p></div>${img(64, "Работы на объекте")}</section>` +
    facts +
    '<section><h2>Как мы работаем</h2><div class="four">' +
    ["Замер проёмов", "Три варианта сметы", "Изготовление", "Монтаж"]
      .map(
        (t, i) =>
          "<b><small>0" + (i + 1) + "</small>" + symbol(i + 4) + t + "</b>",
      )
      .join("") +
    '</div></section><article><section class="two"><div><h2>Сервис после установки</h2><p>Выполняем послегарантийное обслуживание рольставней.</p>' +
    measure +
    "</div>" +
    img(61, "Смонтированные рольставни") +
    "</section></article>",
);
page(
  "contacts",
  "Контакты",
  "Телефоны, почта, время работы офиса и зона выезда Glass Rollet.",
  `<div class="split"><div><h1>Контакты</h1>${[phone(495), phone(985), mail, "Офис 09:00–20:00"].map((t, i) => "<p><span>" + ["☏", "☏", "✉", "◷"][i] + "</span> " + t + "</p>").join("")}<button data-request="Обратный звонок">Заказать звонок</button></div>${img(7, "Рольставни на деревянном фасаде", true)}</div><article><section class="two"><div><h2>Зона выезда</h2><p>Москва и Московская область</p>${measure}</div><svg viewBox="0 0 450 250" aria-label="Схема региона"><g fill="none" stroke="#92a898"><ellipse cx="225" cy="125" rx="76" ry="55"/><ellipse cx="225" cy="125" rx="154" ry="99"/><path d="M0 128L225 125 450 90M100 0L225 125 325 250M0 220L225 125 355 0M204 250L225 125 245 0"/></g><g fill="#103d40"><text x="192" y="126">Москва</text><text x="65" y="65">Истра</text><text x="285" y="215">Домодедово</text><text x="325" y="82">Ногинск</text></g></svg></section></article><section>${form}</section>`,
);
page(
  "404",
  "Страница не найдена",
  "Вернуться к подбору рольставней",
  "<section><h1>Страница не найдена</h1>" +
    link("index.html", "На главную") +
    "</section>",
);
fs.cpSync("assets", "dist/v3.1", { recursive: true });
