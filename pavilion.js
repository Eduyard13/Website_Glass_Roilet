import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
const path = "v3.1/";
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const colour = ["#303437", "#f3eee1", "#5b3826", "#969b9e", "#cbb8a3"];
function fabric() {
  const data = new Uint8Array(128 * 128 * 4);
  for (let i = 0; i < 128 * 128; i++) {
    const c = 185 + (i % 2) * 24 + ((i >> 7) % 2) * 23 + Math.random() * 22;
    data.set([c, c, c, 255], 4 * i);
  }
  const t = new T.DataTexture(data, 128, 128);
  t.repeat.set(5, 5);
  t.generateMipmaps = true;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.needsUpdate = true;
  return t;
}
function free(obj) {
  obj.removeFromParent();
  obj.traverse((o) => {
    if (o.material?.map?.isCanvasTexture) o.material.map.dispose();
    o.geometry?.dispose();
    o.material?.dispose();
    if (o.isInstancedMesh) o.dispose();
  });
}
export function pavilion(world, renderer, sun, view, invalidate, fail) {
  const mobile = matchMedia("(max-width:850px)").matches;
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 0.91;
  const quality = Math.min(devicePixelRatio, mobile ? 1.35 : 1.55);
  renderer.setPixelRatio(quality);
  renderer.shadowMap.autoUpdate = false;
  sun.color.set("#fffbf6");
  sun.intensity = 2.32;
  sun.position.set(6, 5, 4);
  sun.shadow.mapSize.setScalar(mobile ? 1024 : 2048);
  Object.assign(sun.shadow.camera, {
    left: -5.5,
    right: 5.5,
    top: 5.5,
    bottom: -5.5,
    near: 0.5,
    far: 22,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.radius = 3;
  const sky = new T.HemisphereLight(0xf3f7ff, 0xd4e1f4, 0.56);
  world.add(sky);
  const weave = fabric(),
    textures = [weave],
    trees = [],
    roof = [],
    timbers = [];
  let house,
    garden,
    ground,
    dead = false,
    current = -1,
    state,
    curtains = new T.Group(),
    list = [],
    lastKey = "";
  world.add(curtains);
  const loading = document.createElement("div");
  loading.className = "progress";
  loading.role = "status";
  loading.textContent = "Загружаем 3D-модель…";
  view.append(loading);
  const textureLoader = new T.TextureLoader();
  function refresh() {
    renderer.shadowMap.needsUpdate = true;
    invalidate();
  }
  const viewport = new T.Vector2();
  function fade(s) {
    s.uniforms.viewport = { value: viewport };
    s.fragmentShader =
      "uniform vec2 viewport;\n" +
      s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
 vec2 edge=abs(gl_FragCoord.xy/viewport-.5)*2.;
 diffuseColor.a*=1.-smoothstep(.72,.997,max(edge.x,edge.y));
 #include <opaque_fragment>`,
      );
  }
  function prepare(obj, land) {
    obj.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = !land || o.material.name === "bark";
      o.receiveShadow = true;
      o.frustumCulled = true;
      if (
        land &&
        ["lime", "pine", "olive", "green"].includes(o.material.name)
      ) {
        const old = o.material;
        o.material = new T.MeshLambertMaterial({
          color: old.color,
          side: T.DoubleSide,
        });
        old.dispose();
      }
      const mat = o.material;
      if (land) {
        mat.forceSinglePass = true;
        o.renderOrder = -5;
        mat.transparent = true;
        mat.alphaTest = 0.09;
        mat.onBeforeCompile = fade;
      }
      if (mat.name === "iron") {
        mat.metalness = 0.23;
        mat.roughness = 0.52;
      }
      if (["oak", "deck", "cedar", "coffee"].includes(mat.name)) {
        mat.map = textures[1];
        mat.bumpMap = mat.map;
        mat.bumpScale = 0.003;
        if (
          mat.name === "cedar" ||
          (mat.name === "oak" && o.name.startsWith("roof"))
        )
          timbers.push([mat, mat.color.clone()]);
      }
      if (["canvas", "linen", "moss", "rust", "rope"].includes(mat.name)) {
        mat.map = weave;
        mat.bumpMap = weave;
        mat.bumpScale = 0.002;
      }
      if (mat.name === "lamp") mat.emissive.set(0xffe6ac);
      if (o.name.startsWith("roof")) roof.push(o);
      if (o.name.startsWith("tree")) trees.push([o, Number(o.name[4])]);
    });
    world.add(obj);
  }
  function contact(id) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    function oval(x, z, w, d, a) {
      ctx.save();
      ctx.translate(((x + 3.33) / 6.66) * 512, ((z + 2.7) / 5.4) * 512);
      ctx.scale(w * 77, d * 95);
      const g = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1);
      g.addColorStop(0, "rgba(32,18,8," + a + ")");
      g.addColorStop(1, "rgba(30,18,6,0)");
      ctx.fillStyle = g;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    for (let x of [-2.9, 2.9])
      for (let z of [-2.3, 2.3]) oval(x, z, 0.51, 0.51, 0.78);
    if (id === 0) {
      oval(1.14, -1.4, 2.14, 0.86, 0.92);
      oval(-1.37, 0.54, 1.6, 1.49, 0.6);
      oval(1.12, -0.2, 0.72, 0.72, 0.65);
      oval(1.94, 0.77, 0.56, 0.6, 0.61);
      oval(-2.35, -1.68, 0.54, 0.51, 0.9);
    }
    if (id === 1) {
      oval(-0.52, -1.37, 2, 0.81, 0.92);
      oval(-0.46, -0.13, 0.77, 0.73, 0.68);
      oval(1.86, 0.27, 0.87, 1.35, 0.86);
      oval(-1.68, 0.74, 0.56, 0.57, 0.6);
    }
    if (id === 2) {
      oval(0, 0, 1.75, 1.75, 0.71);
      for (let x of [-2.35, 2.35])
        for (let z of [-1.7, 1.82]) oval(x, z, 0.52, 0.52, 0.85);
    }
    const map = new T.CanvasTexture(c);
    const shadow = new T.Mesh(
      new T.PlaneGeometry(6.66, 5.4),
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    shadow.addEventListener("removed", () => map.dispose());
    shadow.position.y = 0.022;
    shadow.rotation.x = -Math.PI / 2;
    shadow.renderOrder = -1;
    house.add(shadow);
  }
  const ready = Promise.all([
    textureLoader.loadAsync(path + "oak.webp"),
    textureLoader.loadAsync(path + "lawn.webp"),
    new HDRLoader().loadAsync(path + "day.hdr"),
    loader.loadAsync(path + "garden.glb"),
  ]).then(([oak, lawn, hdr, land]) => {
    textures.push(oak, lawn, hdr);
    if (dead) {
      textures.forEach((t) => t.dispose());
      free(land.scene);
      return;
    }
    for (const t of [weave, oak, lawn]) {
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.anisotropy = 4;
      if (t !== weave) {
        t.colorSpace = T.SRGBColorSpace;
        t.flipY = false;
      }
    }
    hdr.mapping = T.EquirectangularReflectionMapping;
    world.environment = hdr;
    world.environmentIntensity = 0.48;
    prepare(land.scene, true);
    garden = land.scene;
    lawn.repeat.set(4, 4);
    const mat = new T.MeshStandardMaterial({
      map: lawn,
      roughness: 0.96,
      transparent: true,
      depthWrite: false,
    });
    // Fade the edge of the lawn into the sage backdrop, keeping the deck grounded.
    mat.onBeforeCompile = (s) => {
      fade(s);
      s.fragmentShader = s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
 vec2 p=abs(vMapUv-vec2(2.0))*4.5;
 float d=length(max(p-vec2(3.12,2.50),vec2(0.)));
 outgoingLight*=mix(.24,1.,smoothstep(.0,.54,d));
 diffuseColor.a*=1.-smoothstep(.45,3.8,d);
 #include <opaque_fragment>`,
      );
    };
    ground = new T.Mesh(new T.PlaneGeometry(18, 18), mat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.268;
    ground.receiveShadow = true;
    ground.renderOrder = -10;
    world.add(ground);
  });
  async function load(id) {
    current = id;
    loading.hidden = false;
    view.removeAttribute("data-ready");
    try {
      const [, gltf] = await Promise.all([
        ready,
        loader.loadAsync(path + "house" + id + ".glb"),
      ]);
      if (dead || current !== id) {
        free(gltf.scene);
        return;
      }
      if (house) free(house);
      timbers.length = roof.length = 0;
      house = gltf.scene;
      curtains.visible = true;
      prepare(house, false);
      contact(id);
      apply();
      refresh();
      loading.hidden = true;
      view.dataset.ready = id;
    } catch (e) {
      if (!dead) {
        console.error(e);
        fail();
      }
    }
  }
  function apply() {
    roof.forEach((o) => (o.visible = !state.plan));
    timbers.forEach(([m, base]) => {
      if (state.wood) m.color.set("#595b60");
      else m.color.copy(base);
    });
  }
  function buildCurtains() {
    free(curtains);
    curtains = new T.Group();
    world.add(curtains);
    curtains.visible = !!house;
    list = [];
    const { frame, type, tone, active } = state;
    for (let i of active) {
      const parent = new T.Group();
      curtains.add(parent);
      parent.position.set(
        ...[
          [-1.45, 0, 2.304],
          [1.45, 0, 2.304],
          [2.904, 0, 0],
          [-2.904, 0, 0],
          [-1.45, 0, -2.304],
          [1.45, 0, -2.304],
        ][i],
      );
      parent.rotation.y = [0, 0, Math.PI / 2, -Math.PI / 2, Math.PI, Math.PI][
        i
      ];
      const w = i === 2 || i === 3 ? 4.34 : 2.726;
      if (i !== 2 && i !== 3) parent.position.x += i % 2 ? -0.038 : 0.038;
      const profile = new T.MeshStandardMaterial({
        color: colour[frame],
        metalness: 0.61,
        roughness: 0.35,
      });
      function beam(x, y, z, W, H, D, material = profile) {
        const o = new T.Mesh(new T.BoxGeometry(W, H, D), material);
        o.position.set(x, y, z);
        parent.add(o);
        o.receiveShadow = true;
        return o;
      }
      const trim = new T.MeshStandardMaterial({
        color: "#989890",
        metalness: 0.73,
        roughness: 0.27,
      });
      const mark = new T.MeshStandardMaterial({
        color: state.selected === i ? "#d18a48" : colour[frame],
        metalness: 0.4,
      });
      beam(0, 2.592, 0, w, 0.202, 0.221, mark);
      beam(0, 2.503, 0.111, w, 0.009, 0.006, trim);
      for (let s of [-1, 1]) {
        beam(s * (w / 2 - 0.022), 1.25, 0, 0.045, 2.5, 0.072);
        beam(s * (w / 2 - 0.039), 1.25, 0.04, 0.008, 2.5, 0.008, trim);
      }
      const bar = beam(0, 0, 0, w - 0.076, 0.052, 0.041, mark);
      const panel = new T.MeshStandardMaterial(
        type
          ? {
              color: "#50585e",
              side: T.DoubleSide,
              roughness: 0.48,
              metalness: 0.27,
              emissive: "#30363a",
            }
          : {
              color: ["#a3cee0", "#b56b38", "#505567"][tone],
              metalness: 0.43,
              roughness: 0.095,
              envMapIntensity: 2,
              transparent: true,
              opacity: [0.32, 0.62, 0.65][tone],
              depthWrite: false,
              side: T.DoubleSide,
            },
      );
      if (!type) {
        panel.onBeforeCompile = (shader) => {
          shader.uniforms.skyReflection = { value: textures[3] || null };
          shader.fragmentShader =
            "uniform sampler2D skyReflection;\n" +
            shader.fragmentShader.replace(
              "#include <opaque_fragment>",
              `
 vec3 ray=reflect(-normalize(vViewPosition),normal);
 vec3 dir=inverseTransformDirection(ray,viewMatrix);
 dir.y+=.095+.022*(vViewPosition.y);
 vec3 daylight=texture2D(skyReflection,equirectUv(normalize(dir))).rgb;
 float fresnel=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
 outgoingLight=outgoingLight*.37+min(daylight,vec3(2.))*vec3(.39,.42,.45);
 diffuseColor.a+=.14*fresnel;
 #include <opaque_fragment>`,
            );
        };
      }
      panel.forceSinglePass = true;
      const count = type ? 44 : 18,
        step = 2.45 / count;
      function batch(g, m) {
        const obj = new T.InstancedMesh(g, m, count);
        obj.frustumCulled = false;
        obj.instanceMatrix.setUsage(T.DynamicDrawUsage);
        obj.receiveShadow = true;
        parent.add(obj);
        return obj;
      }
      const panels = batch(new T.PlaneGeometry(w - 0.08, step + 0.0007), panel);
      const joins = batch(
        new T.BoxGeometry(w - 0.08, type ? 0.006 : 0.016, 0.018),
        type ? profile : trim,
      );
      const zone = beam(0, 1.25, 0, w, 2.5, 0.005);
      zone.visible = false;
      for (const o of parent.children) {
        o.userData.index = i;
        state.picked.push(o);
      }
      const mat = new T.Matrix4();
      let prev = -1;
      list.push({
        parent,
        panels,
        update(o, angle) {
          panels.renderOrder = Math.cos(angle - parent.rotation.y) > 0 ? 2 : 1;
          if (o === prev) return;
          prev = o;
          const y = 0.026 + 2.436 * o;
          bar.position.y = y;
          // Constant pitch. The final slat travels into the opaque headbox.
          let j = 0;
          for (; j < count && y + 0.026 + j * step < 2.492; j++) {
            panels.setMatrixAt(
              j,
              mat.makeTranslation(0, y + 0.026 + (j + 0.5) * step, 0),
            );
            joins.setMatrixAt(
              j,
              mat.makeTranslation(0, y + 0.026 + j * step, 0),
            );
          }
          panels.count = joins.count = j;
          panels.instanceMatrix.needsUpdate =
            joins.instanceMatrix.needsUpdate = true;
        },
        i,
      });
    }
  }
  return {
    update(next) {
      const key = JSON.stringify([
        next.type,
        next.tone,
        next.frame,
        next.active,
        next.selected,
      ]);
      if (state?.plan !== next.plan || state.wood !== next.wood) refresh();
      state = next;
      if (next.building !== current) load(next.building);
      if (key !== lastKey) {
        buildCurtains();
        lastKey = key;
      } else list.forEach(({ parent }) => next.picked.push(...parent.children));
      apply();
    },
    draw(yaw, moving) {
      const ratio = moving ? Math.min(quality, mobile ? 0.86 : 0.72) : quality;
      if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
      renderer.getDrawingBufferSize(viewport);
      if (!house) return;
      for (let [o, i] of trees) {
        const v = [
          [-4.2, -4.55],
          [1.05, -6.14],
          [-5.41, 0.84],
        ][i];
        const angle = v[0] * Math.sin(yaw) + v[1] * Math.cos(yaw);
        o.visible = !state.plan && angle < -0.95;
        o.material.opacity = T.MathUtils.smoothstep(-angle, 0.95, 2.4);
      }
      list.forEach((item) => item.update(state.openings[item.i].pos, yaw));
    },
    dispose() {
      dead = true;
      [house, garden, ground, curtains].forEach((o) => o && free(o));
      textures.forEach((t) => t.dispose());
      loading.remove();
    },
  };
}
