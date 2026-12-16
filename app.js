const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)];
const menu = $("#menu"),
  nav = $("header nav"),
  popup = $("#popup"),
  request = $("#request");
menu.onclick = () =>
  menu.setAttribute("aria-expanded", nav.classList.toggle("open"));
function closeMenu() {
  if (nav.classList.contains("open")) {
    menu.click();
    menu.focus();
  }
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeMenu();
    all("nav details").forEach((d) => (d.open = false));
  }
});
nav.onclick = (e) => {
  if (e.target.closest("a")) closeMenu();
};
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
    const pics = [...t.parentNode.querySelectorAll("img")];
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
if ($("#more")) {
  let count = 0;
  $("#more").onclick = () => {
    count += 12;
    all(".gallery button").forEach((b, i) => (b.hidden = i >= count));
    $("#more").hidden = count >= 41;
  };
  $("#more").click();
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
      if (!name || !city || tel.replace(/\D/g, "").length < 7) {
        show("Проверьте имя, телефон и населённый пункт.");
        return;
      }
      const text =
        (f.closest("dialog") ? subject : "Обратный звонок") +
        "\n" +
        [name, tel, city].join("\n");
      show(
        '<h2>Ваша заявка</h2><pre></pre><p>Заявка ещё не отправлена. Отправьте письмо сами на vdomrol@yandex.ru.</p><a class="btn">Открыть письмо</a> <button id="copy">Скопировать заявку</button> <a href="tel:+74952335855">Позвонить</a>',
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
if (scene) {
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
