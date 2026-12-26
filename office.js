import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export const office = new T.Group();
const mats = {},
  shapes = {},
  ink = 0x26314c,
  cream = 0xfff1d9,
  wood = 0xd79a70,
  violet = 0x8274df;
function group(p, x, y, z) {
  const g = new T.Group();
  p.add(g);
  g.position.set(x, y, z);
  return g;
}
function mesh(p, x, y, z, geo, color, lit = false) {
  const m = new T.Mesh(
    geo,
    (mats[color + ":" + lit] ??= lit
      ? new T.MeshBasicMaterial({ color })
      : new T.MeshStandardMaterial({ color })),
  );
  m.position.set(x, y, z);
  m.castShadow = !lit;
  m.receiveShadow = !lit;
  p.add(m);
  return m;
}
function box(p, x, y, z, w, h, d, c, r = 0, l = false) {
  const k = [w, h, d, r].join("/");
  return mesh(
    p,
    x,
    y,
    z,
    (shapes[k] ??= r
      ? new RoundedBoxGeometry(w, h, d, 2, r)
      : new T.BoxGeometry(w, h, d)),
    c,
    l,
  );
}
function glow(p, x, y, z, w, h, d, c, r = 0) {
  return box(p, x, y, z, w, h, d, c, r, true);
}
function tube(p, x, y, z, r, h, c, b = r) {
  return mesh(p, x, y, z, new T.CylinderGeometry(r, b, h, 24), c);
}
function plant(p, x, y, z, s) {
  const g = group(p, x, y, z);
  g.scale.setScalar(s);
  tube(g, 0, 0.32, 0, 0.4, 0.64, cream, 0.31);
  tube(g, 0, 0.65, 0, 0.37, 0.04, ink);
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4,
      h = 0.45 + i * 0.055;
    const leaf = mesh(
      g,
      0.24 * Math.cos(a),
      0.62 + h * 0.48,
      0.24 * Math.sin(a),
      new T.SphereGeometry(1, 8, 6),
      [0x26ac89, 0x67d393, 0x258575][i % 3],
    );
    leaf.scale.set(0.14, h * 0.72, 0.15);
    leaf.rotation.z = -0.63 * Math.cos(a);
    leaf.rotation.x = 0.63 * Math.sin(a);
  }
}
const o = office;
box(o, 0, -0.37, 0, 14.4, 0.65, 9.6, ink, 0.18);
glow(o, 0, -0.24, 0, 14.41, 0.055, 9.61, 0x9188ff, 0.025);
box(o, 0, -0.08, 0, 14.28, 0.15, 9.48, 0x946350, 0.07);
for (let j = 0; j < 18; j++)
  for (let k = 0; k < 5; k++) {
    const x = -7 + (j % 2 ? 1.65 : 3.5) + 3.5 * k,
      a = Math.max(-7, x - 3.5),
      b = Math.min(7, x);
    if (b > a)
      box(
        o,
        (a + b) / 2,
        0,
        (j - 8.5) * 0.52,
        b - a - 0.012,
        0.045,
        0.51,
        [0xe5b289, 0xe1ad85, 0xedbb95, 0xe8b78f][(j * 7 + k * 3) % 4],
      );
  }
