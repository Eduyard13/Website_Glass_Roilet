import {GEO_RADIUS,GEO_CITIES,clusterCities} from "./geo-cities.js";
import {serviceRates,servicePriceAmount} from "./services-layout.js";
import {pricePages,gridAmount,catalogPriceGrid} from "./catalog-price.js";
import {catalogQuoteResult,specialtyCatalog} from "./catalog-calculator.js";
import {metalQuote,previewDeduction} from "./catalog-rates.js";
import fs from "node:fs";
import {catalogRoutes,extraProductPages,retiredCatalogTargets,referencePreview,pagesPreview} from "./catalog-products.js";
import assert from "node:assert/strict";
import sharp from "sharp";
const read = (n) => fs.readFileSync(n, "utf8");
const data = (n) => JSON.parse(read("data/" + n + ".json"));
const pages = fs.readdirSync("dist").filter((n) => n.endsWith(".html"));
const source = JSON.parse(read(process.env.CONTENT_FILE || 'data/editorial.json'));
assert.equal(pages.length, 24 + extraProductPages.length + Object.keys(retiredCatalogTargets).length + source.pages.length + source.posts.length + JSON.parse(read(process.env.PROMOTIONS_FILE || 'data/promotions.json')).filter(x=>x.status==='published').length);
const titles = new Set();
for (const file of pages) {
  const html = read("dist/" + file);
  assert(html.includes('<footer id="signature">') && html.includes('data-request="Обсудить ваш проект"'));
  assert(!html.includes('data-chat='),file+" obsolete messenger placeholder");
  const chatLinks = [...html.matchAll(/<a data-messenger="([^"]+)" href="([^"]+)" target="_blank" rel="noopener noreferrer"/g)];
  const chats = {Telegram:"https://t.me/glasssrollet", WhatsApp:"https://wa.me/79164259777", MAX:"https://max.ru/u/f9LHodD0cOJDeeNgCfSu2YSgLH57P-ZJk_jSyR7zNR41sjA42rsT_OR5SKU"};
  for(const [name,url] of Object.entries(chats)){
    assert.equal(chatLinks.filter(m=>m[1]===name&&m[2]===url).length,file==="contacts.html"?5:4,file+" "+name);
  }

  assert.equal(html.match(/<h1>/g)?.length, 1);
  assert.equal(html.match(/<summary[^>]*><i><\/i>/g)?.length,4);
  assert.equal(html.includes('data-mode="full"'),file==="configurator.html");
  assert(html.includes('rel="canonical"'));
  titles.add(html.match(/<title>(.*?)</)[1]);
  assert(
    (process.env.SITE_URL || html.includes("noindex")) &&
      html.includes('base href="'+(process.env.SITE_URL?new URL(process.env.SITE_URL).pathname.replace(/\/?$/,'/'):'/Website_Glass_Roilet/')+'"'),
  );
  assert(!/archiveOnly/.test(html));
  if(!referencePreview){
    const outsideProductCards=html.replace(/<article class="catalogProduct"[^>]*>.*?<\/article>/gs,'').replace(/<section class="catalogCalc"[^>]*>.*?<\/section>/gs,'').replace(/<section class="catalogPrice"[^>]*>.*?<\/section>/gs,'').replace(/<section class="servicePrice"[^>]*>.*?<\/section>/gs,'');
    const withoutFreeOffers=outsideProductCards.replace(/<ul class="showroomPerks"[^>]*>.*?<\/ul>/gs,block=>block.replace(/0 ₽/g,''));
    assert(!/8990|13500|12500|12400|12200|11800|₽/.test(withoutFreeOffers));
    assert(!html.includes('Ориентир конкурента'));
  }
  if(referencePreview||pagesPreview) assert(html.includes('noindex,nofollow'));
  for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (url === "/Website_Glass_Roilet/" || url.includes(":")) continue;
    const [path, id] = url.split("#"),
      target = "dist/" + path.split("?")[0];
    assert(fs.existsSync(target), target);
    if (id) assert(read(target).includes('id="' + id + '"'), url);
  }
}
assert.equal(titles.size, pages.length);
// Every animated engineering preview uses the same explicit Play affordance.
let playPages=0,playCards=0;
for(const file of pages){
 const html=read('dist/'+file);
 const cards=[...html.matchAll(/<button[^>]*(?:data-profile-film=|data-demo=|data-motor=|class="siPlay"|class="saView")[^>]*>/g)];
 if(cards.length){playPages++;playCards+=cards.length;assert(html.includes('engineering/play.css?v=2'),file);}
 else assert(!html.includes('engineering/play.css?v=2'),file);
 if(html.includes('data-finish-studio=')){assert(html.includes('Архитектура в вашем цвете')&&html.includes('engineering/finish.css?v=4')&&html.includes('engineering/finish.js?v=3'),file);assert(!html.includes('Палитра, которая работает с архитектурой'),file);}
 for(const demo of html.matchAll(/<button[^>]*class="ciDemo"[^>]*>.*?<\/button>/gs))assert(demo[0].includes('<span aria-hidden="true"></span>'),file);
}
console.log('Play controls shared across '+playPages+' pages, '+playCards+' animated cards');

