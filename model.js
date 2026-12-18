import { pavilion } from "./pavilion.js";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import projects from "./names.js";
export function start(ask) {
  const $ = (q) => document.querySelector(q),
    view = $("#view"),
    mode = $("#scene").dataset.mode,
    part = mode === "part",
    full = mode === "full",
    mini = mode === "mini";
  const url = new URL(location.href),
    q = url.searchParams,
    num = (k, n, d = 0) => {
      let x = Number(q.get(k) ?? d);
      return Number.isInteger(x) && x >= 0 && x < n ? x : d;
    };
  const buildings = ["Терраса", "Веранда", "Беседка"],
    shapes = ["Прямая", "Г-образная", "П-образная", "Отдельно стоящая"],
    sides = ["Передняя", "Правая", "Левая", "Задняя"],
    tones = ["Прозрачный", "Бронза", "Серый"],
    frames = ["Антрацит", "Белый", "Коричневый", "Серебро", "Бежевый"],
    drives = ["Вручную", "Кнопкой", "Пульт"],
    types = ["Прозрачные", "Классические"],
    terms = ["Обсудить", "В ближайшее время", "Позже"];
  let building = num("building", 3),
    shape = num("shape", 4, building === 2 ? 3 : 2),
    type = mode === "standard" ? 1 : num("type", 2),
    tone = num("tone", 3),
    frame = num("frame", 5),
    drive = num("drive", 3, 2),
    wood = num("wood", 2),
    term = num("term", 3),
    unknown = num("unknown", 2, 0),
    cut = true,
    plan = false,
    focus = -1,
    selected = -1,
    dir = 0;
  const ids = () =>
    part ? [0] : [0, 1, 2, 3, 4, 5].slice(0, [2, 3, 4, 6][shape]);
  const side = (i) => [0, 0, 1, 2, 3, 3][i],
    label = (i) => sides[side(i)] + " " + [1, 2, 1, 1, 1, 2][i];
  const openings = Array.from({ length: 6 }, (_, i) => ({
    pos: part ? 0.1 : 0.535,
    w: "3,00",
    h: "2,40",
    n: "1",
    on: true,
  }));
  for (const [i, o] of openings.entries()) {
    const s = q.get("o" + i);
    if (s && /^[01]:[0-9.,]{0,8}:[0-9.,]{0,8}:\d{0,3}$/.test(s)) {
      const [on, w, h, n] = s.split(":");
      Object.assign(o, { on: on === "1", w, h, n });
    }
  }
  const active = () => ids().filter((i) => openings[i].on);
  const targets = () => (selected < 0 ? active() : [selected]);
  // Keep hidden bays at the same height when the layout changes.
  const motionIds = () => part ? targets() : openings.map((_, i) => i);
  const parts = [
    "Защитный короб",
    "Вал",
    "Внутривальный электропривод",
    "Полотно",
    "Направляющие шины",
    "Концевой профиль",
  ];
  const notes = [
    "Закрывает намотанное полотно.",
    "Принимает полотно при подъёме.",
    "Вращает вал изнутри.",
    "Монолитный поликарбонат с горизонтальными соединительными профилями сохраняет обзор.",
    "Две шины со щёточным уплотнением помогают снизить шум и вибрацию.",
    "Утяжелённая планка помогает полотну опускаться равномерно.",
  ];
  const row = (s) => '<div class="row">' + s + "</div>";
  const button = (text, key, on = false) =>
    '<button data-action="' +
    key +
    '" class="' +
    (on ? "" : "line") +
    '">' +
    text +
    "</button>";
  const group = (list, key, value) =>
    row(list.map((s, i) => button(s, key + i, value === i)).join(""));
  const select = (text, key, list, value) =>
    "<label>" +
    text +
    '<select data-key="' +
    key +
    '">' +
    list
      .map(
        (t, i) =>
          "<option " + (value === i ? "selected" : "") + ">" + t + "</option>",
      )
      .join("") +
    "</select></label>";
  function ui() {
    $("#tools").innerHTML = part
      ? group(["Снаружи", "В разрезе"], "cut", +cut)
      : mini
        ? ""
        : group(types, "type", type) +
          (full
            ? group(buildings, "building", building) +
              row(
                select("Форма", "shape", shapes, shape) +
                  select("Конструкция", "wood", ["Дерево", "Графит"], wood),
              )
            : "");
    $("#parts").innerHTML = part
      ? parts
          .map((p, i) =>
            i === 2 && !drive
              ? ""
              : button(i + 1 + " · " + p, "part" + i, i === focus) +
                (i === focus ? "<p>" + notes[i] + "</p>" : ""),
          )
          .join("")
      : "";
    $("#controls").innerHTML =
      row(
        (part || !renderer
          ? ""
          : button("3D", "3d", !plan) + button("План сверху", "plan", plan)) +
          button("−", "out") +
          button("+", "in") +
          button("Сбросить вид", "reset"),
      ) +
      (part
        ? row(
            button("↑ Поднять", "up") +
              button("Стоп", "stop", true) +
              button("↓ Опустить", "down") +
              '<label>Открытие <output></output><input type="range" min="0" max="100" aria-label="Открытие"></label>',
          )
        : "") +
      (part
        ? row(select("Управление", "drive", drives, drive))
        : full
          ? ""
          : row(
              '<a class="btn" href="configurator.html?type=' +
                type +
                '">Открыть 3D-обзор →</a>',
            ));
    if (full) {
      const choices = (items, key, val) => group(items, key, val);
      const expanded = $(".estimate details")?.open;
      $("#options").innerHTML =
        '<h2 class="configTitle">Конфигурация вашего проекта</h2><div class="sides">' +
        "<h3>Стороны установки</h3>" +
        row(
          sides
            .map((s, j) => {
              const a = ids().filter((i) => side(i) === j);
              return a.length
                ? button(
                    s,
                    "side" + j,
                    a.every((i) => openings[i].on),
                  )
                : "";
            })
            .join(""),
        ) +
        '<p>Каждый отмеченный проём учитывается отдельно.</p></div><div class="sizes"><h3>Размеры проёмов</h3><p>Размеры нужны для расчёта. Пропорции 3D-модели остаются примерными.</p><label><input id="unknown" type="checkbox" ' +
        (unknown ? "checked" : "") +
        "> Не знаю размеры</label>" +
        ids()
          .map((i) => {
            const o = openings[i];
            return (
              '<div><label><input type="checkbox" data-index="' +
              i +
              '" ' +
              (o.on ? "checked" : "") +
              "> " +
              label(i) +
              "</label>" +
              (o.on
                ? '<div class="fields">' +
                  (unknown ? ["n"] : ["w", "h", "n"])
                    .map(
                      (k) =>
                        "<label>" +
                        { w: "Ширина, м", h: "Высота, м", n: "Количество" }[k] +
                        '<input inputmode="decimal" maxlength="' +
                        (k === "n" ? 3 : 8) +
                        '" data-field="' +
                        i +
                        k +
                        '" value="' +
                        o[k] +
                        '"></label>',
                    )
                    .join("") +
                  "</div>"
                : "") +
              "</div>"
            );
          })
          .join("") +
        '</div><div class="drives"><h3>Управление и конструкция</h3>' +
        (type
          ? "Комплектация по согласованию"
          : choices(drives, "drive", drive) +
            select("Оттенок полотна", "tone", tones, tone) + select("Каркас", "frame", frames, frame)) +
        select("Срок", "term", terms, term) +
        '</div><div class="estimate"><details' + (expanded ? " open" : "") + '><summary>Итоговая конфигурация</summary><div id="spec"></div></details><span hidden id="summary"></span>' +
        '<div class="quote"><div id="units"></div><div id="area" role="status"></div>' + button("Получить расчёт", "ask", true) + "</div>" +
        "</div>";
      const tools = $("#tools"),
        controls = $("#controls");
      tools.prepend(tools.children[1]);
      tools.lastElementChild.classList.add("advanced");
      $(".drives").append(tools.lastElementChild);
      $(".sizes").before($(".drives"));
      summary();
    }
    if (!part) installPanel();
    sync();
  }
  let stickX = 0,
    stickY = 0,
    heldAt = 0;
  function stopMotion() {
    if (part) return;
    if (dir && heldAt)
      travel(Math.min(0.25, (performance.now() - heldAt) / 1000));
    if (stickX || stickY || dir) dirty = true;
    dir = stickX = stickY = heldAt = 0;
    const knob = $(".stick i");
    if (knob) knob.style.transform = "";
  }
  window.addEventListener("blur", stopMotion);
  function installPanel() {
    for (const el of document.querySelectorAll(
      "#scene [data-action],#options [data-action]",
    )) {
      if (
        /^(type|building|side|drive|plan|3d)/.test(el.dataset.action)
      )
        el.setAttribute("aria-pressed", String(!el.classList.contains("line")));
    }
    stopMotion();
    const studio = view.closest(".studio");
    studio.querySelectorAll(".remote,.samples").forEach((n) => n.remove());
    const cameraRow = $("#controls").firstElementChild;
    cameraRow.classList.add("camera");
    for (const [key, text] of [
      ["out", "Отдалить"],
      ["in", "Приблизить"],
    ])
      cameraRow.querySelector("[data-action=" + key + "]").ariaLabel = text;

    studio.insertAdjacentHTML(
      "beforeend",
      `<div class="remote"><span class="lift-title">Управление рольставнями</span><div class="lift"><button aria-label="Удерживайте для подъёма" data-hold="1"></button><input type="range" min="0" max="100" aria-label="Открытие рольставней"><button aria-label="Удерживайте для опускания" data-hold="-1"></button></div><output></output>${renderer ? '<button class="stick" aria-label="Вращение камеры, используйте стрелки"><i></i></button>' : ""}</div>
    <div class="samples">${type ? '<div class="solid">Классические<br>Без тонировки</div>' : tones.map((t, i) => '<button data-action="tone' + i + '" aria-pressed="' + (tone === i) + '"><i></i>' + t + "</button>").join("")}</div>`,
    );
    const icons = {
      building0:"M2 19h20M4 19V7h16v12M2 7h20M8 7v12",
      building1:"M2 19h20M4 19V8l8-5 8 5v11M4 9h16M9 9v10m6-10v10",
      building2:"M2 9l10-6 10 6H2Zm3 1v10m14-10v10M3 20h18M5 15h14",
      "3d":"M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5m-9 5v10",
      plan:"M3 3h18v18H3zM10 3v9h5m-5 4v5",
      reset:"M4 10a8 8 0 1 1 1 7M4 4v6h6"
    };
    for(const [key,path] of Object.entries(icons)){
      const el=$('[data-action="'+key+'"]');
      el?.insertAdjacentHTML("afterbegin", `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`);
    }
    const noActive = !targets().length;
    document
      .querySelectorAll(".lift button,.lift input")
      .forEach((b) => (b.disabled = noActive));
    for (const b of studio.querySelectorAll("[data-hold],.stick")) {
      const hold = Number(b.dataset.hold);
      const move = (e) => {
        if (hold) {
          if (!dir) heldAt = performance.now();
          dir = hold;
          return;
        }
        const r = b.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2,
          y = e.clientY - r.top - r.height / 2,
          d = Math.hypot(x, y);
        const scale = d < 5 ? 0 : 1 / Math.max(25, d);
        stickX = x * scale;
        stickY = y * scale;
        b.firstChild.style.transform =
          "translate(" + stickX * 19 + "px," + stickY * 19 + "px)";
      };
      b.onpointerdown = (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        move(e);
      };
      b.onpointermove = (e) => {
        if (b.hasPointerCapture(e.pointerId)) move(e);
      };
      b.onpointercancel =
        b.onpointerup =
        b.onlostpointercapture =
        b.onblur =
        b.onkeyup =
          stopMotion;
      b.onkeydown = (e) => {
        if (hold && [" ", "Enter"].includes(e.key)) {
          e.preventDefault();
          if (!dir) heldAt = performance.now();
          dir = hold;
        } else if (!hold && e.key.startsWith("Arrow")) {
          e.preventDefault();
          stickX =
            Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft");
          stickY = Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp");
        }
      };
    }
  }
  const decimal = (s) =>
    /^\d+([.,]\d+)?$/.test(s) ? Number(s.replace(",", ".")) : 0;
  function summary() {
    if (!full) return;
    for (const [k, v] of Object.entries({
      type,
      building,
      shape,
      tone,
      wood,
      frame,
      drive,
      term,
      unknown,
    }))
      q.set(k, v);
    openings.forEach((o, i) =>
      q.set("o" + i, [+o.on, o.w, o.h, o.n].join(":")),
    );
    history.replaceState(null, "", url);
    let valid = !!active().length,
      total = 0;
    let lines = active().map((i) => {
      let { w, h, n } = openings[i];
      if (!Number(n) || (!unknown && !(decimal(w) * decimal(h)))) valid = false;
      total += decimal(w) * decimal(h) * Number(n);
      return (
        label(i) +
        " — " +
        (unknown ? "замер" : w + " × " + h + " м") +
        ", " +
        n +
        " шт."
      );
    });
    const ref = q.has("project") ? projects[num("project", 6)] : null;
    $("#summary").textContent = [
      "Расчёт • " + types[type] + " рольставни",
      ref ? "По примеру объекта " + ref : "",
      buildings[building] +
        ", " +
        shapes[shape] +
        ", " +
        ["дерево", "графит"][wood],
      ...lines,
      type
        ? "Характеристики уточнить у специалиста"
        : [tones[tone], frames[frame], drives[drive]].join(", "),
      "Срок — " + terms[term],
      valid
        ? unknown
          ? "Нужен замер"
          : "Площадь — " + Number(total.toFixed(4)) + " м²"
        : "Выберите проёмы и заполните размеры и количество положительными числами",
    ]
      .filter(Boolean)
      .join("\n");
    const format = (x, min = 1) => x.toLocaleString("ru-RU", {
      minimumFractionDigits: min, maximumFractionDigits: 4
    });
    const data = [
      ["Тип изделия", types[type] + " рольставни"],
      ["Объект", buildings[building]], ["Конфигурация", shapes[shape]],
      ["Материал", ["Дерево", "Графит"][wood]],
      ...(type ? [["Комплектация", "По согласованию"]] :
        [["Цвет полотна", tones[tone]], ["Цвет профиля", frames[frame]], ["Управление", drives[drive]]]),
      ["Срок монтажа", terms[term]]
    ];
    const cards = active().map(i => {
      const {w,h,n} = openings[i], width = decimal(w), height = decimal(h);
      const measured = !unknown && width && height;
      return `<div><small>${label(i)}</small>
        <strong>${unknown ? "Нужен замер" : measured ? format(width,2)+" × "+format(height,2)+" м" : "Укажите размеры"}</strong>
        <span>${+n ? Number(n)+" шт." : "Укажите количество"}${measured && +n ? " · "+format(width*height*n,2)+" м²" : ""}</span></div>`;
    });
    $("#spec").innerHTML = `<div class="specTitle">Ваш индивидуальный проект</div>
      <div><strong>Параметры конструкции</strong>
      <dl>${data.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl></div>
      <div><strong>Размеры проёмов</strong><div class="specCards">${cards.join("") || "Выберите проёмы"}</div></div>`;
    if (ref) $(".specTitle").textContent += " · " + ref;
    const count = active().reduce((sum,i)=>sum+Number(openings[i].n),0);
    $("#units").innerHTML = "Количество изделий<strong>" + (valid ? String(count).padStart(2,"0") : "—") + "</strong>";
    if(valid && !unknown) $("#area").innerHTML = "Общая площадь <strong>"+format(total)+" м²</strong>";
    else $("#area").textContent = $("#summary").textContent.split("\n").at(-1);
    $("[data-action=ask]").disabled = !valid;
  }
  function sync() {
    let val = Math.round(100 * openings[targets()[0] ?? 0].pos);
    if (!part) {
      const mixed = targets().some(
        (i) => Math.round(openings[i].pos * 100) !== val,
      );
      $("output").value = mixed ? "Разные" : targets().length ? val + "%" : "—";
      $(".lift input").value = val;
      $(".lift").style.setProperty("--rise", val + "%");
      return;
    }
    for (const key of ["up", "down", "stop"]) {
      const b = $('[data-action="' + key + '"]');
      b.classList.toggle(
        "line",
        key !== (dir > 0 ? "up" : dir < 0 ? "down" : "stop"),
      );
    }
    $("output").value = val + "%";
    $("input[type=range]").value = val;
  }
  const world = new T.Scene(),
    camera = new T.PerspectiveCamera(part ? 36 : 17, 1, 0.05, 100);
  let renderer, env;
  try {
    const canvas = document.createElement("canvas"),
      context = canvas.getContext("webgl2", { antialias: true, alpha: true });
    if (context) {
      renderer = new T.WebGLRenderer({ canvas, context });
      view.append(canvas);
      renderer.setPixelRatio(Math.min(1.6, devicePixelRatio));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFShadowMap;
      if (part) {
        const pm = new T.PMREMGenerator(renderer),
          room = new RoomEnvironment();
        env = pm.fromScene(room);
        world.environment = env.texture;
        world.environmentIntensity = part ? 1 : 0.36;
        room.dispose();
        pm.dispose();
      }
    }
  } catch {
    renderer = null;
  }
  const sun = new T.DirectionalLight(0xffefd6, part ? 2.4 : 1.75);
  sun.position.set(4, 5, 6);
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.0002;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  world.add(sun, new T.HemisphereLight(0xfffdf2, 0xb3a38c, 1.3));
  let root,
    systems = [],
    pins = [],
    picked = [],
    zoom = 1,
    yaw = 0,
    pitch = 0,
    goalYaw,
    goalPitch,
    dirty = true;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function reset() {
    goalYaw = part ? (cut ? 0.65 : 0.24) : plan ? 0 : 0.735;
    goalPitch = plan ? 1.569 : part ? 0.2 : 0.044;
    zoom = 1;
    dirty = true;
  }
  reset();
  yaw = goalYaw;
  pitch = goalPitch;
  function group3(parent, x, y, z) {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x, y, z);
    return g;
  }
  function mesh(parent, geo, x, y, z, color, alpha = 1) {
    const obj = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({
        color,
        roughness: alpha < 1 ? 0.14 : 0.47,
        metalness: 0.22,
        transparent: alpha < 1,
        opacity: alpha,
        depthWrite: alpha === 1,
      }),
    );
    obj.castShadow = alpha === 1;
    obj.receiveShadow = true;
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  function box(p, w, h, d, x, y, z, c, r = 0, a = 1) {
    return mesh(
      p,
      r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
      x,
      y,
      z,
      c,
      a,
    );
  }
  function cylinder(p, r, l, x, y, z, c) {
    const obj = mesh(p, new T.CylinderGeometry(r, r, l, 36), x, y, z, c);
    obj.rotation.z = Math.PI / 2;
    return obj;
  }
  function shutter(i, parent, w) {
    const metal = ["#353d42", "#fafafa", "#603822", "#aab1b3", "#dac4a7"][
        frame
      ],
      dark = "#20282a",
      accent = "#bc7444";
    const color = (k) => (part && focus === k ? accent : metal);
    const housing = group3(parent, 0, 2.88, -0.24);
    box(housing, w + 0.14, 0.04, 0.68, 0, 0.34, 0, color(0), 0.014);
    box(housing, w + 0.14, 0.68, 0.04, 0, 0, -0.32, color(0));
    if (!part || !cut) {
      box(housing, w + 0.14, 0.67, 0.04, 0, -0.01, 0.32, color(0), 0.015);
      box(housing, w + 0.14, 0.04, 0.52, 0, -0.34, -0.08, color(0));
    }
    for (const s of [-1, 1]) {
      box(housing, 0.05, 0.67, 0.63, s * (w / 2 + 0.04), 0, 0, color(0), 0.018);
      for (const z of [-0.045, 0.045])
        box(
          parent,
          0.115,
          part ? 2.55 : 2.9,
          0.032,
          (s * w) / 2,
          part ? 1.275 : 1.45,
          z,
          color(4),
          0.009,
        );
      box(parent, 0.024, 2.55, 0.12, s * (w / 2 + 0.05), 1.275, 0, dark);
      box(parent, 0.085, 2.55, 0.008, (s * w) / 2, 1.275, 0.025, dark);
    }
    if (!part) {
      housing.scale.y = 0.55;
      housing.position.y = 3.04;
    }
    const axle = group3(housing, 0, 0, 0);
    cylinder(axle, 0.135, w + 0.06, 0, 0, 0, color(1));
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4;
      box(
        axle,
        w,
        0.009,
        0.009,
        0,
        0.135 * Math.sin(a),
        0.135 * Math.cos(a),
        dark,
      );
    }
    if (part && drive)
      cylinder(
        housing,
        0.094,
        cut ? 0.44 : 0.04,
        w / 2 + (cut ? 0.23 : 0.04),
        0,
        0,
        focus === 2 ? accent : "#567e87",
      );
    const bar = box(parent, w, 0.1, 0.047, 0, 0, 0, color(5), 0.01);
    const slats = Array.from({ length: 32 }, (_, idx) => {
      const piece = group3(parent, 0, 0, 0);
      box(
        piece,
        w - 0.02,
        part ? 0.088 : 0.099,
        0.012,
        0,
        0,
        0,
        type ? metal : ["#afe3ec", "#8c5122", "#495567"][tone],
        0,
        type ? 1 : [0.15, 0.55, 0.5][tone],
      );
      if (part || idx % 2 === 0)
        box(
          piece,
          w - 0.01,
          0.016,
          0.02,
          0,
          0.044,
          0,
          part || type ? color(3) : "#9d998e",
        );
      if (part || idx % 2 === 0)
        box(piece, w - 0.04, 0.003, 0.022, 0, 0.037, 0, "#e2dbcc");
      return piece;
    });
    // Arc length s = r0*a + k*a²/2. Wind from the tangent toward the hub.
    const r0 = 0.153,
      k = 0.005,
      angle = (s) => (Math.sqrt(r0 * r0 + 2 * k * s) - r0) / k;
    systems.push(() => {
      const y = 0.1 + 2.35 * openings[i].pos,
        straight = 2.88 - y,
        turn = angle(3.2 - straight),
        radius = r0 + k * turn;
      bar.position.y = y - 0.05;
      axle.rotation.x = -turn;
      slats.forEach((s, j) => {
        const distance = (j + 0.5) * 0.1 - straight;
        if (distance < 0) {
          const t = Math.max(0, 1 + distance / 0.36);
          s.position.set(
            0,
            2.88 + distance,
            (radius - 0.24) * t * t * (3 - 2 * t),
          );
          s.rotation.x = Math.atan(((radius - 0.24) * 6 * t * (1 - t)) / 0.36);
        } else {
          const a = angle(3.2 - straight - distance),
            r = r0 + k * a,
            b = turn - a;
          s.position.set(0, 2.88 + r * Math.sin(b), r * Math.cos(b) - 0.24);
          s.rotation.x = -b - Math.atan(k / r);
        }
      });
    });
    parent.traverse((o) => {
      if (o.isMesh) {
        o.userData.index = i;
        picked.push(o);
      }
    });
  }
  function dispose() {
    if (root) {
      world.remove(root);
      root.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
    }
    pins.forEach((b) => b.remove());
    pins = [];
    picked = [];
    systems = [];
  }

  let site;
  if (renderer && !part)
    site = pavilion(
      world,
      renderer,
      sun,
      view,
      () => (dirty = true),
      () => {
        site.dispose();
        site = null;
        renderer.dispose();
        renderer = null;
        change();
      },
    );
  function rebuild() {
    dispose();
    root = group3(world, 0, 0, 0);
    dirty = true;
    if (!renderer) {
      $("#tools").insertAdjacentHTML(
        "beforeend",
        "<p>Интерактивная схема • " +
          (part ? "разрез" : "план сверху") +
          "</p>",
      );
      return;
    }
    if (part) {
      shutter(0, root, 3.3);
      parts.forEach((p, i) => {
        if (!drive && i === 2) return;
        const b = document.createElement("button");
        b.textContent = i + 1;
        b.className = "pin";
        b.dataset.action = "part" + i;
        b.ariaLabel = p;
        const line = document.createElement("i");
        b.append(line);
        b.setAttribute("aria-pressed", String(i === focus));
        view.append(b);
        pins.push(b);
      });
      return;
    }
    site.update({
      building,
      type,
      tone,
      wood,
      frame: type ? 0 : frame,
      selected,
      plan,
      active: active(),
      openings,
      picked,
    });
  }
  function fallback() {
    const y = 290 - 225 * openings[0].pos;
    const w = 400 / zoom,
      h = 320 / zoom;
    view.innerHTML =
      '<svg viewBox="' +
      [200 - w / 2, 160 - h / 2, w, h].join(" ") +
      '" stroke="#103d40" stroke-width="4">' +
      (part
        ? '<path fill="none" d="M75 290V12H325V290M75 ' +
          y +
          'H325"/><rect x="83" y="58" width="234" height="' +
          Math.max(0, y - 58) +
          '" fill="#99c3cb88"/>' +
          Array.from(
            { length: Math.floor((y - 58) / 12) },
            (_, j) =>
              '<path stroke-width="1" d="M83 ' + (y - j * 12) + 'h234"/>',
          ).join("") +
          '<circle cx="200" cy="40" r="' +
          (14 + opens() * 17) +
          '" fill="#b87343"/>' +
          (cut
            ? ""
            : '<rect x="75" y="5" width="250" height="58" fill="#354445"/>')
        : '<rect x="50" y="40" width="300" height="230" fill="#c69d77"/>' +
          active()
            .map(
              (i) =>
                '<g transform="translate(' +
                ["55 260", "205 260", "348 50", "32 50", "55 34", "205 34"][i] +
                ')"><rect width="' +
                (side(i) % 3 ? 20 : 140) +
                '" height="' +
                (side(i) % 3 ? 200 : 20) +
                '" fill="' +
                (selected === i
                  ? "#b87343"
                  : type
                    ? "#354445"
                    : ["#9dcad3", "#ae7852", "#777d85"][tone]) +
                '"/><text stroke="none" y="15">' +
                Math.round(openings[i].pos * 100) +
                "%</text></g>",
            )
            .join("")) +
      "</svg>";
    function opens() {
      return openings[0].pos;
    }
  }
  function draw() {
    if (!renderer) return fallback();
    systems.forEach((fn) => fn());
    site?.draw(yaw, !!(stickX || stickY || dir || drag || dirty));
    const length = [5.18, 6.32, 6.06][building];
    const height = plan
      ? 9.8
      : Math.max(
          length,
          9.1 * Math.sin(Math.max(0, pitch)) +
            (building === 1 ? 5 : 4.3) * Math.cos(pitch),
        );
    const dist = part
      ? (6.7 * Math.max(1, 1.12 / camera.aspect)) / zoom
      : Math.max(height, (building === 1 ? 10.8 : 9.95) / camera.aspect) /
        (2 * Math.tan((17 * Math.PI) / 360)) /
        zoom;
    const target = new T.Vector3(
      part && focus === 2 ? 0.55 : 0,
      part
        ? focus >= 0 && focus < 3
          ? 2.45
          : focus === 5
            ? 0.78 + openings[0].pos * 1.7
            : 1.68
        : plan
          ? 1.7
          : [1.32, 1.78, 1.7][building],
      0,
    );
    camera.position
      .set(
        Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        Math.cos(yaw) * Math.cos(pitch),
      )
      .multiplyScalar(dist)
      .add(target);
    camera.lookAt(target);
    renderer.render(world, camera);
    const used = [];
    for (const b of pins) {
      const i = +b.textContent - 1;
      const point = new T.Vector3(
        ...[
          [-1.6, 3.2, 0],
          [-0.65, 2.9, -0.22],
          [2, 2.87, -0.24],
          [0, 1.55 + opensY() / 2, 0],
          [1.65, 1.4, 0],
          [0, 0.05 + opensY(), 0],
        ][i],
      ).project(camera);
      let x = Math.max(
          24,
          Math.min(
            view.clientWidth - 24,
            ((point.x + 1) * view.clientWidth) / 2,
          ),
        ),
        y = Math.max(
          24,
          Math.min(
            view.clientHeight - 24,
            ((1 - point.y) * view.clientHeight) / 2,
          ),
        );
      const startX = x,
        startY = y;
      x = T.MathUtils.clamp(
        x + (x < view.clientWidth / 2 ? -64 : 64),
        24,
        view.clientWidth - 24,
      );
      while (
        used.some(([u, v]) => Math.abs(u - x) < 45 && Math.abs(v - y) < 45)
      )
        y += 46;
      if (y > view.clientHeight - 24) {
        y = startY;
        while (
          used.some(([u, v]) => Math.abs(u - x) < 45 && Math.abs(v - y) < 45)
        )
          y -= 46;
      }
      const dx = startX - x,
        dy = startY - y;
      const line = b.querySelector("i");
      line.style.width = Math.max(0, Math.hypot(dx, dy) - 22) + "px";
      line.style.transform =
        "rotate(" + Math.atan2(dy, dx) + "rad) translateX(22px)";
      b.hidden = y < 22;
      b.style.left = x + "px";
      b.style.top = y + "px";
      used.push([x, y]);
    }
    function opensY() {
      return 2.35 * openings[0].pos;
    }
  }
  function change() {
    const action = document.activeElement?.dataset.action;
    dir = 0;
    ui();
    rebuild();
    if (action)
      document
        .querySelector('[data-action="' + action + '"]')
        ?.focus({ preventScroll: true });
  }
  $("#scene").onclick = (e) => {
    const a = e.target.closest("[data-action]")?.dataset.action;
    if (!a) return;
    const n = Number(a.slice(-1));
    if (a === "up" || a === "down" || a === "stop") {
      if (reduced && a !== "stop") {
        motionIds().forEach((i) => (openings[i].pos = a === "up" ? 1 : 0));
        sync();
        dirty = true;
        return;
      }
      dir = a === "up" ? 1 : a === "down" ? -1 : 0;
      sync();
      return;
    }
    if (a === "in" || a === "out") {
      zoom = T.MathUtils.clamp(zoom * (a === "in" ? 1.2 : 0.83), 0.6, 2.6);
      dirty = true;
      return;
    }
    if (a.startsWith("cut")) {
      cut = !!n;
      focus = -1;
      reset();
    }
    if (a.startsWith("part")) {
      focus = n;
      cut = n !== 0;
      reset();
      goalYaw = n === 2 ? 1 : 0.36;
      zoom = n < 3 ? 1.48 : 1.12;
    }
    if (a.startsWith("tone")) tone = n;
    if (a.startsWith("type")) {
      type = n;
    }
    if (a.startsWith("building") && n !== building) {
      building = n;
      shape = n === 2 ? 3 : 2;
      selected = -1;
    }
    if (["reset", "plan", "3d"].includes(a)) {
      plan = a === "plan";
      reset();
    }
    change();
  };
  if (full)
    $("#options").onclick = (e) => {
      const a = e.target.dataset.action;

      if (a?.startsWith("drive")) {
        drive = Number(a.slice(-1));
        change();
      }
      if (a === "ask") ask($("#summary").textContent);
      if (a?.startsWith("side")) {
        const group = ids().filter((i) => side(i) === Number(a.slice(-1))),
          on = !group.every((i) => openings[i].on);
        group.forEach((i) => (openings[i].on = on));
        selected = -1;
        change();
      }
    };
  document.addEventListener("change", (e) => {
    const t = e.target,
      k = t.dataset.key,
      n = t.selectedIndex;
    if (k) {
      if (k === "drive") {
        drive = n;
        if (!drive && focus === 2) {
          focus = -1;
          reset();
        }
      }
      if (k === "tone") tone = n;
      if (k === "shape") {
        shape = n;
        selected = -1;
      }
      if (k === "wood") wood = n;
      if (k === "frame") frame = n;
      if (k === "term") term = n;
    } else if (t.id === "unknown") unknown = +t.checked;
    else if (t.dataset.index) {
      openings[t.dataset.index].on = t.checked;
      selected = -1;
    } else return;
    change();
  });
  document.addEventListener("input", (e) => {
    const t = e.target,
      f = t.dataset.field;
    if (t.type === "range") {
      dir = 0;
      motionIds().forEach((i) => (openings[i].pos = t.value / 100));
      sync();
      dirty = true;
    }
    if (f) {
      t.value = t.value.replace(f[1] === "n" ? /\D/g : /[^\d.,]/g, "");
      openings[f[0]][f[1]] = t.value;
      summary();
    }
  });
  let drag, pinch;
  const fingers = new Map();
  function gap() {
    const [a, b] = fingers.values();
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
  }
  view.addEventListener(
    "wheel",
    (e) => {
      if (part || !e.ctrlKey) return;
      e.preventDefault();
      zoom = T.MathUtils.clamp(zoom * Math.exp(-e.deltaY * 0.004), 0.6, 2.6);
      dirty = true;
    },
    { passive: false },
  );
  view.onpointerdown = (e) => {
    if (e.target.tagName === "CANVAS") {
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      if (fingers.size === 2) pinch = gap();
      drag = [e.clientX, e.clientY, false];
      view.setPointerCapture(e.pointerId);
    }
  };
  view.onpointermove = (e) => {
    if (!drag) return;
    if (!fingers.has(e.pointerId)) return;
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (fingers.size === 2) {
      const g = gap();
      if (g && pinch) zoom = T.MathUtils.clamp((zoom * g) / pinch, 0.6, 2.6);
      pinch = g;
      dirty = drag[2] = true;
      return;
    }
    const dx = e.clientX - drag[0],
      dy = e.clientY - drag[1];
    if (!drag[2] && Math.hypot(dx, dy) < 4) return;
    goalYaw -= dx * 0.012;
    if (!plan)
      goalPitch = T.MathUtils.clamp(
        goalPitch + dy * 0.01,
        part ? -0.2 : 0.015,
        1.5,
      );
    drag = [e.clientX, e.clientY, true];
    dirty = true;
  };
  view.onpointercancel = (e) => {
    fingers.delete(e.pointerId);
    drag = null;
    dirty = true;
  };
  view.onpointerup = (e) => {
    fingers.delete(e.pointerId);
    drag = null;
    dirty = true;
  };
  new ResizeObserver(() => {
    camera.aspect = view.clientWidth / view.clientHeight;
    camera.updateProjectionMatrix();
    renderer?.setSize(view.clientWidth, view.clientHeight, false);
    dirty = true;
  }).observe(view);
  let last = 0,
    running = false;
  function travel(dt) {
    if (!dir) return;
    let moving = false;
    for (const i of motionIds()) {
      const o = openings[i];
      o.pos = T.MathUtils.clamp(o.pos + dir * dt * 0.36, 0, 1);
      if (o.pos > 0 && o.pos < 1) moving = true;
    }
    if (!moving) dir = 0;
    dirty = true;
    sync();
  }
  function tick(t) {
    if (!running) return;
    const dt = Math.min(0.35, (t - last) / 1000);
    last = t;
    if (stickX || stickY) {
      goalYaw = yaw += stickX * dt * 1.95;
      if (!plan)
        goalPitch = pitch = T.MathUtils.clamp(
          pitch + stickY * dt * 1.1,
          0.015,
          1.4,
        );
      dirty = true;
    }
    if (dir) {
      const now = performance.now();
      travel(heldAt ? Math.min(0.6, (now - heldAt) / 1000) : dt);
      if (heldAt) heldAt = now;
    }
    if (dirty) {
      const f = reduced || drag || dt > 0.16 ? 1 : 1 - Math.exp(-dt * 16);
      yaw += (goalYaw - yaw) * f;
      pitch += (goalPitch - pitch) * f;
      dirty = Math.abs(yaw - goalYaw) + Math.abs(pitch - goalPitch) > 0.001;
      draw();
    }
    requestAnimationFrame(tick);
  }
  change();
  if (full && location.hash === "#scene")
    requestAnimationFrame(() => $("#scene").scrollIntoView());
  if (full && location.hash === "#options")
    requestAnimationFrame(() => $("#options").scrollIntoView());
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) {
      running = true;
      requestAnimationFrame(tick);
    } else if (!e.isIntersecting) {
      running = false;
      stopMotion();
    }
  }).observe(view);
  addEventListener("pagehide", (e) => {
    if (!e.persisted) {
      running = false;
      dispose();
      renderer?.dispose();
      site?.dispose();
      env?.dispose();
    }
  });
}
