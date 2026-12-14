// "A Claw Machine Dropped a Key With My Address on It" — original first-person suspense short.
// Voice 2 (Kokoro am_michael x1.12). 30 fps. Picture timed to phrases.js.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt } from "../../people.js";
import { tex } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
const SH = [
  { id: "cold", a: 0, b: 56 },
  { id: "tag", a: 56, b: 108 },
  { id: "drop", a: 108, b: 156 },
  { id: "pocket", a: 156, b: 220 },
  { id: "fresh", a: 220, b: 270 },
  { id: "inside", a: 270, b: 359 },
  { id: "tags", a: 359, b: 424 },
  { id: "woman", a: 424, b: 478 },
  { id: "herTag", a: 478, b: 496 },
  { id: "house", a: 496, b: 519 },
  { id: "walk", a: 519, b: 611 },
  { id: "grin", a: 611, b: 659 },
  { id: "grin2", a: 659, b: 715 },
  { id: "cutter", a: 715, b: 750 },
  { id: "map", a: 750, b: 838 },
  { id: "mapX", a: 838, b: 919 },
  { id: "horror", a: 919, b: 967 },
  { id: "limp", a: 967, b: 1023 },
  { id: "sub", a: 1023, b: TOTAL - 14 },
  { id: "loop", a: TOTAL - 14, b: TOTAL },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const SUBF = 1028, CLICK = 1068, PALE = 452;
const KICKS = [0, 56, 108, 220, 270, 359, 424, 452, 478, 496, 611, 659, 715, 750, 838, 919, 924, 967, 987, 1092];
const attPos = (f) => { const t = clamp((f - 519) / 80); return { x: lerp(3.0, 0.65, smooth(t)), z: lerp(0.7, 0.3, t), t }; };

const MA = [-0.5, 0, -1.2]; // my claw machine
let W = {};
const L3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x) => Math.max(0, Math.min(1, x));
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const sign = (key, label, bg, fg, w = 512, h = 160, font = "bold 96px 'Archivo Black'") => tex(key, w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, w / 2, h / 2 + 4); });

