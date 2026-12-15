// Bigfoot cards: furry suit (with rubber mask, or mask off showing a person's head) and the real thing.
// squatch({ kind: "suit"|"real", head: "mask"|"human"|"none", fur, face, outfit, expr, pose, mode, seat, phase, held, ... })
import { Pen, INK, mix } from "./toon.js";
import { card, rng } from "./engine.js";
import { drawPerson } from "./people.js";

const HH = 222, TAU = Math.PI * 2;
// ---- fur outline helpers ----
const resample = (pts, step) => {
  const P = [...pts, pts[0]], out = []; let acc = 0; out.push(P[0]);
  for (let i = 1; i < P.length; i++) {
    let [x0, y0] = P[i - 1]; const [x1, y1] = P[i]; let d = Math.hypot(x1 - x0, y1 - y0);
    while (acc + d >= step) { const k = (step - acc) / d; x0 += (x1 - x0) * k; y0 += (y1 - y0) * k; out.push([x0, y0]); d = Math.hypot(x1 - x0, y1 - y0); acc = 0; }
    acc += d;
  }
  return out;
};
const tufted = (pts, len = 11, step = 17, seed = 1) => {
  const R = rng(seed * 977 + 5), s = resample(pts, step), n = s.length; let area = 0;
  for (let i = 0; i < n; i++) { const a = s[i], b = s[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const sg = area > 0 ? 1 : -1, out = [];
  for (let i = 0; i < n; i++) {
    const a = s[i], b = s[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, L = len * (0.6 + 0.7 * R());
    out.push(a); out.push([(a[0] + b[0]) / 2 + (dy / d) * sg * L, (a[1] + b[1]) / 2 - (dx / d) * sg * L + L * 0.45]);
  }
  return out;
};
const ring = (cx, cy, rx, ry, n = 60, fn) => { const o = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU; let x = Math.cos(a), y = Math.sin(a); const k = fn ? fn(a, x, y) : 1; o.push([cx + x * rx * k, cy + y * ry * k]); } return o; };
const bez = (a, b, c, n = 14) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]); } return o; };
const limbPts = (a, b, c, w0, w1) => {
  // control point chosen so the curve passes through the elbow
  const ct = [2 * b[0] - (a[0] + c[0]) / 2, 2 * b[1] - (a[1] + c[1]) / 2], m = bez(a, ct, c), L = [], R = [];
  m.forEach((p, i) => { const q0 = m[Math.max(0, i - 1)], q1 = m[Math.min(m.length - 1, i + 1)], dx = q1[0] - q0[0], dy = q1[1] - q0[1], d = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * (i / (m.length - 1))) / 2; L.push([p[0] - (dy / d) * w, p[1] + (dx / d) * w]); R.push([p[0] + (dy / d) * w, p[1] - (dx / d) * w]); });
  return [...L, ...R.reverse()];
};
const furFill = (p, pts, col, seed, o = {}) => {
  const g = p.g, T = tufted(pts, o.len ?? 11, o.step ?? 17, seed);
  p.poly(T, col, o.ol ?? 11);
  // shadow side + short fur ticks, clipped inside
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  g.save(); p.path(T, true); g.clip();
  const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, "rgba(255,240,210,0.16)"); gr.addColorStop(0.45, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(20,5,30,0.34)");
  g.fillStyle = gr; g.fillRect(x0 - 30, y0 - 30, x1 - x0 + 60, y1 - y0 + 60);
  const R = rng(seed * 31 + 7), n = o.ticks ?? Math.round(((x1 - x0) * (y1 - y0)) / 1900);
  g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 4.5;
  for (let i = 0; i < n; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), s = 7 + R() * 6; g.strokeStyle = i % 3 ? mix(col, "#140810", 0.42) : mix(col, "#fff0d0", 0.28); g.beginPath(); g.moveTo(x - s, y - s * 0.4); g.lineTo(x - s * 0.2, y + s); g.lineTo(x + s * 0.7, y - s * 0.3); g.stroke(); }
  g.restore();
  g.lineWidth = o.ol ?? 11; 
};

