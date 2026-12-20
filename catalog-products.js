import fs from 'node:fs';
const source = JSON.parse(fs.readFileSync('data/catalog-products.json','utf8'));
export const referencePreview = process.env.CATALOG_REFERENCE_PREVIEW === '1';
export const pagesPreview = process.env.GITHUB_ACTIONS==='true' && process.env.GITHUB_REPOSITORY?.toLowerCase()==='eduyard13/website_glass_roilet' && process.env.GITHUB_REF==='refs/heads/main' && !process.env.SITE_URL;

if (referencePreview && !['127.0.0.1','localhost','[::1]'].includes(new URL(process.env.SITE_URL || 'http://127.0.0.1/').hostname)) throw Error('Reference prices are allowed only in local previews');
export const catalogRoutes={'na-okna':'windows','na-dveri':'doors','na-dachu':'cottage','v-magazin':'shops',metallicheskie:'standard','v-tualet':'bathroom-shutters',prozrachnye:'shutters',alutech:'alutech-shutters','rolletnye-shkafy':'parking-cabinets',reshetchatye:'grille-shutters','s-fotopechatyu':'printed-shutters','rulonnye-vorota':'rolling-doors',avtomaticheskie:'automatic'};
const copy={
 'bathroom-shutters':['Сантехнические рольставни','Подберите экран для ниши с коммуникациями, чтобы сохранить доступ к счётчикам и кранам.'],
 'alutech-shutters':['Рольставни ALUTECH','Сравните варианты профиля и управления. Наличие комплектующих уточним при расчёте.'],
 'parking-cabinets':['Роллетные шкафы для паркинга','Компактный способ закрыть нишу для хранения и сохранить свободный проход перед ней.'],
 'grille-shutters':['Решётчатые рольставни','Решётчатое полотно оставляет витрину видимой, когда вход закрыт.'],
 'printed-shutters':['Рольставни с фотопечатью','Подберите габариты полотна и обсудите графику для вашего интерьера или витрины.'],
 'rolling-doors':['Рулонные ворота','Полотно уходит в короб над проёмом, не занимая место перед воротами.']
};
export const extraProductPages=Object.keys(copy);
export const isExtraProductPage=id=>Object.hasOwn(copy,id);
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const seen=new Set(), bySlug=new Map();
for (const x of source){
 if(!Object.hasOwn(catalogRoutes,x.slug)||bySlug.has(x.slug)||!Array.isArray(x.cards)||!x.cards.length)throw Error('Invalid category '+x.slug);
 bySlug.set(x.slug,x);
 for(const [i,c] of x.cards.entries()){
  if(c.id!==x.slug+'-'+(i+1)||seen.has(c.id)||!c.title||!c.specs||!Object.keys(c.specs).length||!(c.price===null||(Number.isSafeInteger(c.price)&&c.price>0)))throw Error('Invalid card '+c.id);
  if(c.glassPrice!=null&&(!Number.isSafeInteger(c.glassPrice)||c.glassPrice<=0))throw Error('Invalid approved Glass Rollet price: '+c.id);
  if(!fs.existsSync('assets/catalog/'+c.id+'.webp'))throw Error('Missing product illustration: '+c.id);
  seen.add(c.id);
 }
}
if(bySlug.size!==Object.keys(catalogRoutes).length)throw Error('Incomplete catalog categories');
const rub=new Intl.NumberFormat('ru-RU');
const price=c=>c.glassPrice!=null?'<strong>'+rub.format(c.glassPrice)+' ₽</strong><small>Для указанной комплектации</small>':(referencePreview||pagesPreview)&&c.price!==null?'<strong>'+rub.format(c.price)+' ₽</strong>'+(referencePreview?'<small>Ориентир конкурента</small>':''):'<strong>По запросу</strong><small>Индивидуальный расчёт</small>';
const byRoute=new Map(source.map(x=>[catalogRoutes[x.slug],x]));
function card(x,c,i){
 const specs=Object.entries(c.specs).filter(([,v])=>v!=null&&String(v).trim());
 const req=['Расчёт комплектации',x.title,c.title,...specs.map(([k,v])=>k+': '+v)].map(esc).join('&#10;');
 return `<li><article class="catalogProduct" data-product-id="${c.id}"><figure><img src="images/catalog/${c.id}.webp" alt="${esc(c.title)} — иллюстрация комплектации" width="624" height="480" loading="lazy" decoding="async"><figcaption>Иллюстрация комплектации</figcaption></figure><div class="catalogProductBody"><small class="catalogProductIndex">КОМПЛЕКТАЦИЯ ${String(i+1).padStart(2,'0')}</small><h3>${esc(c.title)}</h3><dl>${specs.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><div class="catalogProductAction"><div class="catalogProductPrice">${price(c)}</div><button type="button" data-request="${req}">Запросить расчёт</button></div></div></article></li>`;
}
export function productCatalog(route){
 const x=byRoute.get(route);if(!x)return '';
 return `<section id="configurations" class="catalogProducts" aria-labelledby="catalog-products-title"><div class="catalogProductsIntro"><small>GLASS ROLLET　/　КАТАЛОГ</small><h2 id="catalog-products-title">Варианты комплектации</h2><p>Выберите пример для вашего проекта. Размеры, цвет и окончательную стоимость согласуем перед заказом.</p>${referencePreview?'<p class="catalogDraftNote">Предпросмотр. Цены показаны для сверки с источником и не являются ценами Glass Rollet.</p>':''}</div><ul role="list">${x.cards.map((c,i)=>card(x,c,i)).join('')}</ul></section>`;
}
const groups=[
 ['По назначению',['na-okna','na-dveri','na-dachu','v-magazin','v-tualet','rolletnye-shkafy']],
 ['По типу полотна',['prozrachnye','metallicheskie','reshetchatye','s-fotopechatyu','alutech']],
 ['Ворота, управление и сервис',['rulonnye-vorota','avtomaticheskie']]
];
const more=[['manual','Ручное управление'],['equipment','Комплектация'],['installation','Установка'],['service','Ремонт и сервис']];
const label={'na-okna':'На окна','na-dveri':'На двери','na-dachu':'На дачу','v-magazin':'В магазин','v-tualet':'В санузел','rolletnye-shkafy':'Шкафы для паркинга',prozrachnye:'Прозрачные',metallicheskie:'Металлические',reshetchatye:'Решётчатые','s-fotopechatyu':'С фотопечатью',alutech:'ALUTECH','rulonnye-vorota':'Рулонные ворота',avtomaticheskie:'Автоматические'};
const link=(route,title,cl='')=>`<a${cl?' class="'+cl+'"':''} href="${route}.html">${esc(title)}</a>`;
const menuEntries=slugs=>slugs.map(slug=>link(catalogRoutes[slug],label[slug])).join('');
export function catalogMenu(){return groups.map(([title,slugs],i)=>`<div><small>${title}</small>${menuEntries(slugs)}${i===2?more.map(v=>link(...v)).join(''):''}</div>`).join('')+link('catalog','Весь каталог →','shortcut')+link('terrace','Для террасы →','shortcut')+link('business','Для бизнеса →','shortcut');}
export function catalogIndex(){return `<section class="catalogJump" aria-labelledby="catalog-jump-title"><small>GLASS ROLLET　/　ЛИНЕЙКА</small><h2 id="catalog-jump-title">Выберите категорию</h2><div>${groups.map(([title,slugs])=>`<div><h3>${title}</h3>${menuEntries(slugs)}</div>`).join('')}</div></section>`;}
export function publishExtraProductPages(page,cta){
 for(const [id,[title,intro]] of Object.entries(copy))page(id,title,intro,`<div class="catalogLanding"><section><small>${link('catalog','КАТАЛОГ')}　/　GLASS ROLLET</small><h1>${title}</h1><p>${intro}</p></section></div>${productCatalog(id)}${cta(id)}`);
}