// ---------------- painted things ----------------
const INKC = "#241726";
/** a key drawn with its bow at (x,y), pointing down (rot 0), length L */
const drawKey = (g, x, y, rot, L, col = "#ffd84a", shine = true) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.lineJoin = "round";
  const r = L * 0.2, sw = L * 0.085;
  g.lineWidth = Math.max(2, L * 0.035); g.strokeStyle = INKC; g.fillStyle = col;
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "rgba(0,0,0,.55)"; g.beginPath(); g.arc(0, -r * 0.2, r * 0.34, 0, 7); g.fill();
  g.fillStyle = col; g.beginPath(); g.rect(-sw / 2, r * 0.8, sw, L - r); g.fill(); g.stroke();
  // teeth
  g.beginPath(); g.moveTo(sw / 2, L * 0.6); g.lineTo(sw / 2 + L * 0.09, L * 0.63); g.lineTo(sw / 2 + L * 0.05, L * 0.7); g.lineTo(sw / 2 + L * 0.1, L * 0.76); g.lineTo(sw / 2 + L * 0.04, L * 0.82); g.lineTo(sw / 2 + L * 0.09, L * 0.88); g.lineTo(sw / 2, L * 0.95); g.closePath(); g.fill(); g.stroke();
  if (shine) { g.fillStyle = "rgba(255,255,255,.7)"; g.fillRect(-sw / 2 + sw * 0.18, r * 1.1, sw * 0.22, L * 0.5); g.beginPath(); g.arc(-r * 0.45, -r * 0.5, r * 0.2, 0, 7); g.fill(); }
  g.restore();
};
const drawTag = (g, x, y, w, h, rot, bg, fg, l1, l2, f1, f2) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.lineJoin = "round";
  g.fillStyle = bg; g.strokeStyle = INKC; g.lineWidth = Math.max(3, h * 0.035);
  g.beginPath(); g.moveTo(-w / 2 + h * 0.3, -h / 2); g.lineTo(w / 2, -h / 2); g.lineTo(w / 2, h / 2); g.lineTo(-w / 2 + h * 0.3, h / 2); g.lineTo(-w / 2, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#fbf7ee"; g.beginPath(); g.arc(-w / 2 + h * 0.22, 0, h * 0.09, 0, 7); g.fill(); g.stroke();
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `bold ${f1}px 'Archivo Black'`; g.fillText(l1, h * 0.12, l2 ? -h * 0.16 : 2);
  if (l2) { g.font = `bold ${f2}px 'Archivo Black'`; g.fillText(l2, h * 0.12, h * 0.24); }
  g.restore();
};
/** hero key hanging from its ring: 512 x 768 */
const heroKey = (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.lineWidth = 12; g.strokeStyle = "#c9ccd4"; g.beginPath(); g.arc(256, 70, 50, 0, 7); g.stroke();
  g.lineWidth = 4; g.strokeStyle = INKC; g.beginPath(); g.arc(256, 70, 56, 0, 7); g.stroke(); g.beginPath(); g.arc(256, 70, 44, 0, 7); g.stroke();
  drawKey(g, 256, 190, 0, 520);
  g.strokeStyle = "#f4f1ea"; g.lineWidth = 6; g.beginPath(); g.moveTo(275, 118); g.lineTo(300, 400); g.stroke();
  drawTag(g, 262, 500, 470, 190, -0.06, "#e5322d", "#ffffff", "14 ELM ST", null, 82, 0);
};
const handPalm = (g, skin) => { g.lineJoin = "round"; g.lineWidth = 12; g.strokeStyle = INKC; g.fillStyle = skin; };
/** hand holding the key + tag up to camera: 1024 x 1024 */
const tagHand = (g, w, h, label = "14 ELM ST", skin = "#f0c8a8", sleeve = "#6a3fc0", tagCol = "#e5322d") => {
  g.clearRect(0, 0, w, h);
  drawKey(g, 430, 170, 0.18, 700);
  g.strokeStyle = "#f4f1ea"; g.lineWidth = 9; g.beginPath(); g.moveTo(450, 120); g.lineTo(560, 300); g.stroke();
  drawTag(g, 500, 430, 640, 250, -0.1, tagCol, "#ffffff", label, null, 104, 0);
  handPalm(g, skin);
  for (const [x, y] of [[300, 720], [330, 790], [360, 860], [400, 925]]) { g.beginPath(); g.ellipse(x, y, 92, 52, -0.3, 0, 7); g.fill(); g.stroke(); }
  g.beginPath(); g.ellipse(170, 640, 56, 120, 0.5, 0, 7); g.fill(); g.stroke();
  g.fillStyle = sleeve; g.beginPath(); g.moveTo(330, 1024); g.lineTo(560, 900); g.lineTo(700, 1024); g.closePath(); g.fill(); g.stroke();
};
/** open palm: my worn old key vs the shiny new copy: 1024 x 1024 */
const twoKeys = (g, w, h) => {
  g.clearRect(0, 0, w, h);
  handPalm(g, "#f0c8a8");
  for (const [x, y, r] of [[250, 330, -0.25], [400, 270, -0.08], [560, 265, 0.08], [710, 300, 0.22]]) { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.ellipse(0, 0, 58, 150, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
  g.beginPath(); g.ellipse(500, 640, 370, 300, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(880, 620, 70, 170, -0.6, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(500, 960, 190, 120, 0, 0, 7); g.fill(); g.stroke();
  // old keyring (left): dull, scratched
  g.lineWidth = 10; g.strokeStyle = "#8a8f99"; g.beginPath(); g.arc(300, 500, 46, 0, 7); g.stroke();
  drawKey(g, 300, 560, 0.25, 330, "#a8935a", false);
  drawKey(g, 330, 560, -0.25, 300, "#9aa0a8", false);
  g.fillStyle = "rgba(60,40,10,.35)"; for (let i = 0; i < 14; i++) g.fillRect(260 + (i * 37) % 90, 640 + (i * 53) % 180, 8, 8);
  g.fillStyle = "#6a3fc0"; g.strokeStyle = INKC; g.lineWidth = 6; g.beginPath(); g.ellipse(230, 540, 40, 30, 0.4, 0, 7); g.fill(); g.stroke();
  // new copy (right): bright, with the red tag + metal shavings
  drawKey(g, 650, 470, -0.12, 380, "#ffe25a", true);
  drawTag(g, 640, 770, 360, 120, 0.08, "#e5322d", "#ffffff", "14 ELM ST", null, 48, 0);
  g.fillStyle = "#e8ecf2"; for (let i = 0; i < 18; i++) { const x = 600 + (i * 61) % 170, y = 720 + (i * 29) % 110; g.fillRect(x, y, 6 + (i % 3) * 3, 3); }
};
/** pile of keys (machine fill): 512 x 512 */
const keyPile = (g, r, w, h) => {
  g.fillStyle = "#3a2a1a"; g.fillRect(0, 0, w, h);
  const cols = ["#ffd84a", "#e8c040", "#f2d27a", "#c9ccd4", "#d8a84a"];
  for (let i = 0; i < 120; i++) {
    const x = r() * w, y = r() * h, rot = r() * 6.28, L = 70 + r() * 40;
    drawKey(g, x, y, rot, L, cols[(r() * cols.length) | 0], r() < 0.5);
    if (r() < 0.35) drawTag(g, x + 20, y + 20, 70, 36, rot, ["#e5322d", "#fbf7ee", "#f2c14e"][(r() * 3) | 0], "#2b2b33", "", null, 10, 0);
  }
};
const PILE_TAGS = [["16 ELM ST", "#fbf7ee", "#2b2b33"], ["9 ELM ST", "#f2c14e", "#2b2b33"], ["22 ELM ST", "#e5322d", "#ffffff"], ["11 ELM ST", "#2fb5c9", "#ffffff"], ["18 ELM ST", "#fbf7ee", "#e5322d"], ["7 ELM ST", "#f2c14e", "#2b2b33"]];
const pileTag = (i) => tex("pt" + i, 400, 330, (g, r, w, h) => {
  g.clearRect(0, 0, w, h);
  drawKey(g, 70, 80, -0.9, 230, ["#ffd84a", "#c9ccd4", "#f2d27a"][i % 3], true);
  const [t, bg, fg] = PILE_TAGS[i]; drawTag(g, 215, 210, 360, 150, 0, bg, fg, t, null, 60, 0);
});
/** wall map of ELM ST, every house circled: 700 x 1100 */
const streetMap = (g, r, w, h) => {
  g.fillStyle = "#f3ead2"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#b9c9a0"; g.fillRect(0, 0, w, h); g.fillStyle = "#f3ead2"; g.fillRect(16, 16, w - 32, h - 32);
  g.fillStyle = "#8a8f99"; g.fillRect(300, 150, 100, h - 180);
  g.strokeStyle = "#f4f1ea"; g.lineWidth = 6; g.setLineDash([30, 24]); g.beginPath(); g.moveTo(350, 130); g.lineTo(350, h - 40); g.stroke(); g.setLineDash([]);
  g.fillStyle = "#2b2b33"; g.font = "bold 84px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ELM ST", w / 2, 62);
  for (let i = 0; i < 7; i++) for (const side of [0, 1]) {
    const x = side ? 530 : 170, y = 232 + i * 124, n = side ? 4 + i * 2 : 3 + i * 2;
    g.fillStyle = ["#e8b0a0", "#a0c0e0", "#e8d890", "#b0d8b0"][(i + side) % 4]; g.strokeStyle = INKC; g.lineWidth = 5;
    g.fillRect(x - 70, y - 40, 140, 90); g.strokeRect(x - 70, y - 40, 140, 90);
    g.beginPath(); g.moveTo(x - 82, y - 40); g.lineTo(x, y - 82); g.lineTo(x + 82, y - 40); g.closePath(); g.fillStyle = "#8a5a3a"; g.fill(); g.stroke();
    g.strokeStyle = "#e5322d"; g.lineWidth = 9; g.beginPath(); g.ellipse(x, y - 4, 108, 78, 0.1 * (i % 2 ? 1 : -1), 0.2, 6.3); g.stroke();
    if (n === 14) { g.lineWidth = 14; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 80, y - 70); g.lineTo(x + 80, y + 60); g.moveTo(x + 80, y - 70); g.lineTo(x - 80, y + 60); g.stroke(); g.lineCap = "butt"; }
    g.font = "bold 58px 'Archivo Black'"; g.lineWidth = 12; g.strokeStyle = "#fbf7ee"; g.lineJoin = "round"; if (n === 14) g.strokeText(String(n), x, y + 8);
    g.fillStyle = "#2b2b33"; g.fillText(String(n), x, y + 8);
    // little key icon = "copied"
    drawKey(g, side ? x + 100 : x - 100, y + 30, side ? -0.5 : 0.5, 58, "#ffd84a", false);
  }
  g.save(); g.translate(330, 795); g.rotate(-0.06); g.fillStyle = "#ffe14a"; g.fillRect(-180, -38, 360, 76); g.strokeStyle = INKC; g.lineWidth = 4; g.strokeRect(-180, -38, 360, 76); g.fillStyle = "#e5322d"; g.font = "bold 44px 'Archivo Black'"; g.fillText("DONE: TONIGHT", 0, 4); g.restore();
};
const pegboard = (g, r, w, h) => {
  g.fillStyle = "#a87a4a"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#6a4a2a"; for (let y = 20; y < h; y += 40) for (let x = 20; x < w; x += 40) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) {
    const x = 50 + i * 115 + (row % 2) * 40, y = 60 + row * 240;
    g.fillStyle = "#c9ccd4"; g.fillRect(x - 4, y - 10, 8, 30);
    for (let k = 0; k < 3; k++) drawKey(g, x - 14 + k * 14, y + 24, (k - 1) * 0.18, 120, ["#ffd84a", "#c9ccd4", "#e8c040"][k], true);
    drawTag(g, x + 30, y + 150, 80, 40, 0.3, ["#e5322d", "#fbf7ee", "#f2c14e"][(i + row) % 3], "#2b2b33", "", null, 10, 0);
  }
};
const arcadeCarpet = (g, r, w, h) => {
  g.fillStyle = "#14122e"; g.fillRect(0, 0, w, h);
  const cols = ["#ff3fa4", "#3fe0ff", "#ffe14a", "#7a5cff"];
  for (let i = 0; i < 70; i++) {
    g.strokeStyle = cols[i % 4]; g.lineWidth = 5; const x = r() * w, y = r() * h;
    if (i % 3 === 0) { g.beginPath(); g.arc(x, y, 10 + r() * 14, 0, 7); g.stroke(); }
    else if (i % 3 === 1) { g.beginPath(); g.moveTo(x, y); for (let k = 1; k < 5; k++) g.lineTo(x + k * 14, y + (k % 2 ? -12 : 12)); g.stroke(); }
    else { g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 14, y + 10); g.lineTo(x - 14, y + 10); g.closePath(); g.stroke(); }
  }
};
const gameScreen = (seed) => tex("gs" + seed, 256, 200, (g, r, w, h) => {
  g.fillStyle = ["#1a1050", "#08303a", "#3a0a2a"][seed % 3]; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 18; i++) { g.fillStyle = ["#ff3fa4", "#3fe0ff", "#ffe14a", "#7aff6a"][(i + seed) % 4]; g.fillRect(r() * w, r() * h, 10 + r() * 24, 10 + r() * 16); }
  g.fillStyle = "#fff"; g.font = "bold 30px 'Archivo Black'"; g.textAlign = "center"; g.fillText(["SCORE 4200", "PLAYER 1", "GO!"][seed % 3], w / 2, 34);
});
const machineSign = (label, bg, fg, win) => (g, w, h) => {
  g.fillStyle = win ? "#ffe14a" : bg; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) { g.fillStyle = (i + (win ? 1 : 0)) % 2 ? "#fff6c8" : "#ffb03a"; g.beginPath(); g.arc(16 + i * 32, 14, 8, 0, 7); g.fill(); g.beginPath(); g.arc(16 + i * 32, h - 14, 8, 0, 7); g.fill(); }
  g.fillStyle = win ? "#e5322d" : fg; g.font = "bold 92px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(win ? "WINNER!" : label, w / 2, h / 2 + 4);
};

