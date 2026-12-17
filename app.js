const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)];
const menu = $("#menu"),
  nav = $("header nav"),
  popup = $("#popup"),
  request = $("#request");
const header = $('header')
const groups = all('#primary details')
const wide = matchMedia('(min-width:1201px) and (hover:hover)')
function collapse(except) {
  groups.forEach(d=>{ if (d!==except) d.open=false })
}
function closeMenu(){
  collapse()
  nav.classList.remove('open')
  menu.setAttribute('aria-expanded','false')
}
menu.onclick=()=>{
  if(nav.classList.contains('open'))closeMenu()
  else {
    nav.classList.add('open')
    menu.setAttribute('aria-expanded','true')
    nav.querySelector('summary').focus({preventScroll:true})
  }
}
let timer
for(const d of groups){
  d.onpointerenter=e=>{
    if(!wide.matches||e.pointerType!=='mouse')return
    clearTimeout(timer)
    collapse(d)
    d.open=true
  }
  d.onpointerleave=()=>{
    if(wide.matches) timer=setTimeout(()=>d.open=false,180)
  }
  d.querySelector('summary').onclick=e=>{
    clearTimeout(timer)
    collapse(d)
    if(wide.matches && e.detail && d.open)e.preventDefault()
  }
}
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return
  const d=nav.querySelector('details[open]')
  if(d){d.open=false;d.querySelector('summary').focus()}
  else if(nav.classList.contains('open')){closeMenu();menu.focus()}
})
document.addEventListener('pointerdown',e=>{if(!header.contains(e.target))closeMenu()})
document.addEventListener('focusin',e=>{
  if(!header.contains(e.target))closeMenu()
  else if(nav.contains(e.target))collapse(e.target.closest('details'))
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
  if (t.dataset.request) ask(t.dataset.request);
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
all("form").forEach(
  (f) =>
    (f.onsubmit = (e) => {
      e.preventDefault();
      const [name, tel, city] = [...f.querySelectorAll("input")].map((i) =>
        i.value.trim(),
      );
      if (!name || !city || /[^+0-9 ()-]/.test(tel) || tel.replace(/\D/g, "").length < 7) {
        show("Проверьте имя, телефон и населённый пункт.");
        return;
      }
      const text =
        (f.closest("dialog") ? subject : "Обратный звонок") +
        "\n" +
        [name, tel, city, f.elements.solution?.value].filter(Boolean).join("\n");
      show(
        '<h2>Ваша заявка</h2><pre></pre><p>Чтобы мы получили заявку, отправьте письмо на vdomrol@yandex.ru.</p><a class="btn">Открыть письмо</a> <button id="copy">Скопировать заявку</button> <a href="tel:+74952335855">Позвонить</a>',
      );
      popup.querySelector("pre").textContent = text;
      popup.querySelector("a").href =
        "mailto:vdomrol@yandex.ru?subject=" +
        encodeURIComponent("Заявка Glass Rollet") +
        "&body=" +
        encodeURIComponent(text);
      copy(text);
    }),
);
const scene = $("#scene");
if (scene?.dataset.mode) {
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
})
all('[data-chat]').forEach(b=>b.onclick=()=>{
 show('<h2>'+b.dataset.chat+'</h2><p>Наш контактный номер</p><p>+7 (985) 233-58-55</p><button id="copy">Скопировать номер</button>')
 copy('+79852335855')
})
all('[data-city]').forEach((b,i)=>b.onclick=()=>{
 all('[data-city]').forEach(a=>a.classList.toggle('line',a!==b))
 $('#map iframe').src='https://yandex.ru/map-widget/v1/?ll='+encodeURIComponent(b.dataset.city)+'&z='+(i?12:8)
})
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