const serviceLinks={measure:"services.html#measure",fabrication:"services.html#fabrication",installation:"services.html#installation",service:"services.html#repair"};
const canonical=(process.env.SITE_URL?.replace(/\/?$/,"/")||"https://eduyard13.github.io/Website_Glass_Roilet/")+"services.html";
for(const route of Object.keys(serviceLinks)){
 const alias=read("dist/"+route+".html");
 assert(alias.includes(`http-equiv="refresh" content="0;url=${serviceLinks[route]}"`),route);
 assert(alias.includes(`rel="canonical" href="${canonical}"`),route);
 assert(!read("dist/sitemap.xml").includes(route+".html"),route);
}
for(const file of pages){
 const html=read("dist/"+file);
 const menu=html.split('menu-services">')[1].split('</details>')[0];
 assert.deepEqual([...menu.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),Object.values(serviceLinks),file);
 assert(!/href="(?:measure|fabrication|installation|service)\.html"/.test(html),file);
}
const svc=read("dist/services.html");
assert.deepEqual([...svc.matchAll(/data-service-card="([^"]+)"/g)].map(m=>m[1]),["measure","fabrication","installation","repair"]);
assert.deepEqual([...svc.matchAll(/data-service-chapter="([^"]+)"/g)].map(m=>m[1]),["measure","fabrication","installation","repair"]);
assert.equal((svc.match(/data-service-hero=/g)||[]).length,1);
assert.equal((svc.match(/id="service-contact"/g)||[]).length,1);
assert.equal((svc.match(/id="service-faq"/g)||[]).length,1);
const faqService=svc.split('id="service-faq"')[1].split("</section>")[0];
assert.equal((faqService.match(/<details>/g)||[]).length,15);
assert.equal((svc.match(/data-catalog-contact-action/g)||[]).length,2);
assert(svc.includes('data-service-checklist')&&svc.includes('0 из 5'));
assert.equal((svc.match(/<input type="checkbox" value=/g)||[]).length,5);
assert.equal((svc.match(/data-mount-mode=/g)||[]).length,3);
assert.equal((svc.match(/data-service-price-disclosure/g)||[]).length,2);
assert(svc.includes('href="company.html#production"'));
const serviceIds=[...svc.matchAll(/(?:^|\s)id="([^"]+)"/g)].map(m=>m[1]);
assert.equal(serviceIds.length,new Set(serviceIds).size,"no duplicate anchors");
assert.equal(serviceRates.installation.length,4);
assert.equal(serviceRates.service.length,14);
assert.deepEqual(serviceRates.installation.map(servicePriceAmount),[3475,3475,3975,6975]);
assert.deepEqual(serviceRates.service.map(servicePriceAmount),[1975,975,2975,3975,625,875,1275,625,1175,1275,3975,1275,2975,1475]);
for(const route of ["installation","service"]){
 const id=route==="installation"?"installation-price":"repair-price";
 const block=svc.split(`id="${id}"`)[1].split("</section>")[0];
 for(const row of serviceRates[route]){
  const body=block.split('data-service-rate="'+row.id+'"')[1].split("</tr>")[0];
  const amount=pagesPreview||referencePreview?`<strong>${row.minimum?"от ":""}${new Intl.NumberFormat("ru-RU").format(servicePriceAmount(row))} ₽${row.unit}</strong>`:"<strong>По запросу</strong>";
  assert(body.includes(amount),row.id+" "+amount);
 }
}
const companyLinks={production:"company.html#production",warranty:"company.html#warranty",reviews:"company.html#trust"};
const company=read("dist/company.html");
const retired=read("dist/alutech-shutters.html");
assert(retired.includes('http-equiv="refresh" content="0;url=standard.html"'));
assert(retired.includes('rel="canonical" href="'+(process.env.SITE_URL?.replace(/\/?$/,"/")||"https://eduyard13.github.io/Website_Glass_Roilet/")+'standard.html"'));
assert(retired.includes("noindex,nofollow")&&!retired.includes("data-product-id=")&&!retired.includes("catalogPassport"));
assert(!read("dist/sitemap.xml").includes("alutech-shutters.html"));
for(const file of pages)assert(!read("dist/"+file).includes('href="alutech-shutters.html"'),file);
assert.equal(Object.keys(catalogRoutes).length,12);
assert.equal(data("catalog-products").filter(x=>Object.hasOwn(catalogRoutes,x.slug)).reduce((n,x)=>n+x.cards.length,0),72);
const brands=company.split('id="company-components"')[1].split('</section>')[0];
for(const brand of ["ALUTECH","Somfy","TUBE","Nero Electronics"])assert(brands.includes('<strong>'+brand+'</strong>'),brand);
for(const [id,target] of Object.entries(companyLinks)){
 const alias=read("dist/"+id+".html");
 assert(alias.includes(`http-equiv="refresh" content="0;url=${target}"`),id);
 assert(alias.includes(`rel="canonical" href="${(process.env.SITE_URL?.replace(/\/?$/,"/")||"https://eduyard13.github.io/Website_Glass_Roilet/")+"company.html"}"`),id);
 assert(!read("dist/sitemap.xml").includes(id+".html"),id);
}
for(const anchor of ["about","production","steps","warranty","company-documents","trust","service-contact"])assert.equal((company.match(new RegExp('id="'+anchor+'"','g'))||[]).length,1,anchor);
assert.equal((company.match(/data-company-tech=/g)||[]).length,4);
assert.equal((company.match(/v3.1\/technical\/alutech-\d+\.webp/g)||[]).length,3);
for(const id of [130128,18367,134830,136529,84525,2959])assert(company.includes("https://alutech-group.com/tdc/file/"+id+"/"),id);
assert(!company.includes("<blockquote>")&&company.includes("Оставить отзыв"));
const contacts=read("dist/contacts.html");
assert(contacts.includes('Ваш объект.<br>В нашей географии.'));
assert.equal(GEO_RADIUS,210000);
assert.equal(GEO_CITIES.length,88);
assert.deepEqual(GEO_CITIES.slice(0,6).map(c=>c[1]),["Москва","Тверь","Тула","Калуга","Рязань","Владимир"]);
assert.deepEqual([...contacts.matchAll(/data-city="[^"]+" data-label="([^"]+)"/g)].map(m=>m[1]),GEO_CITIES.map(c=>c[1]));
assert.equal(new Set(GEO_CITIES.map(c=>c[1])).size,88);
assert.deepEqual(Object.fromEntries(["capital","large","medium","small"].map(t=>[t,GEO_CITIES.filter(c=>c[5]===t).length])),{capital:1,large:29,medium:20,small:38});
const rad=x=>x*Math.PI/180;
for(const [name,label,lat,lon,pop,tier] of GEO_CITIES){
 const dlat=rad(lat-55.752),dlon=rad(lon-37.617);
 const a=Math.sin(dlat/2)**2+Math.cos(rad(55.752))*Math.cos(rad(lat))*Math.sin(dlon/2)**2;
 assert(6371000*2*Math.asin(Math.sqrt(a))<=GEO_RADIUS,name);
 assert(pop>=20000&&((tier==="capital"||tier==="large")?pop>=100000:tier==="medium"?pop>=50000&&pop<100000:pop<50000),name);
}
assert.deepEqual(clusterCities([{i:0,x:0,y:0},{i:1,x:12,y:10},{i:2,x:100,y:100}],42).map(g=>g.ids),[[0,1],[2]]);
assert(contacts.includes('geo-map.css?v=4')&&contacts.includes('id="geoCitySearch"')&&contacts.includes('id="geoCityList"'));
assert.equal((contacts.match(/data-featured="true"/g)||[]).length,6);
assert(contacts.includes('Все 88 городов'));

assert(contacts.includes('geo-map-runtime.js?v=1')&&contacts.includes('data-expanded-map'));
for(const file of pages.filter(f=>f!=="contacts.html"))assert(!read("dist/"+file).includes("geo-map-runtime.js"));
assert(contacts.includes('data-geo-request')&&contacts.includes('geoReset')&&contacts.includes('geoLegend'));
assert(contacts.includes('id="details"')&&contacts.includes('data-copy-requisites'));
assert(contacts.includes("Романова Екатерина Александровна")&&contacts.includes("772603659249")&&contacts.includes("322774600268892"));
const companyMenu=["company.html#about","company.html#production","company.html#steps","company.html#warranty","company.html#trust"];
for(const file of pages){
 const html=read("dist/"+file);
 assert.equal((html.match(/id="grConcierge"/g)||[]).length,1,file);
 assert(html.includes('aria-controls="grConsult"')&&html.includes('<form data-concierge data-lead method="post" action="https://glass-rollet.ru/api/request.php">'),file);
 const menu=html.split('menu-company">')[1].split('</details>')[0];
 assert.deepEqual([...menu.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),companyMenu,file);
 assert(!/href="(?:production|warranty|reviews)\.html"/.test(html),file);
 assert(html.includes('href="contacts.html#details"')&&html.includes('href="privacy.html"')&&html.includes('href="consent.html"'),file);
 assert(html.includes("772603659249")&&html.includes("322774600268892"),file);
 assert(html.includes('class="legalIdentity"')&&html.includes('<dt>ИНН</dt><dd>772603659249</dd>')&&html.includes('<dt>ОГРНИП</dt><dd>322774600268892</dd>'),file);
}
// Every request entry point shares the production-only JSON submission handler.
let forms=0;
for(const file of pages){
 const h=read("dist/"+file);
 const matches=[...h.matchAll(/<form[^>]*data-lead[^>]*>([\s\S]*?)<\/form>/g)];
 forms+=matches.length;
 assert(matches.length>=2,file);
 for(const form of matches){
  assert(form[0].includes('method="post" action="https://glass-rollet.ru/api/request.php"'),file);
  for(const field of ['name="name"','name="tel"','type="checkbox" required'])assert(form[0].includes(field),file+field);
 }
 assert(h.includes('mailto:info@glass-rollet.ru')&&!h.includes('vdomrol@yandex.ru'),file);
}
// Two added legal pages include the standard consultation and request forms.
for (const route of ['cookies','terms']) {
 const h=read('dist/'+route+'.html');
 assert.equal([...h.matchAll(/<form[^>]*data-lead[^>]*>/g)].length,2,route);
}
assert.equal(forms,127);
assert(read("dist/contacts.html").includes('Номер телефона')||read("dist/contacts.html").includes('Телефон'));
assert(read("dist/app.js").includes('api/request.php')&&!read("dist/app.js").includes('vdomrol@yandex.ru'));
for(const route of ["privacy","consent"])assert(read("dist/"+route+".html").includes('Индивидуальный предприниматель Романова Екатерина Александровна'));

assert(svc.includes('style.css?v=72')&&svc.includes('app.js?v=47'));
let photos = 0;
for (const [i, p] of data("projects").entries()) {
  const html = read("dist/project-" + i + ".html");
  assert(html.includes('<footer id="signature">') && html.includes('data-request="Обсудить ваш проект"'));
  assert.equal(html.match(/class="photo"/g).length, p.photos.length);
  for (const f of p.photos) {
    assert(
      html.includes(
        'src="' + data("manifest").findIndex((x) => x.file === f) + "-",
      ),
    );
    photos++;
  }
}
assert.equal(photos, 23);
const index = ["projects","photos","videos"].map(k=>read("dist/"+k+".html")).join("");
assert.equal(index.match(/data-pics=/g).length, 47);
assert.equal(index.match(/data-case="[0-5]"/g).length,6);
assert(!index.includes('class="cases"'));
for(const [,files] of index.matchAll(/data-pics="([^"]+)"/g))
 for(const file of files.split(','))assert(fs.existsSync('dist/v3.1/'+file),file);
for(const [id] of data("films"))for(const ext of ["mp4","webp"])assert(fs.existsSync("dist/cinema/"+id+"."+ext))
for (const f of fs.readdirSync("dist").filter((f) => f.endsWith(".webp")))
  await sharp("dist/" + f)
    .resize(32)
    .toBuffer();
console.log(pages.length,"pages, local links, photos, metadata and video pairs verified");

import { NodeIO } from "@gltf-transform/core";
import { EXTMeshoptCompression } from "@gltf-transform/extensions";
import { MeshoptDecoder } from "meshoptimizer";
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression])
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder });
for (const name of ["house0", "house1", "house2", "garden"]) {
  const doc = await io.read("dist/v3.1/" + name + ".glb");
  const nodes = doc.getRoot().listNodes();
  assert(nodes.length > 4, name);
  if (name !== "garden")
    assert(
      nodes.some((n) => n.getName().startsWith("roof")),
      name,
    );
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      assert(prim.getAttribute("POSITION").getArray().every(Number.isFinite));
      assert(prim.getAttribute("NORMAL") && prim.getMaterial());
    }
  }
}
for (const file of ["oak.webp", "lawn.webp", "swatch.webp"])
  await sharp("dist/v3.1/" + file)
    .resize(32)
    .toBuffer();