// ---------------- builders ----------------
const clawMachine = (E, parent, x, z, col, label, signFg) => {
  const { THREE } = E;
  const g = E.group(x, 0, z, parent);
  const cm = E.mat(col), chrome = E.mat("#9aa3b2"), dark = E.mat("#1d1d24");
  E.box(0.8, 0.85, 0.75, cm, 0, 0, 0, 0, g);
  E.box(0.82, 0.05, 0.77, chrome, 0, 0.82, 0, 0, g);
  E.box(0.8, 0.07, 0.22, dark, 0, 0.74, 0.47, 0, g);
  E.cyl(0.012, 0.012, 0.11, chrome, -0.15, 0.81, 0.48, 8, g); E.sphere(0.03, E.mat("#e5322d"), -0.15, 0.93, 0.48, 1, 1, 1, g);
  E.cyl(0.04, 0.04, 0.025, E.mat("#3fe07a", { emissive: "#3fe07a", ei: 0.7 }), 0.13, 0.81, 0.48, 16, g);
  E.plane(0.24, 0.22, E.mat("#07060a"), -0.22, 0.38, 0.377, 0, 0, g);
  E.box(0.28, 0.03, 0.04, chrome, -0.22, 0.26, 0.38, 0, g);
  E.plane(0.12, 0.05, E.mat("#2b2b33"), 0.2, 0.55, 0.377, 0, 0, g);
  E.plane(0.5, 0.12, E.mat(sign("ins" + label, "INSERT COIN", "#1d1d24", "#ffe14a", 400, 96, "bold 54px 'Archivo Black'"), { emissive: "#ffffff", ei: 0.35 }), 0.05, 0.62, 0.377, 0, 0, g).userData.noink = true;
  for (const [px, pz] of [[-0.39, -0.355], [0.39, -0.355], [-0.39, 0.355], [0.39, 0.355]]) E.box(0.035, 1.0, 0.035, chrome, px, 0.85, pz, 0, g);
  const gm = new THREE.MeshBasicMaterial({ color: "#cfefff", transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide });
  for (const [w, px, pz, ry] of [[0.76, 0, 0.36, 0], [0.7, -0.38, 0, Math.PI / 2], [0.7, 0.38, 0, Math.PI / 2]]) { const pl = E.plane(w, 1.0, gm, px, 1.35, pz, ry, 0, g); pl.userData.card = true; }
  E.plane(0.78, 1.0, E.mat(P.fabric(col, "#ffffff", "stars", 1, 1), { emissive: col, ei: 0.25 }), 0, 1.35, -0.36, 0, 0, g);
  const pile = E.box(0.76, 0.3, 0.7, E.mat(tex("keypile", 512, 512, keyPile)), 0, 0.85, 0, 0, g); pile.castShadow = false;
  // plush layer on top (spheres with ears), leaving gaps
  const pc = ["#ff8fb8", "#8fd8ff", "#ffe08a", "#b8f08a", "#d8a8ff", "#ffb080"];
  const spots = [[-0.27, -0.22], [-0.05, -0.25], [0.2, -0.2], [0.29, 0.05], [-0.28, 0.05], [-0.22, 0.26], [0.29, 0.28]];
  spots.forEach(([sx, sz], i) => {
    const m = E.mat(pc[i % pc.length]);
    E.sphere(0.085, m, sx, 1.2, sz, 1.1, 0.85, 1, g);
    E.sphere(0.03, m, sx - 0.05, 1.28, sz, 1, 1, 1, g); E.sphere(0.03, m, sx + 0.05, 1.28, sz, 1, 1, 1, g);
    for (const ex of [-0.025, 0.025]) E.sphere(0.009, dark, sx + ex, 1.22, sz + 0.08, 1, 1, 1, g);
  });
  E.box(0.84, 0.34, 0.79, E.mat("#1d1d24"), 0, 1.85, 0, 0, g);
  const st = E.dynTex(512, 200);
  st.set("n", machineSign(label, col, signFg, false));
  E.plane(0.8, 0.3, new THREE.MeshBasicMaterial({ map: st.tex, toneMapped: false }), 0, 2.02, 0.4, 0, 0, g).userData.noink = true;
  // claw
  const claw = E.group(0.1, 1.7, 0, g);
  const cable = E.cyl(0.004, 0.004, 1.0, chrome, 0, 0.05, 0, 6, claw);
  E.cyl(0.035, 0.045, 0.06, chrome, 0, 0, 0, 16, claw);
  E.box(0.03, 0.03, 0.03, E.mat("#ffe14a"), 0, 0.06, 0, 0, claw);
  const prongs = [];
  for (let i = 0; i < 3; i++) {
    const pg = E.group(0, 0, 0, claw); pg.rotation.y = i * (Math.PI * 2 / 3) + 0.5;
    const arm = E.group(0.03, 0.0, 0, pg);
    E.box(0.012, 0.12, 0.014, chrome, 0.0, -0.12, 0, 0, arm);
    const tip = E.box(0.012, 0.045, 0.014, chrome, -0.008, -0.155, 0, 0, arm); tip.rotation.z = -0.7;
    prongs.push(arm);
  }
  return { g, claw, prongs, sign: st, cable, col, label, signFg };
};

