// Reusable set pieces. Units: metres, y up. Each builder returns a THREE.Group positioned at its base.
import { THREE, box, cyl, sphere, plane, group, mat, dynTex, tex } from "./engine.js";
import * as P from "./paint.js";
import { RoundedBoxGeometry } from "./geo/RoundedBoxGeometry.js";

const M = (c, o) => mat(c, o);
const INKY = "#2a2230";

/** room shell: floor, ceiling and walls ("n","s","e","w" omitted ones are left open for cameras) */
export const room = ({ x = 0, z = 0, w = 5, d = 5, h = 2.7, floor, wall, ceil, walls = ["n", "e", "w"], skirt = "#f3efe6" }) => {
  const g = group(x, 0, z);
  box(w, 0.1, d, M(floor), 0, -0.1, 0, 0, g);
  const c = box(w, 0.12, d, M(ceil), 0, h, 0, 0, g); c.castShadow = false;
  const t = 0.12;
  const W_ = { n: [w + 2 * t, t, 0, -d / 2 - t / 2, 0], s: [w + 2 * t, t, 0, d / 2 + t / 2, 0], e: [d, t, w / 2 + t / 2, 0, Math.PI / 2], w: [d, t, -w / 2 - t / 2, 0, Math.PI / 2] };
  for (const k of walls) { const [L, T, px, pz, ry] = W_[k]; const m = box(L, h, T, M(wall), px, 0, pz, ry, g); m.castShadow = false; box(L, 0.12, T + 0.04, M(skirt), px, 0, pz, ry, g); }
  return g;
};
export const window_ = (parent, x, y, z, ry, w = 1.2, h = 1.4, night = true) => {
  const g = group(x, y, z, parent); g.rotation.y = ry;
  const v = plane(w, h, mat(P.view(night), { emissive: "#ffffff", emap: P.view(night), ei: night ? 0.55 : 0.95 }), 0, h / 2, 0.02, 0, 0, g); v.userData.noink = true;
  const fr = M("#f4f1ea");
  box(w + 0.16, 0.08, 0.1, fr, 0, -0.04, 0.03, 0, g); box(w + 0.16, 0.08, 0.1, fr, 0, h - 0.04, 0.03, 0, g);
  box(0.08, h, 0.1, fr, -w / 2 - 0.04, 0, 0.03, 0, g); box(0.08, h, 0.1, fr, w / 2 + 0.04, 0, 0.03, 0, g);
  box(0.05, h, 0.06, fr, 0, 0, 0.04, 0, g); box(w, 0.05, 0.06, fr, 0, h / 2, 0.04, 0, g);
  box(w + 0.3, 0.05, 0.2, fr, 0, -0.08, 0.08, 0, g);
  return g;
};
export const curtains = (parent, x, y, z, ry, w = 1.6, h = 1.8, col = "#c75d4e") => {
  const g = group(x, y, z, parent); g.rotation.y = ry;
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) cyl(0.07, 0.09, h, M(col), s * (w / 2 - 0.05 - i * 0.11), 0, 0.12, 10, g);
  cyl(0.02, 0.02, w + 0.4, M("#3b3138"), 0, h + 0.05, 0.12, 8, g).rotation.z = Math.PI / 2;
  return g;
};
export const door = (parent, x, z, ry, open = 0, col = "#d8c3a0", dark = "#141622") => {
  const g = group(x, 0, z, parent); g.rotation.y = ry;
  const fr = M("#f4f1ea");
  plane(0.9, 2.05, M(dark, { emissive: dark }), 0, 1.025, 0.02, 0, 0, g);
  box(0.08, 2.1, 0.14, fr, -0.49, 0, 0.02, 0, g); box(0.08, 2.1, 0.14, fr, 0.49, 0, 0.02, 0, g); box(1.06, 0.08, 0.14, fr, 0, 2.08, 0.02, 0, g);
  const leaf = group(-0.45, 0, 0.06, g); leaf.rotation.y = -open;
  box(0.9, 2.04, 0.05, M(col), 0.45, 0, 0, 0, leaf); box(0.6, 0.7, 0.02, M(col), 0.45, 1.15, 0.03, 0, leaf); box(0.6, 0.7, 0.02, M(col), 0.45, 0.25, 0.03, 0, leaf);
  sphere(0.035, M("#d7b450"), 0.8, 1.0, 0.06, 1, 1, 1, leaf);
  return g;
};
export const bed = (parent, x, z, ry, sheet = P.fabric("#4f74c0", "#ffffff", "check"), frameCol = "#8a5a35") => {
  const g = group(x, 0, z, parent); g.rotation.y = ry;
  const fr = M(P.wood(frameCol));
  box(1.5, 0.3, 2.1, fr, 0, 0.08, 0, 0, g);
  for (const sx of [-0.7, 0.7]) for (const sz of [-1, 1]) box(0.08, 0.1, 0.08, fr, sx, 0, sz, 0, g);
  box(1.6, 1.05, 0.1, fr, 0, 0, -1.08, 0, g); box(1.3, 0.12, 0.06, M(frameCol), 0, 0.8, -1.02, 0, g);
  box(1.44, 0.2, 2.0, M("#f4f1ea"), 0, 0.38, 0.02, 0, g);
  const pil = M("#fbf7ee"); sphere(0.3, pil, -0.35, 0.66, -0.78, 1.0, 0.3, 0.55, g); sphere(0.3, pil, 0.35, 0.66, -0.78, 1.0, 0.3, 0.55, g);
  return g;
};
/** blanket over the legs: a rounded slab you can lift; returns mesh */
export const blanket = (parent, x, y, z, ry, sheet, w = 1.5, d = 1.4, t = 0.22) => {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, t, d, 4, Math.min(0.1, t * 0.45)), M(sheet));
  m.position.set(x, y + t / 2, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; parent.add(m); return m;
};
/** rounded slab (cushions, plaster chunks, pillows) */
export const rbox = (parent, w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0, r = 0.05) => {
  const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m);
  o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
};
export const nightstand = (parent, x, z, ry, col = "#a8744a") => {
  const g = group(x, 0, z, parent); g.rotation.y = ry;
  const w = M(P.wood(col));
  box(0.5, 0.55, 0.42, w, 0, 0, 0, 0, g); box(0.44, 0.2, 0.02, M(col), 0, 0.28, 0.21, 0, g); sphere(0.025, M("#d7b450"), 0, 0.38, 0.23, 1, 1, 1, g);
  return g;
};
export const lamp = (parent, x, y, z, on = false, col = "#f2d38a") => {
  const g = group(x, y, z, parent);
  cyl(0.07, 0.09, 0.04, M("#3b3138"), 0, 0, 0, 16, g); cyl(0.015, 0.015, 0.3, M("#3b3138"), 0, 0.04, 0, 8, g);
  const sh = cyl(0.1, 0.16, 0.2, M(col, on ? { emissive: col, ei: 0.8 } : {}), 0, 0.3, 0, 20, g);
  return g;
};
/** digital alarm clock with a live screen: returns {group, screen} — screen.set(key, draw) */
export const clock = (parent, x, y, z, ry) => {
  const g = group(x, y, z, parent); g.rotation.y = ry;
  box(0.26, 0.12, 0.1, M("#2b2b33"), 0, 0, 0, 0, g);
  const s = dynTex(256, 112);
  const p = plane(0.22, 0.085, new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }), 0, 0.06, 0.051, 0, 0, g); p.userData.noink = true;
  return { group: g, screen: s };
};
/** phone lying or held: returns {group, screen} — screen 540x1080 canvas */
export const phone = (parent, x, y, z) => {
  const g = group(x, y, z, parent);
  const b = box(0.075, 0.155, 0.009, M("#1d1d24"), 0, 0, 0, 0, g); b.position.y = -0.155; b.position.z = -0.0045;
  const s = dynTex(720, 1546);
  const p = plane(0.068, 0.146, new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false }), 0, -0.0775, 0.0012, 0, 0, g); p.userData.noink = true;
  return { group: g, screen: s };
};
export const glass = (parent, x, y, z, water = 0) => {
  const g = group(x, y, z, parent);
  cyl(0.04, 0.034, 0.13, mat("#cfe9f7"), 0, 0, 0, 20, g);
  cyl(0.033, 0.033, 0.005, mat("#9fc7de"), 0, 0.128, 0, 20, g);
  if (water > 0) cyl(0.036, 0.032, 0.11 * water, mat("#7cc0e8"), 0, 0.004, 0, 20, g);
  return g;
};
export const mug = (parent, x, y, z, col = "#e45b4b") => {
  const g = group(x, y, z, parent); cyl(0.045, 0.04, 0.1, M(col), 0, 0, 0, 16, g);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.009, 8, 16), M(col)); h.position.set(0.05, 0.05, 0); g.add(h); return g;
};
export const plant = (parent, x, y, z, s = 1, potCol = "#c8693e") => {
  const g = group(x, y, z, parent);
  cyl(0.12 * s, 0.09 * s, 0.22 * s, M(potCol), 0, 0, 0, 16, g);
  const lf = M("#4f9b4a");
  for (let i = 0; i < 6; i++) { const a = i * 1.05; sphere(0.12 * s, lf, Math.cos(a) * 0.09 * s, 0.32 * s + (i % 2) * 0.1 * s, Math.sin(a) * 0.09 * s, 0.8, 1.3, 0.8, g); }
  return g;
};
export const shelf = (parent, x, y, z, ry, w = 1, books = 9, seed = 1) => {
  const g = group(x, y, z, parent); g.rotation.y = ry;
  box(w, 0.04, 0.22, M(P.wood("#9a6a40")), 0, 0, 0, 0, g);
  let bx = -w / 2 + 0.05; const cols = ["#d9534f", "#4a7bd0", "#f0ad4e", "#5cb85c", "#7b5ac9", "#e8e1cf", "#2b2d42"];
  for (let i = 0; i < books; i++) { const bw = 0.04 + ((i * 37 + seed) % 5) * 0.008, bh = 0.18 + ((i * 53 + seed) % 4) * 0.025; box(bw, bh, 0.16, M(cols[(i + seed) % cols.length]), bx + bw / 2, 0.04, 0, 0, g); bx += bw + 0.006; }
  return g;
};
export const posterOn = (parent, x, y, z, ry, kind, seed, w = 0.5) => plane(w, w * 1.4, M(P.poster(kind, seed)), x, y, z, ry, 0, parent);
export const rug = (parent, x, z, w, d, col = "#b0473f") => { const m = box(w, 0.015, d, M(P.carpet(col)), x, 0, z, 0, parent); m.castShadow = false; return m; };

