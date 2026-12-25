// Contacts-only geographic map runtime; shared site form handling stays in app.js.
import {GEO_RADIUS,clusterCities} from "./geo-cities.js?v=1";
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const request=$("#request");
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