export const build = (E) => {
  const { THREE } = E;
  const basic = (t, o = {}) => new THREE.MeshBasicMaterial({ map: t, toneMapped: false, ...o });
  // ================= ARCADE =================
  const ar = S.room({ x: 0, z: 0, w: 8, d: 7, h: 3.0, floor: tex("arcCarpet", 512, 512, arcadeCarpet), wall: P.wallpaper("#2a1f4a", "#251a42", 4, 1.5), ceil: P.plaster("#2a2436", 3, 3), walls: ["n", "e", "w"], skirt: "#ff3fa4" });
  ar.children[0].material.map.repeat.set(4, 4);
  // neon strips
  for (const [x, z, ry, L, c] of [[0, -3.44, 0, 7.6, "#ff3fa4"], [-3.94, 0, Math.PI / 2, 6.6, "#3fe0ff"], [3.94, 0, Math.PI / 2, 6.6, "#3fe0ff"]]) {
    E.box(L, 0.04, 0.04, E.mat(c, { emissive: c, ei: 1.4 }), x, 2.55, z, ry, ar).castShadow = false;
    E.box(L, 0.04, 0.04, E.mat(c, { emissive: c, ei: 1.2 }), x, 0.2, z, ry, ar).castShadow = false;
  }
  E.plane(2.4, 0.5, E.mat(sign("starlite", "STARLITE ARCADE", "#120c24", "#ff6ac0", 1024, 210, "bold 120px 'Archivo Black'"), { emissive: "#ffffff", ei: 0.6 }), -0.6, 2.2, -3.43, 0, 0, ar).userData.noink = true;
  // claw machines
  W.mA = clawMachine(E, ar, MA[0], MA[2], "#e0407a", "MEGA CLAW", "#ffffff");
  W.mB = clawMachine(E, ar, 0.5, -1.2, "#2fb5c9", "LUCKY CLAW", "#ffffff");
  W.mC = clawMachine(E, ar, -1.5, -1.2, "#e8b83a", "PRIZE KING", "#2b2b33");
  // arcade cabinets: back wall + west wall
  const cab = (x, z, ry, col, seed) => {
    const g = E.group(x, 0, z, ar); g.rotation.y = ry;
    E.box(0.7, 1.75, 0.7, E.mat(col), 0, 0, 0, 0, g);
    E.plane(0.52, 0.42, E.mat(gameScreen(seed), { emissive: "#ffffff", emap: gameScreen(seed), ei: 0.9 }), 0, 1.3, 0.36, 0, -0.2, g).userData.noink = true;
    E.box(0.7, 0.08, 0.3, E.mat("#1d1d24"), 0, 0.95, 0.42, 0, g);
    E.sphere(0.025, E.mat("#e5322d"), -0.12, 1.06, 0.45, 1, 1, 1, g); E.sphere(0.025, E.mat("#3fe0ff"), 0.08, 1.06, 0.45, 1, 1, 1, g);
    E.plane(0.6, 0.16, E.mat(col, { emissive: col, ei: 0.6 }), 0, 1.65, 0.36, 0, 0, g);
  };
  cab(-2.6, -3.0, 0, "#3a5cff", 0); cab(-1.7, -3.0, 0, "#ff3fa4", 1); cab(1.4, -3.0, 0, "#3fe07a", 2); cab(2.3, -3.0, 0, "#ffb03a", 3);
  cab(-3.55, -1.4, Math.PI / 2, "#7a5cff", 4); cab(-3.55, -0.4, Math.PI / 2, "#e5322d", 5); cab(-3.55, 0.6, Math.PI / 2, "#3fe0ff", 6);
  // prize counter (east wall)
  E.box(0.6, 1.0, 2.6, E.mat("#ff3fa4"), 3.35, 0, 0, 0, ar);
  E.box(0.66, 0.05, 2.66, E.mat("#d8dde6"), 3.35, 1.0, 0, 0, ar);
  E.plane(2.5, 0.5, E.mat(sign("prizes", "PRIZES", "#2a1f4a", "#ffe14a", 1024, 200, "bold 130px 'Archivo Black'"), { emissive: "#ffffff", ei: 0.3 }), 3.04, 0.5, 0, -Math.PI / 2, 0, ar).userData.noink = true;
  for (const [z, c] of [[0.9, "#ff8fb8"], [1.1, "#8fd8ff"], [0.7, "#ffe08a"]]) { E.sphere(0.09, E.mat(c), 3.3, 1.12, z, 1, 0.9, 1, ar); }
  // key cutter on the counter
  const kc = E.group(3.35, 1.025, -0.6, ar); W.kc = kc;
  E.box(0.34, 0.12, 0.26, E.mat("#3a4250"), 0, 0, 0, 0, kc);
  E.box(0.08, 0.08, 0.12, E.mat("#8a96a6"), 0.0, 0.12, 0, 0, kc);
  W.wheel = E.cyl(0.06, 0.06, 0.03, E.mat("#c6ccd3"), 0, 0.2, 0.04, 20, kc); W.wheel.rotation.x = Math.PI / 2; W.wheel.position.set(0.0, 0.22, 0.02);
  E.box(0.1, 0.07, 0.03, E.mat("#2b2b33"), 0, 0.2, -0.05, 0, kc); E.box(0.12, 0.05, 0.06, E.mat("#5a6a7a"), 0.1, 0.12, 0.1, 0, kc); E.plane(0.24, 0.06, E.mat(sign("kcLbl", "KEY-MATIC", "#3a4250", "#ffe14a", 400, 100, "bold 64px 'Archivo Black'")), 0, 0.06, 0.131, 0, 0, kc);
  W.cutKey = E.plane(0.14, 0.035, basic(tex("cutKey", 512, 128, (g, r, w, h) => { g.clearRect(0, 0, w, h); drawKey(g, 50, 64, -Math.PI / 2, 440, "#ffe25a", true); }), { transparent: true, alphaTest: 0.1 }), 0.04, 0.16, 0.135, -Math.PI / 2, 0, kc);
  W.cutKey.rotation.set(-Math.PI / 2 + 0.2, -Math.PI / 2, 0, "YXZ"); W.cutKey.userData.noink = true; W.cutKey.userData.skipND = true;
  W.sparks = [];
  for (let i = 0; i < 10; i++) { const s = E.box(0.006, 0.006, 0.006, E.mat("#ffb03a", { emissive: "#ffb03a", ei: 2 }), 0, 0, 0, 0, kc); s.castShadow = false; s.userData.noink = true; W.sparks.push(s); }
  for (let i = 0; i < 12; i++) E.box(0.03, 0.006, 0.01, E.mat("#e8ecf2"), -0.12 + (i * 0.037) % 0.24, 0.12, 0.1 + (i * 0.019) % 0.05, i * 0.7, kc).castShadow = false;
  E.plane(0.7, 0.24, E.mat(sign("keyscut", "KEYS CUT HERE", "#ffe14a", "#111111", 768, 256, "bold 92px 'Archivo Black'"), { emissive: "#ffffff", ei: 0.3 }), 3.955, 1.62, -0.6, -Math.PI / 2, 0, ar).userData.noink = true;
  // blank keys tray
  E.box(0.3, 0.03, 0.18, E.mat("#2b2b33"), 3.35, 1.025, -1.05, 0, ar);
  // wall behind the counter: pegboard of keys + street map
  E.plane(1.9, 1.3, E.mat(tex("pegboard", 1024, 1024, pegboard)), 3.97, 1.85, -0.1, -Math.PI / 2, 0, ar);
  W.mapP = E.plane(0.7, 1.1, E.mat(tex("streetMap", 700, 1100, streetMap)), 3.96, 1.95, 0.3, -Math.PI / 2, 0, ar); W.mapP.userData.noink = true;
  E.box(0.02, 1.14, 0.74, E.mat("#2b2b33"), 3.978, 1.4, 0.3, 0, ar);
  for (const x of [-2, 0, 2]) S.ceilingLamp(ar, x, 3.0, 0.6, true);
  // hero key under the claw + falling copies
  const hk = tex("heroKey", 512, 768, (g, r, w, h) => heroKey(g, w, h)); hk.wrapS = hk.wrapT = THREE.ClampToEdgeWrapping;
  W.hero = E.plane(0.11, 0.165, basic(hk, { transparent: true, alphaTest: 0.1 }), 0, 0, 0, 0, 0); W.hero.userData.card = true;
  // tags lying on the pile of my machine
  W.ptags = [[-0.12, 0.02, 0.4], [0.08, 0.12, -0.3], [-0.06, 0.2, 0.1], [0.16, -0.06, 0.6], [-0.2, -0.1, -0.5], [0.0, -0.14, 0.2]].map(([lx, lz, r], i) => {
    const pl = E.plane(0.13, 0.107, basic(pileTag(i), { transparent: true, alphaTest: 0.1 }), MA[0] + lx, 1.153 + i * 0.0006, MA[2] + lz, 0, -Math.PI / 2);
    pl.rotation.set(-Math.PI / 2, 0, r * 0.4, "XYZ"); pl.userData.card = true; return pl;
  });
  // hand inserts (rig in front of my machine)
  W.rig = E.group(-1.0, 1.3, 0.3);
  W.tagHand = E.plane(0.17, 0.17, basic(tex("tagHand", 1024, 1024, (g, r, w, h) => tagHand(g, w, h)), { transparent: true, alphaTest: 0.1 }), 0, 0, 0, 0, 0, W.rig); W.tagHand.userData.card = true;
  W.herTag = E.plane(0.17, 0.17, basic(tex("herTag", 1024, 1024, (g, r, w, h) => tagHand(g, w, h, "16 ELM ST", "#d8c4b4", "#2fae7a", "#2f7de1")), { transparent: true, alphaTest: 0.1 }), 0, 0, 0, 0, 0, W.rig); W.herTag.userData.card = true;
  W.twoKeys = E.plane(0.17, 0.17, basic(tex("twoKeys", 1024, 1024, (g, r, w, h) => twoKeys(g, w, h)), { transparent: true, alphaTest: 0.1 }), 0, 0, 0, 0, 0, W.rig); W.twoKeys.userData.card = true;
};