assert(read("dist/index.html").includes("app.js?v=54"));
console.log("Decoded four GLBs, verified geometry and local maps");
for(const file of ['index','standard','shutters','company']){
 const text=read('dist/'+file+'.html').replace(/<[^>]+>/g,' ')
 assert(/3 года\s+гарантии на конструкци/i.test(text) && !/(?<!\d)2 года\s+гарантии|гарантия составляет 2 года/i.test(text),file)
}
assert(!read('dist/projects.html').includes('class="albums"'))
assert.equal(read('dist/photos.html').match(/data-pics=/g).length,42)
assert.equal(new Set(data("films").map(x=>x[0])).size,32)
for(const post of source.posts) assert(read('dist/'+post.id+'.html').includes('class="sources"'))
const catalogLinks = read('dist/catalog.html').split('flyout menu-catalog">')[1].split('</details>')[0];
const destinations = [...catalogLinks.matchAll(/href="([a-z-]+).html"/g)].map(m=>m[1]);
const productData=data('catalog-products');
assert.equal(productData.reduce((n,x)=>n+x.cards.length,0),78);
for(const [slug,route] of Object.entries(catalogRoutes)){
 assert(destinations.includes(route), route);
 const x=productData.find(x=>x.slug===slug);
 const html=read('dist/'+route+'.html');
 assert.equal([...html.matchAll(/data-product-id=/g)].length,x.cards.length,route);
 assert.equal(html.includes('Ориентир конкурента'),referencePreview && x.cards.some(c=>c.price!==null&&c.glassPrice==null),route);
 assert(!html.includes('Предварительная цена'),route);
 for(const c of x.cards){
  const product=html.split('data-product-id="'+c.id+'"')[1]?.split('</article>')[0];
  assert(product,c.id);
  assert(product.includes('src="images/catalog/'+c.id+'.webp?v=2"'),c.id);
  assert(!product.includes("<figcaption")&&!product.includes(">Иллюстрация комплектации<"),c.id);
  assert.equal((product.match(/<button /g)||[]).length,1,c.id);
  assert(product.includes('class="catalogProductRequest" aria-label="Запросить расчёт: '),c.id);
  assert(product.includes('data-request="Расчёт комплектации&#10;'),c.id);

  assert([100,200].includes(c.price-c.cardPreviewPrice),c.id+' card-only price reduction');
  const amount=c.glassPrice??(pagesPreview?c.cardPreviewPrice:referencePreview?c.price:null);
  assert.equal(product.includes(' ₽'),amount!=null,c.id);
  if(amount!=null) assert(product.includes(new Intl.NumberFormat('ru-RU').format(amount)+' ₽'),c.id);
  const meta=await sharp('dist/images/catalog/'+c.id+'.webp').metadata();
  assert(meta.format==='webp' && meta.width>=360 && meta.height>=240,c.id);
 }
}
const offers=JSON.parse(read(process.env.PROMOTIONS_FILE || 'data/promotions.json'));
const catalogCopy = data("catalog-copy");
const seasonal = offers.some(x => x.id === "new-year" && x.status === "published");
const homepage=read('dist/index.html');
assert(homepage.includes('<h1>Рольставни под заказ от производителя под ключ</h1>')&&homepage.includes('id="home-selection"'));
const confirmed={2:'Рольставни на барнхаус',3:'Прозрачные рольставни для веранды в загородном доме',4:'Кирпичная беседка, закрытая прозрачными рольставнями',6:'Прозрачные рольставни для навеса'};
for(const [n,title] of Object.entries(confirmed)){
 assert.equal(data('albums')[Number(n)-1].name,title);
 for(const route of ['projects','photos'])assert(read('dist/'+route+'.html').includes(title),route+title);
}
assert(read('dist/videos.html').includes(confirmed[3]));
const photoObjects=JSON.parse(read("dist/photos.html").match(/<script type="application\/json" id="grData">(.*?)<\/script>/s)[1]);
const videoObjects=JSON.parse(read("dist/videos.html").match(/<script type="application\/json" id="grData">(.*?)<\/script>/s)[1]);
assert.equal(photoObjects.length,42);
assert.equal(videoObjects.length,32);
for (const [i,album] of data("albums").entries()) assert.equal(photoObjects[i].name,album.name);
for (const video of videoObjects) if(video.album!=null) assert(video.name.startsWith(photoObjects[video.album].name),video.name);
for(const file of pages){
 const body=read("dist/"+file);
 const matches=[...body.matchAll(/<script type="application\/json" data-work-data>(.*?)<\/script>/gs)];
 for(const m of matches)for(const card of JSON.parse(m[1]))if(card.id.startsWith("album-"))assert.equal(card.title,data("albums")[Number(card.id.slice(6))-1].name,file);
}