box(o, 0, 1.85, -4.6, 14.3, 3.7, 0.25, 0x485886, 0.05);
box(o, -7, 1.85, 0, 0.25, 3.7, 9.4, 0x6477a3, 0.05);
box(o, 0, 3.71, -4.6, 14.4, 0.13, 0.37, 0x99a9d6, 0.05);
box(o, -7, 3.71, 0, 0.37, 0.13, 9.5, 0x99a9d6, 0.05);
glow(o, 0, 3.5, -4.45, 14, 0.055, 0.05, 0xbdeaff);
function windowPane(x, z, angle) {
  const p = group(o, x, 2.18, z);
  p.rotation.y = angle;
  box(p, 0, 0, 0, 4.25, 2.4, 0.14, ink);
  for (let i = 0; i < 20; i++)
    glow(
      p,
      0,
      0.98 - i * 0.104,
      0.08,
      4,
      0.108,
      0.02,
      new T.Color(0x5552c5).lerp(new T.Color(0xffb8ae), i / 19).getHex(),
    );
  for (let i = 0; i < 14; i++) {
    const h = 0.22 + ((i * 19) % 13) * 0.065;
    glow(
      p,
      -1.85 + i * 0.285,
      h / 2 - 1.04,
      0.1,
      0.29,
      h,
      0.02,
      i % 2 ? 0x464d99 : 0x383f81,
    );
    for (let j = 0; j < Math.floor(h / 0.18); j++)
      glow(
        p,
        -1.91 + i * 0.285,
        j * 0.18 - 0.94,
        0.12,
        0.06,
        0.075,
        0.02,
        j % 2 ? 0xffda98 : 0x89bdff,
      );
  }
  for (let i = -1; i <= 1; i++) box(p, i, 0, 0.15, 0.075, 2.25, 0.08, ink);
  box(p, 0, -1.19, 0.13, 4.35, 0.12, 0.36, cream);
}
windowPane(-4.15, -4.44, 0);
windowPane(-6.85, -1.9, Math.PI / 2);
const letters = [
  "111101101101111",
  "110101110101101",
  "110101110101110",
  "111010010010111",
  "111010010010010",
];
letters.forEach((s, i) =>
  [...s].forEach((v, j) => {
    if (v === "1")
      glow(
        o,
        -1.24 + i * 0.65 + (j % 3) * 0.155,
        2.86 - Math.floor(j / 3) * 0.17,
        -4.4,
        0.16,
        0.175,
        0.13,
        0xdcd5ff,
      );
  }),
);
for (let i = 0; i < 1; i++) {
  const p = group(o, 4.95, 0.45, -4.1 + i * 1.92);
  box(p, 0, 0, 0, 3.65, 0.82, 0.85, 0x8272d8, 0.2);
  box(p, 0, 0.42, -0.32, 3.65, 1, 0.36, 0xa69bf5, 0.15);
  for (let j of [-1, 1]) {
    box(p, j * 0.8, 0.39, 0.1, 1.57, 0.22, 0.77, 0xb0a7ff, 0.11);
    box(p, j * 1.66, 0.24, 0, 0.34, 0.74, 1, 0x9382ed, 0.16);
  }
}
box(o, 4.9, 2.39, -4.4, 3.47, 1.7, 0.12, ink, 0.05);
box(o, 4.9, 2.39, -4.31, 3.29, 1.54, 0.08, cream);
for (let i = 0; i < 9; i++)
  box(
    o,
    3.66 + (i % 5) * 0.59,
    2.75 - Math.floor(i / 5) * 0.62,
    -4.24,
    0.41,
    0.42,
    0.04,
    [0xff996f, 0x6cbbff, 0xffd55c, 0x9880fc][i % 4],
  ).rotation.z = Math.sin(i) * 0.12;
plant(o, 2.35, 0, -3.78, 1.25);
plant(o, 6.29, 0, 3.88, 1.15);
plant(o, -6.15, 0, -3.76, 1.25);
const shelf = group(o, -6.49, 0, 2.62);
for (let i = 0; i < 4; i++)
  box(shelf, 0, 0.12 + i * 0.69, 0, 0.75, 0.105, 3, wood);
for (let i of [-1, 1]) box(shelf, 0, 1.15, i * 1.48, 0.75, 2.3, 0.12, wood);
for (let i = 0; i < 3; i++)
  for (let j = 0; j < 11; j++) {
    const h = 0.32 + ((j * 17) % 7) * 0.032;
    box(
      shelf,
      0,
      0.18 + i * 0.69 + h / 2,
      j * 0.217 - 1.24,
      0.57,
      h,
      0.19,
      [ink, cream, 0xff8363, violet, 0x4ba7aa][(i + j * 3) % 5],
    );
  }
plant(shelf, 0, 2.25, 0.97, 0.62);
for (let i = 0; i < 3; i++)
  box(
    shelf,
    0,
    2.29 + i * 0.11,
    -0.68,
    0.54,
    0.1,
    0.73,
    [ink, cream, violet][i],
  );
