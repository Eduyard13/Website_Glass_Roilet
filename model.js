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
    types = ["Прозрачные", "Обычные"],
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
    pos: part ? 0.1 : 0.46,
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
      (!part && !mini
        ? row(
            button("Все пролёты", "all", selected < 0) +
              active()
                .map((i) => button(label(i), "pick" + i, i === selected))
                .join(""),
          )
        : "") +
      row(
        button("↑ Поднять", "up") +
          button("Стоп", "stop", true) +
          button("↓ Опустить", "down") +
          '<label>Открытие <output></output><input type="range" min="0" max="100" aria-label="Открытие"></label>',
      ) +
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
      $("#options").innerHTML =
        '<div class="sides">' +
        "<h2>Выберите стороны</h2>" +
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
        '<p>Выберите проёмы для расчёта. Каждый отмеченный проём учитывается отдельно.</p></div><div class="tones"><h2>Оттенок полотна</h2>' +
        (type ? "Непрозрачное полотно" : choices(tones, "tone", tone)) +
        '</div><div class="sizes"><h2>Размеры проёмов</h2><p>Размеры приведены для примера. Укажите свои значения.</p><label><input id="unknown" type="checkbox" ' +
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
        '</div><div class="drives"><h2>Управление</h2>' +
        (type
          ? "Комплектация по согласованию"
          : choices(drives, "drive", drive) +
            select("Каркас", "frame", frames, frame)) +
        select("Срок", "term", terms, term) +
        '</div><div class="estimate"><details><summary>Ваша конфигурация</summary><pre id="summary"></pre></details>' +
        button("Получить расчёт", "ask", true) +
        "</div>";
      const tools = $("#tools"),
        controls = $("#controls");
      tools.prepend(tools.children[1]);
      tools.lastElementChild.classList.add("advanced");
      $(".drives").append(tools.lastElementChild);
      const [viewRow, picks, motion] = controls.children;
      if (renderer)
        viewRow.insertAdjacentHTML(
          "afterbegin",
          '<button data-action="spin" class="line">↻ Вращать 360°</button>',
        );
      controls.append(picks);
      motion.classList.add("motion");
      viewRow.classList.add("camera");
      summary();
    }
    sync();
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
    $("[data-action=ask]").disabled = !valid;
  }
  function sync() {
    let val = Math.round(100 * openings[targets()[0] ?? 0].pos);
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
      const pm = new T.PMREMGenerator(renderer),
        room = new RoomEnvironment();
      env = pm.fromScene(room);
      world.environment = env.texture;
      world.environmentIntensity = part ? 1 : 0.36;
      room.dispose();
      pm.dispose();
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
    goalYaw = part ? (cut ? 0.65 : 0.24) : 0.86;
    goalPitch = plan ? 1.569 : part ? 0.2 : 0.052;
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
    if (alpha < 1 && !part) {
      obj.material.envMap = reflection;
      obj.material.envMapIntensity = 1.6;
      obj.material.metalness = 0.53;
      obj.material.roughness = 0.1;
    }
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

  const garden =
    renderer && !part
      ? new T.TextureLoader().load("garden.webp", () => {
          reflection.needsUpdate = true;
          dirty = true;
        })
      : null;
  const reflection = garden?.clone();
  if (reflection) {
    reflection.mapping = T.EquirectangularReflectionMapping;
    reflection.colorSpace = T.SRGBColorSpace;
  }
  if (garden) {
    garden.colorSpace = T.SRGBColorSpace;
    garden.anisotropy = 4;
  }
  const contact = document.createElement("canvas");
  contact.width = contact.height = 128;
  const pen = contact.getContext("2d"),
    gradient = pen.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "#261602b0");
  gradient.addColorStop(0.64, "#26160255");
  gradient.addColorStop(1, "#26160200");
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, 128, 128);
  const shadowTex = new T.CanvasTexture(contact);
  const grain = document.createElement("canvas");
  grain.width = 512;
  grain.height = 128;
  const ctx = grain.getContext("2d");
  ctx.fillStyle = "#efd9bf";
  ctx.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = i % 2 ? "#72351124" : "#ffffff35";
    ctx.fillRect(
      Math.random() * 580 - 110,
      Math.random() * 128,
      Math.random() * 180,
      0.6,
    );
  }
  const oak = new T.CanvasTexture(grain);
  oak.colorSpace = T.SRGBColorSpace;
  oak.anisotropy = 4;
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
    const timber = wood ? "#373e40" : "#97582d",
      depth = building === 1 ? 4.2 : 4.7;
    box(root, 7, 0.14, depth + 1, 0, -0.12, 0, "#665044", 0.04);
    for (let i = 0; i < 32; i++)
      box(
        root,
        0.21,
        0.08,
        depth + 0.96,
        (i - 15.5) * 0.216,
        -0.04,
        0,
        wood ? "#777270" : i % 3 ? "#d9af88" : "#dfb78f",
      ).material.map = oak;
    for (let x of [-3, 0, 3])
      for (let s of [-1, 1])
        box(root, 0.17, 3.25, 0.17, x, 1.62, (s * depth) / 2, timber, 0.02);

    const graphite = "#343639";
    for (const x of [-3, 3])
      for (const z of [-depth / 2, depth / 2]) {
        box(root, 0.31, 3.28, 0.31, x, 1.64, z, graphite, 0.015);
        for (let n = 0; n < 22; n++)
          box(
            root,
            0.34,
            0.142,
            0.34,
            x,
            0.074 + n * 0.147,
            z,
            wood ? graphite : "#d69358",
            0.004,
          ).material.map = oak;
      }
    if (!plan) {
      for (const [w, x, z, r] of [
        [6, 0, -depth / 2 - 0.2, 0],
        [6, 0, depth / 2 + 0.2, Math.PI],
        [depth, -3.2, 0, Math.PI / 2],
        [depth, 3.2, 0, -Math.PI / 2],
      ]) {
        const pane = new T.Mesh(
          new T.PlaneGeometry(w + 0.4, 3.22),
          new T.MeshBasicMaterial({ map: garden, color: 0xbdb9a0 }),
        );
        pane.position.set(x, 1.6, z);
        pane.rotation.y = r;
        root.add(pane);
      }
      for (let n = 0; n < 24; n++)
        box(
          root,
          6.6,
          0.04,
          (depth + 0.5) / 24 - 0.005,
          0,
          3.224,
          ((n - 11.5) * (depth + 0.5)) / 24,
          "#b17743",
        ).material.map = oak;
      box(root, 6.82, 0.05, depth + 0.78, 0, 3.4, 0, "#202326");
    }
    const shade = new T.Mesh(
      new T.PlaneGeometry(7.7, depth + 1.6),
      new T.ShadowMaterial({ opacity: 0.18 }),
    );
    shade.rotation.x = -Math.PI / 2;
    shade.position.y = -0.2;
    shade.receiveShadow = true;
    root.add(shade);
    if (!plan) {
      box(root, 6.65, 0.16, depth + 0.65, 0, 3.32, 0, timber, 0.03);
      if (building === 2) {
        const roof = mesh(
          root,
          new T.ConeGeometry(1, 0.78, 4),
          0,
          3.8,
          0,
          "#344042",
        );
        roof.geometry.rotateY(Math.PI / 4);
        roof.scale.set(4.82, 1, (depth + 0.8) / Math.SQRT2);
      } else if (building === 1) {
        for (let s of [-1, 1])
          box(
            root,
            3.65,
            0.16,
            depth + 0.8,
            s * 1.72,
            3.93,
            0,
            "#43494a",
          ).rotation.z = -s * 0.32;
      } else box(root, 6.85, 0.13, depth + 0.8, 0, 3.46, 0, "#333b40", 0.04);
    }

    for (const [x, y, z, w, d] of [
      [0, -0.196, 0, 10, depth + 4],
      [-1.22, 0.004, 0.52, 3.8, 3.3],
      [1.18, 0.004, -1.18, 4, 1.9],
    ]) {
      const patch = new T.Mesh(
        new T.PlaneGeometry(w, d),
        new T.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
        }),
      );
      patch.position.set(x, y, z);
      patch.rotation.x = -Math.PI / 2;
      root.add(patch);
    }
    const iron = "#292422",
      linen = "#e0c9ab";
    const table = group3(root, -1.22, 0, 0.52);
    cylinder(table, 0.83, 0.075, 0, 0.79, 0, "#c18a51").rotation.z = 0;
    for (let i = 0; i < 4; i++) {
      let a = (i * Math.PI) / 2 + 0.45;
      const chair = group3(table, 1.04 * Math.sin(a), 0, 1.04 * Math.cos(a));
      chair.rotation.y = a;
      for (const x of [-0.235, 0.235])
        for (const z of [-0.2, 0.2]) {
          box(chair, 0.032, 0.48, 0.032, x, 0.24, z, iron).rotation.z =
            x * 0.33;
        }
      box(chair, 0.57, 0.105, 0.52, 0, 0.49, 0, linen, 0.048);
      box(
        chair,
        0.595,
        0.39,
        0.095,
        0,
        0.72,
        0.23,
        "#aa815c",
        0.045,
      ).rotation.x = 0.12;
      for (let j = -9; j <= 9; j++)
        box(
          chair,
          0.012,
          0.33,
          0.018,
          j * 0.029,
          0.72,
          0.282,
          "#714c31",
        ).rotation.x = 0.12;
      box(
        table,
        0.045,
        0.77,
        0.045,
        0.48 * Math.cos(a),
        0.38,
        0.48 * Math.sin(a),
        iron,
      );
    }
    const sofa = group3(root, 1.18, 0, -1.18);
    box(sofa, 2.84, 0.17, 1.04, 0, 0.26, 0, "#67442c", 0.045);
    for (let x of [-1.34, 1.34]) {
      box(sofa, 0.16, 0.51, 1.02, x, 0.49, 0, "#b39172", 0.065);
      for (let z of [-0.38, 0.38])
        box(sofa, 0.06, 0.22, 0.06, x, 0.11, z, iron);
    }
    for (let x of [-0.84, 0, 0.84]) {
      box(sofa, 0.837, 0.2, 0.9, x, 0.43, 0.045, linen, 0.085);
      box(sofa, 0.832, 0.65, 0.23, x, 0.78, -0.356, linen, 0.11).rotation.x =
        -0.16;
    }
    for (let x of [-1, 1])
      box(sofa, 0.42, 0.45, 0.16, x, 0.74, -0.08, "#8a7656", 0.078).rotation.z =
        x * 0.23;
    cylinder(table, 0.13, 0.24, 0, 0.94, 0, "#617133").rotation.z = 0;
    for (let i = 0; i < 23; i++) {
      let a = i * 2.4,
        r = Math.sqrt(i) * 0.055;
      mesh(
        table,
        new T.IcosahedronGeometry(0.088, 1),
        r * Math.sin(a),
        1.27 - r * 0.6,
        r * Math.cos(a),
        i % 4 ? "#fff0c1" : "#71833b",
      );
    }
    for (let x of [-2.56, 2.56]) {
      cylinder(root, 0.24, 0.55, x, 0.29, -1.84, "#60564b").rotation.z = 0;
      for (let j = 0; j < 20; j++) {
        let a = j * 2.4;
        let leaf = mesh(
          root,
          new T.SphereGeometry(1, 8, 6),
          x + 0.19 * Math.sin(a),
          0.81 + 0.022 * j,
          -1.84 + 0.19 * Math.cos(a),
          ["#4a6026", "#718739", "#364b1b"][j % 3],
        );
        leaf.scale.set(0.095, 0.46, 0.046);
        leaf.rotation.order = "YXZ";
        leaf.rotation.y = a;
        leaf.rotation.x = 0.92 - j * 0.04;
      }
    }
    for (const i of active()) {
      const s = side(i),
        w = s === 1 || s === 2 ? depth : 3;
      const parent = group3(
        root,
        ...[
          [-1.5, 0, depth / 2 + 0.12],
          [1.5, 0, depth / 2 + 0.12],
          [3.12, 0, 0],
          [-3.12, 0, 0],
          [-1.5, 0, -depth / 2 - 0.12],
          [1.5, 0, -depth / 2 - 0.12],
        ][i],
      );
      parent.rotation.y = [0, Math.PI / 2, -Math.PI / 2, Math.PI][s];
      shutter(i, parent, w - 0.08);
      const zone = box(parent, w - 0.08, 2.52, 0.012, 0, 1.26, 0, 0);
      zone.visible = false;
      zone.userData.index = i;
      picked.push(zone);
      if (plan || selected === i) {
        const b = box(
          parent,
          w - 0.08,
          0.09,
          0.19,
          0,
          3.29,
          0,
          selected === i ? "#dd7838" : "#103d40",
        );
        b.userData.index = i;
        picked.push(b);
      }
    }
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
                '<g data-action="pick' +
                i +
                '" transform="translate(' +
                ["55 260", "205 260", "348 50", "32 50", "55 34", "205 34"][i] +
                ')"><rect width="' +
                (side(i) % 3 ? 20 : 140) +
                '" height="' +
                (side(i) % 3 ? 200 : 20) +
                '" fill="' +
                (selected === i ? "#b87343" : type ? "#354445" : "#9dcad3") +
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
    const dist =
      ((part ? 6.7 : plan ? 24 : [19.4, 23.5, 21.6][building]) *
        Math.max(
          1,
          (part ? 1.12 : [1.88, 1.68, 1.76][building]) / camera.aspect,
        )) /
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
          : [1.61, 2.0, 1.85][building],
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
        targets().forEach((i) => (openings[i].pos = a === "up" ? 1 : 0));
        sync();
        dirty = true;
        return;
      }
      dir = a === "up" ? 1 : a === "down" ? -1 : 0;
      sync();
      return;
    }
    if (a === "spin") {
      if (plan) {
        plan = false;
        reset();
        change();
      }
      goalYaw = yaw + Math.PI * 2;
      dirty = true;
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
    if (a.startsWith("type")) {
      type = n;
      if (type) frame = 0;
    }
    if (a.startsWith("building")) {
      building = n;
      shape = n === 2 ? 3 : 2;
      selected = -1;
    }
    if (a.startsWith("pick")) selected = n;
    if (a === "all") selected = -1;
    if (["reset", "plan", "3d"].includes(a)) {
      plan = a === "plan";
      reset();
    }
    change();
  };
  if (full)
    $("#options").onclick = (e) => {
      const a = e.target.dataset.action;
      if (a?.startsWith("tone")) {
        tone = Number(a.slice(-1));
        change();
      }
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
      targets().forEach((i) => (openings[i].pos = t.value / 100));
      sync();
      dirty = true;
    }
    if (f) {
      t.value = t.value.replace(f[1] === "n" ? /\D/g : /[^\d.,]/g, "");
      openings[f[0]][f[1]] = t.value;
      summary();
    }
  });
  let drag;
  view.onpointerdown = (e) => {
    if (e.target.tagName === "CANVAS") {
      drag = [e.clientX, e.clientY, false];
      view.setPointerCapture(e.pointerId);
    }
  };
  view.onpointermove = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag[0],
      dy = e.clientY - drag[1];
    if (!drag[2] && Math.hypot(dx, dy) < 4) return;
    goalYaw -= dx * 0.012;
    if (!plan) goalPitch = T.MathUtils.clamp(goalPitch + dy * 0.01, -0.2, 1.5);
    drag = [e.clientX, e.clientY, true];
    dirty = true;
  };
  view.onpointercancel = () => (drag = null);
  view.onpointerup = (e) => {
    if (drag && !drag[2] && !part) {
      const r = view.getBoundingClientRect(),
        ray = new T.Raycaster();
      ray.setFromCamera(
        {
          x: (2 * (e.clientX - r.left)) / r.width - 1,
          y: 1 - (2 * (e.clientY - r.top)) / r.height,
        },
        camera,
      );
      const hit = ray.intersectObjects(picked)[0];
      if (hit) {
        selected = hit.object.userData.index;
        change();
      }
    }
    drag = null;
  };
  new ResizeObserver(() => {
    camera.aspect = view.clientWidth / view.clientHeight;
    camera.updateProjectionMatrix();
    renderer?.setSize(view.clientWidth, view.clientHeight, false);
    dirty = true;
  }).observe(view);
  let last = 0,
    running = false;
  function tick(t) {
    if (!running) return;
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    if (dir) {
      let moving = false;
      for (const i of targets()) {
        let o = openings[i];
        o.pos = T.MathUtils.clamp(o.pos + dir * dt * 0.29, 0, 1);
        if (o.pos > 0 && o.pos < 1) moving = true;
      }
      if (!moving) dir = 0;
      dirty = true;
      sync();
    }
    if (dirty) {
      const f = reduced
        ? 1
        : Math.min(0.23, (dt * 1.7) / Math.max(0.001, Math.abs(goalYaw - yaw)));
      yaw += (goalYaw - yaw) * f;
      pitch += (goalPitch - pitch) * f;
      dirty = Math.abs(yaw - goalYaw) + Math.abs(pitch - goalPitch) > 0.001;
      draw();
    }
    requestAnimationFrame(tick);
  }
  change();
  if (full && location.hash === "#options")
    requestAnimationFrame(() => $("#options").scrollIntoView());
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) {
      running = true;
      requestAnimationFrame(tick);
    } else if (!e.isIntersecting) running = false;
  }).observe(view);
  addEventListener("pagehide", (e) => {
    if (!e.persisted) {
      running = false;
      dispose();
      renderer?.dispose();
      reflection?.dispose();
      garden?.dispose();
      oak.dispose();
      shadowTex.dispose();
      env?.dispose();
    }
  });
}