// ---- kitchen ----
/** counter run along +x from x0, back against z: lower cabinets + worktop (+ optional sink at sinkX) */
export const counter = (parent, x0, z, len, { sinkX = null, top = "#d9d4c8", cab = "#7fa7a0", ry = 0 } = {}) => {
  const g = group(x0, 0, z, parent); g.rotation.y = ry;
  const cm = M(cab), hm = M("#e9e4d8");
  box(len, 0.86, 0.6, cm, len / 2, 0.08, 0, 0, g); box(len, 0.08, 0.58, M("#2a2a30"), len / 2, 0, -0.02, 0, g);
  const n = Math.round(len / 0.6);
  for (let i = 0; i < n; i++) { const cx = (i + 0.5) * (len / n); box(len / n - 0.04, 0.62, 0.03, cm, cx, 0.12, 0.315, 0, g); box(0.12, 0.025, 0.03, hm, cx, 0.66, 0.34, 0, g); box(len / n - 0.04, 0.12, 0.03, cm, cx, 0.78, 0.315, 0, g); }
  box(len + 0.04, 0.05, 0.64, M(top), len / 2, 0.94, 0.01, 0, g);
  if (sinkX !== null) {
    box(0.56, 0.02, 0.42, M("#8f99a3"), sinkX, 0.985, 0, 0, g);
    box(0.5, 0.01, 0.36, M("#3e4650"), sinkX, 0.99, 0, 0, g);
    const t = M("#c6ccd3"); cyl(0.02, 0.02, 0.3, t, sinkX, 0.99, -0.24, 10, g); box(0.03, 0.03, 0.2, t, sinkX, 1.27, -0.16, 0, g);
  }
  return g;
};
export const upperCabs = (parent, x0, y, z, len, cab = "#9cc3bb", ry = 0) => {
  const g = group(x0, y, z, parent); g.rotation.y = ry; const cm = M(cab);
  box(len, 0.7, 0.34, cm, len / 2, 0, 0, 0, g);
  const n = Math.round(len / 0.5);
  for (let i = 0; i < n; i++) { const cx = (i + 0.5) * (len / n); box(len / n - 0.05, 0.62, 0.03, cm, cx, 0.04, 0.19, 0, g); box(0.025, 0.12, 0.03, M("#e9e4d8"), cx + (i % 2 ? -1 : 1) * (len / n / 2 - 0.08), 0.06, 0.21, 0, g); }
  return g;
};
export const fridge = (parent, x, z, ry, col = "#e8eef0") => {
  const g = group(x, 0, z, parent); g.rotation.y = ry; const m = M(col);
  box(0.75, 1.85, 0.7, m, 0, 0, 0, 0, g); box(0.73, 0.02, 0.02, M("#9aa3a8"), 0, 1.2, 0.36, 0, g);
  const h = M("#9aa3a8"); box(0.03, 0.4, 0.04, h, -0.3, 1.3, 0.38, 0, g); box(0.03, 0.5, 0.04, h, -0.3, 0.55, 0.38, 0, g);
  const mag = ["#e45b4b", "#f0ad4e", "#4a7bd0", "#5cb85c"]; for (let i = 0; i < 4; i++) box(0.07, 0.07, 0.01, M(mag[i]), 0.1 + (i % 2) * 0.14, 1.45 + ((i / 2) | 0) * 0.14, 0.355, 0, g);
  box(0.16, 0.2, 0.005, M("#fdfbf4"), 0.05, 1.0, 0.355, 0.05, g);
  return g;
};
export const table = (parent, x, z, w = 1, d = 0.7, col = "#b9814f") => {
  const g = group(x, 0, z, parent); const m = M(P.wood(col));
  box(w, 0.05, d, m, 0, 0.72, 0, 0, g); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.05, 0.72, 0.05, m, sx * (w / 2 - 0.06), 0, sz * (d / 2 - 0.06), 0, g);
  return g;
};
export const chair = (parent, x, z, ry, col = "#d9534f") => {
  const g = group(x, 0, z, parent); g.rotation.y = ry; const m = M(col);
  box(0.42, 0.04, 0.42, m, 0, 0.44, 0, 0, g); box(0.42, 0.45, 0.04, m, 0, 0.48, -0.19, 0, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.035, 0.44, 0.035, m, sx * 0.18, 0, sz * 0.18, 0, g);
  return g;
};
export const ceilingLamp = (parent, x, y, z, on = false) => {
  const g = group(x, y, z, parent);
  cyl(0.006, 0.006, 0.4, M("#2b2b33"), 0, -0.4, 0, 6, g);
  const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M("#f2e6c8", on ? { emissive: "#ffe3a0", ei: 0.9, side: THREE.DoubleSide } : { side: THREE.DoubleSide }));
  s.position.y = -0.62; s.castShadow = false; g.add(s);
  return g;
};

