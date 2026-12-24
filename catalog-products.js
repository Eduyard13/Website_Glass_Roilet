import {renderProfiles,renderSteelLink} from "./metal-profiles.js";
import {catalogQuoteConfig,renderCatalogCalculator,specialtyCatalog} from "./catalog-calculator.js";
import {catalogLayout} from "./catalog-layout.js";
import fs from 'node:fs';
// Preserve the original product research, but exclude the retired brand-only category.
const source = JSON.parse(fs.readFileSync('data/catalog-products.json','utf8')).filter(x=>x.slug!=='alutech');
export const retiredCatalogTargets={'alutech-shutters':'standard.html'};
export const referencePreview = process.env.CATALOG_REFERENCE_PREVIEW === '1';
export const pagesPreview = process.env.GITHUB_ACTIONS==='true' && process.env.GITHUB_REPOSITORY?.toLowerCase()==='eduyard13/website_glass_roilet' && process.env.GITHUB_REF==='refs/heads/main' && !process.env.SITE_URL;

if (referencePreview && !['127.0.0.1','localhost','[::1]'].includes(new URL(process.env.SITE_URL || 'http://127.0.0.1/').hostname)) throw Error('Reference prices are allowed only in local previews');
export const catalogRoutes={'na-okna':'windows','na-dveri':'doors','na-dachu':'cottage','v-magazin':'shops',metallicheskie:'standard','v-tualet':'bathroom-shutters',prozrachnye:'shutters','rolletnye-shkafy':'parking-cabinets',reshetchatye:'grille-shutters','s-fotopechatyu':'printed-shutters','rulonnye-vorota':'rolling-doors',avtomaticheskie:'automatic'};
const copy=JSON.parse(fs.readFileSync("data/catalog-copy.json","utf8"));
export const extraProductPages=['bathroom-shutters','parking-cabinets','grille-shutters','printed-shutters','rolling-doors'];
export const isExtraProductPage=id=>extraProductPages.includes(id);
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const seen=new Set(), bySlug=new Map();
for (const x of source){
 if(!Object.hasOwn(catalogRoutes,x.slug)||bySlug.has(x.slug)||!Array.isArray(x.cards)||!x.cards.length)throw Error('Invalid category '+x.slug);
 bySlug.set(x.slug,x);
 for(const [i,c] of x.cards.entries()){
  if(c.id!==x.slug+'-'+(i+1)||seen.has(c.id)||!c.title||!c.specs||!Object.keys(c.specs).length||!(c.price===null||(Number.isSafeInteger(c.price)&&c.price>0)))throw Error('Invalid card '+c.id);
  if(c.glassPrice!=null&&(!Number.isSafeInteger(c.glassPrice)||c.glassPrice<=0))throw Error('Invalid approved Glass Rollet price: '+c.id);
  if(c.price!=null&&(!Number.isSafeInteger(c.cardPreviewPrice)||c.cardPreviewPrice<=0))throw Error('Invalid card preview price: '+c.id);
  if(!fs.existsSync('assets/catalog/'+c.id+'.webp'))throw Error('Missing product illustration: '+c.id);
  seen.add(c.id);
 }
}
if(bySlug.size!==Object.keys(catalogRoutes).length)throw Error('Incomplete catalog categories');
const rub=new Intl.NumberFormat('ru-RU');
// Card-only preview pricing is independent of the source amounts used by calculators.
const displayAmount=c=>c.glassPrice??(pagesPreview?c.cardPreviewPrice:referencePreview?c.price:null);
const price=c=>{
 const amount=displayAmount(c);
 return amount==null?'<strong>По запросу</strong><small>Индивидуальный расчёт</small>':'<strong>'+rub.format(amount)+' ₽</strong>'+(c.glassPrice!=null?'<small>Для указанной комплектации</small>':referencePreview?'<small>Ориентир конкурента</small>':'');
};
const byRoute=new Map(source.map(x=>[catalogRoutes[x.slug],x]));
function card(x,c,i){
 const specs=Object.entries(c.specs).filter(([,v])=>v!=null&&String(v).trim());
 const req=['Расчёт комплектации',x.title,c.title,...specs.map(([k,v])=>k+': '+v)].map(esc).join('&#10;');
 return `<li><article class="catalogProduct" data-product-id="${c.id}"><figure><img src="images/catalog/${c.id}.webp?v=2" alt="${esc(c.title)} — иллюстрация комплектации" width="624" height="480" loading="lazy" decoding="async"></figure><div class="catalogProductBody"><small class="catalogProductIndex">КОМПЛЕКТАЦИЯ ${String(i+1).padStart(2,'0')}</small><h3>${esc(c.title)}</h3><dl>${specs.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><div class="catalogProductAction"><div class="catalogProductPrice">${price(c)}</div><button type="button" class="catalogProductRequest" aria-label="Запросить расчёт: ${esc(c.title)}${c.specs["Размер"] ? ", " + esc(c.specs["Размер"]) : ""}" data-request="${req}">Запросить расчёт</button></div></div></article></li>`;
}
function productCatalog(route){
 const x=byRoute.get(route);if(!x)return '';
 const heading={
   shops:"Популярные размеры и цены рольставней для магазина",
   "parking-cabinets":"Популярные размеры и цены роллетных шкафов",
   "rolling-doors":"Популярные размеры и цены рулонных ворот",
 }[route] || "Популярные размеры и цены";
 const product={"parking-cabinets":"роллетные шкафы","rolling-doors":"рулонные ворота"}[route]||"рольставни";
 return `<section id="configurations" class="catalogProducts" aria-labelledby="catalog-products-title"><div class="catalogProductsIntro"><h2 id="catalog-products-title">${heading}</h2><p>Изготавливаем ${product} по размерам вашего проёма. Ниже — распространённые комплектации для сравнения. Размеры, профиль, управление и стоимость вашего заказа согласуем после замера.</p>${referencePreview?'<p class="catalogDraftNote">Предпросмотр. Цены показаны для сверки с источником и не являются ценами Glass Rollet.</p>':''}</div>${route==='standard'?'<h3 class="mpCatalogLabel">Алюминиевые рольставни</h3>':''}<ul role="list">${x.cards.map((c,i)=>card(x,c,i)).join('')}</ul>${route==='standard'?renderProfiles():renderSteelLink(route)}</section>`;
}
const groups=[
 ['По назначению',['na-okna','na-dveri','na-dachu','v-magazin','v-tualet','rolletnye-shkafy']],
 ['По типу полотна',['prozrachnye','metallicheskie','reshetchatye','s-fotopechatyu']],
 ['Ворота, управление и сервис',['rulonnye-vorota','avtomaticheskie']]
];
const more=[['manual','Ручное управление'],['equipment','Комплектация'],['installation','Установка'],['service','Ремонт и сервис']];
const label={'na-okna':'На окна','na-dveri':'На двери','na-dachu':'На дачу','v-magazin':'В магазин','v-tualet':'В санузел','rolletnye-shkafy':'Шкафы для паркинга',prozrachnye:'Прозрачные',metallicheskie:'Металлические',reshetchatye:'Решётчатые','s-fotopechatyu':'С фотопечатью','rulonnye-vorota':'Рулонные ворота',avtomaticheskie:'Автоматические'};
const link=(route,title,cl='')=>`<a${cl?' class="'+cl+'"':''} href="${route}.html">${esc(title)}</a>`;
const menuEntries=slugs=>slugs.map(slug=>link(catalogRoutes[slug],label[slug])).join('');
export function catalogMenu(){return groups.map(([title,slugs],i)=>`<div><small>${title}</small>${menuEntries(slugs)}${i===2?more.map(v=>link(...v)).join(''):''}</div>`).join('')+link('catalog','Весь каталог →','shortcut')+link('terrace','Для террасы →','shortcut')+link('business','Для бизнеса →','shortcut');}
function catalogIndex(){
 const thematic=[
   [['terrace','Для террасы'],['veranda','Для веранды'],['gazebo','Для беседки'],['cafe','Для кафе и ресторанов'],['business','Для бизнеса']],
   [],
   [['manual','Ручное управление'],['equipment','Комплектация']]
 ];
 return `<div>${groups.map(([title,slugs],i)=>`<div><h3>${title}</h3>${menuEntries(slugs)}${thematic[i].map(v=>link(...v)).join('')}</div>`).join('')}</div>`;
}
export const categoryMeasure=id=>`<button data-request="Вызвать замерщика&#10;${copy[id].title}">Вызвать замерщика</button>`;
export function renderCatalog(id,options){
 const content=copy[id]||options.editorial;
 const category=byRoute.get(id);
 const fallback=isExtraProductPage(id)?`v3.1/hero-${id}.webp`:category?'images/catalog/'+category.cards[0].id+'.webp':'v3.1/01-1.webp';
 return catalogLayout(id,content,{
   ...options,
   image:options.image||`<img src="${fallback}" alt="" fetchpriority="high">`,
   index:id==='catalog'?catalogIndex():'',
   products:productCatalog(id),
   hasPrices:category?.cards.some(c=>displayAmount(c)!=null)??false,
   pricePreview:pagesPreview||referencePreview,
   calculator:renderCatalogCalculator(id,content.title,catalogQuoteConfig(id,byRoute.get(specialtyCatalog[id])?.cards,pagesPreview||referencePreview)),
   requestOnly:isExtraProductPage(id)
 });
}
export function publishExtraProductPages(page,catalogPage){
 for(const [id,target] of Object.entries(retiredCatalogTargets)){
   page(id,"Рольставни из комплектующих ALUTECH","Техническая информация и комплектации доступны в разделе классических рольставней.",`<section><h1>Классические рольставни</h1><p>Выберите конструкцию по назначению и параметрам проёма.</p><a class="btn" href="${target}">Перейти в каталог</a><p><a href="company.html#company-components">О наших комплектующих</a></p></section>`);
 }
 for(const id of extraProductPages){
   const {title,intro}=copy[id];
   page(id,title,intro,catalogPage(id));
 }
}
