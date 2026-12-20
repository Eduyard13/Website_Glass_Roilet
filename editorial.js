import fs from "node:fs";
import {catalogMenu,isExtraProductPage,renderCatalog,referencePreview} from "./catalog-products.js";
const data = JSON.parse(
  fs.readFileSync(process.env.CONTENT_FILE || "data/editorial.json", "utf8"),
);
const safe = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const encode = (o) =>
  typeof o === "string"
    ? safe(o)
    : Array.isArray(o)
      ? o.map(encode)
      : o && typeof o === "object"
        ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, encode(v)]))
        : o;
const { pages, posts, reviews, prices, seo } = encode(data);
const promotions = encode(JSON.parse(fs.readFileSync(process.env.PROMOTIONS_FILE || "data/promotions.json","utf8")));
const validDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(s).toISOString().slice(0,10)===s;
for(const x of promotions){
  if(!validDate(x.start)||!validDate(x.end)||x.start>x.end||!Number.isInteger(x.priority)||
     !["published","draft"].includes(x.status)||!["new-year","spring","summer","autumn","winter","standard"].includes(x.season)||
     !x.label||!x.intro||!x.terms||!x.benefit||!x.description) throw Error("Invalid promotion "+x.id);
}
const published = promotions.filter(x=>x.status==="published").sort((a,b)=>b.priority-a.priority||b.start.localeCompare(a.start)||a.id.localeCompare(b.id));
const calendar = safe(JSON.stringify(published.map(({id,start,end,season})=>({id,start,end,season}))));
const all = [...pages, ...posts, ...promotions];
const reserved = new Set([
  "catalog",
  "index",
  "company",
  "projects",
  "blog",
  "offers",
  "services",
  "contacts",
  "configurator",
  "standard",
  "shutters",
  "404",
]);
for (const item of all) {
  if (
    !/^[a-z][a-z0-9-]*$/.test(item.id) ||
    reserved.has(item.id) ||
    !item.title ||
    !/^[a-z0-9-]+$/.test(item.image)
  )
    throw Error("Invalid content: " + item.id);
  reserved.add(item.id);
}
const by = (id) => all.find((x) => x.id === id);
const today = new Date(Date.now() + 10800000).toISOString().slice(0, 10);
const live = published.filter(x=>x.start<=today && today<=x.end);
const newYear=published.find(x=>x.id==="new-year");
export function catalogPage(id, options={}){
  return renderCatalog(id,{...options,newYear:newYear && {active:live.includes(newYear)}});
}
const selected = live[0];
const group = (key) => key.split(" ").map(by);
const home = group("terrace veranda gazebo cottage windows doors"),
  business = group("cafe shops business"),
  controls = group("automatic manual equipment"),
  work = group("measure fabrication installation service"),
  about = group("production warranty reviews");
const destination = (x) =>
  work.includes(x) ? "services" : about.includes(x) ? "company" : "catalog";
const sectionNames = {
  projects: "Проекты",
  catalog: "Рольставни",
  company: "Компания",
  services: "Услуги",
  blog: "Блог",
  offers: "Акции",
};
const parent = (id) =>
  posts.includes(by(id))
    ? "blog"
    : promotions.includes(by(id))
      ? "offers"
      : by(id)
        ? destination(by(id))
        : (id.startsWith("project-") || ["photos","videos"].includes(id))
          ? "projects"
          : (["standard", "shutters"].includes(id) || isExtraProductPage(id))
            ? "catalog"
            : null;
const anchor = (id, title, cls = "") =>
  `<a class="${cls}" href="${id}.html">${title}</a>`;