// ---------------- lights ----------------
const ARC = (glow = 1) => ({ bg: "#0a0814", sky: "#9a8aff", ground: "#2a1030", hemi: 0.85, amb: 0.36, ambCol: "#c0b0f0", sun: { color: "#d8c8ff", i: 0.5, dir: [0.3, 1, 0.7], at: [0, 0.5, -0.6], size: 6 },
  points: [{ color: "#ff4ab0", i: 1.2, pos: [-2.2, 2.3, 0.6], dist: 5 }, { color: "#4ae0ff", i: 1.1, pos: [2.0, 2.3, 0.6], dist: 5 }, { color: "#fff0d8", i: 1.3 * glow, pos: [MA[0], 1.65, MA[2] + 0.1], dist: 1.6 }, { color: "#ffd9a0", i: 1.1, pos: [3.0, 2.2, -0.2], dist: 3.5 }], tint: "#eee8ff" });
const NG = { sat: 1.16, gain: [1.05, 1.02, 1.08], lift: [0.02, 0.008, 0.03], vig: 0.3 };

// claw path per shot (local coords inside machine A)
const clawState = (f, id) => {
  if (id === "cold" || id === "loop") { const t = id === "loop" ? (f - (TOTAL - 14)) / 46 : f / 46; return { x: 0, y: 1.46 + 0.1 * ease(t * 1.4), z: 0.05, open: -0.1, key: true }; }
  if (id === "drop") {
    const open = f >= 110 ? 0.7 * ease((f - 110) / 6) : -0.1;
    return { x: -0.24, y: 1.58, z: 0.22, open, key: f < 112, fall: f >= 112 ? (f - 112) / 30 : -1 };
  }
  if (id === "limp") {
    const open = f < 985 ? -0.1 : lerp(-0.1, 0.9, ease((f - 985) / 5));
    return { x: 0.02, y: 1.56 - 0.02 * clamp((f - 967) / 24), z: 0.05, open, key: f < 987, fall: f >= 987 ? (f - 987) / 16 : -1 };
  }
  return { x: 0.12, y: 1.68, z: 0, open: 0.45, key: false };
};

