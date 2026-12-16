// Geometry in metres. Bake static pieces per material to keep runtime draw calls low.
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  mergeGeometries,
  mergeVertices,
} from "three/addons/utils/BufferGeometryUtils.js";
import { Document, NodeIO } from "@gltf-transform/core";
import { EXTMeshoptCompression } from "@gltf-transform/extensions";
import { MeshoptEncoder } from "meshoptimizer";
await MeshoptEncoder.ready;
const V = T.Vector3,
  pi = Math.PI;
let seed = 123,
  rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const palette = {
  oak: "#e6ceba",
  deck: "#ffebdb",
  cedar: "#c4a797",
  coffee: "#987359",
  iron: "#424649",
  flash: "#494d4d",
  charcoal: "#323336",
  glass: "#36515a",
  wall: "#c8c0aa",
  canvas: "#cfb799",
  linen: "#b3a28b",
  moss: "#727558",
  rust: "#ae6846",
  rope: "#b19169",
  stone: "#b5ad99",
  ceramic: "#dedac5",
  soil: "#352619",
  gold: "#ae8554",
  green: "#324523",
  olive: "#52682a",
  lime: "#7f903a",
  pine: "#213523",
  twig: "#594638",
  petal: "#fff2d5",
  bark: "#70583f",
  rock: "#89857a",
  lamp: "#fff1d2",
};
let batches = new Map(),
  layer = "",
  matrix = new T.Matrix4();
