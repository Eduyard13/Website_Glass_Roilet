import fs from "node:fs";
import {catalogRoutes,extraProductPages,referencePreview,pagesPreview} from "./catalog-products.js";
import assert from "node:assert/strict";
import sharp from "sharp";
const read = (n) => fs.readFileSync(n, "utf8");
const data = (n) => JSON.parse(read("data/" + n + ".json"));
const pages = fs.readdirSync("dist").filter((n) => n.endsWith(".html"));
const source = JSON.parse(read(process.env.CONTENT_FILE || 'data/editorial.json'));
assert.equal(pages.length, 20 + extraProductPages.length + source.pages.length + source.posts.length + JSON.parse(read(process.env.PROMOTIONS_FILE || 'data/promotions.json')).filter(x=>x.status==='published').length);
const titles = new Set();
for (const file of pages) {
  const html = read("dist/" + file);
  assert(html.includes('<footer id="signature">') && html.includes('data-request="Обсудить ваш проект"'));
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
    const outsideProductCards=html.replace(/<article class="catalogProduct"[^>]*>.*?<\/article>/gs,'');
    assert(!/8990|13500|12500|12400|12200|11800|₽/.test(outsideProductCards));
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
assert(read("dist/index.html").includes("app.js?v=27"));
console.log("Decoded four GLBs, verified geometry and local maps");
for(const file of ['index','standard','shutters','company','warranty']){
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

  const amount=c.glassPrice??((referencePreview||pagesPreview)?c.price:null);
  assert.equal(product.includes(' ₽'),amount!=null,c.id);
  if(amount!=null) assert(product.includes(new Intl.NumberFormat('ru-RU').format(amount)+' ₽'),c.id);
  const meta=await sharp('dist/images/catalog/'+c.id+'.webp').metadata();
  assert(meta.format==='webp' && meta.width>=360 && meta.height>=240,c.id);
 }
}
const offers=JSON.parse(read(process.env.PROMOTIONS_FILE || 'data/promotions.json'));
const catalogCopy = data("catalog-copy");
const seasonal = offers.some(x => x.id === "new-year" && x.status === "published");
assert(!read("dist/index.html").includes("miniHoliday"));
const followupHeadings = new Set(), followupDescriptions = new Set();
for (const route of [...Object.keys(catalogCopy), "terrace", "veranda", "gazebo", "business", "cafe", "manual", "equipment"]) {
  const html = read(`dist/${route}.html`);
  const {title, intro} = catalogCopy[route] || source.pages.find(x => x.id === route);
  assert(html.includes(`<h1>${title}</h1><p>${intro}</p>`), route);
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
  assert.equal(block.includes("Цены в каталоге относятся"),grid && / ₽<\/strong>/.test(before),route);

  if (route!=="catalog") {
    assert.equal((html.match(/class="answers catalogJourneyAnswers"/g)||[]).length,1,route);
    assert.equal((html.match(/class="catalogJourneyFinal"/g)||[]).length,1,route);
  }
  if (["bathroom-shutters","alutech-shutters","parking-cabinets","grille-shutters","printed-shutters","rolling-doors"].includes(route)) {
    const header=html.split('<div class="catalogHead">')[1].split('<section class="catalogHighlights">')[0];
    const configure=html.split('data-catalog-stage="configure"')[1].split('data-catalog-stage="examples"')[0];
    assert(header.includes(`v3.1/hero-${route}.webp`),route);
    assert(header.includes('class="catalogBenefitRequest"'),route);
    assert(!header.includes("configurator.html")&&!configure.includes("configurator.html"),route);
    assert(configure.includes(`data-request="Расчёт стоимости&#10;${title}"`),route);
  }
  if (route==="shutters"||route==="standard") {
    const faq=html.split('data-catalog-stage="faq"')[1].split('data-catalog-stage="resources"')[0];
    assert.equal((faq.match(/<details>/g)||[]).length,route==="shutters"?data("questions").length:3,route);
    if(route==="shutters") for (const [,,href] of data("questions")) assert(faq.includes(`href="${href}"`),href);
    assert(html.includes(`configurator.html?type=${route==="shutters"?0:1}#options`),route);
  }
  const stages=[...html.matchAll(/data-catalog-stage="([a-z]+)"/g)].map(m=>m[1]);
  assert.deepEqual(stages,route==="catalog"?[]:["guide","configure","examples","faq","resources","cta"],route);
  assert.equal(html.includes('id="configurations"'), grid, route);
  if (grid) {
    assert(html.includes(`href="${route}.html#configurations"`), route);
    assert(html.lastIndexOf("data-product-id=") < html.indexOf('data-catalog-stage="guide"'),route);
    if(route==="shutters") for(const id of ["guide","scene","place0","place1","place2"])assert(html.includes('id="'+id+'"'),id);
    assert(html.indexOf("Популярные размеры и цены") < html.indexOf("data-product-id="), route);
    assert(html.lastIndexOf("data-product-id=") < html.indexOf("catalogAdvice"), route);
  } else {
    assert(html.includes("Подберите комплектацию под ваш проём"), route);
    assert(!html.includes("data-product-id="), route);

  }
  for (const action of ["Обсудить комплектацию", "Вызвать замерщика", "Расчёт стоимости"])
    assert(html.includes(`data-request="${action}&#10;${title}"`), route);
}
for(const x of offers){
 const isPublic=x.status==='published';
 assert.equal(read('dist/offers.html').includes('data-offer="'+x.id+'"'),isPublic);
 assert.equal(read('dist/index.html').includes('data-banner="'+x.id+'"'),isPublic);
 if(isPublic)assert(read('dist/'+x.id+'.html').includes('data-detail="'+x.id+'"'));
}