// ---------------- frame ----------------
const KEYCAM = (f, s, d0, d1, dx = 0, y0 = 1.2, y1 = 1.27) => mv(f, s, { pos: [MA[0] + 0.02 + dx, y0 + 0.03, MA[2] + 0.06 + d0], look: [MA[0], y0, MA[2] + 0.05], fov: 40, roll: 0.03 }, { pos: [MA[0] + dx * 0.5, y1 + 0.03, MA[2] + 0.06 + d1], look: [MA[0], y1, MA[2] + 0.05], fov: 40, roll: -0.02 }, ease);
export const frame = (E, f) => {
  const s = shotAt(f), id = s.id;
  let cam, light = ARC(), dof = { cInf: 0 }, grade = NG, camfx = {}, flash = 0;
  if (id === "cold") { cam = KEYCAM(f, s, 0.42, 0.36, 0, 1.27, 1.33); dof = { cInf: 4, focus: 0.4 }; light.points[2] = { color: "#ff3fa4", i: 1.6, pos: [MA[0] - 0.25, 1.5, MA[2] + 0.3], dist: 1.2 }; light.hemi = 0.45; light.amb = 0.18; grade = { sat: 1.2, gain: [0.95, 0.88, 1.05], lift: [0.01, 0.0, 0.03], vig: 0.55 }; }
  else if (id === "loop") { cam = KEYCAM(f, { a: s.a, b: s.a + 46 }, 0.42, 0.36, 0, 1.27, 1.33); dof = { cInf: 4, focus: 0.4 }; light.points[2] = { color: "#ff3fa4", i: 1.6, pos: [MA[0] - 0.25, 1.5, MA[2] + 0.3], dist: 1.2 }; light.hemi = 0.45; light.amb = 0.18; grade = { sat: 1.2, gain: [0.95, 0.88, 1.05], lift: [0.01, 0.0, 0.03], vig: 0.55 }; }
  else if (id === "drop") { cam = mv(f, s, { pos: [-0.72, 1.45, 1.25], look: [-0.78, 1.25, -1.0], fov: 48 }, { pos: [-0.74, 1.42, 0.95], look: [-0.78, 1.22, -1.0], fov: 47 }); dof = { cInf: 4, focus: 1.7 }; }
  else if (id === "tag" || id === "fresh" || id === "herTag") {
    const R = [-1.0, 1.3, 0.3];
    cam = mv(f, s, { pos: [R[0] + 0.012, R[1], R[2] + 0.38], look: [R[0] + 0.01, R[1], R[2]], fov: 40, roll: 0.03 }, { pos: [R[0] + 0.01, R[1], R[2] + 0.33], look: [R[0] + 0.01, R[1], R[2]], fov: 40, roll: -0.02 }, ease);
    dof = { cInf: 12, focus: 0.32 };
  }
  else if (id === "pocket") { cam = mv(f, s, { pos: [-0.8, 1.48, 1.05], look: [-0.92, 1.3, -0.35], fov: 40 }, { pos: [-0.82, 1.46, 0.8], look: [-0.92, 1.28, -0.35], fov: 40 }); dof = { cInf: 5, focus: 1.3 }; }
  else if (id === "inside") { cam = mv(f, s, { pos: [-0.46, 1.55, -0.1], look: [-0.5, 1.1, -1.15], fov: 44 }, { pos: [-0.5, 1.48, -0.5], look: [-0.5, 1.12, -1.15], fov: 42 }); dof = { cInf: 4, focus: 0.9 }; light.points[2].i = 1.8; }
  else if (id === "tags") { cam = mv(f, s, { pos: [MA[0] - 0.1, 1.62, MA[2] + 0.36], look: [MA[0] - 0.06, 1.15, MA[2] + 0.04], fov: 40 }, { pos: [MA[0] + 0.08, 1.58, MA[2] + 0.34], look: [MA[0] + 0.04, 1.15, MA[2] + 0.05], fov: 40 }); dof = { cInf: 5, focus: 0.55 }; light.points[2].i = 2.0; }
  else if (id === "woman") { cam = mv(f, s, { pos: [-0.42, 1.5, 1.85], look: [-0.42, 1.25, -0.35], fov: 48 }, { pos: [-0.42, 1.48, 1.6], look: [-0.42, 1.27, -0.35], fov: 47 }); dof = { cInf: 4, focus: 1.9 }; }
  else if (id === "house") { cam = mv(f, s, { pos: [-0.02, 1.55, 1.3], look: [-0.05, 1.38, -0.35], fov: 40 }, { pos: [-0.03, 1.53, 1.15], look: [-0.05, 1.38, -0.35], fov: 40 }); dof = { cInf: 5, focus: 1.3 }; }
  else if (id === "walk") { const A2 = attPos(f); cam = mv(f, s, { pos: [-0.35, 1.6, 2.35], look: [A2.x, 1.35, A2.z], fov: 44 }, { pos: [-0.25, 1.58, 2.05], look: [A2.x, 1.35, A2.z], fov: 42 }); dof = { cInf: 3, focus: 2.4 }; }
  else if (id === "grin") { cam = mv(f, s, { pos: [0.3, 1.55, 1.85], look: [0.65, 1.42, 0.3], fov: 40 }, { pos: [0.4, 1.55, 1.6], look: [0.65, 1.45, 0.3], fov: 40 }); dof = { cInf: 5, focus: 1.4 }; }
  else if (id === "grin2") { cam = mv(f, s, { pos: [0.42, 1.55, 1.58], look: [0.65, 1.47, 0.3], fov: 40 }, { pos: [0.5, 1.56, 1.42], look: [0.65, 1.5, 0.3], fov: 38 }); dof = { cInf: 5, focus: 1.2 }; }
  else if (id === "cutter") { cam = mv(f, s, { pos: [2.45, 1.5, -0.3], look: [3.5, 1.3, -0.6], fov: 44 }, { pos: [2.85, 1.38, -0.5], look: [3.4, 1.15, -0.6], fov: 42 }); dof = { cInf: 5, focus: 0.75 }; light.points[3] = { color: "#ffd9a0", i: 1.0 + 0.3 * Math.sin(f * 2.1), pos: [3.0, 1.6, -0.4], dist: 2.0 }; }
  else if (id === "map") { cam = mv(f, s, { pos: [2.25, 1.95, 0.3], look: [3.96, 1.95, 0.3], fov: 40 }, { pos: [2.45, 1.9, 0.34], look: [3.96, 1.88, 0.32], fov: 40 }); light.points[3] = { color: "#fff0d8", i: 1.4, pos: [3.2, 2.2, 0.3], dist: 2.5 }; }
  else if (id === "mapX") { cam = mv(f, s, { pos: [2.8, 1.74, 0.33], look: [3.96, 1.68, 0.35], fov: 40 }, { pos: [3.05, 1.7, 0.36], look: [3.96, 1.67, 0.38], fov: 40 }); light.points[3] = { color: "#fff0d8", i: 1.4, pos: [3.2, 2.2, 0.3], dist: 2.5 }; }
  else if (id === "limp") { cam = KEYCAM(f, s, 0.5, 0.42, 0.04, 1.3, 1.3); dof = { cInf: 10, focus: 0.45 }; light.points[2].i = 0.7; }
  else if (id === "horror") { cam = mv(f, s, { pos: [-0.78, 1.55, 1.0], look: [-0.8, 1.45, -0.35], fov: 40 }, { pos: [-0.79, 1.55, 0.78], look: [-0.8, 1.47, -0.35], fov: 40 }); dof = { cInf: 5, focus: 1.2 }; }
  else if (id === "sub") { cam = mv(f, s, { pos: [0.05, 1.55, 3.6], look: [0.08, 1.2, 0.0], fov: 50 }, { pos: [0.02, 1.5, 2.95], look: [0.05, 1.22, 0.0], fov: 50 }); dof = { cInf: 3, focus: 3.0 }; }
  const kk = kick(f, KICKS);
  if (kk) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; const close = ["cold", "loop", "tag", "fresh", "herTag", "tags", "limp", "cutter", "mapX"].includes(id); const a = close ? 0.004 : 0.025; cam.pos[1] += kk * a; cam.look[1] += kk * a; cam.roll = (cam.roll ?? 0) + kk * 0.015; }
  return { cam, light, dof, grade, camfx, flash, shot: id };
};

