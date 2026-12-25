import {GEO_RADIUS,clusterCities} from "./geo-cities.js";
import {mountHome,mountHomeOffer} from "./home-client.js";
import {mountCatalogCalculator} from "./catalog-calculator.js";
const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)];
const menu = $("#menu"),
  nav = $("header nav"),
  popup = $("#popup"),
  request = $("#request");
const header = $('header')
const groups = all('#primary details')
const wide = matchMedia('(min-width:1301px) and (hover:hover)')
function collapse(except) {
  groups.forEach(d=>{ if (d!==except) d.open=false })
}
function closeMenu(){
  clearTimeout(timer)
  collapse()
  nav.classList.remove('open')
  menu.setAttribute('aria-expanded','false')
}
menu.onclick=()=>{
  if(nav.classList.contains('open'))closeMenu()
  else {
    nav.classList.add('open')
    menu.setAttribute('aria-expanded','true')
    nav.querySelector('a').focus({preventScroll:true})
  }
}
let timer
for(const d of groups){
  d.parentElement.onpointerenter=e=>{
    if(!wide.matches||e.pointerType!=='mouse')return
    clearTimeout(timer)
    const reveal=()=>{
      collapse(d)
      d.open=true; d.dataset.hover='1'
    }
    if(!d.open && groups.some(other=>other.open)) timer=setTimeout(reveal,320)
    else reveal()
  }
  d.parentElement.onpointerleave=()=>{
    if(wide.matches){clearTimeout(timer); timer=setTimeout(()=>collapse(),400)}
  }
  d.querySelector('summary').onclick=e=>{
    if(wide.matches && e.detail && d.open && d.dataset.hover)e.preventDefault()
    delete d.dataset.hover
    clearTimeout(timer)
    collapse(d)

  }
}
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return
  clearTimeout(timer)
  const d=nav.querySelector('details[open]')
  if(d){d.open=false;d.querySelector('summary').focus()}
  else if(nav.classList.contains('open')){closeMenu();menu.focus()}
})
document.addEventListener('pointerdown',e=>{if(!header.contains(e.target))closeMenu()})
document.addEventListener('focusin',e=>{
  if(!header.contains(e.target))closeMenu()
  else if(wide.matches && nav.contains(e.target))collapse(e.target.closest('.navPair')?.querySelector('details'))
})
nav.onclick=e=>{if(e.target.closest('a,button'))closeMenu()}
function compact(){header.classList.toggle('compact',scrollY>45)}
window.addEventListener('scroll',compact,{passive:true})
compact()
function show(content) {
  popup.innerHTML =
    '<button class="close" aria-label="Закрыть">×</button>' + content;
  if (!popup.open) popup.showModal();
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("button,a");
  if (!e.target.closest("nav"))
    all("nav details").forEach((d) => (d.open = false));
  if (!t) return;
  if (t.matches(".close")) t.closest("dialog").close();
  if (t.matches(".phone") && matchMedia("(pointer:fine)").matches) {
    e.preventDefault();
    show(
      "<h2>" +
        t.textContent +
        '</h2><a class="btn" href="' +
        t.href +
        '">Позвонить</a> <button id="copy">Скопировать</button>',
    );
    copy(t.textContent);
  }
  if (t.dataset.request) {
    if(t.hasAttribute("data-catalog-contact-action")){
      const source=t.closest("[data-catalog-contact-card]").querySelector('input[type="tel"]');
      const target=request.querySelector('input[type="tel"]');
      target.value=source.value.trim();
    }
    ask(t.dataset.request);
  }
  if (t.matches(".video"))
    t.outerHTML =
      '<iframe title="Видео Glass Rollet" allowfullscreen src="https://www.youtube-nocookie.com/embed/' +
      t.dataset.id +
      '"></iframe>';
  if (t.matches(".photo")) {
    const pics = [
      ...(t.closest(".gallery") || t.parentNode).querySelectorAll("img"),
    ];
    let n = pics.indexOf(t.firstChild),
      x;
    function slide(d) {
      n = (n + d + pics.length) % pics.length;
      const im = pics[n];
      show(
        '<img src="' +
          im.src +
          '" alt="' +
          im.alt +
          '"><div class="row"><button aria-label="Назад">←</button>' +
          (n + 1) +
          " / " +
          pics.length +
          '<button aria-label="Вперёд">→</button></div>',
      );
      popup.querySelector(".row button").onclick = () => slide(-1);
      popup.querySelector(".row button:last-child").onclick = () => slide(1);
    }
    slide(0);
    popup.onkeydown = (e) => {
      if (e.key === "ArrowRight") slide(1);
      if (e.key === "ArrowLeft") slide(-1);
    };
    popup.ontouchstart = (e) => (x = e.touches[0].clientX);
    popup.ontouchend = (e) => {
      let dx = e.changedTouches[0].clientX - x;
      if (Math.abs(dx) > 45) slide(-Math.sign(dx));
    };
    popup.onclose = () => {
      popup.onkeydown = popup.ontouchstart = popup.ontouchend = null;
    };
  }
});
if ($(".gallery")) {
  const track = $(".gallery"),
    slides = all(".spread"),
    arrows = all(".album > button");
  let current = 0;
  function caption() {
    const slide = slides[current];
    $("#caption").textContent =
      String(current + 1).padStart(2, "0") +
      " / " +
      slides.length +
      "　·　" +
      slide.getAttribute("aria-label");
  }
  function move(step) {
    current = (current + step + slides.length) % slides.length;
    track.scrollTo({
      left: slides[current].offsetLeft,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
    caption();
  }
  arrows.forEach((b, i) => (b.onclick = () => move(i ? 1 : -1)));
  track.onscroll = () => {
    const index = Math.round(track.scrollLeft / track.clientWidth);
    if (slides[index] && index !== current) {
      current = index;
      caption();
    }
  };
  track.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      move(e.key === "ArrowLeft" ? -1 : 1);
    }
  };
  caption();
  all("#filters button").forEach(
    (b, i) =>
      (b.onclick = () => {
        all("#filters button").forEach((a) =>
          a.classList.toggle("line", a !== b),
        );
        all("[data-tint]").forEach(
          (a) =>
            (a.hidden =
              i > 0 && a.dataset.tint !== ["", "прозрачный", "бронза"][i]),
        );
      }),
  );
}
function copy(s) {
  $("#copy").onclick = async (e) => {
    try {
      await navigator.clipboard.writeText(s);
      e.target.textContent = "Скопировано";
    } catch {
      e.target.textContent = "Выделите текст вручную";
    }
  };
}
let subject = "";
function ask(text) {
  subject = text;
  request.querySelector("h2").textContent = text.split("\n")[0];
  request.showModal();
}
// Production accepts requests via the domain-local backend. Static previews never send requests.
const inboxDomain = ["glass-rollet.ru","www.glass-rollet.ru"].includes(location.hostname);
const sendLead = async (form, fields) => {
  if(form.dataset.sending==="1" || !form.reportValidity())return;
  if(!form.querySelector('input[type="checkbox"][required]')?.checked)return show("Подтвердите согласие на обработку персональных данных.");
  if(!inboxDomain || location.protocol!=="https:"){
    show('<h2>Защищённая отправка заявки</h2><p>Оставить заявку можно на основном сайте после подключения HTTPS. Вы также можете позвонить нам.</p><a class="btn" href="https://glass-rollet.ru/contacts.html">Основной сайт ↗</a> <a href="tel:+74952335855">Позвонить</a>');
    return;
  }
  const buttons=[...form.querySelectorAll('button:not([type]),button[type="submit"]')];
  const disabled=buttons.map(b=>b.disabled);
  form.dataset.sending="1";
  form.setAttribute("aria-busy","true");
  buttons.forEach(b=>b.disabled=true);
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),20000);
  try{
    const response=await fetch(new URL("api/request.php",document.baseURI),{
      method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},
      credentials:"same-origin",cache:"no-store",
      body:JSON.stringify({...fields,page:location.pathname,consent:true,revision:"2026-12-24"}),
      signal:controller.signal
    });
    if(!response.ok)throw Error("request rejected");
    const result=await response.json();
    if(result.ok!==true)throw Error("request not accepted");
    form.reset();
    if(form.closest("dialog")?.open)form.closest("dialog").close();
    if(form.querySelector("dialog[open]"))form.querySelector("dialog[open]").close();
    show('<h2>Заявка отправлена</h2><p>Спасибо! Специалист Glass Rollet свяжется с вами по указанному номеру.</p><button class="btn" data-lead-close type="button">Готово</button>');
    popup.querySelector('[data-lead-close]').onclick=()=>popup.close();
  }catch{
    show('<h2>Не удалось подтвердить отправку</h2><p>Ваши данные сохранены в форме. Попробуйте ещё раз или позвоните нам.</p><a class="btn" href="tel:+74952335855">Позвонить</a>');
  }finally{
    clearTimeout(timeout);
    delete form.dataset.sending;form.removeAttribute("aria-busy");
    buttons.forEach((b,i)=>b.disabled=disabled[i]);
  }
};
for(const f of all('form[data-lead]:not(.gift)')){
  f.addEventListener("submit",e=>{
    e.preventDefault();
    const compact=f.hasAttribute("data-concierge");
    const name=f.elements.name?.value.trim()||"",tel=f.elements.tel?.value.trim()||"",city=f.elements.city?.value.trim()||"";
    if(!name||(!compact&&!city)||!/^[+0-9 ()-]+$/.test(tel)||!/^\d{7,15}$/.test(tel.replace(/\D/g,"")))return show(compact?"Проверьте имя и телефон.":"Проверьте имя, телефон и населённый пункт.");
    sendLead(f,{kind:compact?"concierge":f.closest("dialog")?"request":"contact",name,tel,city,topic:compact?"Консультация по проекту":f.closest("dialog")?subject:"Обратный звонок",solution:f.elements.solution?.value||""});
  });
}
const scene = $("#scene");
if (scene?.dataset.mode && !scene.hasAttribute("data-home-studio")) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        observer.disconnect();
        import("./model.js").then((m) => m.start(ask));
      }
    },
    { rootMargin: "800px" },
  );
  observer.observe(scene);
}
all('.switch button').forEach((b,i)=>b.onclick=()=>{
 all('.switch button').forEach(a=>a.setAttribute('aria-pressed',a===b))
 b.closest('.visual').classList.toggle('opaque',!!i)
 b.closest(".cover").querySelectorAll("[data-option]").forEach((panel,n)=>panel.hidden=n!==i)
})
all('[data-chat]').forEach(b=>b.onclick=()=>{
 show('<h2>'+b.dataset.chat+'</h2><p>Наш контактный номер</p><p>+7 (985) 233-58-55</p><button id="copy">Скопировать номер</button>')
 copy('+79852335855')
})
if ($("#region")) {
  const tabs=all("#map [data-city]"), points=tabs.map(b=>b.dataset.city.split(",").map(Number));
  const note=$("#tile-note"), link=$("#map .location"), action=$("[data-geo-request]"), L=window.L;
  const search=$("#geoCitySearch"), expand=$("#map .geoExpand"), list=$("#geoCityList"), empty=$("#map .geoEmpty");
  let map, current=0, markers=[], groups=[], opened=false;
  const normalize=s=>s.toLocaleLowerCase("ru").replace(/ё/g,"е").trim();
  function updateDirectory(){
    const q=normalize(search.value);
    tabs.forEach(b=>b.hidden=q?!normalize(b.textContent).includes(q):!opened&&!b.hasAttribute("data-featured"));
    list.classList.toggle("geoListExpanded",opened||!!q);
    empty.hidden=tabs.some(b=>!b.hidden);
    expand.setAttribute("aria-expanded",String(opened));
    expand.firstChild.textContent=opened?"Свернуть ":`Все ${tabs.length} городов `;
  }
  search.addEventListener("input",updateDirectory);
  expand.onclick=()=>{opened=!opened;if(!opened)search.value="";updateDirectory();};
  function markSelection(){
    markers.forEach((marker,j)=>{
      const chosen=groups[j].ids.includes(current),el=marker.getElement();
      el?.classList.toggle("chosen",chosen);
      el?.setAttribute("aria-pressed",String(chosen));
      marker.setZIndexOffset(chosen?1000:0);
    });
  }
  function select(i,fromList=false){
    current=i;
    tabs.forEach((b,j)=>b.setAttribute("aria-pressed",String(j===i)));
    const name=tabs[i].textContent.trim();
    $("#region-name").textContent=name;
    action.dataset.request="Вызов специалиста — "+name;
    link.href="https://yandex.ru/maps/?ll="+points[i].slice().reverse().join("%2C")+"&z=10";
    markSelection();
    if(fromList&&map){
      const group=groups.find(g=>g.ids.includes(i));
      if(group?.ids.length>1)map.setView(points[i],Math.min(18,Math.max(10,map.getZoom()+1.5)),{animate:false});
      else if(!map.getBounds().contains(points[i]))map.panTo(points[i],{animate:false});
    }
  }
  tabs.forEach((b,i)=>b.onclick=()=>select(i,true));
  action.onclick=()=>{
    const field=request.querySelectorAll("input")[2];
    field.value=tabs[current].dataset.label;
  };
  function init(){
    if(!L){note.hidden=false;return;}
    map=L.map("region",{scrollWheelZoom:false,zoomControl:false,attributionControl:false,minZoom:4,maxZoom:18,zoomSnap:.25,zoomDelta:.75,dragging:!L.Browser.mobile});
    L.control.attribution({prefix:false}).addTo(map);
    L.control.zoom({position:"topright",zoomInTitle:"Приблизить",zoomOutTitle:"Отдалить"}).addTo(map);
    // Retain the approved 210 km illustrative radius, centre and styling.
    map.setView(points[0],6,{animate:false});
    const renderer=L.svg({padding:.8}).addTo(map);
    const zone=L.circle(points[0],{radius:GEO_RADIUS,renderer,className:"geoCoverage",color:"#ae916a",weight:1.75,opacity:.9,fillColor:"#276458",fillOpacity:.18,interactive:false}).addTo(map);
    const bounds=zone.getBounds();
    function overview(){map.stop();map.fitBounds(bounds,{animate:false,padding:[18,24],maxZoom:9});}
    overview();
    const tiles=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{
      attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    });
    tiles.on("load",()=>note.hidden=!!$("#region .leaflet-tile-loaded"));
    tiles.on("tileerror",()=>{if(!$("#region .leaflet-tile-loaded"))note.hidden=false;});
    const fallback=note.innerHTML;
    function syncMap(){
      if(window.grCookieChoice?.()==="allow"){note.innerHTML=fallback;note.hidden=true;if(!map.hasLayer(tiles))tiles.addTo(map);}
      else{if(map.hasLayer(tiles))map.removeLayer(tiles);note.innerHTML='<span>Подложка выключена. </span><button type="button" class="grCookieSettings" data-gr-cookie-settings>Настройки cookies</button>';note.hidden=false;}
    }
    window.addEventListener("gr-cookie-choice",syncMap);
    syncMap();
    const svg=zone.getElement()?.ownerSVGElement;
    if(svg){
      const ns="http://www.w3.org/2000/svg",defs=document.createElementNS(ns,"defs"),gradient=document.createElementNS(ns,"radialGradient");
      gradient.id="geoCoverageGradient";gradient.setAttribute("cx","50%");gradient.setAttribute("cy","50%");
      for(const [offset,color,opacity] of [["0%","#174942",".25"],["70%","#397461",".15"],["100%","#83a18b",".06"]]){
        const stop=document.createElementNS(ns,"stop");stop.setAttribute("offset",offset);stop.setAttribute("stop-color",color);stop.setAttribute("stop-opacity",opacity);gradient.append(stop);
      }
      defs.append(gradient);svg.prepend(defs);zone.getElement().style.fill="url(#geoCoverageGradient)";zone.getElement().style.fillOpacity="1";
    }
    function renderPins(){
      markers.forEach(marker=>marker.remove());
      const narrow=map.getSize().x<600;
      const radius=narrow?38:42;
      groups=clusterCities(points.map((point,i)=>{const p=map.latLngToLayerPoint(point);return {i,x:p.x,y:p.y};}),radius);
      const labels=[];
      function labelFits(group,name,force=false){
        const width=Math.max(42,name.length*(narrow?6.3:7.2)+16), rect={x1:group.x-width/2-3,x2:group.x+width/2+3,y1:group.y+13,y2:group.y+38};
        if(!force&&labels.some(r=>rect.x1<r.x2&&rect.x2>r.x1&&rect.y1<r.y2&&rect.y2>r.y1))return false;
        if(!force&&groups.some(g=>g!==group&&g.x+12>rect.x1&&g.x-12<rect.x2&&g.y+12>rect.y1&&g.y-12<rect.y2))return false;
        labels.push(rect);return true;
      }
      markers=groups.map(group=>{
        const [i]=group.ids, count=group.ids.length, featured=i<6, grouped=count>1;
        const name=tabs[i].dataset.label, tier=tabs[i].dataset.tier;
        const title=grouped?`${name} — ${count} городов. Приблизить карту`:`${name} — выбрать направление`;
        const showLabel=(featured||(!grouped&&map.getZoom()>=8.5))&&labelFits(group,name,i===0);
        const className="town-pin geoTown "+tier+"-pin"+(grouped?" geoCluster":"")+(featured?" geoFeatured":"")+(showLabel?" geoShowLabel":"");
        const badge=grouped?`<span class="geoClusterCount">${featured?"+"+(count-1):count}</span>`:"";
        const marker=L.marker(points[i],{title,keyboard:true,autoPanOnFocus:false,
          icon:L.divIcon({className,html:`<span class="geoMarker"></span>${badge}<span class="geoCityLabel">${name}</span>`,iconSize:[34,34],iconAnchor:[17,17]})
        }).addTo(map);
        function activate(){
          if(!grouped){select(i);return;}
          const before=map.getZoom(), targetZoom=Math.min(18,before+2.5);
          map.fitBounds(L.latLngBounds(group.ids.map(j=>points[j])),{padding:[44,44],maxZoom:targetZoom,animate:false});
          if(map.getZoom()<=before&&before<18)map.setView(points[i],Math.min(18,before+1),{animate:false});
          else if(before>=18)select(i);
        }
        marker.on("click",activate);
        const el=marker.getElement();el.setAttribute("aria-label",title);el.dataset.cityCount=String(count);
        el.addEventListener("keydown",e=>{if(e.key===" "){e.preventDefault();activate();}});
        return marker;
      });
      markSelection();
    }
    renderPins();
    map.on("zoomend",renderPins);
    map.on("resize",()=>{overview();renderPins();});
    $(".geoReset").onclick=()=>{search.value="";opened=false;updateDirectory();select(0);overview();};
  }
  $(".geoReset").onclick=()=>{search.value="";opened=false;updateDirectory();select(0);};
  updateDirectory();
  const lazy=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting){lazy.disconnect();init();}
  },{rootMargin:"240px"});
  lazy.observe($("#region"));
}
const nodes=all('[data-node]')
function highlight(b){
 for(const a of nodes){
 const on=a.dataset.node===b.dataset.node
 a.setAttribute('aria-pressed',on)
 if(a.matches('.part'))a.nextElementSibling.hidden=!on
 }
}
nodes.forEach(b=>{b.onclick=b.onfocus=()=>highlight(b);if(b.closest('.drawing'))b.onmouseenter=b.onclick})
if(nodes.length)highlight(nodes[0])
all('.filters button').forEach(button=>button.onclick=()=>{
  all('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  all('.journal [data-category]').forEach(item=>item.hidden=!!button.dataset.filter && button.dataset.filter!==item.dataset.category)
})
const offerMenu=$('[data-calendar]')
const schedule=JSON.parse(offerMenu.dataset.calendar)
function refreshOffers(){
 const day=new Date(Date.now()+10800000).toISOString().slice(0,10)
 const active=schedule.filter(x=>x.start<=day && day<=x.end)
 const first=active[0]?.id||""
 offerMenu.classList.toggle("holiday",active.some(x=>x.season==="new-year"))
 all(".gift:not([data-detail=''])").forEach(f=>f.closest("[data-campaign]").querySelectorAll("[data-active],[data-inactive]").forEach(el=>{
   el.hidden=active.some(x=>x.id===f.dataset.detail)===el.hasAttribute("data-inactive")
 }))
 all('.gift[data-detail=""] [data-banner]').forEach(el=>el.hidden=el.dataset.banner!==first)
 all('.otherOffers').forEach(el=>el.hidden=active.length<2)
 all('[data-empty]').forEach(el=>el.hidden=!!first)
 all('[data-list]').forEach(el=>el.hidden=!first)
 all('[data-offer]').forEach(el=>{
   el.hidden=!active.some(x=>x.id===el.dataset.offer)
   el.classList.toggle('featured',el.dataset.offer===first)
 })
}
refreshOffers()
window.addEventListener("pageshow",refreshOffers)
document.addEventListener("visibilitychange",refreshOffers)
setInterval(refreshOffers,60000)

if(location.pathname.endsWith('/projects.html')&&['#photos','#video'].includes(location.hash))location.replace(location.hash==='#photos'?'photos.html':'videos.html')
for(const gift of all('form.gift[data-lead]'))gift.addEventListener("submit",e=>{
 e.preventDefault()
 const current=gift.querySelector('[data-banner]:not([hidden])')
 refreshOffers()
 if(!current||current.hidden||gift.closest('[hidden]'))return show("Предложение изменилось. Проверьте условия перед отправкой.")
 const topic=current.querySelector("strong")?.textContent?.trim()||"Индивидуальный расчёт";
 const form=new FormData(gift),name=String(form.get('name')||'').trim(),tel=String(form.get('tel')||'').trim()
 if(!name||!/^[+0-9 ()-]+$/.test(tel)||!/^([78]?\d{10})$/.test(tel.replace(/\D/g,'')))return show("Проверьте ФИО и номер телефона с кодом города или оператора.")
 sendLead(gift,{kind:"offer",name,tel,city:"",topic,solution:""});
});
for(const panel of all('.gift .ribbon[data-season="new-year"]')){
 const control=document.createElement('button')
 control.type='button'
 control.className='lightControl'
 function updateLight(paused){
   panel.classList.toggle('paused',paused)
   control.textContent=paused?'▶︎':'Ⅱ'
   control.title=paused?'Включить перелив':'Приостановить перелив'
   control.setAttribute('aria-label',control.title)
 }
 updateLight(false)
 control.onclick=()=>updateLight(!panel.classList.contains('paused'))
 panel.append(control)
}

all("[data-catalog-calculator]").forEach(mountCatalogCalculator);
mountHomeOffer();
mountHome(ask);

all("[data-catalog-works]").forEach((section)=>{
  const items=JSON.parse(section.querySelector("[data-work-data]").textContent);
  const viewer=section.querySelector("dialog");
  const photo=viewer.querySelector("img"), title=viewer.querySelector("h3");
  const count=viewer.querySelector("output"), prev=viewer.querySelector("[data-work-prev]");
  const next=viewer.querySelector("[data-work-next]"), close=viewer.querySelector("[data-work-close]");
  let work, current=0, trigger;
  function showFrame(i) {
    current=(i+work.pics.length)%work.pics.length;
    photo.src=work.pics[current];
    photo.alt=work.title+(work.pics.length>1 ? " · фото "+(current+1) : "");
    count.textContent=work.type==="concept" ? "Визуализация" : (current+1)+" / "+work.pics.length;
  }
  section.querySelectorAll("[data-catalog-work]").forEach((button)=>{
    button.addEventListener("click",()=>{
      trigger=button;
      work=items[Number(button.dataset.catalogWork)];
      title.textContent=work.title;
      prev.disabled=next.disabled=work.pics.length<2;
      showFrame(0);
      viewer.showModal();
    });
  });
  prev.onclick=()=>showFrame(current-1);
  next.onclick=()=>showFrame(current+1);
  close.onclick=()=>viewer.close();
  viewer.addEventListener("close",()=>trigger?.focus({preventScroll:true}));
  viewer.addEventListener("click",e=>{if(e.target===viewer)viewer.close()});
  viewer.addEventListener("keydown",e=>{
    if(work.pics.length>1 && ["ArrowLeft","ArrowRight"].includes(e.key)) {
      e.preventDefault();
      showFrame(current+(e.key==="ArrowLeft"?-1:1));
    }
  });
});

all("[data-catalog-price]").forEach((section)=>{
  const modeButtons=[...section.querySelectorAll("[data-price-mode]")];
  const grids=[...section.querySelectorAll("[data-price-grid]")];
  const width=section.querySelector('[data-price-dimension="width"]');
  const height=section.querySelector('[data-price-dimension="height"]');
  const out=section.querySelector("[data-price-output]"), small=section.querySelector("[data-price-summary]");
  const ask=section.querySelector("[data-price-request]");
  const details=section.querySelector("[data-price-details]");
  const profile=section.dataset.priceProfile;
  const amountFormat=new Intl.NumberFormat("ru-RU");
  let active=modeButtons.find(b=>b.getAttribute("aria-pressed")==="true");
  let last=section.querySelector(".catalogPriceChosen");
  if(matchMedia("(min-width:880px)").matches)details.open=true;
  const grid=()=>grids.find(p=>p.dataset.priceGrid===active.dataset.priceMode);
  function paint() {
    const row=grid().querySelector('[data-price-row="'+height.value+'"]');
    const chosen=row?.querySelector('[data-price-col="'+width.value+'"]');
    last?.classList.remove("catalogPriceChosen");
    chosen?.classList.add("catalogPriceChosen");
    last=chosen;
    const value=chosen?.dataset.priceAmount, size=width.value+" × "+height.value+" мм";
    const money=value?amountFormat.format(Number(value))+" ₽":"";
    out.textContent=money||"По запросу";
    small.textContent=size+(profile?" · "+profile:"");
    ask.dataset.request=["Расчёт по таблице",section.dataset.priceTitle,...(profile?["Профиль: "+profile]:[]),"Размер: "+size,
      active.textContent.trim(),...(money?["Цена по таблице: "+money]:[])].join("\n");
  }
  modeButtons.forEach(b=>b.addEventListener("click",()=>{
    if(active===b)return;
    const before=width.value, beforeHeight=height.value;
    active=b;
    modeButtons.forEach(btn=>btn.setAttribute("aria-pressed",String(btn===active)));
    grids.forEach(g=>g.hidden=g!==grid());
    const sizes=[...grid().querySelectorAll('thead [data-price-col]')].map(e=>e.dataset.priceCol);
    width.replaceChildren(...sizes.map(v=>new Option(v+" мм",v)));
    if(sizes.includes(before))width.value=before;
    const heights=[...grid().querySelectorAll('[data-price-row]')].map(e=>e.dataset.priceRow);
    height.replaceChildren(...heights.map(v=>new Option(v+" мм",v)));
    if(heights.includes(beforeHeight))height.value=beforeHeight;
    paint();
  }));
  [width,height].forEach(field=>field.addEventListener("change",paint));
  paint();
});

all('[data-catalog-contact-card] input[type="tel"]').forEach(input=>input.addEventListener("keydown",event=>{
  if(event.key==="Enter"&&!event.isComposing){
    event.preventDefault();
    input.closest("[data-catalog-contact-card]").querySelector("[data-catalog-contact-action]").click();
  }
}));

all("[data-catalog-education]").forEach(section=>{
 const tabs=[...section.querySelectorAll("[data-guide-tab]")];
 const panels=[...section.querySelectorAll('[role="tabpanel"]')];
 const drive=section.querySelector('#guide-panel-drive');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let active=null;
 function stopDemo(){
  if(!active)return;
  const {video,button}=active;
  active=null;
  video.pause();video.remove();video.removeAttribute('src');video.load();
  button.querySelector('span').textContent='';
  button.setAttribute('aria-label',button.dataset.playLabel);
 }
 function playDemo(button){
  stopDemo();
  const video=document.createElement('video');
  video.muted=video.defaultMuted=true;video.playsInline=true;video.setAttribute('playsinline','');
  video.poster=button.querySelector('img')?.currentSrc||button.querySelector('img')?.src||'';
  const label=button.querySelector('span');
  const current=active={button,video};
  video.onended=()=>{if(current===active)stopDemo()};
  const fail=()=>{
   if(current!==active)return;
   stopDemo();button.setAttribute('aria-label','Повторить — '+button.querySelector('img').alt);
  };
  video.onerror=fail;
  video.onplaying=()=>{if(current===active&&!video.isConnected)button.insertBefore(video,label)};
  button.insertBefore(video,label);
  video.src=button.dataset.demo;
  label.textContent='';
  button.setAttribute('aria-label','Остановить — '+button.querySelector('img').alt);
  video.play().catch(fail);
 }
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.target===active?.button&&!entry.isIntersecting))stopDemo();
 });
 const mechanismChoices=[...drive.querySelectorAll('[data-home-mechanism]')];
 mechanismChoices.forEach(choice=>choice.addEventListener('click',()=>{
  stopDemo();
  const selected=choice.dataset.homeMechanism;
  mechanismChoices.forEach(b=>b.setAttribute('aria-pressed',String(b===choice)));
  drive.querySelectorAll('[data-home-mechanism-panel]').forEach(p=>p.hidden=p.dataset.homeMechanismPanel!==selected);
  const target=drive.querySelector('[data-home-mechanism-panel="'+selected+'"] [data-demo]');
  if(target&&!reduced.matches)playDemo(target);
 }));
 drive.querySelectorAll('[data-demo]').forEach(button=>{
  button.dataset.playLabel=button.getAttribute('aria-label');
  observer.observe(button);
  button.onclick=()=>active?.button===button?stopDemo():playDemo(button);
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopDemo()});
 reduced.addEventListener('change',stopDemo);
 function deepLink(){
  if(location.hash!=='#guide-tab-drive')return;
  const index=tabs.findIndex(t=>t.dataset.guideTab==='drive');
  open(index);
  section.querySelector('.catalogEducationTabs').scrollIntoView({block:'center'});
 }
 deepLink();
 window.addEventListener('hashchange',deepLink);
 function open(index,focus=false){
  stopDemo();
  tabs.forEach((tab,i)=>{
   const selected=i===index;
   tab.setAttribute("aria-selected",String(selected));
   tab.tabIndex=selected?0:-1;
   panels[i].hidden=!selected;
  });
  if(focus)tabs[index].focus({preventScroll:true});
 }
 tabs.forEach((tab,i)=>{
  tab.addEventListener("click",()=>open(i));
  tab.addEventListener("keydown",event=>{
   const next={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[event.key];
   if(next===undefined)return;
   event.preventDefault();open(next,true);
  });
 });
});