/** pizza box: returns {group, lid, inner} — lid.rotation.x = -angle opens it; inner = dynTex (512x512) on the lid's underside */
export const pizzaBox = (parent, x, y, z, ry = 0, sz = 0.42) => {
  const g = group(x, y, z, parent); g.rotation.y = ry;
  const cb = M("#d9b77a");
  box(sz, 0.045, sz, cb, 0, 0, 0, 0, g);
  const pz = cyl(sz * 0.44, sz * 0.44, 0.012, M("#e8a03a"), 0, 0.022, 0, 32, g); pz.castShadow = false;
  cyl(sz * 0.38, sz * 0.38, 0.006, M("#d9532f"), 0, 0.032, 0, 32, g).castShadow = false;
  for (let i = 0; i < 7; i++) { const a = i * 0.9, r = (i % 2 ? 0.1 : 0.06) * sz / 0.42; cyl(0.02, 0.02, 0.006, M("#a3262a"), Math.cos(a) * r * 1.5, 0.036, Math.sin(a) * r * 1.5, 12, g).castShadow = false; }
  const lid = group(0, 0.045, -sz / 2, g);
  const top = tex("pizzaTop", 512, 512, (c, r, w, h) => { c.fillStyle = "#e3c48a"; c.fillRect(0, 0, w, h); c.fillStyle = "#d63a2f"; c.beginPath(); c.arc(w / 2, h / 2, 150, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = "bold 70px 'Archivo Black'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("HOT", w / 2, h / 2 - 40); c.fillText("PIZZA", w / 2, h / 2 + 40); c.strokeStyle = "#b8955a"; c.lineWidth = 10; c.strokeRect(10, 10, w - 20, h - 20); });
  box(sz, 0.01, sz, M("#d9b77a"), 0, 0, sz / 2, 0, lid);
  plane(sz * 0.98, sz * 0.98, M(top), 0, 0.011, sz / 2, 0, -Math.PI / 2, lid).userData.noink = true;
  const inner = dynTex(512, 512);
  const ip = plane(sz * 0.97, sz * 0.97, new THREE.MeshBasicMaterial({ map: inner.tex, toneMapped: false }), 0, -0.002, sz / 2, 0, Math.PI / 2, lid); ip.userData.noink = true;
  ip.rotation.set(Math.PI / 2, 0, 0);
  return { group: g, lid, inner };
};
/** number plaque on a door (call with the door group) */
export const plaque = (doorGroup, label, col = "#e8d8a0") => plane(0.22, 0.12, M(tex("plq" + label, 256, 140, (g, r, w, h) => { g.fillStyle = "#2b2b33"; g.fillRect(0, 0, w, h); g.fillStyle = col; g.font = "bold 90px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, w / 2, h / 2 + 4); })), 0.74, 1.45, 0.03, 0, 0, doorGroup);