const label = (x) => anchor(x.id, x.label);
const column = (title, body) => `<div><small>${title}</small>${body}</div>`;
export function navigation(name) {
  const entry = (id, title, body = "") => {
    const current =
      name === id || parent(name) === id ? ' aria-current="page"' : "";
    return body
      ? `<div class="navPair"${current}><a href="${id}.html">${title}</a><details name="main-navigation"><summary aria-label="Подменю «${title}»"><i></i></summary><div class="flyout menu-${id}">${body}</div></details></div>`
      : `<a href="${id}.html"${current}>${title}</a>`;
  };
  return (
    entry("index","Главная")+entry(
      "catalog",
      "Рольставни",
      catalogMenu(),
    ) +
    entry("configurator", "3D-студия") +
    entry(
      "projects",
      "Проекты",
      '<a href="photos.html">Фотогалерея</a><a href="videos.html">Видеогалерея</a>',
    ) +
    entry("services", "Услуги", work.map(label).join("")) +
    entry("offers", "Акции").replace("<a ",`<a data-calendar="${calendar}" `) +
    entry("blog", "Блог") +
    entry(
      "company",
      "Компания",
      anchor("company", "О компании") +
        about.map(label).join("") +
        '<a href="company.html#steps">Инженерные решения</a>',
    ) +
    entry("contacts", "Контакты")
  );
}
const url =
  process.env.SITE_URL?.replace(/\/?$/, "/") ||
  "https://eduyard13.github.io/Website_Glass_Roilet/";
const indexed = !!process.env.SITE_URL && !referencePreview;
const location = (id) => url + (id === "index" ? "" : id + ".html");
const escapeJson = (o) => JSON.stringify(o).replaceAll("<", "\\u003c");
const addresses = [];
export function meta(id, title, desc) {
  const x = by(id),
    up = parent(id),
    canonical = location(id);
  if (id !== "404" && (!promotions.includes(x) || live.includes(x)))
    addresses.push(canonical);
  const path = [
    ["index", "Главная"],
    ...(up ? [[up, sectionNames[up]]] : []),
    [id, title],
  ];
  const schema = [
    {
      "@type": "Organization",
      name: "Glass Rollet",
      url,
      telephone: "+74952335855",
    },
  ];
  if (id !== "index")
    schema.push({
      "@type": "BreadcrumbList",
      itemListElement: path.map(([k, name], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item: location(k),
      })),
    });
  if (posts.includes(x))
    schema.push({
      "@type": "Article",
      headline: title,
      description: desc,
      author: schema[0],
      image: url + src(x.image),
      mainEntityOfPage: canonical,
    });
  return `<meta name="robots" content="${indexed && addresses.includes(canonical) ? "index,follow" : "noindex,nofollow"}"><link rel="canonical" href="${canonical}"><script type="application/ld+json">${escapeJson({ "@context": "https://schema.org", "@graph": schema })}</script>`;
}
export function sitemap(write) {
  write(
    "sitemap.xml",
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      addresses.map((x) => "<url><loc>" + x + "</loc></url>").join("") +
      "</urlset>",
  );
  write(
    "robots.txt",
    "User-agent: *\nAllow: /\n" +
      (indexed ? "Sitemap: " + url + "sitemap.xml\n" : ""),
  );
}
const src = (image, small = false) =>
  "v3.1/" +
  (/^\d+$/.test(image) ? (small ? "s-" : "") + image + "-1" : image) +
  ".webp";
const picture = (x, small = false) =>
  `<img src="${src(x.image, small)}" alt="" ${small ? 'loading="lazy"' : 'fetchpriority="high"'}>`;
const cards = (list, title = "", cls = "") =>
  `<section class="collection ${cls}">${title ? "<h2>" + title + "</h2>" : ""}<div>${list.map((x) => `<a href="${x.id}.html" data-category="${x.category || ""}">${picture(x, true)}<div>${x.category ? "<small>" + x.category + "</small>" : ""}<strong>${x.category ? x.title : x.label || x.title}</strong></div></a>`).join("")}</div></section>`;
const btn = (id, t) => anchor(id, t, "btn");
const request = (t) => `<button data-request="${t}">Получить расчёт</button>`;
const hero = (x, actions, tag = "") =>
  `<div class="panorama">${picture(x)}<div><small>${tag || "GLASS ROLLET　 /　 МОСКВА И ОБЛАСТЬ"}</small><h1>${x.title}</h1><p>${x.intro}</p>${actions}</div></div>`;
const crumb = (id) => anchor(id, sectionNames[id] + "　 /　") + " GLASS ROLLET";
const systems = [
  { id: "shutters", image: "arch0", label: "Прозрачные рольставни" },
  { id: "standard", image: "arch1", label: "Классические рольставни" },
];
const steps = work.slice(0, 3);
const reviewBlock = reviews
  .filter((x) => x.approved)
  .map((x) => `<blockquote>${x.text}<br>— ${x.author}</blockquote>`)
  .join("");
