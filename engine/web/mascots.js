// Football mascot costumes (card canvas 800 x 1000, soles at y = 965) with the wearer's face in an opening under the beak / snout.
// mascot({ who: "hen"|"fox", expr, pose, legs: "stand"|"run"|"kick"|"walk", phase, held: "carton", x,y,z,h, flip, ... }) ; keeperDown({...})
import { Pen, INK, STYLE, mix } from "./toon.js";
import { card } from "./engine.js";
import { drawPerson } from "./people.js";
const TAU = Math.PI * 2;
const FACE = {
  hen: { jacket: "#fbf7ee", pants: "#fbf7ee", boots: "#f2a03a", hat: "none", skin: "#d99a66", noButtons: true },
  fox: { jacket: "#e8742a", pants: "#e8742a", boots: "#3a2a22", hat: "none", skin: "#f3cdb0", noButtons: true, moustache: "#2a1a14" },
};
export const bez = (a, b, c, n = 14) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]); } return o; };
export const limb = (a, b, c, w0, w1) => { const m = bez(a, b, c), L = [], R = []; m.forEach((p, i) => { const q0 = m[Math.max(0, i - 1)], q1 = m[Math.min(m.length - 1, i + 1)], dx = q1[0] - q0[0], dy = q1[1] - q0[1], d = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * (i / (m.length - 1))) / 2; L.push([p[0] - (dy / d) * w, p[1] + (dx / d) * w]); R.push([p[0] + (dy / d) * w, p[1] - (dx / d) * w]); }); const out = [...L, ...R.reverse()]; out.spec = { m, w0, w1 }; return out; };
/** pen whose limbs are drawn as round tubes (no spurs at tight elbows) */
export const mkPen = (g) => { const p = new Pen(g), poly = p.poly.bind(p); p.poly = (pts, col, ol) => { if (!pts.spec || !col) return poly(pts, col, ol); const { m, w0, w1 } = pts.spec, o = ol ?? 11; for (const [add, c] of [[o / 2, INK], [-o / 2, col]]) { g.fillStyle = c; for (let i = 0; i < m.length - 1; i++) for (let k = 0; k <= 6; k++) { const u = k / 6, x = m[i][0] + (m[i + 1][0] - m[i][0]) * u, y = m[i][1] + (m[i + 1][1] - m[i][1]) * u, w = (w0 + (w1 - w0) * ((i + u) / (m.length - 1))) / 2 + add; g.beginPath(); g.arc(x, y, w, 0, TAU); g.fill(); } } }; return p; };
/** pear outline from [y, halfWidth] rows, smoothed, with optional scallops (feathers) */
const pear = (rows, sc = 0, n = 46) => {
  const at = (y) => { for (let i = 0; i < rows.length - 1; i++) { const [y0, w0] = rows[i], [y1, w1] = rows[i + 1]; if (y <= y1) { const t = (y - y0) / (y1 - y0), s = t * t * (3 - 2 * t); return w0 + (w1 - w0) * s; } } return rows[rows.length - 1][1]; };
  const y0 = rows[0][0], y1 = rows[rows.length - 1][0], R = [], L = [];
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI, y = (y0 + y1) / 2 - Math.cos(a) * (y1 - y0) / 2, w = at(y) * Math.min(1, Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(Math.cos(a)), 9)))) + (sc && i > n * 0.42 && i < n - 1 ? Math.abs(Math.sin(i * 1.05)) * sc : 0); R.push([400 + w, y]); L.push([400 - w, y]); }
  return [...R, ...L.reverse()];
};
export const shade = (p, pts, dark = 0.2) => { const g = p.g; g.save(); p.path(pts, true); g.clip(); const gr = g.createLinearGradient(170, 100, 640, 860); gr.addColorStop(0, "rgba(255,255,255,.22)"); gr.addColorStop(0.5, "rgba(0,0,0,0)"); gr.addColorStop(1, `rgba(40,10,60,${dark})`); g.fillStyle = gr; g.fillRect(0, 0, 800, 1000); g.restore(); };
const faceCv = new Map();
const faceImg = (who, s) => {
  const k = [who, s.expr, Math.round((s.blink ?? 0) * 4), Math.round((s.look ?? 0) * 4)].join("|");
  if (!faceCv.has(k)) {
    const c = document.createElement("canvas"); c.width = 1200; c.height = 2000; const g = c.getContext("2d"); g.scale(2, 2);
    drawPerson(g, FACE[who], { mode: "stand", expr: s.expr, blink: s.blink, look: s.look, seed: who === "hen" ? 3 : 8, pose: "hang" });
    const F = { ...STYLE.lastFace }; if (faceCv.size > 60) faceCv.clear(); faceCv.set(k, { c, F });
  }
  return faceCv.get(k);
};
const faceHole = (p, who, s, x, y, rx, ry) => {
  const g = p.g, { c, F } = faceImg(who, s), k = (rx * 2.62) / F.W;
  g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.clip(); g.fillStyle = FACE[who].skin; g.fillRect(x - rx, y - ry, rx * 2, ry * 2);
  g.drawImage(c, x - F.cx * k, y - 4 - F.cy * k, 600 * k, 1000 * k);
  const gr = g.createRadialGradient(x, y + 10, rx * 0.6, x, y, rx * 1.05); gr.addColorStop(0, "rgba(40,10,40,0)"); gr.addColorStop(1, "rgba(40,10,40,.4)"); g.fillStyle = gr; g.fillRect(x - rx, y - ry, rx * 2, ry * 2);
  g.restore(); p.ell(x, y, rx, ry, null, 11);
};
// hand positions (screen-right side; mirrored for the left): [elbow, hand]
const ARMS = {
  hang: [[238, 660], [226, 800]], up: [[300, 420], [280, 210]], up2: [[320, 470], [330, 270]], shrug: [[275, 660], [335, 500]], hold: [[255, 690], [112, 700]],
  cheeks: [[262, 560], [128, 452]], run: [[270, 640], [190, 560]], run2: [[280, 660], [300, 760]], flap: [[290, 560], [370, 520]], flap2: [[290, 620], [370, 660]],
};
const carton = (p, x, y) => { const R = (a, b) => [x + a, y + b]; p.poly([R(-96, -50), R(96, -50), R(90, 76), R(-90, 76)], "#c9925a", 10); p.poly([R(-96, -50), R(-46, -86), R(-12, -50)], "#b07a44", 8); p.poly([R(96, -50), R(52, -84), R(16, -50)], "#b07a44", 8); p.ell(x - 24, y - 62, 18, 16, "#fff8e0", 6); p.poly([R(8, -92), R(40, -92), R(40, -50), R(8, -50)], "#e5322d", 6); p.poly([R(-30, 4), R(30, 4), R(30, 16), R(-30, 16)], "#8a5a2a", 0); };
const arms = (p, pose, shk, fn) => { const A = typeof pose === "string" ? [ARMS[pose], ARMS[pose]] : [ARMS[pose[0]], ARMS[pose[1]]]; [-1, 1].forEach((sd, i) => { const [e, h] = A[i], j = shk ? [Math.sin(shk * 7 + i) * 7, Math.cos(shk * 9 + i) * 7] : [0, 0]; fn(sd, [400 + sd * e[0] * 0.95, e[1]], [400 + sd * h[0] + j[0], h[1] + j[1]]); }); };
const legPos = (s, y0) => { const ph = (s.phase ?? 0) * TAU; return [-1, 1].map((sd) => { if (s.legs === "run" || s.legs === "walk") { const l = Math.max(0, Math.sin(ph + (sd > 0 ? Math.PI : 0))) * (s.legs === "run" ? 125 : 40); return [400 + sd * 72, y0, 400 + sd * (86 + l * 0.15), 952 - l]; } if (s.legs === "kick" && sd < 0) return [400 - 72, y0, 400 - 318, 846]; return [400 + sd * 72, y0, 400 + sd * 88, 952]; }); };