all('[data-service-checklist]').forEach(section=>{
 const items=all('[data-service-checklist] input[type="checkbox"]'), counter=section.querySelector('[data-checklist-count]'), progress=section.querySelector('progress'), button=section.querySelector('[data-service-checklist-action]');
 function update(){
   const selected=items.filter(input=>input.checked).map(input=>input.value);
   counter.textContent=selected.length+" из "+items.length;
   progress.value=selected.length;
   button.dataset.request=["Вызвать замерщика","Замер и проектирование",selected.length?"Подготовлено к выезду: "+selected.join("; "):"Данные уточнить при консультации"].join("\n");
 }
 items.forEach(item=>item.addEventListener("change",update));
 update();
});

all('[data-service-price-disclosure]').forEach(disclosure=>{
 const narrow=matchMedia('(max-width:670px)');
 const section=disclosure.closest('.servicePrice');
 if(narrow.matches&&location.hash!=='#'+section.id)disclosure.open=false;
 function revealPrice(){if(location.hash==='#'+section.id)disclosure.open=true;}
 window.addEventListener('hashchange',revealPrice);
});

all('[data-copy-requisites]').forEach(button=>button.addEventListener('click',async()=>{
 const panel=button.closest('#details');
 const name=panel.querySelector('[data-requisite-name]').textContent.trim();
 const inn=panel.querySelector('[data-requisite-inn]').textContent.trim();
 const ogrnip=panel.querySelector('[data-requisite-ogrnip]').textContent.trim();
 const value=[name,"ИНН: "+inn,"ОГРНИП: "+ogrnip].join("\n");
 const status=panel.querySelector('[data-copy-status]');
 try{
  if(navigator.clipboard&&navigator.clipboard.writeText)await navigator.clipboard.writeText(value);
  else{
   const temp=document.createElement('textarea');temp.value=value;temp.style.position='fixed';temp.style.opacity='0';document.body.append(temp);temp.select();
   const ok=document.execCommand('copy');temp.remove();if(!ok)throw Error('copy unavailable');
  }
  status.textContent='Реквизиты скопированы';button.textContent='Скопировано';
 }catch{
  const range=document.createRange();range.selectNodeContents(panel);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
  status.textContent='Скопируйте выделенные сведения вручную.';
 }
}));