const related = (id) => posts.filter((x) => x.related === id);
const dateText = value => new Date(value).toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
const period = x => `С ${dateText(x.start)} по ${dateText(x.end)} включительно`;
const banner = (x,detail) => `<div class="ribbon" data-banner="${x.id}" data-season="${x.season}" ${!detail&&x!==selected?"hidden":""}>
<small>${!detail&&x.id==="new-year"?"НОВОГОДНЯЯ АКЦИЯ":x.label}</small><strong>${!detail&&x.id==="new-year"?'<span class="holidayDiscountLabel">Скидка</span> <span class="holidayDiscountValue">30%</span>':x.title}</strong>
${detail?anchor("offers","Все акции ↗"):anchor(x.id,x.id==="new-year"?"Посмотреть условия акции ↗":"Условия акции ↗")+'<a class="otherOffers" href="offers.html" '+(live.length<2?'hidden':'')+'>Все акции ↗</a>'}
${x.season==="new-year"?'<span class="festiveSky" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>':""}</div>`;
const promo = x=>`<form class="gift" data-detail="${x?.id||''}">
${x?banner(x,true):published.map(item=>banner(item,false)).join("")+`<div data-banner="" ${selected?"hidden":""}><small>Индивидуальный расчёт</small><strong>Узнайте стоимость вашего проекта</strong><a href="catalog.html">Выбрать рольставни ↗</a></div>`}
<label>${x?"ФИО":"Имя"}<input name="name" autocomplete="name" required maxlength="100" placeholder="${x?"Как к вам обращаться":"Введите ваше имя"}"></label>
<label>${x?"Телефон":"Номер телефона"}<input type="tel" autocomplete="tel" name="tel" required maxlength="25" placeholder="+7 (___) ___-__-__"></label>
<button>${x?"Оставить заявку ↗︎":published.map(item=>`<span data-banner="${item.id}"${item.id==="new-year"?' style="color:inherit"':""} ${item!==selected?"hidden":""}>${item.id==="new-year"?"Заказать со скидкой ↗":"Оставить заявку ↗︎"}</span>`).join("")+`<span data-banner="" ${selected?"hidden":""}>Оставить заявку ↗︎</span>`}</button>
<label class="permission"><input type="checkbox" required>Согласен на обработку персональных данных для обратной связи</label>
${x?"<span>Откроется почта. Отправьте готовое письмо.</span>":'<span aria-hidden="true"></span>'}</form>`;
export const extraCatalog = () =>
  cards(home, "Для дома") +
  cards(business, "Для бизнеса") +
  cards(controls, "Управление и комплектация");
export const reading = (id) =>
  cards(
    id === "shutters"
      ? group("glass soft-windows cleaning")
      : group("mounting control colours"),
    "Полезно знать",
  );