box(o, 4.33, 0.048, 0.8, 4.55, 0.05, 5.64, 0x7777cb, 0.025);
box(o, 4.33, 0.078, 0.8, 4.28, 0.02, 5.38, 0x9899ea);
tube(o, 4.36, 0.54, 0.78, 0.27, 0.94, ink);
tube(o, 4.36, 0.15, 0.78, 0.74, 0.14, ink);
tube(o, 4.36, 1.04, 0.78, 1.27, 0.17, cream);
plant(o, 4.36, 1.13, 0.78, 0.37);
for (let i of [-1, 1]) {
  box(o, 4.96, 1.15, 0.78 + i * 0.45, 0.46, 0.04, 0.56, 0x6793c9).rotation.y =
    0.25;
  tube(o, 3.8, 1.26, 0.78 + i * 0.58, 0.12, 0.26, 0xfa8557);
}
export function worker(x, z, c, index) {
  const desk = group(o, x, 0, z);
  box(desk, 0, 0.99, 0.82, 3.34, 0.17, 1.38, wood, 0.065);
  box(desk, 0, 1.08, 0.82, 3.34, 0.08, 1.38, cream, 0.04);
  for (let i of [-1, 1])
    box(desk, 1.39 * i, 0.5, 0.82, 0.19, 1, 1.15, ink, 0.045);
  box(desk, 0.93, 0.52, 0.8, 0.69, 0.92, 1.08, 0xecdfcf, 0.05);
  for (let i = 0; i < 3; i++)
    box(desk, 0.93, 0.26 + i * 0.27, 1.35, 0.22, 0.055, 0.04, ink);
  const m = group(desk, 1.04, 1.12, 0.36);
  m.rotation.y = -0.21;
  box(m, 0, 0.05, 0, 0.65, 0.08, 0.43, ink, 0.04);
  box(m, 0, 0.35, 0, 0.12, 0.54, 0.12, ink);
  box(m, 0, 0.73, 0, 1.39, 0.88, 0.13, ink, 0.05);
  glow(m, 0, 0.73, 0.071, 1.26, 0.75, 0.02, 0x172342);
  for (let i = 0; i < 7; i++) {
    const w = 0.26 + ((index * 13 + i * 7) % 11) * 0.059;
    glow(
      m,
      -0.54 + w / 2,
      0.995 - i * 0.09,
      0.09,
      w,
      0.036,
      0.01,
      [c, 0x78f9db, 0xffcc89, 0xb597fc][i % 4],
    );
  }
  box(desk, -0.56, 1.16, 0.69, 1, 0.07, 0.36, ink, 0.035);
  for (let i = 0; i < 3; i++)
    box(desk, -0.56, 1.201, 0.59 + i * 0.096, 0.88, 0.01, 0.048, 0xa5b8de);
  tube(desk, -1.28, 1.3, 1.05, 0.135, 0.35, c);
  tube(desk, -1.28, 1.478, 1.05, 0.11, 0.01, 0x734734);
  plant(desk, 1.4, 1.12, 1.2, 0.38);
  tube(desk, -0.48, 0.4, -0.29, 0.1, 0.74, ink);
  box(desk, -0.48, 0.79, -0.29, 1, 0.2, 0.89, ink, 0.1);
  box(desk, -0.48, 1.22, -0.7, 1.06, 1.16, 0.25, ink, 0.12);
  const bot = group(o, x - 0.48, 0, z - 0.29),
    head = group(bot, 0, 1.94, 0);
  box(bot, 0, 1.19, 0, 0.81, 0.81, 0.64, c, 0.19);
  box(bot, 0, 1.21, 0.32, 0.38, 0.23, 0.05, cream, 0.025);
  box(head, 0, 0, 0, 1.29, 1.02, 1, c, 0.27);
  box(head, 0, 0, 0.387, 1.15, 0.79, 0.32, 0x121c37, 0.15);
  const arms = [],
    eyes = [];
  for (let i of [-1, 1]) {
    eyes.push(
      glow(head, i * 0.226, 0.02, 0.556, 0.113, 0.3, 0.054, 0xcfffff, 0.026),
    );
    box(head, i * 0.64, 0, 0, 0.19, 0.46, 0.46, cream, 0.09);
    arms.push(box(bot, i * 0.448, 1.27, 0.47, 0.27, 0.31, 0.67, c, 0.13));
    box(bot, i * 0.21, 0.73, 0, 0.31, 0.44, 0.42, ink, 0.12);
  }
  tube(head, 0, 0.59, 0, 0.036, 0.22, ink);
  glow(head, 0, 0.74, 0, 0.2, 0.2, 0.2, c, 0.09);
  return { bot, head, eyes, arms, start: bot.position.clone() };
}