for(const file of pages)assert(!/Бревенчатый дом в вечернем свете|Павильон у леса|Садовый павильон с дорожкой|Крытая площадка с подсветкой|Вечер в бревенчатом доме/.test(read('dist/'+file)),file);
const homePerks=homepage.match(/<ul class="showroomPerks"[^>]*>.*?<\/ul>/s)?.[0];
assert(homePerks);
assert.deepEqual([...homePerks.matchAll(/data-showroom-perk="([^"]+)"/g)].map(m=>m[1]),['measure','delivery']);
assert.equal((homePerks.match(/0 ₽/g)||[]).length,2);
assert(homePerks.includes('При оформлении заказа')&&homePerks.includes('При нашем монтаже'));
const scaleMetrics=homepage.match(/<div class="showroomFacts"><div class="facts">(.*?)<\/div><ul class="showroomCredentials"/s)?.[1];
const credentials=homepage.match(/<ul class="showroomCredentials"[^>]*>.*?<\/ul>/s)?.[0];
assert(credentials && credentials.includes('С 2012 года') && credentials.includes('3 года гарантии') && credentials.includes('Собственное производство'));
assert.deepEqual([...credentials.matchAll(/data-showroom-perk="([^"]+)"/g)].map(m=>m[1]),['experience','warranty','production']);
assert(scaleMetrics&&scaleMetrics.includes('450+')&&scaleMetrics.includes('направлений выезда')&&!scaleMetrics.includes('2012')&&!scaleMetrics.includes('гарантии'));

assert.equal((homepage.match(/class="grDemo"/g)||[]).length,2);
assert(homepage.includes('v3.1/28-2.webp') && homepage.includes('data-gr-sound') && homepage.includes('data-gr-play'));
const homeBlocks=['home-hero','home-offer','home-collections','home-studio','home-anatomy','home-configure','home-profiles','home-design','home-quote','home-projects','home-engineering','home-geography','home-selection','home-questions','home-contact'];
assert(homeBlocks.every((id,i)=>homepage.includes('id="'+id+'"')&&(!i||homepage.indexOf('id="'+id+'"')>homepage.indexOf('id="'+homeBlocks[i-1]+'"'))));
const homeIds=[...homepage.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(homeIds).size,homeIds.length,'Unique homepage anchors and SVG patterns');
assert.equal((homepage.match(/data-home-mechanism-panel="/g)||[]).length,5);
assert.equal((homepage.match(/data-am="[1-6]"/g)||[]).length,12);
assert.equal((homepage.match(/data-finish="[0-4]"/g)||[]).length,5);
assert.equal((homepage.match(/class="qStudio"/g)||[]).length,2);
assert.deepEqual([...homepage.matchAll(/data-profile-film="([^"]+)"/g)].map(m=>m[1]),['engineering/pa-gate55.mp4','engineering/pa-gate77.mp4']);
for(const key of ['gate55','gate77'])for(let i=1;i<=7;i++){
 const path='dist/engineering/profile-frames/'+key+'-'+String(i).padStart(2,'0')+'.webp';
 const info=await sharp(path).metadata();
 assert.equal(info.width,3200,path);assert.equal(info.height,1350,path);
}
assert(homepage.includes('55 × 11 мм')&&homepage.includes('77 × 19 мм')&&homepage.includes('engineering/profiles.js?v=7')&&homepage.includes('engineering/detail.js')&&!homepage.includes('data-profile-autoplay')&&homepage.includes('Нажмите на любую часть карточки'));

assert.deepEqual([...homepage.matchAll(/data-mode-index="(\d+)"/g)].map(m=>m[1]),['0','1','3','0','1','3']);
assert(homepage.includes('home-showroom.css?v=9')&&homepage.includes('data-home-visual-quote'));
assert(homepage.includes('engineering/anatomy.js?v=2')&&homepage.includes('engineering/finish.js')&&homepage.includes('engineering/controls.css'));
for(const config of [...homepage.matchAll(/data-calc-config>(.*?)<\/script>/gs)].map(m=>JSON.parse(m[1])))assert.equal(config.priced,pagesPreview||referencePreview);
assert(homepage.includes('data-home-studio-loading')&&homepage.includes('data-home-studio-live hidden')&&homepage.includes('data-mode="mini"'));
assert(homepage.includes('v3.1/28-1.webp')&&homepage.includes('data-home-compare="open"')&&homepage.includes('cinema/33.mp4'));
assert(homepage.includes('data-home-quote-config')&&homepage.includes('data-home-quote-total')&&homepage.includes('Владимир'));
assert(!read("dist/index.html").includes("miniHoliday"));
const followupHeadings = new Set(), followupDescriptions = new Set();
for (const route of [...Object.keys(catalogCopy), "terrace", "veranda", "gazebo", "business", "cafe", "manual", "equipment"]) {
  const html = read(`dist/${route}.html`);
  const {title, intro} = catalogCopy[route] || source.pages.find(x => x.id === route);
  assert(html.replace(/<h1>([\s\S]*?)<\/h1>/,(_,heading)=>`<h1>${heading.replaceAll("&nbsp;"," ").replace(/<span class="mastheadPhrase">|<\/span>/g,"")}</h1>`).includes(`<h1>${title}</h1><p>${intro}</p>`), route);
  assert.match(html, /class="catalogBackdrop" aria-hidden="true"><img src="[^"]+"/, route + " full-bleed catalogue photo");
  const benefits = html.split('class="catalogBenefits">')[1].split("</ul>")[0];
  assert.equal(benefits.match(/<li>/g).length, 5, route);
  const highlights = html.split('class="catalogHighlights">')[1].split("</section>")[0];
  assert.equal(highlights.match(/<h3>/g).length, 3, route);
  assert.equal(highlights.includes("Скидка 30%"), seasonal, route);
  if (seasonal) assert(highlights.includes('href="new-year.html"'), route);
  const grid = Object.values(catalogRoutes).includes(route);
  const followup = html.match(/<section class="catalogFollowup"[^>]*>.*?<\/section>/gs);
  assert.equal(followup?.length, 1, route);
  const block = followup[0];
  const gridId = grid ? "configurations" : "categories";
  const before = html.slice(html.indexOf('id="'+gridId+'"'), html.indexOf(block));
  assert.match(before, /<\/section>\s*$/, route);
  assert.equal(before.match(/<\/section>/g)?.length, 1, route + " immediately after the catalogue");
  const parts = [block.indexOf("catalogFollowupNote"), block.indexOf("catalogFollowupDescription"), block.indexOf("catalogFollowupCall")];
  assert(parts[0]>=0 && parts[0]<parts[1] && parts[1]<parts[2], route);
  const [,heading,description] = block.match(/<h2 id="catalog-followup-title">([^<]+)<\/h2><p>([^<]+)<\/p>/);
  assert(!followupHeadings.has(heading) && !followupDescriptions.has(description), route);
  followupHeadings.add(heading);
  followupDescriptions.add(description);
  assert(block.includes(`data-request="Индивидуальный расчёт&#10;${title}"`), route);
  assert(block.includes('href="tel:+74952335855"'), route);
  const calc = html.match(/<section class="catalogCalc"[^>]*>.*?<\/section>/gs);
  assert.equal(calc?.length, 1, route);
  assert.equal(calc[0].split('data-mode-index="').length,5,route);
  assert(html.includes('engineering/quote.css')&&html.includes('app.js?v=54'),route);
  assert(calc[0].includes('class="qWait"')&&calc[0].includes('data-diagram-frame')&&calc[0].includes('data-lift'),route);
  assert.equal(html.slice(html.indexOf(block)+block.length, html.indexOf(calc[0])).trim(),"",route+" calculator right after follow-up");
  assert(calc[0].includes(`data-catalog-calculator="${route}"`),route);
  const works=html.match(/<section class="catalogWorks"[^>]*>.*?<\/section>/gs);
  assert.equal(works?.length,1,route);
  assert.equal(html.slice(html.indexOf(calc[0])+calc[0].length,html.indexOf(works[0])).trim(),"",route+" portfolio directly after calculator");
  assert(works[0].includes(`data-catalog-works="${route}"`),route);
  const projects=JSON.parse(works[0].match(/<script type="application\/json" data-work-data>(.*?)<\/script>/s)[1]);
  assert(projects.length>=1&&projects.length<=3,route);
  assert.equal(new Set(projects.map(w=>w.id)).size,projects.length,route);
  for (const work of projects){
    assert.equal(work.type==="concept",work.match==="concept",route);
    assert.equal(work.type==="concept",route==="printed-shutters",route);
    assert(work.pics.length>=1,route);
    for(const f of [work.thumb,...work.pics]) {
      const expectedPath=work.type==="concept"?/^images\/catalog\/s-fotopechatyu-\d+\.webp\?v=2$/:/^(?:v3\.1\/(?:s-)?\d+-\d+|\d+-\d+)\.webp$/;
      assert.match(f,expectedPath,route);
      assert(fs.existsSync('dist/'+f.split('?')[0]),route+' missing gallery frame '+f);
    }
    if(work.link)assert(fs.existsSync('dist/'+work.link),route);
    if(route==="automatic")assert(work.meta.includes("пульт"),route);
    if(route==="manual")assert(work.meta.includes("ручное с замком"),route);
  }
  if(route==="shops")assert(projects[0].id==="commercial-opening"&&projects.every(w=>w.match==="related"),route);
  const priceGrid = html.match(/<section class="catalogPrice"[^>]*>.*?<\/section>/gs);
  const wantsGrid = (pagesPreview||referencePreview) && Object.hasOwn(pricePages,route);
  const mobileNav=html.match(/<nav class="mobileCatalogNav"[^>]*>.*?<\/nav>/s);
  assert(mobileNav,route+" mobile jump links");
  const targets=[gridId,...(route==="standard"?["steel-profiles"]:[]),"catalog-calculator","catalog-works",...(wantsGrid?["catalog-price"]:[]),"catalog-education","catalog-contact"];
  assert.deepEqual([...mobileNav[0].matchAll(/href="([^"]+)"/g)].map(m=>m[1]),targets.map(t=>route+".html#"+t),route+" mobile jump targets");
  const contact=html.match(/<section class="nextStep catalogContactPair"[^>]*>.*?<\/section>/gs);
  assert.equal(contact?.length,2,route);
  assert(contact[0].includes('id="catalog-contact"'),route);
  assert(contact[1].includes('id="catalog-contact-after-passport"'),route);
  assert.equal(contact[1],contact[0].replace('id="catalog-contact"','id="catalog-contact-after-passport"'),route+" matching consultation panels");
  const preceding=(wantsGrid?priceGrid:works)[0];
  assert.equal(html.slice(html.indexOf(preceding)+preceding.length,html.indexOf(contact[0])).trim(),"",route+" contact panel after price or portfolio");
  assert.equal((contact[0].match(/data-catalog-contact-card>/g)||[]).length,2,route);
  assert.equal((contact[0].match(/<input type="tel"/g)||[]).length,2,route);
  for(const action of ["Обратный звонок","Вызвать замерщика"])assert(contact[0].includes(`data-request="${action}&#10;${title}"`),route);
  const education=html.match(/<section class="catalogEducation"[^>]*>.*?<\/section>/gs);
  assert.equal(education?.length,1,route);
  assert.equal(html.slice(html.indexOf(contact[0])+contact[0].length,html.indexOf(education[0])).trim(),"",route+" guide after consultation panel");
  assert.equal((education[0].match(/role="tab"/g)||[]).length,5,route);
  assert.equal((education[0].match(/role="tabpanel"/g)||[]).length,5,route);
  assert.equal((education[0].match(/<svg viewBox=/g)||[]).length,3,route);
  const studio=education[0].split('id="guide-panel-drive"')[0];
  assert.equal(studio.split('data-finish="').length,6,route);
  const kind=['shutters','terrace','veranda','gazebo','cafe'].includes(route)?'clear':'wall';
  assert(studio.includes('data-finish-studio="'+kind+'"'),route);
  for(const name of ['ral','print','boutique',...[0,1,2,3,4].flatMap(i=>['wall'+i,'clear'+i,'macro'+i])])
    assert(fs.statSync('dist/engineering/finish/'+name+'.webp').size>1000,name);
  if(route==='standard'){
    for(const key of ['spring','belt','crank','switch','remote']){
      const prefix='dist/engineering/ci-'+key;
      for(const [suffix,width] of [['.webp',1440],['-sm.webp',800]]){
        const {width:w,height:h}=await sharp(prefix+suffix).metadata();
        assert.deepEqual([w,h],[width,width*3/4],prefix+suffix);
      }
      // AVC visual sample entry in the single video track's stsd box.
      const mp4=fs.readFileSync(prefix+'.mp4');
      const stsd=mp4.indexOf('stsd');
      const avc=stsd+16;
      assert(stsd>0 && mp4.toString('ascii',avc,avc+4)==='avc1',prefix);
      assert.deepEqual([mp4.readUInt16BE(avc+28),mp4.readUInt16BE(avc+30)],[1440,1080],prefix);
    }
  }
  const drivePanel=education[0].split('id="guide-panel-drive"')[1].split('id="guide-panel-mount"')[0];
  assert(!drivePanel.includes('<svg') && drivePanel.includes('data-request="Подбор управления рольставнями"'),route);
  assert.equal((drivePanel.match(/data-demo=/g)||[]).length,5,route);
  for(const key of ['spring','belt','crank','switch','remote']){
    for(const suffix of ['.webp','-sm.webp','.mp4']){
      const asset='engineering/ci-'+key+suffix;
      assert(drivePanel.includes(asset)&&fs.statSync('dist/'+asset).size>500,route+asset);
    }
  }
  assert.equal((education[0].match(/v3.1\/technical\/alutech-\d+\.webp/g)||[]).length,3,route);
  for(const id of [130128,18367,134830,136529,84525,2959])assert(education[0].includes("https://alutech-group.com/tdc/file/"+id+"/"),route);
  assert(!education[0].includes("rollmag.ru"),route);
  const passport=html.match(/<section class="catalogPassport"[^>]*>.*?<\/section>/gs);
  assert.equal(passport?.length,1,route);
  assert.equal(html.slice(html.indexOf(education[0])+education[0].length,html.indexOf(passport[0])).trim(),"",route+" architectural passport after guide");
  assert.deepEqual([...passport[0].matchAll(/data-passport-stage="([^"]+)"/g)].map(m=>m[1]),["benefits","production","estimate","profiles"],route);
  assert(passport[0].includes(`data-catalog-passport="${route}"`),route);
  assert.equal(html.slice(html.indexOf(passport[0])+passport[0].length,html.indexOf(contact[1])).trim(),"",route+" contact panel directly after architectural passport");
  assert(passport[0].includes(`href="${route}.html#catalog-calculator"`),route);
  assert(passport[0].includes('64-720.webp'),route);
  assert((passport[0].match(/data-passport-profile=/g)||[]).length>=2,route);
  assert.equal(passport[0].includes('id="structural-intelligence"'),route==='grille-shutters',route);
  if(route==='grille-shutters'){
    assert.deepEqual([...passport[0].matchAll(/data-passport-profile="([^"]+)"/g)].map(m=>m[1]),['grille','rail']);
    for(const kind of ['screen','rail']){
      const stem='engineering/si-'+kind;
      for(const suffix of ['.webp','-sm.webp','.mp4']){
        assert(passport[0].includes(stem+suffix) && fs.statSync('dist/'+stem+suffix).size>500,stem+suffix);
      }
    }
    assert(html.includes('engineering/structural.js') && html.includes('engineering/structural.css'));
  }
  const structuralKeys=[...passport[0].matchAll(/data-passport-profile="(grille|rail)"/g)].map(m=>m[1]);
  assert.equal((passport[0].match(/class="siPlay"/g)||[]).length,structuralKeys.length,route+' all structural cards upgraded');
  assert.equal(html.includes('engineering/structural.js'),structuralKeys.length>0,route);
  if(structuralKeys.length)assert(html.includes('engineering/structural.css?v=2'),route);
  for(const key of structuralKeys){
    const stem='engineering/si-'+(key==='grille'?'screen':'rail');
    assert(new RegExp('<article class="siCard[^"]*" data-passport-profile="'+key+'">').test(passport[0]),route+' no stale schematic');
    for(const suffix of ['.webp','-sm.webp','.mp4'])assert(passport[0].includes(stem+suffix)&&fs.statSync('dist/'+stem+suffix).size>500,route+stem+suffix);
  }
  const storageKeys=[...passport[0].matchAll(/data-passport-profile="(cabinet|cladding|shelves)"/g)].map(m=>m[1]);
  assert.equal(storageKeys.length,route==='parking-cabinets'?3:0,route);
  assert.equal((passport[0].match(/class="saView"/g)||[]).length,storageKeys.length,route);
  if(storageKeys.length){
    assert(html.includes('engineering/storage.js')&&html.includes('engineering/storage.css')&&html.includes('engineering/detail.css'),route);
    assert.deepEqual(storageKeys,['cabinet','cladding','shelves']);
    for(let i=0;i<3;i++)for(const suffix of ['.webp','-hd.webp','.mp4'])assert(fs.statSync('dist/engineering/storage-'+i+suffix).size>500,route+i+suffix);
  }
  if(route==="shops")assert(["foam","extruded","grille"].every(k=>passport[0].includes('data-passport-profile="'+k+'"')),route);
  if(route==="shutters")assert(passport[0].includes('data-passport-profile="clear"')&&!passport[0].includes('data-passport-profile="foam"'),route);
  if(route==="rolling-doors")assert(passport[0].includes('data-passport-profile="gate77"'),route);

  if(!wantsGrid) assert(!priceGrid,route);
  else {
    assert.equal(priceGrid?.length,1,route);
    assert.equal(html.slice(html.indexOf(works[0])+works[0].length,html.indexOf(priceGrid[0])).trim(),"",route+" price table after portfolio");
    const [factor,profile]=pricePages[route], part=priceGrid[0];
    if(profile) {
      assert(part.includes(`из профиля ${profile} в стандартном цвете`),route);
      assert(part.includes("подвес на тяговых пружинах и встроенный способ монтажа"),route);
    } else assert(part.includes("В таблице цены для стандартных размеров въезда."),route);
    if(route==="shutters") assert(part.includes("Прозрачное полотно не входит в эту таблицу"),route);
    if(route==="printed-shutters") assert(part.includes("Фотопечать не учтена в этой таблице"),route);
    assert(part.includes("Суммы указаны в рублях для ориентира. Точная стоимость зависит от комплектации вашего заказа."),route);
    const parsed=catalogPriceGrid(route);
    const tables=[...part.matchAll(/data-price-grid="(manual|motor)"[^>]*>[\s\S]*?<table>([\s\S]*?)<\/table>/g)];
    assert.equal(tables.length,2,route);
    for(const [,mode,table] of tables) {
      const expected=parsed[mode];
      const header=table.match(/<thead>(.*?)<\/thead>/s)[1];
      assert.deepEqual([...header.matchAll(/data-price-col="(\d+)"/g)].map(x=>Number(x[1])),expected.widths,route);
      const rows=[...table.matchAll(/<tr data-price-row="(\d+)">(.*?)<\/tr>/gs)];
      assert.deepEqual(rows.map(([,h])=>Number(h)),expected.rows.map(r=>r[0]),route);
      rows.forEach(([,h,row],i)=>{
        const cells=[...row.matchAll(/<td data-price-col="(\d+)"(?: data-price-amount="(\d+)")?[^>]*>/g)];
        assert.deepEqual(cells.map(([,w])=>Number(w)),expected.widths,route);
        assert.deepEqual(cells.map(([,,v])=>v?Number(v):null),expected.rows[i].slice(1).map(base=>gridAmount(base,factor)),route);
      });
    }
  }

  if(["alutech-shutters","bathroom-shutters","parking-cabinets","grille-shutters","rolling-doors","cafe"].includes(route))assert(projects.every(w=>w.match==="related"),route);

  const c = JSON.parse(calc[0].match(/<script type="application\/json" data-calc-config>(.*?)<\/script>/s)[1]);
  assert.equal(c.title,title,route);
  assert.equal(c.priced, referencePreview||pagesPreview,route);
  assert(!calc[0].includes("rollmag.ru"),route);
  const initialPrice = catalogQuoteResult(c,c.base);
  const output = initialPrice==null?"По запросу":new Intl.NumberFormat("ru-RU").format(initialPrice)+" ₽";
  assert(calc[0].includes(`<output data-calc-total aria-live="polite">${output}</output>`),route);
  const choices=Object.fromEntries(c.fields.map(([k,,opts])=>[k,opts.map(o=>o[0])]));
  if(c.type==="examples"){
    const category = data("catalog-products").find(g=>catalogRoutes[g.slug]===specialtyCatalog[route]);
    assert.deepEqual(c.rows.map(v=>v.id),category.cards.map(card=>card.id),route);
    assert.deepEqual(c.rows.map(v=>v.price),category.cards.map(card=>card.glassPrice??((pagesPreview||referencePreview)&&card.price!=null?card.price-previewDeduction:null)),route);
    assert.equal(catalogQuoteResult(c,{...c.base,width:c.base.width+1}),null,route);
    if(route==="parking-cabinets"){
      assert(c.depth && c.rows.every(v=>Number.isInteger(v.depth)&&v.depth>0),route);
      assert(choices.shelf.length>1&&choices.cladding.length>1,route);
    }
    if(route==="shutters") assert.deepEqual(choices.profile,["Прозрачный поликарбонат"]);
    if(route==="grille-shutters") assert(choices.profile.includes("AEG56"));
    if(route==="rolling-doors") assert(choices.profile.includes("PD77"));
  } else {
    assert(!specialtyCatalog[route],route);
    if(route==="automatic") assert.deepEqual(choices.drive,["switch","remote"]);
    if(route==="manual"||route==="bathroom-shutters") assert.deepEqual(choices.drive,["manual"]);
    if(route==="printed-shutters") assert.deepEqual(choices.finish,["print"]);
    if(route==="shops"){
      assert.equal(initialPrice,pagesPreview||referencePreview?6784:null);
      assert.equal(choices.finish.length,7);
    }
  }

  assert.equal(block.includes("Цены в каталоге относятся"),grid && / ₽<\/strong>/.test(before),route);

  const tail=html.slice(html.indexOf(contact[1])+contact[1].length,html.indexOf("</main>"));
  assert(!tail.includes('catalogJourneyFinal')&&!tail.includes('choiceGuide')&&!tail.includes('class="invitation"')&&!tail.includes('class="modelEnd"'),route);
  if(route==="catalog"){
    assert.equal((tail.match(/class="collectionHero"/g)||[]).length,1,route);
    assert(!tail.includes('Для дома</h2>')&&!tail.includes('Управление и комплектация</h2>'),route);
    for(const category of [...Object.values(catalogRoutes),"terrace","veranda","gazebo","business","cafe","manual","equipment"])assert(before.includes(`href="${category}.html"`),category+" preserved in central catalogue index");
  }else{
    const faq=tail.match(/<section class="answers catalogJourneyAnswers"[^>]*>.*?<\/section>/gs);
    const rec=tail.match(/<section class="collection catalogRelated"[^>]*>.*?<\/section>/gs);
    assert.equal(faq?.length,1,route);
    assert.equal(rec?.length,1,route);
    assert.equal(tail.slice(0,tail.indexOf(faq[0])).trim(),"",route+" FAQ directly after CTA");
    assert.equal(tail.slice(tail.indexOf(faq[0])+faq[0].length,tail.indexOf(rec[0])).trim(),"",route+" recommendations directly after FAQ");
    assert.equal(tail.slice(tail.indexOf(rec[0])+rec[0].length).trim(),"",route+" compact ending");
    const count=route==="shutters"?data("questions").length:route==="standard"?3:["windows","doors","cottage","shops","automatic","bathroom-shutters","alutech-shutters","parking-cabinets","grille-shutters","printed-shutters","rolling-doors"].includes(route)?2:1;
    assert.equal((faq[0].match(/<details>/g)||[]).length,count,route);
    if(route==="shutters")for(const [,,href] of data("questions"))assert(faq[0].includes(`href="${serviceLinks[href.replace(".html","")]||companyLinks[href.replace(".html","")]||href}"`),href);
    const pageData=source.pages.find(x=>x.id===route);
    if(pageData)assert(faq[0].includes(pageData.question),route);
    const cards=[...rec[0].matchAll(/<a href="([^"]+)"[^>]*><img src="([^"]+)"/g)];
    assert(cards.length>=2&&cards.length<=3,route);
    assert.equal(new Set(cards.map(m=>m[1])).size,cards.length,route);
    for(const [,href,img] of cards){
      assert.notEqual(href,route+".html",route);
      assert(fs.existsSync("dist/"+href.split("#")[0]),route+" "+href);
      assert(fs.existsSync("dist/"+img.split("?")[0]),route+" "+img);
    }
    for(const [,href] of rec[0].matchAll(/href="([^"]+)"/g))assert(fs.existsSync("dist/"+href.split("#")[0]),route+" "+href);
    assert(passport[0].includes('class="catalogAdvice catalogPassportTip"'),route);
    if(["terrace","veranda","gazebo","cafe","shutters","standard"].includes(route))assert(passport[0].includes('class="passportStudioLink"'),route);
    else assert(!passport[0].includes('class="passportStudioLink"'),route);
  }
  if (["bathroom-shutters","alutech-shutters","parking-cabinets","grille-shutters","printed-shutters","rolling-doors"].includes(route)) {
    const header=html.split('<div class="catalogHead">')[1].split('<section class="catalogHighlights">')[0];
    assert(header.includes(`v3.1/hero-${route}.webp`),route);
    assert(header.includes('class="catalogBenefitRequest"'),route);
    assert(!header.includes("configurator.html"),route);
  }
  if(route==="shutters"){
    assert.ok(html.includes("data-anatomy") && !html.includes("mechanism.png"));
    assert(html.includes('class="amRail"') && html.includes('aria-orientation="vertical"'));
    const lift=fs.readFileSync("dist/engineering/anatomy/lift.bin");
    let offset=0;
    for(let i=0;i<=120;i++){
      const size=lift.readUInt32LE(offset);
      assert.equal(lift.toString("ascii",offset+12,offset+16),"WEBP");
      offset+=4+size;
    }
    assert.equal(offset,lift.length);
    for(let i=1;i<=6;i++)assert.equal(html.split('data-am="'+i+'"').length,3);
  }
  if(route==="shutters")assert.equal((html.match(/id="scene"/g)||[]).length,1,route);
  assert.equal(html.includes('id="configurations"'), grid, route);
  if (grid) {
    assert(html.includes(`href="${route}.html#configurations"`), route);
    assert(html.lastIndexOf("data-product-id=") < html.indexOf('id="catalog-passport"'),route);
    if(route==="shutters") for(const id of ["guide","scene","place0","place1","place2"])assert(html.includes('id="'+id+'"'),id);
    assert(html.indexOf("Популярные размеры и цены") < html.indexOf("data-product-id="), route);
    assert(html.lastIndexOf("data-product-id=") < html.indexOf("catalogAdvice"), route);
  } else {
    assert(html.includes("Подберите комплектацию под ваш проём"), route);
    assert(!html.includes("data-product-id="), route);

  }
  for (const action of ["Обратный звонок", "Вызвать замерщика", "Расчёт стоимости"])
    assert(html.includes(`data-request="${action}&#10;${title}"`), route);
}
assert.equal(gridAmount(5490,1.13),6185);
assert.equal(gridAmount(11520,1.13),12995);
assert.equal(gridAmount(null,1.13),null);
const defaultShop = {width:630,height:400,profile:"foam",drive:"manual",mount:"overlay",finish:"beige"};
assert.equal(metalQuote(defaultShop),6784);
assert.equal(metalQuote({...defaultShop,finish:"ral"}),10054);
assert.equal(metalQuote({...defaultShop,width:400,drive:"switch"}),null);
assert.equal(metalQuote({...defaultShop,width:3001}),null);
for(const x of offers){
 const isPublic=x.status==='published';
 assert.equal(read('dist/offers.html').includes('data-offer="'+x.id+'"'),isPublic);
 assert.equal(read('dist/index.html').includes('data-banner="'+x.id+'"'),isPublic);
 if(isPublic)assert(read('dist/'+x.id+'.html').includes('data-detail="'+x.id+'"'));
}

const mountRoutes=new Set([...Object.keys(catalogCopy),"terrace","veranda","gazebo","business","cafe","manual","equipment","services"].map(id=>id+'.html'));
const clearMountRoutes=new Set(["shutters","terrace","veranda","gazebo","cafe"].map(id=>id+'.html'));
for(const file of pages){
 const pageSource=read("dist/"+file);
 const cuts=[...pageSource.matchAll(/class="grCut"/g)];
 assert.equal(cuts.length,mountRoutes.has(file)?3:0,file+" exact mounting block coverage");
 if(!mountRoutes.has(file))continue;
 const mode=clearMountRoutes.has(file)?"clear":"metal";
 assert.equal((pageSource.match(/class="serviceMountGrid"/g)||[]).length,1,file);
 assert.deepEqual([...pageSource.matchAll(/data-mount-mode="([^"]+)"/g)].map(m=>m[1]),['overlay','inset','combined'],file);
 assert(pageSource.includes('engineering/detail.js') && pageSource.includes('engineering/detail.css'),file);
 for(const type of ['overlay','inset','combined']){
  assert(pageSource.includes('engineering/'+type+'-'+mode+'.webp'),file);
  assert(!pageSource.includes('engineering/'+type+'-'+(mode==="clear"?"metal":"clear")+'.webp'),file);
 }
 const grid=pageSource.split('class="serviceMountGrid"')[1].split('</article>').slice(0,3).join('</article>');
 assert(grid.includes('Подходит для готового фасада')&&grid.includes('Минимум выступающих деталей')&&grid.includes('Для интеграции с отделкой'),file);
 assert.equal((grid.match(/<dialog class="grDetail"/g)||[]).length,3,file);
}
console.log("Shared mounting cards verified on "+mountRoutes.size+" pages; all "+pages.length+" pages checked.");

for(const part of ['clear','brush','bottom','shaft']){
 for(const [suffix,width] of [['',1200],['-hd',1980]]){
  const src='engineering/'+part+suffix+'.webp';
  assert(company.includes(src));
  const info=await sharp('dist/'+src).metadata();
  assert(info.format==='webp'&&info.width===width&&info.height===width*.75);
 }
}
for(const file of pages){
 const source=read('dist/'+file);
 const count=(source.match(/data-passport-profile="(?:clear|brush|bottom|shaft|foam|extruded|motor|spring|print|gate55|gate77)"|data-company-tech=/g)||[]).length;
 assert.equal(source.split('class="grPart"').length-1,count,file);
 assert.equal((source.match(/class="grMore" type="button"/g)||[]).length,count,file+" native detail buttons");
 assert.equal((source.match(/<strong class="grBenefit">/g)||[]).length,count,file+" marketing accents");
 for(const key of ['gate55','gate77','print']){
  if(!source.includes('data-passport-profile="'+key+'"'))continue;
  const path='engineering/pa-'+key;
  assert(source.includes('data-profile-film="'+path+'.mp4"')&&source.includes('engineering/profiles.js')&&source.includes('engineering/profiles.css'),file);
  for(const [suffix,width] of [['',1280],['-hd',2560]]){
   const image=path+suffix+'.webp';
   const info=await sharp('dist/'+image).metadata();
   assert(source.includes(image)&&info.width===width&&info.height===width*9/16,file+image);
  }
  assert(fs.statSync('dist/'+path+'.mp4').size>1000);
 }
 const motor=source.includes('data-passport-profile="motor"');
 const spring=source.includes('data-passport-profile="spring"');
 if(spring){
  assert(source.includes('id="spring-drive"')&&source.includes('engineering/motor.css?v=2'),file);
  for(const suffix of ['.webp','-hd.webp','.mp4']){
   const asset='engineering/spring'+suffix;
   assert(source.includes(asset)&&fs.statSync('dist/'+asset).size>500,file+asset);
  }
 }
 if(count)assert(source.includes('engineering/parts.css?v=2')&&source.includes('engineering/detail.js?v=5'),file);
 if(motor){
  assert(source.includes('id="electric-drive"')&&source.includes('engineering/motor.css'),file);
  for(const suffix of ['.webp','-hd.webp','.mp4']){
   const asset='engineering/motor'+suffix;
   assert(source.includes(asset)&&fs.statSync('dist/'+asset).size>500,file+asset);
  }
 }
}
if(process.env.GITHUB_ACTIONS==='true'&&fs.existsSync('/usr/bin/google-chrome')){
 const {checkParts}=await import('./tools/check-parts.js');
 checkParts(company);
 console.log('Chrome parts verified at 375, 820 and 1440');
}

const compared=[];
for(const file of pages){
 const body=read('dist/'+file);
 const both=['foam','extruded'].every(k=>body.includes('data-passport-profile="'+k+'"'));
 assert.equal(body.includes('id="material-intelligence"'),both,file);
 if(both){
  compared.push(file);
  assert(body.includes('data-request="Подбор профиля рольставней"'));
  assert(body.includes('engineering/material.css'));
 }
}
console.log("Material comparison",compared.join(','));
for(const k of ['foam','extruded'])for(const [suffix,width] of [['',1200],['-hd',2400]]){
 const meta=await sharp('dist/engineering/'+k+suffix+'.webp').metadata();
 assert(meta.width===width&&meta.height===width*.75);
}
if(process.env.GITHUB_ACTIONS==='true'&&fs.existsSync('/usr/bin/google-chrome')){
 const {checkMaterial}=await import('./tools/check-material.js');
 checkMaterial(read('dist/standard.html'));
 console.log('Chrome material verified at 375, 820 and 1440');
 const {checkControls}=await import('./tools/check-controls.js');
 checkControls(read('dist/standard.html'));
 console.log('Chrome controls verified at 375, 820 and 1440');
}

// The customer-supplied steel options are separate from all existing priced aluminium cards.
const standardPage=read("dist/standard.html");
assert.equal((standardPage.match(/data-steel-profile=/g)||[]).length,2);
assert.equal((standardPage.match(/class="mpAluCard"/g)||[]).length,6);
assert(standardPage.includes('73 мм')&&standardPage.includes('0,8 мм')&&standardPage.includes('1 мм'));
assert(standardPage.includes('data-steel-calculator hidden')&&standardPage.includes('data-material="aluminium"')&&standardPage.includes('data-material="steel"'));
assert(standardPage.includes('Таблица относится к базовым алюминиевым рольставням')||!pagesPreview&&!referencePreview);
assert(!read("dist/index.html").includes('data-steel-calculator'));
for(const route of ["grille-shutters","rolling-doors"])assert(read("dist/"+route+".html").includes('href="standard.html#steel-profiles"'),route);
for(const file of pages.filter(f=>f!=="standard.html"))assert(!read("dist/"+file).includes('data-steel-calculator'),file);
console.log("Steel and aluminium catalogue separation verified");

assert(read("dist/style.css").includes("#grConcierge :where(button,a[data-messenger])"));
for(const file of pages)assert(read("dist/"+file).includes("style.css?v=72"),file);

for(const file of pages){const html=read("dist/"+file);for(const token of ['href="cookies.html"','href="terms.html"','data-gr-cookie-settings','cookie-preferences.css?v=1','cookie-preferences.js?v=1'])assert(html.includes(token),file+" "+token);}
assert(read("dist/cookie-preferences.js").includes("glassrollet-cookie-choice-v1"));
for(const route of ["privacy","consent","cookies","terms"])assert(read("dist/"+route+".html").includes("Индивидуальный предприниматель Романова Екатерина Александровна")||read("dist/"+route+".html").includes("ИП Романова Екатерина Александровна"));