// arms: [elbow, hand] in HH units from (300, chin); side -1 = screen left
const ARMS = {
  hang: { L: [[-0.64, 0.6], [-0.66, 1.16]], R: [[0.64, 0.6], [0.66, 1.16]] },
  stride: { L: [[-0.66, 0.5], [-0.92, 0.95]], R: [[0.6, 0.66], [0.9, 0.82]] },
  wave: { L: [[-0.64, 0.6], [-0.66, 1.16]], R: [[0.78, 0.34], [0.86, -0.32]] },
  wave2: { L: [[-0.64, 0.6], [-0.66, 1.16]], R: [[0.8, 0.36], [1.08, -0.2]] },
  phone: { L: [[-0.6, 0.72], [-0.17, 0.66]], R: [[0.6, 0.72], [0.17, 0.66]], hold: [0, 0.56] },
  phoneR: { L: [[-0.64, 0.6], [-0.5, 1.05]], R: [[0.66, 0.66], [0.36, 0.56]], hold: [0.36, 0.44] },
  up: { L: [[-0.84, 0.1], [-0.82, -0.52]], R: [[0.84, 0.1], [0.82, -0.52]] },
  up2: { L: [[-0.8, 0.0], [-1.02, -0.5]], R: [[0.8, 0.0], [1.02, -0.5]] },
  reach: { L: [[0.25, 0.5], [0.96, -0.02]], R: [[0.78, 0.05], [1.0, -0.62]] },
  reachUp: { L: [[-0.64, 0.6], [-0.66, 1.16]], R: [[0.84, 0.0], [1.04, -0.84]] },
  shrug: { L: [[-0.7, 0.66], [-0.98, 0.26]], R: [[0.7, 0.66], [0.98, 0.26]] },
  belly: { L: [[-0.68, 0.62], [-0.22, 0.86]], R: [[0.68, 0.62], [0.22, 0.86]] },
  cash: { L: [[-0.64, 0.6], [-0.66, 1.16]], R: [[0.7, 0.62], [0.74, 0.2]], hold: [0.74, 0.1] },
  peek: { L: [[-0.64, 0.6], [-0.66, 1.16]], R: [[0.62, 0.4], [0.5, 0.1]] },
  holdMask: { L: [[-0.64, 0.6], [-0.66, 1.16]], R: [[0.72, 0.64], [0.52, 0.92]], hold: [0.5, 0.78] },
  look: { L: [[-0.62, 0.6], [-0.3, 0.56]], R: [[0.62, 0.6], [0.3, 0.56]], hold: [0, 0.4] },
};
const arm = (p, pts, fur, palm, seed, big) => {
  const [a, b, c] = pts; const w = big ? 1.12 : 1;
  // hand first, then the sleeve over it
  p.ell(c[0], c[1], 27 * w, 25 * w, palm, 9);
  const dx = c[0] - b[0], dy = c[1] - b[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
  for (const k of [-1, 0, 1]) p.ell(c[0] + (dx / d) * 22 * w + nx * k * 15 * w, c[1] + (dy / d) * 22 * w + ny * k * 15 * w, 10 * w, 10 * w, palm, 6);
  furFill(p, limbPts(a, b, [c[0] - (dx / d) * 16, c[1] - (dy / d) * 16], 70 * w, 52 * w), fur, seed, { len: 10, step: 18 });
};
export const bigFoot = (p, x, y, dir, skin, s = 1) => {
  // dir 0 = front view (toes to the viewer), ±1 = side view
  if (!dir) { for (const k of [-2, -1, 0, 1, 2]) p.ell(x + k * 17 * s, y + 8 * s - Math.abs(k) * 2, 12 * s, 11 * s, skin, 6); p.ell(x, y - 6 * s, 44 * s, 20 * s, skin, 0); }
  else { p.ell(x + dir * 26 * s, y, 58 * s, 19 * s, skin, 9); for (const k of [0, 1, 2]) p.ell(x + dir * (74 - k * 13) * s, y + (4 - k) * s, 11 * s, 10 * s, skin, 5); }
};

/** rubber mask head centred at (cx, cy); cross-eyed and grinning */
export const drawMask = (p, cx, cy, o) => {
  const fur = o.fur, face = o.face, R = 1;
  furFill(p, ring(cx, cy, 124, 116, 60, (a, x, y) => 1 + (y < 0 ? 0.2 * Math.pow(Math.max(0, -y), 6) : 0)), fur, 11 + (o.seed ?? 0), { len: 13, step: 19 });
  // rubber face plate
  p.poly(ring(cx, cy + 14, 84, 78, 48, (a, x, y) => (y < 0 ? 1 - 0.14 * Math.pow(Math.abs(Math.cos(a * 1)) < 0.35 ? 1 : 0, 1) : 1)), face, 8);
  // brow
  p.poly([[cx - 80, cy - 34], [cx - 40, cy - 58], [cx, cy - 46], [cx + 40, cy - 58], [cx + 80, cy - 34], [cx + 60, cy - 24], [cx, cy - 26], [cx - 60, cy - 24]], mix(face, "#5a2a10", 0.35), 7);
  const le = o.lookL ?? [8, 6], re = o.lookR ?? [-9, -3];
  for (const [sx, l, r] of [[-34, le, 25], [34, re, 21]]) { p.ell(cx + sx, cy - 8, r, r, "#fffdf2", 7); p.ell(cx + sx + l[0], cy - 8 + l[1], 9, 9, "#141016", 0); }
  p.ell(cx, cy + 22, 26, 16, mix(face, "#5a2a10", 0.28), 6); for (const k of [-1, 1]) p.ell(cx + k * 10, cy + 25, 5, 5, INK, 0);
  // fixed toothy grin
  p.poly([[cx - 52, cy + 44], [cx, cy + 52], [cx + 52, cy + 44], [cx + 40, cy + 74], [cx, cy + 84], [cx - 40, cy + 74]], "#fffdf2", 7);
  for (const k of [-26, 0, 26]) p.stroke([[cx + k, cy + 50], [cx + k * 0.9, cy + 80]], 5); p.stroke([[cx - 46, cy + 61], [cx + 46, cy + 61]], 4);
};
/** the real one: crest, heavy brow, calm amber eyes */
const drawReal = (p, cx, cy, o, s) => {
  const fur = o.fur, face = o.face;
  furFill(p, ring(cx, cy, 122, 122, 60, (a, x, y) => 1 + (y < 0 ? 0.3 * Math.pow(Math.max(0, -y), 5) : 0.05)), fur, 23, { len: 16, step: 18 });
  p.poly(ring(cx, cy + 18, 80, 80, 48), face, 8);
  const lx = (s.look ?? 0) * 8, bl = s.blink ?? 0, gl = s.glow;
  for (const k of [-1, 1]) { const ex = cx + k * 32, ey = cy + 2;
    if (gl) { const g = p.g; g.save(); g.shadowColor = "#fff"; g.shadowBlur = 9; p.ell(ex, ey + 3, 15, 13, "#ffffff", 6); g.restore(); p.ell(ex, ey + 3, 4.5, 5.5, "#141016", 0); }
    else if (bl > 0.6) p.stroke([[ex - 18, ey + 2], [ex + 18, ey + 2]], 7);
    else { p.ell(ex, ey, 20, 19, "#ffe9a8", 7); p.ell(ex + lx, ey + 2, 11, 12, "#8a4a10", 0); p.ell(ex + lx, ey + 2, 6, 7, "#141016", 0); p.ell(ex + lx - 4, ey - 3, 3.5, 3.5, "#fff", 0); } }
  const up = s.expr === "curious" || s.expr === "smile" ? 8 : 0;
  p.poly([[cx - 78, cy - 22 - up], [cx - 34, cy - 40 - up], [cx, cy - 26], [cx + 34, cy - 40 - up * 1.6], [cx + 78, cy - 22 - up * 1.6], [cx + 58, cy - 8 - up], [cx, cy - 10], [cx - 58, cy - 8 - up]], mix(fur, "#000000", 0.25), 7);
  p.ell(cx, cy + 34, 30, 17, mix(face, "#140810", 0.35), 7); for (const k of [-1, 1]) p.ell(cx + k * 12, cy + 37, 6, 5, "#0c070a", 0);
  if (s.expr === "smile") { p.poly([[cx - 42, cy + 60], [cx, cy + 66], [cx + 42, cy + 60], [cx + 26, cy + 82], [cx, cy + 88], [cx - 26, cy + 82]], "#fffdf2", 7); p.stroke([[cx, cy + 66], [cx, cy + 86]], 4); }
  else p.arc(cx, cy + 82, 26, 12, 200, 340, 7);
};
const curls = (p, cx, cy, col, front) => {
  // big curly hair: rings of round curls behind the head, plus a fringe on top
  const R = rng(77), put = (x, y, r) => { p.ell(x, y, r, r, col, 8); p.arc(x - r * 0.1, y, r * 0.45, r * 0.45, 200, 420, 4, mix(col, "#140810", 0.45)); };
  if (!front) for (let i = 0; i <= 12; i++) { const a = Math.PI * (0.93 + 1.14 * (i / 12)); put(cx + Math.cos(a) * 126, cy + Math.sin(a) * 118, 36 + R() * 8); }
  else for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.12 + 0.76 * (i / 8)); put(cx + Math.cos(a) * 98, cy + Math.sin(a) * 92 - 6, 27 + (i % 2) * 5); }
};
const drawHeldS = (p, kind, x, y, s) => {
  if (kind === "phone") { p.poly([[x - 27, y - 46], [x + 27, y - 46], [x + 27, y + 46], [x - 27, y + 46]], "#1d1d24", 7); p.poly([[x - 20, y - 38], [x + 20, y - 38], [x + 20, y + 38], [x - 20, y + 38]], "#bfe6ff", 0); }
  else if (kind === "cash") { for (const k of [1, 0]) { const a = [[-52, -30], [52, -38], [56, 20], [-48, 28]].map(([a0, b0]) => [x + a0 + k * 10, y + b0 - k * 12]); p.poly(a, k ? "#5fae5a" : "#7fd07a", 7); } p.ell(x + 2, y - 5, 17, 17, "#e9ffe0", 5); p.g.save(); p.g.fillStyle = "#2a6a30"; p.g.font = "bold 26px 'Archivo Black'"; p.g.textAlign = "center"; p.g.textBaseline = "middle"; p.g.translate(x + 2, y - 4); if (s.flip) p.g.scale(-1, 1); p.g.fillText("20", 0, 0); p.g.restore(); }
  else if (kind === "mask" || kind === "maskG") { p.g.save(); p.g.translate(x, y); p.g.scale(0.62, 0.62); drawMask(p, 0, 0, kind === "mask" ? SUITS.me : SUITS.gary); p.g.restore(); }
};
export const SUITS = {
  me: { fur: "#7d4f2c", face: "#e2b184", palm: "#d9a878", seed: 1, lookL: [8, 6], lookR: [-9, -3] },
  gary: { fur: "#d9812e", face: "#ffd9a0", palm: "#f0c088", seed: 2, lookL: [-9, -7], lookR: [8, 7] },
  real: { fur: "#3d2f33", face: "#8d6f62", palm: "#6f564c", seed: 3 },
};
export const HEADS = {
  me: { jacket: "#7d4f2c", pants: "#7d4f2c", boots: "#7d4f2c", hat: "none", skin: "#9a6238", noButtons: true },
  gary: { jacket: "#d9812e", pants: "#d9812e", boots: "#d9812e", hat: "none", skin: "#f7d3b8", noButtons: true, moustache: "#2a1a14", glasses: "#2a2230" },
};
export const drawSquatch = (g, s) => {
  const p = new Pen(g), o = SUITS[s.who], real = s.who === "real", fur = o.fur, palm = o.palm;
  const TB = s.mode === "sit" ? 975 - ((s.seat ?? 0.5) / (s.h ?? 1.8)) * 1000 : 664, bob = s.mode === "stride" || s.mode === "run" ? Math.abs(Math.sin((s.phase ?? 0) * TAU)) * -12 : 0;
  const tb = TB + bob, chin = tb - 1.1 * HH, hc = chin - 111, sole = 962, ph = (s.phase ?? 0) * TAU;
  const A = ARMS[s.pose ?? "hang"], sk = s.shake ? [Math.sin(s.shake * 7.1) * 6, Math.cos(s.shake * 9.3) * 6] : [0, 0];
  const pt = ([x, y]) => [300 + x * HH + sk[0], chin + y * HH + sk[1]];
  const sh = (k) => [300 + k * (real ? 100 : 86), chin + 0.26 * HH];
  let PL = A.L.map(pt), PR = A.R.map(pt);
  if (s.mode === "stride") { const w = Math.sin(ph); PL = [[300 - 128, chin + 118], [300 - 128 - 46 * w, chin + 222]]; PR = [[300 + 128, chin + 118], [300 + 128 - 46 * w, chin + 222]]; }
  // ---- legs ----
  if (s.mode === "sit") {
    for (const k of [-1, 1]) { const kx = 300 + k * 78, ky = tb + 2; furFill(p, limbPts([kx, ky], [kx + k * 10, (ky + sole) / 2], [kx + k * 6, sole - 18], 84, 70), fur, 41 + k, { len: 10 }); bigFoot(p, kx + k * 8, sole, 0, palm); }
  } else if (s.mode === "stride") {
    const w = Math.sin(ph), c = Math.cos(ph);
    for (const k of [-1, 1]) { const fx = 300 + k * w * 112, lift = Math.max(0, k * c) * 34, fy = sole - lift; furFill(p, limbPts([300 + k * 16, tb - 34], [300 + (fx - 300) * 0.5 + 16, (tb + fy) / 2 - 8], [fx, fy - 22], 96, 66), k < 0 ? mix(fur, "#140810", 0.18) : fur, 43 + k, { len: 10 }); bigFoot(p, fx, fy, 1, palm); }
  } else {
    for (const k of [-1, 1]) { const run = s.mode === "run", lift = run ? Math.max(0, Math.sin(ph + (k > 0 ? Math.PI : 0))) * 120 : 0, fx = 300 + k * (58 + lift * 0.2), fy = sole - lift; furFill(p, limbPts([300 + k * 46, tb - 34], [300 + k * (60 + lift * 0.3), (tb + fy) / 2 - 6], [fx, fy - 18], 96, 74), fur, 45 + k, { len: 10 }); bigFoot(p, fx + k * 4, fy, 0, palm, run ? 1 + lift / 300 : 1); }
  }
  const back = s.pose === undefined || s.pose === "hang" || s.mode === "stride";
  const drawArms = () => { if (s.only !== "R") arm(p, [sh(-1), ...PL], fur, palm, 51, real); arm(p, [sh(1), ...PR], fur, palm, 52, real); };
  if (back) drawArms();
  // ---- torso ----
  const ty0 = chin - 0.2 * HH, cy = (ty0 + tb) / 2, ry = (tb - ty0) / 2;
  furFill(p, ring(300, cy, real ? 138 : 120, ry, 64, (a, x, y) => 1 + 0.06 * y - 0.05 * Math.abs(x * y)), fur, 61 + (o.seed ?? 0), { len: 14, step: 18 });
  p.poly(ring(300, cy + 34, 66, ry * 0.5, 40), mix(fur, "#fff0d0", real ? 0.12 : 0.3), 0);
  if (!real && !s.noZip) { // costume tells: zip down the front, a duct-tape patch on Gary
    p.stroke([[300, chin + 30], [300, tb - 34]], 13, INK); p.stroke([[300, chin + 30], [300, tb - 34]], 6, "#f2c84a"); for (let y = chin + 36; y < tb - 36; y += 12) p.stroke([[294, y], [306, y]], 3, INK);
    p.poly([[293, chin + 34], [307, chin + 34], [305, chin + 60], [295, chin + 60]], "#f2c84a", 5);
    if (s.who === "gary") { const m = (x) => (s.flip ? 600 - x : x); p.poly([[m(348), cy + 12], [m(398), cy + 2], [m(404), cy + 40], [m(354), cy + 50]], "#b9c2cc", 6); p.stroke([[m(362), cy + 14], [m(392), cy + 38]], 3, "#7d8894"); }
  }
  if (s.badge) { // NEW HIRE lanyard
    p.stroke([[300 - 62, chin + 4], [300, chin + 108]], 9, "#e5322d"); p.stroke([[300 + 62, chin + 4], [300, chin + 108]], 9, "#e5322d");
    p.poly([[218, chin + 100], [382, chin + 100], [382, chin + 204], [218, chin + 204]], "#ffffff", 8); p.poly([[218, chin + 100], [382, chin + 100], [382, chin + 132], [218, chin + 132]], "#2f7de1", 0);
    g.save(); g.textAlign = "center"; g.textBaseline = "middle"; g.translate(300, 0); if (s.flip) g.scale(-1, 1); g.fillStyle = "#fff"; g.font = "bold 22px 'Archivo Black'"; g.fillText("BIGFOOT", 0, chin + 117); g.fillStyle = "#111"; g.font = "bold 30px 'Archivo Black'"; g.fillText("NEW", 0, chin + 154); g.fillText("HIRE", 0, chin + 184); g.restore();
  }
  if (!back && !s.armsOver) drawArms();
  // ---- head ----
  const HT = (s.headTilt ?? 0); g.save(); g.translate(300, chin); g.rotate(HT); g.translate(-300, -chin);
  if (real) drawReal(p, 300, hc + 6, o, s);
  else if (s.head === "mask") drawMask(p, 300, hc + 4, o);
  else if (s.head !== "none") {
    if (s.who === "me") curls(p, 300, hc, "#b8762e", false);
    const dy = tb - 664; g.save(); g.beginPath(); g.ellipse(300, hc, 160, 150, 0, 0, TAU); g.rect(0, 0, 0, 0); g.clip(); g.beginPath(); g.rect(0, hc - 200, 600, 200 + 111 + 8); g.clip(); g.translate(0, dy);
    drawPerson(g, HEADS[s.who], { mode: "stand", expr: s.expr, blink: s.blink, look: s.look, seed: s.who === "me" ? 3 : 8, pose: "hang" }); g.restore();
    if (s.who === "me") curls(p, 300, hc, "#b8762e", true);
    // fluffy collar where the mask came off
    const c = []; for (let i = 0; i <= 12; i++) c.push([300 - 92 + i * 15.3, chin - 2 + Math.sin((i / 12) * Math.PI) * 14]); for (let i = 12; i >= 0; i--) c.push([300 - 100 + i * 16.6, chin + 26 + Math.sin((i / 12) * Math.PI) * 22]);
    furFill(p, c, mix(fur, "#fff0d0", 0.14), 71, { len: 10, step: 16, ticks: 8 });
  }
  g.restore();
  if (!back && s.armsOver) drawArms();
  if (s.held && A.hold) {
    const [hx, hy] = pt(A.hold); drawHeldS(p, s.held, hx, hy, s);
    if (s.held === "phone" && s.pose === "phone") for (const k of [-1, 1]) p.ell(hx + k * 32, hy + 18, 14, 18, palm, 7);
    if (s.pose === "look") for (const k of [-1, 1]) for (const j of [0, 1, 2]) p.ell(hx + k * (66 - j * 3), hy - 6 + j * 22, 20, 12, palm, 7);
    if (s.pose === "holdMask") for (const j of [-1, 0, 1]) p.ell(hx + j * 22, hy + 52 - Math.abs(j) * 5, 12, 18, palm, 7);
    if (s.held === "cash" || s.pose === "phoneR") p.ell(hx, hy + 30, 22, 15, palm, 7);
  }
};
const q = (v, n) => Math.round((v ?? 0) * n) / n;
export const squatch = (s) => card({
  key: ["SQ", s.who, s.head, s.pose, s.expr, q(s.blink, 4), s.mode, s.held ?? "", s.badge ? 1 : 0, s.noZip ? 1 : 0, s.glow ? 1 : 0, q(s.phase, 24), q(s.look, 10), q(s.headTilt, 60), q(s.shake, 3), s.armsOver ? 1 : 0, s.mode === "sit" ? s.seat : 0, s.h, s.flip ? 1 : 0].join("|"),
  draw: (g) => drawSquatch(g, s), h: s.h ?? 1.8, x: s.x, y: s.y ?? 0, z: s.z, flip: s.flip, yaw: s.yaw, tint: s.tint, lit: s.lit, rz: s.rz, rx: s.rx, opacity: s.opacity, shadow: s.shadow });
/** a loose mask (flying, or lying on the ground); size = height in metres */
export const maskCard = (who, o) => card({ key: "MK|" + who, cw: 320, ch: 320, draw: (g) => drawMask(new Pen(g), 160, 168, SUITS[who]), h: o.h ?? 0.55, ...o });
