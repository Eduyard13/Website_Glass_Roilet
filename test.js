import fs from "node:fs";
import assert from "node:assert/strict";
import sharp from "sharp";
const read = (n) => fs.readFileSync(n, "utf8");
const data = (n) => JSON.parse(read("data/" + n + ".json"));
const pages = fs.readdirSync("dist").filter((n) => n.endsWith(".html"));
const source = JSON.parse(read(process.env.CONTENT_FILE || 'data/editorial.json'));
assert.equal(pages.length, 20 + source.pages.length + source.posts.length + JSON.parse(read(process.env.PROMOTIONS_FILE || 'data/promotions.json')).filter(x=>x.status==='published').length);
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
  assert(!/archiveOnly|8990|13500|12500|12400|12200|11800|₽/.test(html));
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
assert.equal(index.match(/class="video"/g).length, 12);
for (const v of data("videos")) assert(index.includes(v.url));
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
assert(read("dist/index.html").includes("app.js?v=26"));
console.log("Decoded four GLBs, verified geometry and local maps");
for(const file of ['index','standard','shutters','company','warranty']){
 const text=read('dist/'+file+'.html').replace(/<[^>]+>/g,' ')
 assert(text.includes('2 года') && !/3 года гарантии/i.test(text),file)
}
assert(!read('dist/projects.html').includes('class="albums"'))
assert.equal(read('dist/photos.html').match(/data-pics=/g).length,42)
assert.equal(read('dist/videos.html').match(/class="video"/g).length,12)
for(const post of source.posts) assert(read('dist/'+post.id+'.html').includes('class="sources"'))
const catalogLinks = read('dist/catalog.html').split('flyout menu-catalog">')[1].split('</details>')[0];
const destinations = [...catalogLinks.matchAll(/href="([a-z-]+).html"/g)].map(m=>m[1]);
assert.equal(new Set(destinations).size,15);
for(const id of destinations){
 const html=read('dist/'+id+'.html');
 assert(html.includes('<h1'));
 if(!['catalog','shutters','standard'].includes(id))assert(html.includes('class="choiceGuide"'),id);
}
const offers=JSON.parse(read(process.env.PROMOTIONS_FILE || 'data/promotions.json'));
for(const x of offers){
 const isPublic=x.status==='published';
 assert.equal(read('dist/offers.html').includes('data-offer="'+x.id+'"'),isPublic);
 assert.equal(read('dist/index.html').includes('data-banner="'+x.id+'"'),isPublic);
 if(isPublic)assert(read('dist/'+x.id+'.html').includes('data-detail="'+x.id+'"'));
}