// ---------------- place ----------------
const me = { outfit: "clawMe", seed: 11 };
export const place = (E, f, st) => {
  const id = st.shot, O = E.overlay;
  const bl = (sd) => blinkAt(f, sd);
  // claw + hero key
  const cs = clawState(f, id);
  const A = W.mA;
  A.claw.position.set(cs.x, cs.y, cs.z);
  A.cable.scale.y = 1; A.cable.position.y = 0.05;
  A.prongs.forEach((p) => (p.rotation.z = cs.open));
  const keyVis = cs.key || (cs.fall !== undefined && cs.fall >= 0 && cs.fall < 1);
  W.hero.visible = keyVis && ["cold", "loop", "drop", "limp"].includes(id);
  if (W.hero.visible) {
    const swing = Math.sin(f * 0.23) * 0.09;
    let y = MA[1] + cs.y - 0.215;
    if (!cs.key && cs.fall >= 0) y -= 0.5 * cs.fall * cs.fall + 0.1 * cs.fall;
    W.hero.position.set(MA[0] + cs.x, y, MA[2] + cs.z + 0.015);
    W.hero.rotation.set(0, id === "drop" ? -0.15 : 0, cs.key ? swing : swing * 3);
    if (!cs.key && y < (id === "drop" ? 0.9 : 1.12)) W.hero.visible = false;
  }
  A.sign.set(id === "drop" ? "w" + ((f >> 2) % 2) : "n", machineSign(A.label, A.col, A.signFg, id === "drop" && ((f >> 2) % 2 === 0)));
  // hand inserts
  W.rig.visible = id === "tag" || id === "fresh" || id === "herTag";
  W.tagHand.visible = id === "tag"; W.twoKeys.visible = id === "fresh"; W.herTag.visible = id === "herTag";
  if (W.rig.visible) W.rig.rotation.z = Math.sin(f * 0.17) * 0.02;
  W.ptags.forEach((t) => (t.visible = ["tags", "inside", "limp", "cold", "loop"].includes(id)));
  W.mapP.visible = id === "map" || id === "mapX";
  // key cutter spin + sparks
  W.wheel.rotation.y = f * 0.9;
  W.sparks.forEach((s, i) => { const ph = ((f * 0.13 + i * 0.37) % 1); s.visible = id === "cutter"; s.position.set(0.0 + Math.cos(i * 2.1) * 0.12 * ph, 0.2 + 0.08 * ph - 0.2 * ph * ph, 0.08 + Math.sin(i * 1.3) * 0.1 * ph); });

  // ---------- people ----------
  const lady = (s2) => person({ outfit: f >= PALE ? "clawLadyPale" : "clawLady", seed: 31, blink: bl(31), y: 0, h: 1.72, mode: "stand", ...s2 });
  const attendant = (s2) => person({ outfit: "attendant", seed: 41, blink: bl(41), y: 0, h: 1.8, mode: "stand", ...s2 });
  const extras = () => {
    person({ outfit: "gamerA", seed: 51, expr: "laugh", pose: "phone", blink: bl(51), x: -1.95, y: 0, z: -0.45, h: 1.3, mode: "stand", look: 1 });
    person({ outfit: "gamerC", seed: 52, expr: "smile", pose: "hang", blink: bl(52), x: 0.98, y: 0, z: -0.5, h: 1.78, mode: "stand", look: -1 });
    person({ outfit: "gamerB", seed: 53, expr: "laugh", pose: "mugHold", held: "popcorn", blink: bl(53), x: 1.85, y: 0, z: -2.4, h: 1.7, mode: "stand" });
    person({ outfit: "commuterB", seed: 54, expr: "smile_closed", pose: "hang", blink: bl(54), x: -2.9, y: 0, z: -0.6, h: 1.76, mode: "stand", look: -1 });
  };
  if (id === "drop") {
    const shocked = true;
    person({ ...me, expr: shocked ? "shock" : "grin", pose: shocked ? "cheeks" : "point", blink: shocked ? 0 : bl(11), x: -0.98, z: -0.42, h: 1.78, look: 1, shake: f < 124 ? f : 0 });
    person({ outfit: "gamerA", seed: 51, expr: "smile", pose: "hang", blink: bl(51), x: -1.95, y: 0, z: -0.6, h: 1.3, mode: "stand", look: 1 });
  }
  if (id === "pocket") {
    const out = f >= 176;
    person({ ...me, expr: out ? "nervous" : "stern", pose: out ? "phone" : "pocket", held: out ? "mykeys" : undefined, blink: bl(11), x: -0.95, z: -0.35, h: 1.78, look: out ? 0 : 1, headTilt: out ? 0.06 : 0 });
  }
  if (id === "woman") {
    person({ ...me, expr: "nervous", pose: "phone", held: "newkey", blink: bl(11), x: -0.8, z: -0.35, h: 1.78, look: 1 });
    lady({ expr: f >= PALE ? "shock" : "smile", pose: f >= PALE ? "throat" : "hang", x: -0.15, z: -0.35, look: -1, shake: f >= PALE && f < PALE + 10 ? f : 0 });
    person({ outfit: "gamerC", seed: 52, expr: "smile", pose: "hang", blink: bl(52), x: 0.98, y: 0, z: -0.5, h: 1.78, mode: "stand", look: -1 });
  }
  if (id === "house") {
    lady({ expr: "shock", pose: "raise", held: "newkey", x: -0.05, z: -0.35, look: -1, flip: true, blink: 0 });
  }
  if (id === "walk" || id === "sub") extras();
  if (id === "walk") {
    const A2 = attPos(f);
    person({ ...me, expr: "nervous", pose: "phone", held: "newkey", blink: bl(11), x: -0.8, z: -0.35, h: 1.78, look: 1 });
    lady({ expr: "shock", pose: "throat", x: -0.15, z: -0.35, look: 1 });
    attendant({ expr: "grin", pose: "hang", x: A2.x, z: A2.z, mode: A2.t < 1 ? "stroll" : "stand", phase: ((f - 519) / 18) % 1, look: -1 });
  }
  if (id === "grin") {
    const out = f >= 606;
    attendant({ expr: "grin", pose: out ? "armOut" : "hang", x: 0.65, z: 0.3, look: f >= 640 ? -1 : 0, headTilt: 0.05 * Math.sin(f * 0.05) });
  }
  if (id === "grin2") attendant({ expr: f >= 668 ? "grin" : "smile", pose: "hi", x: 0.65, z: 0.3, look: 0, headTilt: -0.08 });
  if (id === "horror") {
    person({ ...me, expr: "shock", pose: "phone", held: "phone", glow: true, blink: 0, x: -0.8, z: -0.35, h: 1.78, shake: f < 936 ? f : 0, look: 0 });
  }
  if (id === "sub") {
    person({ ...me, expr: "stern", pose: "raise", held: "newkey", blink: bl(11), x: -0.5, z: 0.5, h: 1.78, look: 1 });
    lady({ expr: "nervous", pose: "ear", held: "phone", x: 0.12, z: 0.4, look: 1 });
    attendant({ expr: f >= 1060 ? "grin" : "stern", pose: f >= 1060 ? "hi" : "hang", x: 0.68, z: -0.35, look: -1 });
  }

  // ---------- overlay ----------
  if (id === "cold" || id === "loop") {
    O.save(); O.fillStyle = "rgba(10,8,20,.85)"; rrect(O, 250, 150, 580, 160, 80); O.fill();
    O.fillStyle = "#ffffff"; O.font = "bold 96px 'Archivo Black'"; O.textAlign = "center"; O.textBaseline = "middle"; O.fillText("10:52 PM", 540, 234);
    if (id === "cold") { O.fillStyle = "#ffe14a"; rrect(O, 190, 345, 700, 110, 26); O.fill(); O.fillStyle = "#111"; O.font = "bold 64px 'Archivo Black'"; O.fillText("MY HOUSE KEY?!", 540, 402); }
    O.restore();
  }
  if (id === "fresh") {
    const k = ease((f - 224) / 6);
    O.save(); O.globalAlpha = k; O.textAlign = "center"; O.textBaseline = "middle"; O.font = "bold 62px 'Archivo Black'";
    O.fillStyle = "#2b2b33"; rrect(O, 90, 240, 400, 110, 24); O.fill(); O.fillStyle = "#ffffff"; O.fillText("MY KEY", 290, 297);
    O.fillStyle = "#ffe14a"; rrect(O, 560, 240, 440, 110, 24); O.fill(); O.fillStyle = "#111"; O.fillText("NEW COPY", 780, 297);
    O.strokeStyle = "#ffffff"; O.lineWidth = 12; O.lineCap = "round";
    for (const [x0, y0, x1, y1] of [[290, 360, 330, 600], [780, 360, 760, 470]]) { O.beginPath(); O.moveTo(x0, y0); O.lineTo(x1, y1); O.stroke(); const a = Math.atan2(y1 - y0, x1 - x0); O.beginPath(); O.moveTo(x1, y1); O.lineTo(x1 - 34 * Math.cos(a - 0.5), y1 - 34 * Math.sin(a - 0.5)); O.moveTo(x1, y1); O.lineTo(x1 - 34 * Math.cos(a + 0.5), y1 - 34 * Math.sin(a + 0.5)); O.stroke(); }
    O.restore();
    if ((f % 10) < 6) { O.save(); O.fillStyle = "#ffffff"; for (const [x, y] of [[700, 700], [820, 980], [640, 1120]]) { O.beginPath(); O.moveTo(x, y - 40); O.lineTo(x + 10, y - 10); O.lineTo(x + 40, y); O.lineTo(x + 10, y + 10); O.lineTo(x, y + 40); O.lineTo(x - 10, y + 10); O.lineTo(x - 40, y); O.lineTo(x - 10, y - 10); O.closePath(); O.fill(); } O.restore(); }
  }
  if (id === "horror") {
    const k = ease((f - 922) / 7), y = lerp(-200, 150, k);
    O.save(); O.shadowColor = "rgba(0,0,0,.4)"; O.shadowBlur = 24; O.fillStyle = "rgba(250,250,252,.97)"; rrect(O, 70, y, 940, 200, 40); O.fill(); O.shadowColor = "transparent";
    O.fillStyle = "#e5322d"; rrect(O, 100, y + 40, 120, 120, 28); O.fill();
    O.strokeStyle = "#fff"; O.lineWidth = 12; O.beginPath(); O.arc(160, y + 92, 24, Math.PI, 2 * Math.PI - 0.6); O.stroke(); O.fillStyle = "#fff"; O.fillRect(128, y + 92, 64, 48);
    O.fillStyle = "#111"; O.textAlign = "left"; O.textBaseline = "middle"; O.font = "bold 46px 'Archivo Black'"; O.fillText("FRONT DOOR UNLOCKED", 250, y + 75);
    O.fillStyle = "#4a4f5a"; O.font = "600 42px 'Fira Sans'"; O.fillText("14 Elm St · 10:41 PM", 250, y + 138); O.restore();
  }
  const cap = captionsAt(PH, f / 30);
  const subOn = f >= SUBF;
  const capY = subOn ? 1400 : ["cold", "loop", "tag", "fresh", "herTag", "limp"].includes(id) ? 1660 : id === "map" || id === "mapX" ? 1760 : 1480;
  if (cap) drawCaption(O, cap, capY);
  if (subOn) subscribeBar(O, f - SUBF, CLICK - SUBF, 1620);
};