function mountConcierge(){
 const widget=$('#grConcierge');
 if(!widget)return;
 const toggle=widget.querySelector('.grLaunch'),panel=$('#grConsult'),phone=panel.querySelector('[name=tel]');
 function display(open,restore=false){
  toggle.setAttribute('aria-expanded',String(open));
  panel.inert=!open;
  panel.hidden=!open;
  if(open)panel.querySelector('.grDismiss').focus({preventScroll:true});
  else if(restore)toggle.focus({preventScroll:true});
 }
 toggle.onclick=()=>display(panel.hidden);
 panel.querySelector('.grDismiss').onclick=()=>display(false,true);
 document.addEventListener('click',e=>{
  if(!panel.hidden&&!widget.contains(e.target)&&!e.target.closest('dialog'))display(false);
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!panel.hidden&&!document.querySelector('dialog[open]'))display(false,true);
 });
 phone.addEventListener('input',()=>{
  let n=phone.value.replace(/\D/g,'').replace(/^[78]/,'').slice(0,10);
  phone.value=n?'+7 ('+n.slice(0,3)+(n.length>3?') '+n.slice(3,6):'')+(n.length>6?'-'+n.slice(6,8):'')+(n.length>8?'-'+n.slice(8):''):'';
  phone.setCustomValidity(n.length===10?'':'Введите номер полностью');
 });
 const obstacles=all('#scene, .grPlayer, .showroomHeroActions, #home-offer, .showroomCompareTabs, .grSwitch, video, #map');
 let pending=false;
 function place(){
  pending=false;
  const r=toggle.getBoundingClientRect();
  const compact=innerWidth<1024&&obstacles.some(el=>{
   const box=el.getBoundingClientRect();
   return box.bottom>r.top-10&&box.top<r.bottom+10&&box.right>r.right-265;
  });
  widget.classList.toggle('grCompact',compact);
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(place)}}
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule);
 window.addEventListener('load',schedule);
 place();
}
mountConcierge();