function put(g, m, x, y, z, rx = 0, ry = 0, rz = 0) {
  const k = layer + "_" + m;
  if (!batches.has(k)) batches.set(k, []);
  const uv = g.attributes.uv;
  if (uv) {
    let off = rand();
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) + off);
  }
  g.rotateX(rx).rotateZ(rz).rotateY(ry).translate(x, y, z).applyMatrix4(matrix);
  batches.get(k).push(g.index ? g.toNonIndexed() : g);
}
function at(x, z, a, fn) {
  const prev = matrix;
  matrix = prev
    .clone()
    .multiply(new T.Matrix4().makeRotationY(a).setPosition(x, 0, z));
  fn();
  matrix = prev;
}
function box(m, x, y, z, w, h, d, r = 0, rx = 0, ry = 0, rz = 0) {
  const g = r
    ? new RoundedBoxGeometry(w, h, d, 1, r)
    : new T.BoxGeometry(w, h, d);
  if (["deck", "oak", "cedar", "coffee"].includes(m)) {
    const uv = g.attributes.uv,
      off = rand(),
      axis = w > d && w > h ? "getX" : d > h ? "getZ" : "getY";
    for (let i = 0; i < uv.count; i++) {
      const p = g.attributes.position;
      uv.setXY(
        i,
        off +
          (axis === "getX"
            ? p.getY(i) + p.getZ(i)
            : p.getX(i) + (axis === "getZ" ? p.getY(i) : p.getZ(i))) *
            0.47,
        p[axis](i) * 0.32,
      );
    }
  }
  put(g, m, x, y, z, rx, ry, rz);
}
function cyl(m, x, y, z, r, h, bot = r, n = 20) {
  put(new T.CylinderGeometry(r, bot, h, n), m, x, y, z);
}
function rod(m, a, b, r, r2 = r, n = 7) {
  const A = new V(...a),
    B = new V(...b),
    dir = B.clone().sub(A),
    mid = A.add(B).multiplyScalar(0.5);
  const g = new T.CylinderGeometry(r2, r, dir.length(), n);
  g.applyQuaternion(
    new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), dir.normalize()),
  );
  put(g, m, ...mid.toArray());
}
function pot(m, x, y, z, s) {
  put(
    new T.LatheGeometry(
      [
        [0, 0],
        [0.65, 0],
        [0.74, 0.07],
        [0.96, 1.42],
        [1, 1.45],
        [1, 1.52],
        [0.89, 1.52],
        [0.86, 1.37],
      ].map(([u, v]) => new T.Vector2(u * s, v * s)),
      24,
    ),
    m,
    x,
    y,
    z,
  );
  cyl("soil", x, y + s * 1.39, z, s * 0.92, 0.012);
}
function leaf(m, x, y, z, w, l, a, tilt) {
  const g = new T.BufferGeometry();
  g.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      [
        0,
        0,
        0,
        -w,
        l * 0.46,
        0,
        0,
        l * 0.54,
        w * 0.63,
        w,
        l * 0.42,
        0,
        0,
        l,
        -w,
      ],
      3,
    ),
  );
  g.setAttribute(
    "uv",
    new T.Float32BufferAttribute([0, 0, 0, 0.4, 0.5, 0.5, 1, 0.4, 0.5, 1], 2),
  );
  g.setIndex(
    layer.startsWith("tree")
      ? [0, 3, 1, 1, 3, 4]
      : [0, 2, 1, 2, 4, 1, 0, 3, 2, 2, 3, 4],
  );
  g.computeVertexNormals();
  put(g, m, x, y, z, tilt, a);
}
function plant(x, z, s, y = 0) {
  pot("stone", x, y, z, s);
  for (let i = 0; i < 55; i++) {
    let t = rand();
    leaf(
      ["olive", "green", "pine"][i % 3],
      x,
      y + s * 1.42,
      z,
      s * (0.13 + rand() * 0.16),
      s * (1.9 + rand() * 1.7),
      i * 2.4,
      0.15 + t * 1.14,
    );
  }
}
function flowers(x, y, z) {
  pot("moss", x, y, z, 0.105);
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4,
      r = Math.sqrt(i) * 0.041,
      X = x + r * Math.cos(a),
      Z = z + r * Math.sin(a),
      Y = y + 0.43 - r * 0.75 + rand() * 0.045;
    rod("green", [x, y + 0.14, z], [X, Y, Z], 0.004);
    leaf("green", X, Y - 0.08, Z, 0.04, 0.14, a, 0.9);
    for (let j = 0; j < 7; j++)
      put(
        new T.IcosahedronGeometry(0.032),
        "petal",
        X + 0.038 * Math.cos(j),
        Y + rand() * 0.04,
        Z + 0.038 * Math.sin(j),
      );
  }
}
function cushion(m, x, y, z, w, h, d, a = 0, tilt = 0) {
  const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.38),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const X = p.getX(i),
      Y = p.getY(i),
      Z = p.getZ(i);
    const puff = 1 - (4 * X * X) / w / w;
    p.setY(i, Y * (1 + 0.11 * puff * (1 - (4 * Z * Z) / d / d)));
    p.setZ(
      i,
      Z *
        (1 +
          0.19 * puff * (1 - (4 * Y * Y) / h / h) +
          0.024 * Math.sin(X * 38 + Y * 12)),
    );
  }
  g.computeVertexNormals();
  put(g, m, x, y, z, a, 0, tilt);
}
function sofa(x, z, a, count) {
  at(x, z, a, () => {
    const w = count * 0.84;
    for (let i of [-1, 1])
      for (let j of [-1, 1])
        rod(
          "iron",
          [i * (w / 2 - 0.06), 0, j * 0.39],
          [i * (w / 2 - 0.09), 0.28, j * 0.36],
          0.021,
        );
    box("coffee", 0, 0.245, 0, w + 0.12, 0.105, 0.94, 0.024);
    box("coffee", 0, 0.55, -0.422, w + 0.1, 0.56, 0.07, 0.02, -0.14);
    for (let i = 0; i < count; i++) {
      const u = (i - (count - 1) / 2) * 0.84;
      cushion("canvas", u, 0.39, 0.04, 0.837, 0.195, 0.84);
      box("linen", u, 0.38, 0.462, 0.752, 0.006, 0.007);
      cushion("linen", u, 0.706, -0.244, 0.838, 0.6, 0.25, -0.21);
    }
    for (let s of [-1, 1]) {
      box("coffee", s * (w / 2 + 0.033), 0.51, 0.01, 0.067, 0.5, 0.83, 0.021);
      cushion("canvas", s * (w / 2 + 0.02), 0.78, 0, 0.14, 0.123, 0.87);
      cushion(
        s === 1 ? "rust" : "moss",
        s * (w / 2 - 0.31),
        0.694,
        0.01,
        0.436,
        0.436,
        0.179,
        -0.26,
        s * 0.24,
      );
    }
  });
}
function chair(x, z, a) {
  at(x, z, a, () => {
    for (let i of [-1, 1])
      for (let j of [-1, 1])
        rod(
          "iron",
          [i * 0.265, 0.01, j * 0.25],
          [i * 0.216, 0.46, j * 0.181],
          0.012,
          0.02,
        );
    box("coffee", 0, 0.43, 0, 0.529, 0.045, 0.49, 0.018);
    cushion("canvas", 0, 0.486, 0, 0.51, 0.092, 0.464);
    let last;
    for (let j = 0; j <= 26; j++) {
      let t = (pi * j) / 26,
        X = 0.306 * Math.cos(t),
        Z = -0.302 * Math.sin(t) + 0.05,
        Y = 0.699 + 0.178 * Math.sin(t);
      let top = [X, Y, Z];
      if (last) rod("coffee", last, top, 0.017);
      rod("rope", [X * 0.82, 0.444, Z * 0.8], top, 0.012, 0.012, 5);
      last = top;
    }
  });
}
function dining(x, z, round) {
  at(x, z, 0, () => {
    if (round) {
      cyl("oak", 0, 0.754, 0, 0.84, 0.062, 0.84, 56);
      cyl("coffee", 0, 0.36, 0, 0.22, 0.71, 0.37, 40);
    } else {
      box("oak", 0, 0.767, 0, 1.94, 0.075, 0.94, 0.032);
      for (let i of [-1, 1])
        for (let j of [-1, 1])
          rod(
            "iron",
            [i * 0.84, 0, j * 0.382],
            [i * 0.69, 0.75, j * 0.29],
            0.026,
          );
    }
    flowers(0, 0.801, 0);
    for (let i = 0; i < 4; i++) {
      let a = (i * pi) / 2 + 0.56;
      if (round) chair(Math.sin(a) * 1.02, Math.cos(a) * 1.02, a + pi);
      else chair(i % 2 ? 0.54 : -0.54, i < 2 ? 0.728 : -0.728, i < 2 ? pi : 0);
      cyl(
        "ceramic",
        Math.sin(a) * 0.475,
        0.813,
        Math.cos(a) * 0.335,
        0.103,
        0.015,
        0.076,
      );
    }
  });
}
function coffeeTable(x, z) {
  at(x, z, 0, () => {
    cyl("coffee", 0, 0.36, 0, 0.55, 0.043, 0.55, 48);
    for (let j = 0; j < 3; j++) {
      const a = (j * 2 * pi) / 3;
      rod(
        "iron",
        [0.47 * Math.sin(a), 0, 0.47 * Math.cos(a)],
        [0.31 * Math.sin(a), 0.34, 0.31 * Math.cos(a)],
        0.015,
      );
    }
    box("canvas", 0.15, 0.402, 0.04, 0.27, 0.04, 0.2, 0, 0, 0.18);
    box("moss", 0.15, 0.43, 0.04, 0.25, 0.02, 0.18, 0, 0, -0.08);
    plant(-0.21, 0, 0.06, 0.385);
  });
}
function build(b) {
  const gazebo = b === 2,
    veranda = b === 1;
  for (let i = 0; i < 36; i++)
    box(
      i % 4 ? "deck" : "oak",
      0,
      -0.036,
      (i - 17.5) * 0.15,
      6.65,
      0.072,
      0.146,
      0.004,
    );
  box("coffee", 0, -0.143, 0, 6.648, 0.137, 5.398, 0.007);
  box("charcoal", 0, -0.239, 0, 6.42, 0.06, 5.15);
  for (let i of [-1, 1]) {
    box("deck", 0, -0.115, i * 2.712, 6.67, 0.185, 0.029, 0.006);
    box("deck", i * 3.34, -0.115, 0, 0.029, 0.185, 5.45, 0.006);
    for (let j of [-1, 1]) {
      const x = i * 2.9,
        z = j * 2.3;
      box("iron", x, 1.38, z, 0.245, 2.76, 0.245, 0.013);
      box("charcoal", x, 0.04, z, 0.252, 0.08, 0.252, 0.005);
      if (i !== j || gazebo) {
        box("cedar", x, 1.38, z, 0.28, 2.75, 0.28);
        for (let k = 0; k < 29; k++)
          box("oak", x, 0.047 + k * 0.094, z, 0.291, 0.089, 0.291, 0.004);
      }
    }
    box("iron", 0, 1.367, i * 2.3, 0.091, 2.734, 0.14, 0.005);
    box("cedar", 0, 2.72, i * 2.3, 5.76, 0.17, 0.22);
    box("cedar", 2.9 * i, 2.72, 0, 0.22, 0.17, 4.6);
  }
  layer = "roof";
  for (let i = 0; i < 24; i++)
    box("oak", (i - 11.5) * 0.27, 2.837, 0, 0.265, 0.085, 5.26);
  for (let i = -3; i <= 3; i++)
    box("cedar", i * 0.83, 2.77, 0, 0.084, 0.085, 4.61, 0.008);
  for (let i of [-1, 1])
    for (let j of [-1, 1]) {
      cyl("iron", 1.64 * i, 2.775, 1.58 * j, 0.079, 0.047);
      cyl("lamp", 1.64 * i, 2.748, 1.58 * j, 0.064, 0.012);
    }
  box("iron", 0, 2.948, 0, 6.5, 0.202, 5.305, 0.016);
  box("charcoal", 0, 3.056, 0, 6.522, 0.038, 5.33, 0.007);
  if (!gazebo)
    for (let i = -10; i <= 10; i++)
      box("flash", i * 0.3, 3.09, 0, 0.018, 0.036, 5.29);
  if (gazebo) {
    // Four hip planes with standing seams
    const corners = [
        [-3.26, 3.07, -2.66],
        [3.26, 3.07, -2.66],
        [3.26, 3.07, 2.66],
        [-3.26, 3.07, 2.66],
      ],
      peak = [0, 4.21, 0];
    for (let j = 0; j < 4; j++) {
      const A = corners[j],
        B = corners[(j + 1) % 4];
      const g = new T.BufferGeometry();
      g.setAttribute(
        "position",
        new T.Float32BufferAttribute([...A, ...peak, ...B], 3),
      );
      g.computeVertexNormals();
      put(g, "flash", 0, 0, 0);
      for (let k = 0; k < 16; k++)
        rod(
          "iron",
          A.map((v, i) => v + ((B[i] - v) * k) / 16),
          peak,
          k ? 0.011 : 0.032,
        );
    }
  }
  layer = "";
  if (veranda) {
    box("wall", 0, 2, -2.98, 7.2, 4, 0.83);
    for (let s of [-1, 1]) {
      box("iron", 0, 2.23, -2.98 + s * 0.421, 5.28, 3.14, 0.04);
      for (let i = -2; i <= 2; i++)
        box("glass", i * 1.04, 2.23, -2.98 + s * 0.445, 0.98, 3.01, 0.028);
      box("cedar", 0, 3.22, -2.98 + s * 0.49, 7.25, 0.25, 0.171);
    }
    for (let i of [-1, 1])
      for (let j = 0; j < 16; j++)
        box("cedar", i * (2.73 + j * 0.05), 2, -2.52, 0.038, 4, 0.089);
    box("iron", 0, 4.08, -2.98, 7.44, 0.17, 1.25, 0.01);
    box("wall", 0, 0.33, -2.5, 5.34, 0.66, 0.08);
    sofa(-0.52, -1.37, 0, 3);
    coffeeTable(-0.46, -0.13);
    sofa(1.86, 0.27, -pi / 2, 2);
    chair(-1.68, 0.74, 2.7);
    plant(2.42, -1.69, 0.29);
    plant(-2.41, -1.69, 0.35);
  } else if (gazebo) {
    dining(0, 0.05, true);
    for (let i of [-1, 1]) {
      plant(i * 2.33, -1.7, 0.3);
      plant(i * 2.36, 1.82, 0.2);
    }
    for (let i = -7; i <= 7; i++)
      box("cedar", i * 0.115, 1.34, -2.14, 0.06, 2.68, 0.11);
    rod("iron", [0, 2.8, 0], [0, 2, 0], 0.008);
    cyl("rope", 0, 1.94, 0, 0.155, 0.235, 0.336, 36);
  } else {
    for (let i = 0; i < 32; i++)
      box("cedar", 0.23 + i * 0.077, 1.32, -2.16, 0.041, 2.64, 0.075);
    sofa(1.11, -1.44, 0.015, 3);
    box("linen", 1.18, 0.007, -0.57, 2.77, 0.013, 2.49, 0.005);
    coffeeTable(1.12, -0.206);
    chair(1.94, 0.774, -2.64);
    dining(-1.37, 0.54, false);
    plant(-2.35, -1.68, 0.318);
    plant(2.48, 1.83, 0.154);
  }
}
async function save(name) {
  const doc = new Document(),
    scene = doc.createScene(),
    buf = doc.createBuffer();
  const acc = (a, t) =>
    doc.createAccessor().setType(t).setArray(a).setBuffer(buf);
  for (const [key, list] of batches) {
    const m = key.split("_")[1],
      geo = mergeVertices(mergeGeometries(list), 0.0001);
    const mat = doc
      .createMaterial(m)
      .setBaseColorFactor([...new T.Color(palette[m]).toArray(), 1])
      .setDoubleSided(true)
      .setMetallicFactor(
        ["iron", "charcoal", "flash", "gold", "glass"].includes(m) ? 0.58 : 0,
      )
      .setRoughnessFactor(
        m === "glass" ? 0.1 : ["iron", "flash"].includes(m) ? 0.36 : 0.77,
      );
    const prim = doc
      .createPrimitive()
      .setMaterial(mat)
      .setIndices(acc(geo.index.array, "SCALAR"));
    for (const [k, id] of [
      ["position", "POSITION"],
      ["normal", "NORMAL"],
      ["uv", "TEXCOORD_0"],
    ])
      if (geo.attributes[k])
        prim.setAttribute(
          id,
          acc(geo.attributes[k].array, k === "uv" ? "VEC2" : "VEC3"),
        );
    scene.addChild(
      doc.createNode(key).setMesh(doc.createMesh().addPrimitive(prim)),
    );
  }
  doc
    .createExtension(EXTMeshoptCompression)
    .setRequired(true)
    .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
  await new NodeIO()
    .registerExtensions([EXTMeshoptCompression])
    .registerDependencies({ "meshopt.encoder": MeshoptEncoder })
    .write("assets/" + name + ".glb", doc);
  batches.clear();
}
for (let i = 0; i < 3; i++) {
  build(i);
  await save("house" + i);
}
function birch(x, z, h, id) {
  layer = "tree" + id;
  at(x, z, 0, () => {
    let a = [0, -0.27, 0];
    for (let i = 1; i <= 9; i++) {
      const b = [0.19 * Math.sin(i * 0.62), (h * i) / 9, 0];
      rod("bark", a, b, 0.125 - 0.011 * i, 0.112 - 0.011 * i);
      if (i >= 2)
        for (let k = 0; k < 3; k++) {
          const t = 2.4 * i + 2 * k,
            r = (0.17 + rand() * 0.16) * h * (1.4 - i * 0.106);
          let c = [
            b[0] + Math.cos(t) * r,
            b[1] + h * (0.05 + rand() * 0.11),
            Math.sin(t) * r,
          ];
          rod("twig", a, c, 0.046 - i * 0.003, 0.008);
          for (let j = 0; j < 4; j++) {
            const u = c.map((v) => v + rand() * 0.86 - 0.43);
            rod("twig", c, u, 0.009, 0.003, 4);
            for (let l = 0; l < 62; l++) {
              const d = rand() * 6.28,
                R = rand() ** 0.48 * h * 0.113;
              leaf(
                ["pine", "green", "olive", "lime"][
                  Math.floor(rand() * 2.9) + (i > 6 ? 1 : 0)
                ],
                u[0] + R * Math.cos(d),
                u[1] + rand() * 0.52 - 0.28,
                u[2] + R * Math.sin(d),
                0.021 + rand() * 0.042,
                0.085 + rand() * 0.091,
                d,
                rand() * 3.8,
              );
            }
          }
        }
      a = b;
    }
  });
}
birch(-4.2, -4.55, 3.41, 0);
birch(1.05, -6.14, 2.96, 1);
birch(-5.41, 0.84, 2.63, 2);
layer = "";
for (let j = 0; j < 6; j++)
  box(
    "stone",
    1.9 - j * 0.42,
    -0.254,
    3.13 + j * 0.568,
    1.58,
    0.038,
    0.484,
    0.015,
    0,
    -0.08,
  );
for (let i = 0; i < 42; i++) {
  const x = i < 18 ? -3.94 - rand() * 0.816 : rand() * 8 - 4,
    z = i < 18 ? rand() * 5.9 - 3.42 : -4 - rand() * 1.483;
  for (let j = 0; j < 41; j++)
    leaf(
      ["green", "olive", "lime"][j % 3],
      x,
      -0.263,
      z,
      0.02 + rand() * 0.036,
      0.18 + rand() * 0.556,
      j * 0.67,
      rand() * 1.37,
    );
  if (i % 3 === 0)
    put(
      new T.DodecahedronGeometry(0.27).scale(1, 0.64, 1.43),
      "rock",
      x,
      -0.183,
      z + 0.258,
    );
}
await save("garden");
