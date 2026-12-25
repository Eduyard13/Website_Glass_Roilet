(()=>{
  const key="glassrollet-cookie-choice-v1", ttl=180*864e5;
  let memory="pending";
  const read=()=>{try{const raw=localStorage.getItem(key);if(!raw)return memory;const v=JSON.parse(raw);return ["allow","deny"].includes(v.choice)&&Number.isFinite(v.at)&&Date.now()-v.at<ttl&&v.at<=Date.now()?v.choice:"pending"}catch{return memory}};
  window.grCookieChoice=read;
  const banner=document.createElement("aside");banner.id="grCookieNotice";banner.hidden=true;banner.setAttribute("aria-labelledby","grCookieTitle");
  banner.innerHTML='<div class="grCookieCopy"><div class="grCookieEyebrow">GLASS ROLLET</div><h2 id="grCookieTitle">Ваши настройки cookies</h2><p>Запоминаем ваш выбор. Внешнюю карту загружаем только с разрешения. <a href="cookies.html">Подробнее</a></p></div><div class="grCookieActions"><button type="button" data-gr-cookie-choice="deny">Отклонить</button><button type="button" data-gr-cookie-choice="allow">Принять</button></div>';
  document.body.append(banner);
  const size=()=>document.documentElement.style.setProperty("--gr-cookie-height",banner.offsetHeight+"px");
  const show=()=>{banner.hidden=false;document.body.classList.add("grCookieOpen");size()};
  const hide=()=>{banner.hidden=true;document.body.classList.remove("grCookieOpen")};
  const signal=()=>window.dispatchEvent(new CustomEvent("gr-cookie-choice",{detail:read()}));
  function save(choice){memory=choice;try{localStorage.setItem(key,JSON.stringify({choice,at:Date.now()}))}catch{}hide();signal()}
  banner.addEventListener("click",e=>{const b=e.target.closest("[data-gr-cookie-choice]");if(b)save(b.dataset.grCookieChoice)});
  document.addEventListener("click",e=>{if(e.target.closest("[data-gr-cookie-settings]")){e.preventDefault();show();banner.querySelector("button").focus({preventScroll:true})}});
  window.addEventListener("storage",e=>{if(e.key===key||e.key===null){memory="pending";if(read()==="pending")show();else hide();signal()}});
  if(typeof ResizeObserver!=="undefined")new ResizeObserver(size).observe(banner);
  window.addEventListener("resize",size,{passive:true});
  if(read()==="pending")show();signal();
})();