const drawHen = (g, s) => {
  const p = mkPen(g), W = "#fffaf0", O = "#f6a22e", bob = s.legs === "run" || s.legs === "walk" ? -Math.abs(Math.sin((s.phase ?? 0) * TAU)) * 12 : 0;
  // legs + big rubber feet
  for (const [x0, y0, fx, fy] of legPos(s, 820)) { p.poly(limb([x0, y0], [(x0 + fx) / 2 + (fx - x0) * 0.1, (y0 + fy) / 2], [fx, fy - 12], 50, 40), O, 10); const t = s.legs === "kick" && fx < 200 ? -0.5 : 0; g.save(); g.translate(fx, fy); g.rotate(t); for (const k of [-1, 1, 0]) p.ell(k * 38, 4 - (k ? 4 : 0), 34, 20, O, 10); p.ell(0, -8, 42, 18, O, 0); g.restore(); }
  g.save(); g.translate(0, bob);
  const wing = (sd, e, h) => { const dx = h[0] - e[0], dy = h[1] - e[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d; const pts = limb([400 + sd * 140, 560], e, h, 118, 92); p.poly(pts, W, 11); for (const k of [-1, 0, 1]) p.ell(h[0] + ux * 26 + -uy * k * 32, h[1] + uy * 26 + ux * k * 32, 25, 25, W, 10); p.ell(h[0], h[1], 44, 44, W, 0); p.ell((e[0] + h[0]) / 2, (e[1] + h[1]) / 2, 34, 34, W, 0); for (const k of [-1, 1]) p.stroke([[h[0] - ux * 20 - uy * k * 16, h[1] - uy * 20 + ux * k * 16], [h[0] + ux * 22 - uy * k * 16, h[1] + uy * 22 + ux * k * 16]], 6, mix(W, "#8a7a9a", 0.5)); };
  const over = s.pose !== "hang"; if (!over) arms(p, "hang", s.shake, wing);
  // tail feathers
  for (const k of [0, 1, 2]) p.ell(400 + 196, 700 - k * 44, 52, 30, W, 10, 0, 360, -28);
  // comb
  for (const [dx, dy, r] of [[-62, 118, 40], [58, 112, 42], [0, 88, 50]]) p.ell(400 + dx, dy, r, r * 1.12, "#e5322d", 11);
  const body = pear([[112, 60], [190, 148], [330, 168], [470, 158], [560, 182], [700, 226], [800, 214], [872, 120]], 14);
  p.poly(body, W, 12); shade(p, body, 0.24);
  for (const [x, y] of [[300, 700], [370, 745], [450, 730], [515, 690], [330, 800], [420, 812], [490, 785], [270, 620], [540, 610]]) p.arc(x, y, 24, 16, 20, 160, 6, "#cdbfd0");
  // costume eyes
  for (const sd of [-1, 1]) { p.ell(400 + sd * 60, 222, 46, 50, "#ffffff", 10); p.ell(400 + sd * 60 + (s.look ?? 0) * 14 + (sd < 0 ? 8 : -6), 230, 18, 20, "#17121c", 0); p.ell(400 + sd * 60 - 5, 218, 6, 6, "#fff", 0); }
  faceHole(p, "hen", s, 400, 402, 106, 92);
  // beak visor + wattles
  p.poly([[276, 322], [338, 282], [400, 268], [462, 282], [524, 322], [470, 330], [400, 366], [330, 330]], O, 11); p.stroke([[300, 318], [400, 312], [500, 318]], 5, "#b86a14");
  // scarf
  const sc = [[246, 500], [400, 530], [554, 500], [566, 548], [400, 584], [234, 548]]; p.poly(sc, "#e5322d", 10); for (const k of [-110, -40, 34, 104]) p.poly([[400 + k - 14, 522 - Math.abs(k) * 0.14], [400 + k + 14, 522 - Math.abs(k) * 0.14], [400 + k + 12, 572 - Math.abs(k) * 0.16], [400 + k - 14, 572 - Math.abs(k) * 0.16]], "#ffffff", 0);
  p.poly([[452, 552], [512, 544], [524, 690], [462, 698]], "#e5322d", 9); p.poly([[458, 612], [517, 604], [520, 640], [460, 648]], "#ffffff", 0);
  if (s.held === "carton") carton(p, 400, 690);
  if (over) arms(p, s.pose, s.shake, wing);
  g.restore();
};
const drawFox = (g, s) => {
  const p = mkPen(g), F = "#ee7a26", C = "#fff1dc", D = "#4a2a20", N = "#22336e", bob = s.legs === "run" ? -Math.abs(Math.sin((s.phase ?? 0) * TAU)) * 14 : 0;
  // tail
  const sw = Math.sin((s.phase ?? 0) * TAU) * 24; if (!s.noTail) { const tp = limb([520, 780], [690, 800 + sw], [716, 540 + sw], 70, 130); p.poly(tp, F, 12); p.ell(716, 512 + sw, 66, 78, C, 11); p.ell(714, 560 + sw, 58, 40, C, 0); }
  for (const [x0, y0, fx, fy] of legPos(s, 790)) { p.poly(limb([x0, y0], [(x0 + fx) / 2, (y0 + fy) / 2], [fx, fy - 14], 92, 70), F, 11); p.ell(fx, fy - 2, 62, 28, D, 11); }
  g.save(); g.translate(0, bob);
  const armF = (sd, e, h) => { p.ell(h[0], h[1], 42, 40, D, 11); const dx = h[0] - e[0], dy = h[1] - e[1], d = Math.hypot(dx, dy) || 1; p.poly(limb([400 + sd * 122, 560], e, [h[0] - (dx / d) * 24, h[1] - (dy / d) * 24], 92, 70), F, 11); };
  const over = s.pose !== "hang"; if (!over) arms(p, "hang", s.shake, armF);
  // ears
  for (const sd of [-1, 1]) { p.poly([[400 + sd * 36, 190], [400 + sd * 150, 22], [400 + sd * 182, 238]], F, 12); p.poly([[400 + sd * 78, 178], [400 + sd * 140, 78], [400 + sd * 158, 206]], D, 0); }
  // torso in a navy football shirt
  const body = pear([[480, 120], [560, 158], [690, 172], [800, 166], [850, 110]]); p.poly(body, N, 12); shade(p, body, 0.3);
  p.poly([[250, 640], [550, 640], [564, 690], [236, 690]].map(([x, y]) => [x + (x < 400 ? -2 : 2), y]), "#f2a03a", 0); p.poly(body, null, 12);
  // head
  const head = [[400, 132], [500, 158], [566, 250], [610, 352], [556, 384], [566, 430], [508, 448], [460, 512], [400, 526], [340, 512], [292, 448], [234, 430], [244, 384], [190, 352], [234, 250], [300, 158]]; p.poly(head, F, 12);
  for (const sd of [-1, 1]) p.poly([[400 + sd * 112, 326], [400 + sd * 200, 350], [400 + sd * 150, 380], [400 + sd * 158, 424], [400 + sd * 104, 440], [400 + sd * 60, 498], [400 + sd * 20, 516]], C, 0);
  p.poly(head, null, 12);
  for (const sd of [-1, 1]) { p.ell(400 + sd * 70, 238, 40, 34, "#ffe9a0", 9); p.ell(400 + sd * 70 + (s.look ?? 0) * 12 - sd * 8, 242, 13, 20, "#17121c", 0); p.poly([[400 + sd * 22, 226], [400 + sd * 118, 186], [400 + sd * 122, 214], [400 + sd * 26, 244]], F, 8); }
  faceHole(p, "fox", s, 400, 418, 100, 84);
  p.poly([[300, 338], [352, 292], [400, 278], [448, 292], [500, 338], [440, 344], [400, 356], [360, 344]], C, 10); p.ell(400, 290, 34, 24, "#17121c", 6); p.ell(390, 282, 8, 6, "#fff", 0);
  if (over) arms(p, s.pose, s.shake, armF);
  g.restore();
};
const q = (v, n) => Math.round((v ?? 0) * n) / n;
export const drawMascot = (g, s) => (s.who === "hen" ? drawHen : drawFox)(g, { pose: "hang", expr: "neutral", legs: "stand", ...s });
export const mascot = (s) => card({ key: ["MC", s.who, s.pose, s.expr, q(s.blink, 4), s.legs, q(s.phase, 16), q(s.look, 4), q(s.shake, 3), s.held ?? "", s.noTail ? 1 : 0].join("|"), cw: 800, ch: 1000, scale: 1.3,
  draw: (g) => drawMascot(g, s), h: s.h ?? 1.95, x: s.x, y: s.y ?? 0, z: s.z, flip: s.flip, yaw: s.yaw, tint: s.tint, lit: s.lit, rz: s.rz, rx: s.rx, opacity: s.opacity, shadow: s.shadow });

/** goalkeeper lying face down in the mud, side on (1000 x 460, ground at y = 430) */
export const drawKeeper = (g, s = {}) => {
  const p = mkPen(g), J = "#b6e02c", b = (s.breath ?? 0) * 8, tw = (s.twitch ?? 0) * 26;
  // far leg, near leg (socks + boots)
  p.poly(limb([360, 340], [240, 372], [120, 372], 78, 52), "#24242c", 11); p.poly(limb([350, 360], [250, 300 - tw], [150, 268 - tw], 80, 52), "#24242c", 11);
  p.ell(96, 378, 44, 30, "#e5322d", 11); p.ell(134, 244 - tw, 34, 46, "#e5322d", 11);
  // shorts + jersey
  p.poly([[300, 402], [306, 300 - b], [372, 262 - b], [456, 270 - b], [470, 412]], "#1d1d24", 12);
  p.poly([[420, 412], [424, 278 - b], [520, 250 - b], [640, 276 - b], [700, 336], [706, 416]], J, 12);
  g.save(); g.fillStyle = "#1d1d24"; g.font = "bold 96px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.translate(560, 336 - b); if (s.flip) g.scale(-1, 1); g.fillText("1", 0, 0); g.restore();
  // arms + big gloves stretched forward
  p.poly(limb([650, 350], [770, 330], [872, 372], 66, 50), J, 11); p.ell(908, 376, 48, 36, "#ffffff", 11); for (const k of [-1, 0, 1]) p.ell(946, 376 + k * 20, 22, 12, "#ffffff", 7);
  // back of the head, face planted in the mud
  p.ell(752, 352, 84, 82, "#e8b48a", 12); p.poly([[668, 352], [676, 300], [716, 268], [760, 262], [808, 282], [836, 330], [834, 372], [790, 356], [740, 372], [700, 350]], "#6a3a1a", 11); p.ell(716, 372, 16, 22, "#e8b48a", 8);
  // mud lip + splats
  for (const [x, rx, ry] of [[150, 90, 16], [330, 120, 20], [540, 130, 18], [750, 120, 24], [900, 70, 15]]) p.ell(x, 424, rx, ry, "#6a4526", 0); for (const [x, rx] of [[300, 70], [620, 90], [840, 60]]) p.ell(x, 420, rx, 7, "#86592f", 0);
  for (const [x, y, r] of [[520, 300, 13], [600, 330, 9], [480, 330, 10], [350, 330, 12], [800, 310, 10], [700, 300, 8]]) p.ell(x, y - b, r, r * 0.8, "#6a4526", 4);
};
export const keeperDown = (s) => card({ key: ["KD", q(s.breath, 6), q(s.twitch, 6), s.flip ? 1 : 0].join("|"), cw: 1000, ch: 460, scale: 1.3, draw: (g) => drawKeeper(g, s), h: s.h ?? 0.9, x: s.x, y: s.y ?? -0.02, z: s.z, yaw: s.yaw, flip: s.flip });