export const metadata = seo;
const studioCopy = {
  index:["Соберите свою террасу в 3D","Выберите стороны, оттенок и управление. Укажите размеры, чтобы передать нам готовую конфигурацию."],
  terrace:["Сравните варианты для террасы","Задайте ширину пролётов и посмотрите, как меняется вид на сад при разных оттенках полотна."],
  veranda:["Подберите полотно для веранды","Сравните прозрачный, бронзовый и серый оттенки рядом с отделкой веранды. Проверьте сочетание с цветом направляющих."],
  gazebo:["Посмотрите беседку со всех сторон","Отметьте стороны, которые хотите закрыть, и поверните модель. Проверьте, где удобнее оставить вход."],
  cottage:["Согласуйте цвета фасада","На примере террасы сравните сочетания полотна и профиля. Выбранные цвета можно обсудить и для других проёмов дома."],
  windows:["Сравните оттенки профиля","Посмотрите на примере террасы, как сплошное полотно сочетается с отделкой. Для расчёта на окна укажите размеры каждого проёма."],
  doors:["Подберите отделку для входа","На модели террасы выберите цвет полотна и направляющих. Ширину прохода и место под короб проверим при замере двери."],
  cafe:["Спланируйте летнюю площадку","На модели террасы задайте секции по периметру зала. Сравните, как выглядят открытые и закрытые пролёты со стороны улицы."],
  shops:["Открытая или закрытая витрина?","На примере террасы сравните обзор через прозрачные рольставни и сплошное полотно. Для витрины уточним размеры по вашему фасаду."],
  business:["Разделите проём на секции","Попробуйте разные размеры секций на модели террасы. Для расчёта по вашему помещению пригодится план рабочих мест."],
  manual:["Примерьте ручное управление","Задайте размеры и количество полотен. На этапе расчёта проверим, удобно ли будет поднимать каждую секцию вручную."],
  automatic:["Выберите управление с пульта","Укажите число секций и размеры проёмов. По этим параметрам подберём приводы и обсудим, какие полотна объединить в группы."],
  equipment:["Соберите комплектацию","Подберите полотно, цвет профиля и управление. Проверьте размеры и количество изделий в итоговой конфигурации."]
};
function studioPanel(id, query=""){
  const [heading,text]=studioCopy[id];
  return `<section class="invitation"><div><small>Glass Rollet　 /　 3D-студия</small><h2>${heading}</h2></div><div><p>${text}</p>${prices[id] ? `<p>${prices[id]}</p>` : ""}<a class="btn" href="configurator.html${query?'?'+query:''}">${query?'Настроить в 3D':'Открыть 3D-студию'} ↗</a></div></section>`;
}
export function publish({ page, card, p, faq, facts, cta, measure, diagram }) {
  const main = {
    title: "Рольставни для дома и бизнеса",
    image: "01",
    intro:
      "Изготавливаем рольставни в Москве и устанавливаем по всей области. Подберём полотно, которое сохранит вид на сад или закроет обзор с улицы.",
  };
  page(
    "index",
    "Рольставни на заказ в Москве и области",
    main.intro,
    hero(
        main,
        request("Расчёт стоимости") +
          anchor("catalog", "Наши решения", "btn line"),
        "МОСКВА И ОБЛАСТЬ　 /　 С 2012 ГОДА",
      ).replace('class="panorama"','class="panorama front"').replace("</div></div>", "</div>"+promo()+"</div>") +
      facts +
      cards(systems, "Выберите полотно", "duo") +
      cards(
        group("terrace veranda gazebo windows cafe shops"),
        "Где установим рольставни?",
      ) +
      `<section class="survey">${picture(by("equipment"), true)}<div><small>УСТРОЙСТВО СИСТЕМЫ</small><h2>Что скрывает короб</h2><p>При подъёме прозрачные ламели наматываются на вал. Посмотрите, как мы соединяем полотно и что помогает ему двигаться ровно.</p><a class="btn" href="shutters.html#scene">Изучить конструкцию</a></div></section>
 <section><h2>Наши проекты</h2><div class="two">${card(p[0], 0) + card(p[2], 2)}</div>${btn("projects", "Все проекты")}</section>` +
      cards(steps, "От замера до установки") +
      studioPanel("index") +
      cards(group("winter-care terrace-guide cost"), "Журнал Glass Rollet") +
      faq +
      reviewBlock +
      cta("index"),
  );
  page(
    "services",
    "Услуги Glass Rollet",
    "Замер, изготовление, монтаж и обслуживание рольставней в Москве и области.",
    hero(
      {
        title: "От замера до обслуживания",
        intro:
          "Согласуем размеры, изготовим комплект в Москве и установим его на объекте. После монтажа остаёмся на связи.",
        image: "arch4",
      },
      measure,
    ) +
      `<section class="catalogAdvice serviceSteps">
      <h2>Как проходит заказ</h2>
      <ol>${["Замер","Комплектация и смета","Изготовление","Доставка и монтаж","Сервис"].map(t=>`<li>${t}</li>`).join("")}</ol>
      <p>Замер без доплаты при оформлении заказа. Доставка без доплаты, если монтаж выполняет Glass Rollet.</p>
      <h2>Накладной, встроенный или комбинированный монтаж</h2>
      <p>При накладном монтаже короб и направляющие крепятся на стену, при встроенном — внутри проёма. Для комбинированного монтажа заранее проверим нишу под короб и место для направляющих.</p>
      <h2>Ручное и автоматическое управление</h2>
      <p>Для ручного управления проверим вес полотна и доступ к механизму. Для электропривода согласуем подключение питания и выберем настенную кнопку или пульт.</p></section>` +
      cards(work, "Наши услуги", "duo") +
      cta("services"),
  );
  for (const x of pages) {
    const id = x.id,
      up = destination(x),
      catalog = up === "catalog";
    const detail =
      id === "reviews"
        ? '<a class="btn" href="mailto:vdomrol@yandex.ru?subject=Отзыв">Написать отзыв</a>'
        : '<button data-request="' + x.title + '">Связаться с нами</button>';
    const more = related(id);
    const examples = {
      terrace: "05 14 25",
      veranda: "12 16 26",
      gazebo: "09 04 21",
      cottage: "03 11 18",
      windows: "31 32",
      doors: "28 32",

      equipment: "22 24",
    }[id];
    const album = examples
      ? '<section class="examples"><h2>Детали наших объектов</h2><div>' +
        examples
          .split(" ")
          .map(
            (n) =>
              '<a href="photos.html">' +
              picture({ image: n }, true) +
              "</a>",
          )
          .join("") +
        '</div><a href="photos.html">Открыть фотогалерею ↗</a></section>'
      : "";
    const pref =
      {
        gazebo: "building=2",
        veranda: "building=1",
        windows: "type=1",
        doors: "type=1",
        manual: "drive=0",
        automatic: "drive=2",
      }[id] || "type=0";
    const details = `<section class="pairText"><div><small>01　 /　 ПЕРВЫЙ ШАГ</small><p>${x.first}</p></div><div><small>02　 /　 ДЕТАЛИ</small><p>${x.second}</p></div></section>`;
    const choice = x.selection ? `<section class="choiceGuide"><h2>${x.selection[0]}</h2><div>${[1,3].map(i=>`<article><small>0${(i+1)/2}　 /　 ${x.label}</small><h3>${x.selection[i]}</h3><p>${x.selection[i+1]}</p></article>`).join("")}</div></section>` : "";
    const relatedContent =
        (["manual","automatic"].includes(id) ? `<section class="driveCases"><h2>Управление на примере наших работ</h2><div>${(id==="manual"?[3]:[0,2]).map(i=>card(p[i],i)).join("")}</div></section>` : "") +
        (id === "reviews" ? reviewBlock : "") +
        (catalog
          ? studioPanel(id,pref)
          : "") +
        `<section class="feedback"><h2>${x.question}</h2><p>${x.answer}</p></section>` +
        (catalog ? cards(systems, "Варианты полотна", "duo") : "") +
        album +
        (more.length
          ? cards(more, "По теме")
          : cards(
              up === "company" ? steps : group("cost mounting control"),
              "Вам пригодится",
            ));
    const body = catalog
      ? catalogPage(id,{
          editorial:x, image:picture(x), studio:"configurator.html?"+pref,
          guide:id==="windows" ? choice.replace('Где разместить короб','Два способа установки') : choice || (["terrace","veranda","gazebo","business","cafe","manual","equipment"].includes(id)?details:""),
          journey:{
            studioContent:studioPanel(id,pref),
            examples:album + (["automatic","manual"].includes(id) ? `<section class="driveCases"><h2>Управление на примере наших работ</h2><div>${(id==="manual"?[3]:[0,2]).map(i=>card(p[i],i)).join("")}</div></section>` : ""),
            questions:{items:data.pages.filter(item=>item.id===id).map(item=>[item.question,item.answer])},
            resources:cards(systems, "Варианты полотна", "duo") + (more.length ? cards(more, "По теме") : cards(group("cost mounting control"),"Вам пригодится")),
          },
        })
      : hero(x,detail,crumb(up))+details+choice+relatedContent+cta(id);
    page(id,x.title,x.intro,body);
  }
  const categories = ["Все статьи", ...new Set(posts.map((x) => x.category))];
  page(
    "blog",
    "Журнал Glass Rollet",
    "Практические советы по выбору, монтажу и уходу за рольставнями.",
    hero(
      {
        title: "Журнал Glass Rollet",
        image: "21",
        intro:
          "Как подготовить террасу к зиме и когда стоит отложить подъём полотна.",
      },
      btn("winter-care", "Читать о зимнем уходе"),
      "ВЫБОР РЕДАКЦИИ　 /　 ЭКСПЛУАТАЦИЯ",
    ) +
      `<section class="filters">${categories.map((x, i) => `<button aria-pressed="${!i}" data-filter="${i ? x : ""}">${x}</button>`).join("")}</section>` +
      cards(posts, "", "journal"),
  );
  for (const x of posts)
    page(
      x.id,
      x.title,
      x.intro,
      `<section class="story"><small>${crumb("blog")}　 ·　 ${x.category}</small><h1>${x.title}</h1><p>${x.intro}</p>${picture(x)}${[1, 2, 3].map((i) => "<h2>" + x["h" + i] + "</h2><p>" + x["p" + i] + "</p>").join("")}<aside class="notes"><small>НА ПРАКТИКЕ</small><p>${x.note}</p><a href="${x.example}.html">Посмотреть пример ↗</a></aside>${btn(x.related, "Перейти к решению ↗")}<div class="sources"><small>Материалы по теме</small>${x.sources.map(([label,href])=>`<a href="${href}" target="_blank" rel="noopener">${label} ↗</a>`).join("")}</div></section>` +
        cards(
          posts.filter((t) => t.category === x.category && t !== x).slice(0, 2),
          "Читайте также",
          "duo",
        ),
    );
  page("offers","Акции Glass Rollet","Сезонные предложения и условия заказа рольставней.",
    hero({title:"Акции и специальные предложения",image:"03",intro:"Выберите предложение для своего проекта или запросите индивидуальный расчёт."},
      '<a class="btn" href="offers.html#current">Посмотреть предложения ↓</a>',"GLASS ROLLET　 /　 АКЦИИ")+
    `<section id="current" class="offerBoard">
    <div data-empty ${selected?"hidden":""}><small>GLASS ROLLET</small><h2>Сейчас действующих акций нет</h2><p>Здесь появятся новые сезонные предложения. Уже сейчас можно обсудить размеры и комплектацию с нашим специалистом.</p></div>
    <div data-list ${selected?"":"hidden"}><h2>Актуальные предложения</h2><div class="offerGrid">${published.map(x=>`
    <a href="${x.id}.html" data-offer="${x.id}" data-season="${x.season}" class="offerTile ${selected===x?'featured':''}" ${live.includes(x)?'':'hidden'}>
    ${picture(x,true)}<div><small>${x.label}<em> · Главное предложение</em></small><h3>${x.title}</h3><p>${x.benefit}</p><time datetime="${x.end}">По ${dateText(x.end)} включительно</time><b>Условия акции ↗</b></div></a>`).join("")}</div></div></section>`+
    studioPanelForQuote());
  for(const x of published){
    const active=live.includes(x);
    page(x.id,x.title,x.intro,
      `<div data-campaign="${x.id}">`+
      hero({...x,intro:""},`<div data-active ${active?"":"hidden"}><p>${x.intro}</p><a class="btn" href="${x.id}.html#participate">Оставить заявку ↓</a></div>
      <div data-inactive ${active?"hidden":""}><p>Предложение сейчас недоступно.</p>${btn("offers","Все акции")}</div>`,crumb("offers"))+
      `<div data-active ${active?"":"hidden"}><section class="campaignInfo"><small>${x.label}　 /　 ${period(x)}</small><h2>${x.benefit}</h2><div><p>${x.description}</p><div><h3>Как принять участие</h3><p>${x.terms}</p></div></div></section>
      <div class="campaignForm" id="participate">${promo(x)}</div></div></div>`+cards(steps,"Как мы работаем"));
  }
}
function studioPanelForQuote(){
  return `<section class="invitation quotePanel"><div><small>Индивидуальный расчёт</small><h2>Обсудим ваш проект?</h2></div><div><p>Подберём полотно и управление под ваши размеры и подготовим смету.</p>${request("Индивидуальный расчёт")}</div></section>`;
}
