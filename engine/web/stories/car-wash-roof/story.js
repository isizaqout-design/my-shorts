// "Someone Wrote on My Windshield Inside a Car Wash" — original first-person suspense / funny-twist short.
// Voice 2 (Kokoro am_michael x1.12). 30 fps. Picture timed to phrases.js.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, drawPerson, blinkAt } from "../../people.js";
import { tex, card } from "../../engine.js";
import { STYLE } from "../../toon.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
const SH = [
  { id: "pov1", a: 0, b: 56 },
  { id: "dash1", a: 56, b: 116 },
  { id: "washWide", a: 116, b: 168 },
  { id: "pov2", a: 168, b: 228 },
  { id: "dash2", a: 228, b: 270 },
  { id: "brushTop", a: 270, b: 312 },
  { id: "pass1", a: 312, b: 362 },
  { id: "pov3", a: 362, b: 409 },
  { id: "exitWide", a: 409, b: 454 },
  { id: "brideCar", a: 454, b: 499 },
  { id: "brideWin", a: 499, b: 549 },
  { id: "lie", a: 549, b: 597 },
  { id: "street", a: 597, b: 640 },
  { id: "knock", a: 640, b: 689 },
  { id: "roofKnock", a: 689, b: 722 },
  { id: "groom1", a: 722, b: 779 },
  { id: "groom2", a: 779, b: 811 },
  { id: "gasCam", a: 811, b: 868 },
  { id: "reveal", a: 868, b: 935 },
  { id: "groomAsk", a: 935, b: 975 },
  { id: "dazed", a: 975, b: 1020 },
  { id: "sub", a: 1020, b: TOTAL },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const W1A = -200, W1B = 120; // "DON'T STOP" writing window (starts before frame 0 so frame 0 already shows letters)
const REFOAM = 362, W2A = 366, W2B = 390; // "SHE'S AT THE EXIT"
const KNOCK = [652, 660, 668, 694, 702, 710];
const SUBF = 1028, CLICK = 1068;
const KICKS = [0, 56, 116, 168, 270, 362, 409, 499, 652, 668, 694, 702, 710, 722, 811, 868];

const SX = 60, GX = 120; // street, gas station origins (x)
let W = {};
const L3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x) => Math.max(0, Math.min(1, x));
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const sign = (key, label, bg, fg, w = 512, h = 160, font = "bold 96px 'Archivo Black'") => tex(key, w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, w / 2, h / 2 + 4); });
const brick = (col = "#9a4a3a", rx = 1, ry = 1) => tex("brick" + col, 512, 512, (g, r, w, h) => {
  g.fillStyle = "#6b6560"; g.fillRect(0, 0, w, h);
  const bh = 32, bw = 96;
  for (let row = 0; row < h / bh; row++) for (let x = (row % 2) * -bw / 2; x < w; x += bw) {
    const k = 0.88 + r() * 0.2; const n = parseInt(col.slice(1), 16); const c = (v) => Math.min(255, Math.round(v * k));
    g.fillStyle = `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`; g.fillRect(x + 3, row * bh + 3, bw - 6, bh - 6);
  }
}, rx, ry);

// ---------------- car position (car always faces -z) ----------------
const carAt = (f) => {
  if (f < 409) return [0, lerp(1.2, -1.6, f / 409)];
  if (f < 454) return [0, lerp(-7.0, -9.2, ease((f - 409) / 40))];
  if (f < 597) return [0, -12.6];
  if (f < 811 || (f >= 868 && f < 1020)) return [SX, 0];
  if (f < 868) return [GX + 0.6, 0];
  return [SX, -Math.max(0, f - 1030) * 0.04];
};
let CX = 0, CZ = 0;
const C = (x, y, z) => [CX + x, y, CZ + z];

// ---------------- custom character cards ----------------
const OUT = {
  me: { jacket: "#6a4ab0", pants: "#d9cdb0", boots: "#f4f1ea", hat: "cap", cap: "#2fa36b", skin: "#e8b48a", moustache: "#4a2a18" },
  groom: { jacket: "#1d1d24", pants: "#1d1d24", boots: "#111116", hat: "hair", hair: "#a0622a", skin: "#f0c8a8", buttons: "#f4f1ea" },
  bride: { jacket: "#fbf8f2", pants: "#fbf8f2", boots: "#fbf8f2", hat: "hair", hair: "#e0b33a", dress: "#fbf8f2", skin: "#f0c8a8" },
  maid: { jacket: "#b89ad9", pants: "#b89ad9", boots: "#7a5ab0", hat: "hair", hair: "#5a3418", dress: "#b89ad9", skin: "#a8704a" },
  maid2: { jacket: "#b89ad9", pants: "#b89ad9", boots: "#7a5ab0", hat: "hair", hair: "#141012", dress: "#b89ad9", skin: "#7a4a30" },
  attendant: { jacket: "#f2c14e", pants: "#34435e", boots: "#2b2b33", hat: "cap", cap: "#24365a", skin: "#c99067", build: "stout" },
  walker1: { jacket: "#3b6fb0", pants: "#2f3542", boots: "#e9e4d8", hat: "cap", cap: "#f2c14e", skin: "#8a5a3c" },
  walker2: { jacket: "#3fa39a", pants: "#2c2c38", boots: "#2b2b33", hat: "cap", cap: "#e45b4b", skin: "#8a5a3c" },
};
const extras = (g, kind, wet) => {
  const F = STYLE.lastFace; if (!F) return;
  const u = F.W / 100;
  if (kind === "bride") { // veil + tiara
    g.save(); g.globalAlpha = 0.32; g.fillStyle = "#ffffff"; g.strokeStyle = "#c9c4d8"; g.lineWidth = 3 * u;
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(F.cx + sd * 40 * u, F.cy - 70 * u); g.quadraticCurveTo(F.cx + sd * 84 * u, F.cy + 40 * u, F.cx + sd * 78 * u, F.cy + 160 * u); g.lineTo(F.cx + sd * 56 * u, F.cy + 160 * u); g.quadraticCurveTo(F.cx + sd * 72 * u, F.cy + 20 * u, F.cx + sd * 30 * u, F.cy - 60 * u); g.closePath(); g.fill(); g.stroke(); }
    g.restore();
    g.fillStyle = "#e8e8f4"; g.strokeStyle = "#241726"; g.lineWidth = 2.5 * u;
    for (const dx of [-24, -12, 0, 12, 24]) { g.beginPath(); g.moveTo(F.cx + dx * u - 6 * u, F.cy - 82 * u); g.lineTo(F.cx + dx * u, F.cy - (dx === 0 ? 104 : 94) * u); g.lineTo(F.cx + dx * u + 6 * u, F.cy - 82 * u); g.closePath(); g.fill(); g.stroke(); }
  }
  if (kind === "groom") { // bow tie + shirt + optional foam & drips
    const ny = F.cy + 92 * u;
    g.fillStyle = "#f4f1ea"; g.beginPath(); g.moveTo(F.cx - 16 * u, ny - 6 * u); g.lineTo(F.cx + 16 * u, ny - 6 * u); g.lineTo(F.cx, ny + 60 * u); g.closePath(); g.fill();
    g.fillStyle = "#c0302a"; g.strokeStyle = "#241726"; g.lineWidth = 2.5 * u;
    g.beginPath(); g.moveTo(F.cx, ny + 4 * u); g.lineTo(F.cx - 22 * u, ny - 8 * u); g.lineTo(F.cx - 22 * u, ny + 16 * u); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(F.cx, ny + 4 * u); g.lineTo(F.cx + 22 * u, ny - 8 * u); g.lineTo(F.cx + 22 * u, ny + 16 * u); g.closePath(); g.fill(); g.stroke();
    if (wet) {
      g.fillStyle = "#ffffff"; g.strokeStyle = "#b9c6e0"; g.lineWidth = 2 * u;
      for (const [dx, dy, r] of [[-40, -74, 12], [-14, -86, 14], [16, -84, 13], [42, -70, 11], [56, -44, 8], [-56, -36, 7], [4, -96, 9]]) { g.beginPath(); g.arc(F.cx + dx * u, F.cy + dy * u, r * u, 0, 7); g.fill(); g.stroke(); }
      g.fillStyle = "#7cc0e8";
      for (const [dx, dy] of [[-48, 10], [52, 22], [-30, 58], [36, -6], [60, 70]]) { g.beginPath(); g.moveTo(F.cx + dx * u, F.cy + dy * u - 9 * u); g.quadraticCurveTo(F.cx + dx * u + 6 * u, F.cy + dy * u + 3 * u, F.cx + dx * u, F.cy + dy * u + 5 * u); g.quadraticCurveTo(F.cx + dx * u - 6 * u, F.cy + dy * u + 3 * u, F.cx + dx * u, F.cy + dy * u - 9 * u); g.fill(); }
    }
  }
};
const q = (v, s = 10) => Math.round(v * s) / s;
const special = (kind, s) => {
  const o = OUT[kind];
  const k = ["X", kind, s.pose, s.expr, q(s.blink ?? 0, 4), s.mode, s.held, s.glow ? 1 : 0, s.wet ? 1 : 0, q(s.shake ?? 0, 3), q(s.look ?? 0), q(s.headTilt ?? 0, 100), q(s.phase ?? 0, 20)].join("|");
  return card({ key: k, draw: (g) => { drawPerson(g, o, s); extras(g, kind, s.wet); }, h: s.h ?? 1.8, x: s.x, y: s.y ?? 0, z: s.z, flip: s.flip, yaw: s.yaw, rx: s.rx, rz: s.rz, shadow: s.shadow, lit: s.lit, tint: s.tint });
};
/** knuckles/fist card (drawn facing the viewer) */
const fist = (x, y, z, rx, rz) => card({ key: "fist", cw: 300, ch: 300, h: 0.16, x, y, z, yaw: 0, rx, rz, shadow: false, draw: (g) => {
  g.lineJoin = "round"; g.lineWidth = 9; g.strokeStyle = "#241726";
  g.fillStyle = "#1d1d24"; g.fillRect(105, 210, 90, 90); g.strokeRect(105, 210, 90, 90);
  g.fillStyle = "#f4f1ea"; g.fillRect(100, 196, 100, 26); g.strokeRect(100, 196, 100, 26);
  g.fillStyle = "#f0c8a8"; rrect(g, 70, 60, 160, 140, 50); g.fill(); g.stroke();
  for (const x of [100, 135, 170, 205]) { g.beginPath(); g.ellipse(x - 6, 74, 20, 26, 0, 0, 7); g.fill(); g.stroke(); }
} });

export const build = (E) => {
  const { THREE } = E;
  const basic = (t, o = {}) => new THREE.MeshBasicMaterial({ map: t, toneMapped: false, ...o });
  // ================= WASH TUNNEL (origin, axis z; entrance +z, exit -z) =================
  const tn = S.room({ x: 0, z: 0, w: 4.8, d: 15, h: 3.6, floor: P.tiles("#5a6470", "#4a535e", 10, 3, 8), wall: P.tiles("#e8f1f4", "#d6e4ea", 8, 6, 2), ceil: P.plaster("#c9d6df", 3, 6), walls: ["e", "w"], skirt: "#2f7de1" });
  for (const sx of [-1, 1]) {
    E.box(0.04, 0.12, 15, E.mat("#ff4fa3", { emissive: "#ff4fa3", ei: 1.2 }), sx * 2.38, 2.4, 0, 0, tn);
    E.box(0.04, 0.12, 15, E.mat("#3fd6ff", { emissive: "#3fd6ff", ei: 1.2 }), sx * 2.38, 0.5, 0, 0, tn);
  }
  E.box(0.5, 0.04, 15, E.mat("#2b2b33"), 0, 0.001, 0, 0, tn).castShadow = false; // conveyor track
  for (let z = -7; z < 7.5; z += 0.6) E.box(0.4, 0.03, 0.08, E.mat("#9aa3a8"), 0, 0.01, z, 0, tn).castShadow = false;
  // pipes + nozzles arches
  for (const z of [-4.5, -2.6, 3.5, 5.5]) {
    E.box(4.6, 0.1, 0.1, E.mat("#9aa3a8"), 0, 3.1, z, 0, tn);
    for (const sx of [-1, 1]) E.box(0.1, 3.1, 0.1, E.mat("#9aa3a8"), sx * 2.25, 0, z, 0, tn);
    for (let x = -1.8; x <= 1.8; x += 0.6) E.box(0.06, 0.12, 0.06, E.mat("#2b2b33"), x, 2.98, z, 0, tn);
  }
  // wall signs
  E.plane(1.6, 0.42, basic(sign("foam", "FOAM BATH", "#ff4fa3", "#ffffff", 640, 170, "bold 92px 'Archivo Black'")), -2.37, 2.75, 1.8, Math.PI / 2, 0, tn).userData.noink = true;
  E.plane(1.6, 0.42, basic(sign("rinse", "RINSE ▸", "#2f7de1", "#ffffff", 640, 170, "bold 100px 'Archivo Black'")), 2.37, 2.75, -1.5, -Math.PI / 2, 0, tn).userData.noink = true;
  E.plane(1.8, 0.45, basic(sign("exitS", "EXIT", "#1f9a5a", "#ffffff", 640, 160, "bold 110px 'Archivo Black'")), 0, 3.25, -7.4, 0, 0, tn).userData.noink = true;
  // exit flaps
  for (let x = -2.1; x <= 2.1; x += 0.3) E.box(0.24, 1.4, 0.02, E.mat("#3fa3d9", { transparent: true, opacity: 0.75 }), x, 2.1, -7.45, 0, tn).userData.skipND = true;
  // brushes: vertical side brushes (groups of fins) + top brush
  const finCols = ["#2f7de1", "#ff4fa3", "#ffd23f", "#3fd6ff"];
  const brush = (x, z, h, r) => {
    const g = E.group(x, 0.05, z, tn);
    E.cyl(0.08, 0.08, h, E.mat("#9aa3a8"), 0, 0, 0, 12, g);
    for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; const fin = E.box(r, h - 0.1, 0.05, E.mat(finCols[i % 4]), Math.cos(a) * r / 2, 0.05, -Math.sin(a) * r / 2, a, g); fin.castShadow = false; }
    return g;
  };
  W.brushes = [brush(-1.42, -0.4, 2.2, 0.62), brush(1.42, -0.4, 2.2, 0.62), brush(-1.42, 1.6, 2.2, 0.62), brush(1.42, 1.6, 2.2, 0.62)];
  W.topBrush = E.group(0, 2.15, 3.2, tn);
  { const g = E.group(0, 0, 0, W.topBrush); g.rotation.z = Math.PI / 2; E.cyl(0.07, 0.07, 3.6, E.mat("#9aa3a8"), 0, -1.8, 0, 12, g);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; E.box(0.05, 3.4, 0.5, E.mat(finCols[(i + 1) % 4]), Math.sin(a) * 0.25, -1.7, Math.cos(a) * 0.25, a, g).castShadow = false; } W.topSpin = g; }
  // ================= EXIT LOT (z < -7.5) =================
  E.box(30, 0.1, 22, E.mat(P.asphalt(10, 8)), 0, -0.1, -19, 0).castShadow = false;
  for (let z = -10; z > -28; z -= 3) E.box(0.14, 0.012, 1.4, E.mat("#e8dfa8"), 0, 0.0, z, 0).castShadow = false;
  // tunnel exterior facade
  E.box(5.6, 0.9, 0.3, E.mat("#2f7de1"), 0, 3.6, -7.6, 0);
  E.plane(4.4, 0.7, basic(sign("sparkle", "SPARKLE WASH 24/7", "#2f7de1", "#ffffff", 1024, 160, "bold 92px 'Archivo Black'")), 0, 4.05, -7.76, 0, 0).userData.noink = true;
  for (const sx of [-1, 1]) E.box(0.4, 3.6, 0.3, E.mat("#e8f1f4"), sx * 2.6, 0, -7.6, 0);
  // pole sign + lamps
  E.cyl(0.08, 0.1, 5, E.mat("#2b2b33"), 4.2, 0, -11, 10);
  E.box(1.6, 1.0, 0.2, E.mat("#ff4fa3", { emissive: "#ff4fa3", ei: 0.6 }), 4.2, 5.0, -11, 0);
  E.plane(1.45, 0.8, basic(sign("bubbles", "WASH $12", "#ff4fa3", "#ffffff", 512, 280, "bold 96px 'Archivo Black'")), 4.2, 5.5, -10.89, 0, 0).userData.noink = true;
  for (const [x, z] of [[-4.5, -12], [-4.5, -19]]) { E.cyl(0.06, 0.08, 4.4, E.mat("#2b2b33"), x, 0, z, 10); E.box(0.6, 0.16, 0.3, E.mat("#ffe7a8", { emissive: "#ffd27a", ei: 1 }), x + 0.25, 4.35, z, 0); }
  // pay kiosk + bins near the tunnel exit
  E.box(0.6, 1.4, 0.5, E.mat("#3a4250"), -3.4, 0, -9.4, 0); E.plane(0.4, 0.3, E.mat("#9fe0ff", { emissive: "#9fe0ff", ei: 0.8 }), -3.4, 1.05, -9.14, 0, 0);
  E.cyl(0.25, 0.22, 0.9, E.mat("#1f9a5a"), 3.2, 0, -8.6, 14);
  // wedding car (white, JUST MARRIED, cans)
  W.wcar = E.group(0, 0, -16);
  S.rbox(W.wcar, 1.8, 0.6, 4.3, E.mat("#c9c6c0"), 0, 0.62, 0, 0, 0, 0, 0.14);
  S.rbox(W.wcar, 1.6, 0.55, 2.1, E.mat("#2b3550"), 0, 1.15, 0.2, 0, 0, 0, 0.12);
  E.plane(1.2, 0.36, basic(sign("jm", "JUST MARRIED", "#f4f1ea", "#d6334a", 900, 260, "italic bold 110px 'Archivo Black'")), 0, 0.75, 2.16, 0, 0, W.wcar).userData.noink = true;
  for (const [x, z] of [[-0.7, 1.5], [0.7, 1.5], [-0.7, -1.4], [0.7, -1.4]]) { const w = E.cyl(0.32, 0.32, 0.2, E.mat("#1d1d24"), x * 1.25, 0.32, z, 16, W.wcar); w.geometry.translate(0, -0.1, 0); w.rotation.z = Math.PI / 2; w.position.y = 0.32; }
  for (let i = 0; i < 4; i++) { const c = E.cyl(0.07, 0.07, 0.16, E.mat(["#c6ccd3", "#e0b33a", "#c6ccd3", "#e45b4b"][i]), -0.5 + i * 0.33, 0.07, 3.0 + (i % 2) * 0.35, 10, W.wcar); c.rotation.x = Math.PI / 2; }
  for (const sx of [-0.5, 0.5]) E.sphere(0.12, E.mat("#ffffff"), sx, 1.5, 1.4, 1, 1, 1, W.wcar);
  E.box(0.1, 0.12, 0.05, E.mat("#ff3b30", { emissive: "#ff3b30", ei: 1 }), -0.75, 0.75, 2.16, 0, W.wcar); E.box(0.1, 0.12, 0.05, E.mat("#ff3b30", { emissive: "#ff3b30", ei: 1 }), 0.75, 0.75, 2.16, 0, W.wcar);

  // ================= MY CAR =================
  W.car = E.group(0, 0, 0);
  const body = E.mat("#2a9d8f"), dark = E.mat("#1d1d24"), trim = E.mat("#c6ccd3");
  S.rbox(W.car, 1.84, 0.62, 4.3, body, 0, 0.62, 0, 0, 0, 0, 0.16);
  E.box(1.7, 0.02, 1.0, E.mat("#30a99a"), 0, 0.93, -1.55, 0, W.car); // hood shine
  for (const [x, z] of [[-0.86, -1.35], [0.86, -1.35], [-0.86, 1.35], [0.86, 1.35]]) { const w = E.cyl(0.33, 0.33, 0.22, dark, x, 0.33, z, 18, W.car); w.geometry.translate(0, -0.11, 0); w.rotation.z = Math.PI / 2; w.position.y = 0.33; const h = E.cyl(0.15, 0.15, 0.02, trim, x + Math.sign(x) * 0.12, 0.33, z, 14, W.car); h.geometry.translate(0, -0.01, 0); h.rotation.z = Math.PI / 2; h.position.y = 0.33; }
  for (const sx of [-0.62, 0.62]) { E.box(0.36, 0.14, 0.04, E.mat("#fff6c8", { emissive: "#fff2b0", ei: 1 }), sx, 0.7, -2.15, 0, W.car); E.box(0.34, 0.12, 0.04, E.mat("#ff3b30", { emissive: "#ff3b30", ei: 1 }), sx, 0.75, 2.15, 0, W.car); }
  E.box(0.5, 0.14, 0.02, E.mat("#f4f1ea"), 0, 0.5, -2.16, 0, W.car);
  // cabin frame: roof with sunroof hole, pillars
  const RY = 1.62;
  E.box(1.62, 0.07, 0.42, body, 0, RY, -0.2, 0, W.car);   // front roof strip (z -0.41..0.01)
  E.box(1.62, 0.07, 0.62, body, 0, RY, 0.92, 0, W.car);   // rear roof strip (z 0.61..1.23)
  for (const sx of [-1, 1]) E.box(0.42, 0.07, 0.6, body, sx * 0.6, RY, 0.31, 0, W.car); // sides of the sunroof (hole x -0.39..0.39, z 0.01..0.61)
  const hl = E.mat("#3a3f4a");
  E.box(1.6, 0.01, 0.42, hl, 0, RY - 0.012, -0.2, 0, W.car); E.box(1.6, 0.01, 0.62, hl, 0, RY - 0.012, 0.92, 0, W.car);
  for (const sx of [-1, 1]) E.box(0.42, 0.01, 0.6, hl, sx * 0.6, RY - 0.012, 0.31, 0, W.car);
  for (const [w2, d2, x2, z2] of [[0.86, 0.05, 0, 0.0], [0.86, 0.05, 0, 0.62], [0.05, 0.62, -0.41, 0.31], [0.05, 0.62, 0.41, 0.31]]) E.box(w2, 0.06, d2, E.mat("#14161c"), x2, RY - 0.03, z2 - (d2 > 0.1 ? 0.31 : 0) + (d2 > 0.1 ? 0.31 : 0), 0, W.car);
  W.sky = E.plane(9, 9, new THREE.MeshBasicMaterial({ map: tex("nightSky", 512, 512, (g, r, w, h) => { const gr = g.createRadialGradient(w * 0.6, h * 0.45, 10, w / 2, h / 2, w * 0.7); gr.addColorStop(0, "#3a4a8a"); gr.addColorStop(1, "#0b1228"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; for (let i = 0; i < 90; i++) g.fillRect(r() * w, r() * h, 2 + r() * 2, 2 + r() * 2); g.fillStyle = "#f6f1c7"; g.beginPath(); g.arc(w * 0.62, h * 0.4, 26, 0, 7); g.fill(); }), toneMapped: false, fog: false }), 0, 4.2, 0.3, 0, Math.PI / 2, W.car); W.sky.userData.noink = true;
  const glassM = new THREE.MeshBasicMaterial({ color: "#1d2a3a", transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false });
  for (const sx of [-1, 1]) { const gp = E.plane(1.9, 0.64, glassM, sx * 0.9, 1.29, 0.4, Math.PI / 2, 0, W.car); gp.userData.skipND = true; }
  W.wsGlass = E.plane(1.52, 0.82, new THREE.MeshBasicMaterial({ color: "#2a3a5a", transparent: true, opacity: 0.55, depthWrite: false }), 0, 0.41, -0.012, Math.PI, 0, W.ws); W.wsGlass.userData.skipND = true;
  W.shoes = E.group(0, 0, 0, W.car);
  for (const sx of [-0.13, 0.13]) { E.box(0.11, 0.12, 0.26, E.mat("#111116"), sx, RY + 0.03, -0.3, 0, W.shoes); E.box(0.1, 0.03, 0.08, E.mat("#2b2b33"), sx, RY + 0.15, -0.38, 0, W.shoes); }
  W.sunGlass = E.plane(0.8, 0.62, new THREE.MeshBasicMaterial({ color: "#9fc7ff", transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }), 0, RY + 0.06, 0.31, 0, -Math.PI / 2, W.car); W.sunGlass.userData.skipND = true;
  for (const sx of [-1, 1]) {
    const a = E.box(0.12, 0.82, 0.1, body, sx * 0.76, 0.92, -0.95, 0, W.car); a.rotation.x = 0.74; // A pillar
    E.box(0.1, 0.72, 0.16, body, sx * 0.79, 0.93, 0.35, 0, W.car); // B pillar
    const c = E.box(0.12, 0.8, 0.12, body, sx * 0.76, 0.93, 1.78, 0, W.car); c.rotation.x = -0.6; // C pillar
    E.box(0.06, 0.05, 1.5, trim, sx * 0.9, 0.95, 0.4, 0, W.car); // window sill chrome
  }
  // rear window (dark glass)
  { const rw = E.group(0, 0.93, 1.78, W.car); rw.rotation.x = -0.6; E.plane(1.5, 0.82, new THREE.MeshBasicMaterial({ color: "#1d2a3a", transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }), 0, 0.41, 0, 0, 0, rw).userData.skipND = true; }
  // interior
  E.box(1.6, 0.26, 0.5, E.mat("#2f3542"), 0, 0.8, -0.72, 0, W.car); // dash
  E.box(1.5, 0.03, 0.4, E.mat("#3b4250"), 0, 1.06, -0.75, 0, W.car);
  E.plane(0.3, 0.12, basic(sign("radio", "01:14", "#10141a", "#3fd6ff", 300, 120, "bold 80px 'DejaVu Sans Mono'")), 0.05, 0.95, -0.465, 0, 0, W.car).userData.noink = true;
  { const sw = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.025, 10, 28), dark); sw.position.set(-0.4, 1.0, -0.45); sw.rotation.x = -0.45; sw.castShadow = true; W.car.add(sw); E.cyl(0.03, 0.03, 0.22, dark, -0.4, 0.86, -0.55, 8, W.car).rotation.x = -0.9; }
  const seatM = E.mat("#5a4a3a");
  for (const sx of [-0.4, 0.42]) { S.rbox(W.car, 0.55, 0.16, 0.55, seatM, sx, 0.55, 0.32, 0, 0, 0, 0.06); S.rbox(W.car, 0.55, 0.75, 0.14, seatM, sx, 0.98, 0.66, -0.12, 0, 0, 0.06); W.heads = (W.heads || []).concat([S.rbox(W.car, 0.3, 0.16, 0.1, seatM, sx, 1.45, 0.72, -0.12, 0, 0, 0.04)]); }
  S.rbox(W.car, 1.5, 0.5, 0.3, seatM, 0, 0.75, 1.25, -0.15, 0, 0, 0.06); // rear bench back
  E.box(0.08, 0.12, 0.06, E.mat("#2b2b33"), 0, 1.52, -0.38, 0, W.car); // rear-view mirror
  E.box(0.24, 0.07, 0.02, E.mat("#9fc7ff"), 0, 1.47, -0.355, 0, W.car);
  { const ff = E.group(0, 1.42, -0.2, W.car); E.plane(0.06, 0.08, basic(sign("pine", "", "#2fa36b", "#2fa36b", 64, 96)), 0, -0.12, 0, 0, 0, ff); } // air freshener
  // windshield: inner foam/letters texture (faces the driver) + outer foam (faces out)
  W.ws = E.group(0, 0.9, -0.95, W.car); W.ws.rotation.x = 0.74;
  W.wsIn = E.dynTex(1024, 560);
  W.wsInM = E.plane(1.52, 0.82, new THREE.MeshBasicMaterial({ map: W.wsIn.tex, transparent: true, depthWrite: false, toneMapped: false }), 0, 0.41, 0.0, 0, 0, W.ws); W.wsInM.userData.skipND = true;
  W.wsOut = E.plane(1.52, 0.82, basic(tex("foamOut", 1024, 560, (g, r, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const x = r() * w, y = r() * h, rr = 14 + r() * 40; g.fillStyle = `rgba(${235 + r() * 20},${240 + r() * 15},255,0.9)`; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); } }), { transparent: true, depthWrite: false }), 0, 0.41, -0.01, Math.PI, 0, W.ws); W.wsOut.userData.skipND = true;
  // foam blobs on the body
  W.foam = E.group(0, 0, 0, W.car);
  { const fm = E.mat("#f6f8ff"); const r = E.rng(77); for (let i = 0; i < 46; i++) { const z = -2 + r() * 4.1, top = z < -0.9 ? 0.93 : z < 1.25 ? (Math.abs(z - 0.31) < 0.3 ? 0.95 : RY + 0.04) : 0.93; const x = (r() - 0.5) * 1.7; const onSide = r() < 0.35; E.sphere(0.07 + r() * 0.09, fm, onSide ? Math.sign(x) * 0.93 : x, onSide ? 0.5 + r() * 0.4 : top, z, 1, 0.75, 1, W.foam); } }

  // ================= STREET (x = SX) =================
  const st = E.group(SX, 0, 0);
  E.box(14, 0.1, 40, E.mat(P.asphalt(5, 14)), 0, -0.1, -6, 0, st).castShadow = false;
  for (const sx of [-1, 1]) { E.box(3, 0.16, 40, E.mat(P.concrete(1, 12)), sx * 5.5, -0.06, -6, 0, st).castShadow = false; }
  for (let z = 6; z > -24; z -= 3) E.box(0.14, 0.012, 1.4, E.mat("#e8dfa8"), 1.4, 0.0, z, 0, st).castShadow = false;
  for (let x = -3.6; x <= 3.6; x += 0.8) E.box(0.45, 0.014, 2.2, E.mat("#f4f1ea"), x, 0.0, -4.4, 0, st).castShadow = false; // crosswalk
  E.box(0.5, 18, 40, E.mat(brick("#9a5a3a", 14, 8)), -7.2, 0, -6, 0, st);
  E.box(0.5, 18, 40, E.mat(brick("#5a6a8a", 14, 8)), 7.2, 0, -6, 0, st);
  W.shop = [];
  for (const [x, z, label, col] of [[-6.94, 1.5, "24H LAUNDRY", "#3fd6ff"], [-6.94, -7, "PIZZA", "#ff8a3a"], [6.94, -2.5, "DINER", "#ff4fa3"]]) {
    const ry = x < 0 ? Math.PI / 2 : -Math.PI / 2;
    E.plane(3.2, 2.0, E.mat("#ffe2a0", { emissive: "#ffd27a", ei: 0.7 }), x, 1.4, z, ry, 0, st);
    E.plane(2.6, 0.55, basic(sign("st" + label, label, "#10141a", col, 900, 190, "bold 120px 'Archivo Black'")), x + (x < 0 ? 0.02 : -0.02), 2.75, z, ry, 0, st).userData.noink = true;
  }
  for (const [x, z] of [[-6.94, -14], [6.94, 6], [6.94, -10]]) for (const y of [4.2, 6.8]) E.plane(1.2, 1.4, y > 5 ? E.mat("#1d2440") : E.mat("#ffd46b", { emissive: "#ffcf6b", ei: 0.8 }), x, y, z, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0, st);
  // traffic light over the crosswalk
  E.cyl(0.08, 0.1, 5.2, E.mat("#2b2b33"), -4.2, 0, -5.4, 10, st);
  E.box(3.6, 0.1, 0.1, E.mat("#2b2b33"), -2.4, 5.0, -5.4, 0, st);
  E.box(0.4, 1.1, 0.3, E.mat("#2b2b33"), -0.8, 3.95, -5.4, 0, st);
  W.redL = E.sphere(0.12, E.mat("#ff3b30", { emissive: "#ff3b30", ei: 1.4 }), -0.8, 4.75, -5.24, 1, 1, 0.5, st);
  E.sphere(0.12, E.mat("#4a3a10"), -0.8, 4.4, -5.24, 1, 1, 0.5, st); E.sphere(0.12, E.mat("#123a1a"), -0.8, 4.05, -5.24, 1, 1, 0.5, st);
  for (const z of [3, -12]) { E.cyl(0.06, 0.08, 4.6, E.mat("#2b2b33"), 4.4, 0, z, 10, st); E.box(0.6, 0.16, 0.3, E.mat("#ffe7a8", { emissive: "#ffd27a", ei: 1 }), 4.1, 4.55, z, 0, st); }
  S.plant(st, -5.6, 0, -2, 1.3);
  E.box(6, 1.3, 0.3, E.mat("#2f7de1"), 0, 5.6, -24.5, 0, st);
  E.plane(5.6, 1.0, basic(sign("sparkle2", "SPARKLE WASH 24/7", "#2f7de1", "#ffffff", 1024, 180, "bold 92px 'Archivo Black'")), 0, 6.25, -24.3, 0, 0, st).userData.noink = true; E.cyl(0.25, 0.22, 0.9, E.mat("#3a6b5a"), 5.4, 0, -6.4, 14, st);
  W.taxi = E.group(2.4, 0, 3.0, st); // a car waiting in the next lane
  S.rbox(W.taxi, 1.8, 0.6, 4.2, E.mat("#e8763a"), 0, 0.62, 0, 0, 0, 0, 0.14); S.rbox(W.taxi, 1.6, 0.55, 2.0, E.mat("#2b3550"), 0, 1.15, 0.2, 0, 0, 0, 0.12);
  for (const sx of [-0.6, 0.6]) E.box(0.34, 0.12, 0.04, E.mat("#fff6c8", { emissive: "#fff2b0", ei: 1 }), sx, 0.7, -2.12, 0, W.taxi);

  // ================= GAS STATION (x = GX) =================
  const gs = E.group(GX, 0, 0);
  E.box(26, 0.1, 26, E.mat(P.concrete(8, 8)), 0, -0.1, -2, 0, gs).castShadow = false;
  E.box(9, 0.4, 7, E.mat("#e45b4b"), 0, 4.2, 0, 0, gs);
  E.box(8.6, 0.05, 6.6, E.mat("#f4fbff", { emissive: "#f4fbff", ei: 0.9 }), 0, 4.15, 0, 0, gs);
  for (const [x, z] of [[-3.8, -2.8], [3.8, -2.8], [-3.8, 2.8], [3.8, 2.8]]) E.box(0.3, 4.2, 0.3, E.mat("#e9e4d8"), x, 0, z, 0, gs);
  for (const x of [-1.2, 2.4]) { E.box(1.2, 0.2, 0.6, E.mat("#9aa3a8"), x, 0, 0, 0, gs); E.box(0.7, 1.6, 0.45, E.mat("#e9e4d8"), x, 0.2, 0, 0, gs); E.box(0.5, 0.3, 0.02, E.mat("#3fd6ff", { emissive: "#3fd6ff", ei: 0.6 }), x, 1.25, 0.24, 0, gs); E.box(0.7, 0.25, 0.46, E.mat("#e45b4b"), x, 1.55, 0, 0, gs); }
  E.box(8, 3.2, 4, E.mat(brick("#c9b48a", 3, 2)), 0, 0, -9, 0, gs);
  E.plane(5, 1.6, E.mat("#ffe2a0", { emissive: "#ffd27a", ei: 0.8 }), 0, 1.0, -6.98, 0, 0, gs);
  E.plane(3, 0.6, basic(sign("gas", "GAS & GO", "#e45b4b", "#ffffff", 800, 160, "bold 110px 'Archivo Black'")), 0, 2.8, -6.97, 0, 0, gs).userData.noink = true;
};

// ---------------- UI drawing ----------------
const FONT = "'Archivo Black'";
const foamFill = (g, w, h, seed) => {
  let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.fillStyle = "rgba(238,244,255,0.93)"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 520; i++) { const x = r() * w, y = r() * h, rr = 10 + r() * 34; g.fillStyle = `rgba(${200 + r() * 55},${215 + r() * 40},255,${0.55 + r() * 0.4})`; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); g.strokeStyle = "rgba(90,110,170,.55)"; g.lineWidth = 3; g.stroke(); }
};
const writeText = (g, w, h, lines, prog, size, f) => {
  // prog = number of characters written (fractional). Wiped strokes cut through the foam.
  g.save(); g.font = `${size}px ${FONT}`; g.textAlign = "left"; g.textBaseline = "middle";
  const all = lines.join(""); let done = Math.max(0, prog); let tip = null;
  lines.forEach((ln, li) => {
    const tw = g.measureText(ln).width, x0 = (lines.length > 1 && lines[0].startsWith("SHE") ? 298 : 290) - tw / 2, y = h * 0.4 + (li - (lines.length - 1) / 2) * size * 1.12;
    let x = x0;
    for (const ch of ln) {
      const cw = g.measureText(ch).width;
      if (done <= 0) break;
      const part = Math.min(1, done);
      g.save(); g.beginPath(); g.rect(x - 4, y - size, cw * part + 8, size * 2); g.clip();
      g.globalCompositeOperation = "destination-out"; g.lineJoin = "round"; g.lineWidth = size * 0.06; g.strokeStyle = "#000"; g.fillStyle = "#000";
      g.fillText(ch, x, y); g.strokeText(ch, x, y);
      g.globalCompositeOperation = "source-over"; g.restore();
      if (ch !== " ") { tip = [x + cw * part, y + (part < 1 ? Math.sin(part * 6) * size * 0.3 : size * 0.3)]; }
      done -= ch === " " ? 1 : 1; x += cw;
    }
  });
  // drips under finished letters
  g.fillStyle = "rgba(255,255,255,0.0)";
  g.restore();
  return tip;
};
const drawArm = (g, tip, u) => {
  if (!tip) return;
  const [x, y] = tip; g.save(); g.lineJoin = "round"; g.lineWidth = 6 * u; g.strokeStyle = "#241726";
  g.fillStyle = "#1d1d24"; g.beginPath(); g.moveTo(x - 30 * u, -10); g.lineTo(x + 30 * u, -10); g.lineTo(x + 26 * u, y - 92 * u); g.lineTo(x - 26 * u, y - 92 * u); g.closePath(); g.fill(); g.stroke(); // black tux sleeve from the TOP edge
  g.fillStyle = "#f4f1ea"; g.fillRect(x - 28 * u, y - 96 * u, 56 * u, 22 * u); g.strokeRect(x - 28 * u, y - 96 * u, 56 * u, 22 * u);
  g.fillStyle = "#f0c8a8"; rrect(g, x - 30 * u, y - 76 * u, 60 * u, 56 * u, 20 * u); g.fill(); g.stroke();
  rrect(g, x - 9 * u, y - 30 * u, 18 * u, 40 * u, 9 * u); g.fill(); g.stroke();
  g.restore();
};
const drawWS = (g, w, h, f) => {
  g.clearRect(0, 0, w, h);
  if (f >= 409) return;
  const second = f >= REFOAM;
  foamFill(g, w, h, second ? 991 : 517);
  let tip;
  if (!second) tip = writeText(g, w, h, ["DON'T", "STOP"], lerp(0, 9, clamp((f - W1A) / (W1B - W1A))), 64, f);
  else {
    const fill = clamp((f - REFOAM) / 6); if (fill < 1) { g.save(); g.globalAlpha = 1 - fill; g.restore(); }
    tip = writeText(g, w, h, ["SHE'S AT", "THE EXIT"], lerp(0, 16, clamp((f - W2A) / (W2B - W2A))), 44, f);
  }
  const writing = (!second && f < W1B) || (second && f >= W2A && f < W2B + 2);
  if (writing) drawArm(g, tip, 0.65);
};
const timeChip = (O, label, k) => {
  O.save(); O.globalAlpha = k; O.translate(540, 210); O.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k);
  O.fillStyle = "#10141a"; rrect(O, -230, -70, 460, 140, 70); O.fill(); O.strokeStyle = "#ff4fa3"; O.lineWidth = 8; O.stroke();
  O.fillStyle = "#ffffff"; O.font = `86px ${FONT}`; O.textAlign = "center"; O.textBaseline = "middle"; O.fillText(label, 0, 6); O.restore();
};
const camUI = (O, f, label, time) => {
  O.save(); O.fillStyle = "rgba(0,0,0,.45)"; O.fillRect(0, 0, 1080, 210);
  O.font = "700 46px 'Fira Sans'"; O.textBaseline = "middle"; O.textAlign = "left";
  O.fillStyle = f % 30 < 18 ? "#ff3b30" : "rgba(255,59,48,.35)"; O.beginPath(); O.arc(70, 78, 16, 0, 7); O.fill(); O.fillStyle = "#fff"; O.fillText("REC", 100, 80);
  O.textAlign = "right"; O.fillText(label, 1030, 80);
  O.font = "500 40px 'DejaVu Sans Mono'"; O.textAlign = "left"; O.fillStyle = "#f2f2f2"; O.fillText(time, 50, 160);
  O.fillStyle = "rgba(0,0,0,.10)"; for (let y = 0; y < 1920; y += 6) O.fillRect(0, y, 1080, 2);
  O.restore();
};

// ---------------- lights ----------------
const TUN = (f) => {
  const a = f * 0.09;
  return { bg: "#0b0e18", sky: "#cfe4ff", ground: "#3a3050", hemi: 0.95, amb: 0.35, ambCol: "#d8d0ff", sun: { color: "#eaf2ff", i: 0.55, dir: [0.3, 1, 0.5], at: [0, 0.6, CZ], size: 5 },
    points: [{ color: "#ff4fa3", i: 2.2, pos: [Math.sin(a) * 1.6, 2.6, CZ - 1.4], dist: 5 }, { color: "#3fd6ff", i: 2.0, pos: [-Math.sin(a) * 1.6, 2.4, CZ + 1.6], dist: 5 }, { color: "#ffe3a0", i: 0.6, pos: [CX - 0.2, 1.3, CZ + 0.2], dist: 1.6 }], tint: "#f2eeff" };
};
const LOT = { bg: "#0b1228", sky: "#8ea4dc", ground: "#2b2840", hemi: 1.1, amb: 0.42, ambCol: "#7b8fd0", sun: { color: "#9db4ff", i: 0.6, dir: [-0.4, 1, 0.6], at: [0, 0, -12], size: 8 },
  points: [{ color: "#ffd27a", i: 2.4, pos: [-4.2, 4.2, -12], dist: 9 }, { color: "#ff4fa3", i: 1.6, pos: [4.0, 4.6, -11], dist: 7 }, { color: "#cfe9ff", i: 0, pos: [0, 1.4, -13], dist: 2.2 }, { color: "#ffd27a", i: 1.4, pos: [-4.2, 4.2, -19], dist: 9 }], tint: "#c8d0f0", fog: [14, 45] };
const STREET = { bg: "#0b1228", sky: "#8ea4dc", ground: "#2b2840", hemi: 1.15, amb: 0.42, ambCol: "#6b7fc0", sun: { color: "#9db4ff", i: 0.65, dir: [-0.4, 1, 0.5], at: [SX, 0, 0], size: 8 },
  points: [{ color: "#ffd27a", i: 2.4, pos: [SX + 4.1, 4.3, 3], dist: 9 }, { color: "#ff3b30", i: 1.6, pos: [SX - 0.8, 4.6, -5.0], dist: 7 }, { color: "#ffd27a", i: 1.8, pos: [SX - 6, 2, 1.5], dist: 6 }, { color: "#ffe3a0", i: 0.5, pos: [SX - 0.2, 1.3, 0.2], dist: 1.5 }], tint: "#c0c8ee", fog: [16, 50] };
const GAS = { bg: "#0b1228", sky: "#ffffff", ground: "#555555", hemi: 1.0, amb: 0.4, sun: { color: "#ffffff", i: 0.8, dir: [0.2, 1, 0.4], at: [GX, 0, 0], size: 9 }, points: [{ color: "#ffffff", i: 2, pos: [GX, 3.9, 0], dist: 9 }], tint: "#ffffff" };
const NG = { sat: 1.12, gain: [1.06, 1.05, 1.08], lift: [0.012, 0.014, 0.03], vig: 0.32 };
const CG = { sat: 0.5, gain: [1.0, 1.04, 1.02], lift: [0.03, 0.035, 0.03], vig: 0.2 };

// ---------------- frame ----------------
export const frame = (E, f) => {
  const s = shotAt(f), id = s.id;
  [CX, CZ] = carAt(f);
  let cam, light = TUN(f), dof = { cInf: 0 }, grade = NG, camfx = {}, flash = 0;
  const pov = (d0, d1) => mv(f, s, { pos: C(-0.32, 1.3, d0), look: C(-0.32, 1.19, -0.7), fov: 48, roll: 0.02 }, { pos: C(-0.32, 1.29, d1), look: C(-0.32, 1.2, -0.7), fov: 42, roll: -0.01 });
  if (id === "pov1") { cam = pov(0.3, 0.2); dof = { cInf: 1.5, focus: 0.95 }; }
  else if (id === "pov2") { cam = pov(0.52, 0.25); dof = { cInf: 1.5, focus: 1.0 }; }
  else if (id === "pov3") { cam = pov(0.5, 0.32); dof = { cInf: 1.5, focus: 1.05 }; }
  else if (id === "dash2") {
    cam = mv(f, s, { pos: C(0.6, 1.3, -0.35), look: C(-0.45, 1.12, 0.3), fov: 62, roll: -0.04 }, { pos: C(0.5, 1.28, -0.25), look: C(-0.45, 1.14, 0.3), fov: 54, roll: 0 });
    dof = { cInf: 2, focus: 1.1 };
  } else if (id === "lie") {
    cam = mv(f, s, { pos: C(-1.9, 1.35, -0.55), look: C(-0.4, 1.15, 0.25), fov: 42 }, { pos: C(-1.65, 1.32, -0.45), look: C(-0.4, 1.17, 0.25), fov: 40 });
    light = { ...LOT, points: LOT.points.map((p, i) => (i === 2 ? { ...p, i: 1.4, pos: C(-1.0, 1.4, 0.0) } : p)) }; dof = { cInf: 2.5, focus: 1.7 };
  } else if (id === "dash1" || id === "knock" || id === "dazed") {
    const z0 = id === "dash1" ? -0.6 : -0.62;
    cam = mv(f, s, { pos: C(-0.3, 1.22, z0 - 0.05), look: C(-0.4, 1.08, 0.4), fov: 70 }, { pos: C(-0.32, 1.21, z0 + 0.02), look: C(-0.4, 1.1, 0.4), fov: 64 });
    if (id === "knock" && f >= 652) cam = mv(f, { a: 652, b: 689 }, cam, { pos: C(-0.34, 1.15, -0.5), look: C(-0.4, 1.2, 0.4), fov: 50 }, ease);
    dof = { cInf: 3, focus: 0.95 };
    if (id === "knock" || id === "dazed") light = STREET;
  } else if (id === "washWide") {
    cam = mv(f, s, { pos: [1.3, 1.9, CZ - 6.0], look: [-0.1, 0.95, CZ], fov: 50 }, { pos: [1.0, 1.7, CZ - 4.8], look: [-0.15, 1.0, CZ], fov: 48 });
    dof = { cInf: 2, focus: 5 };
  } else if (id === "brushTop") {
    cam = mv(f, s, { pos: [0.0, 1.75, CZ - 3.9], look: [0, 1.0, CZ], fov: 62 }, { pos: [0.0, 1.7, CZ - 3.5], look: [0, 1.0, CZ], fov: 60 });
  } else if (id === "pass1") {
    cam = mv(f, s, { pos: C(0.78, 1.25, 0.05), look: C(-0.9, 1.1, 0.3), fov: 74 }, { pos: C(0.74, 1.23, 0.08), look: C(-0.9, 1.1, 0.3), fov: 68 });
    dof = { cInf: 2, focus: 0.9 };
  } else if (id === "exitWide") {
    cam = mv(f, s, { pos: [-3.4, 1.6, -19.8], look: [-0.9, 1.2, -14.2], fov: 46 }, { pos: [-3.0, 1.55, -19.0], look: [-0.9, 1.25, -14.2], fov: 44 });
    light = LOT; dof = { cInf: 2, focus: 7 };
  } else if (id === "brideCar") {
    cam = mv(f, s, { pos: [-2.6, 1.6, -18.6], look: [-1.0, 1.3, -15.4], fov: 44 }, { pos: [-2.4, 1.55, -18.1], look: [-1.0, 1.3, -15.4], fov: 42 });
    light = { ...LOT, points: LOT.points.map((p, i) => (i === 2 ? { ...p, i: 1.6, pos: [-0.9, 1.4, -15.6] } : p)) }; dof = { cInf: 4, focus: 3.2 };
  } else if (id === "brideWin") {
    cam = mv(f, s, { pos: C(-3.7, 1.55, -2.5), look: C(-0.8, 1.2, 0.2), fov: 44 }, { pos: C(-3.4, 1.52, -2.25), look: C(-0.8, 1.22, 0.2), fov: 42 });
    light = { ...LOT, points: LOT.points.map((p, i) => (i === 2 ? { ...p, i: 1.8, pos: C(-0.7, 1.4, 0.3) } : p)) }; dof = { cInf: 2.5, focus: 1.0 };
  } else if (id === "street") {
    cam = mv(f, s, { pos: [SX + 3.6, 0.9, -7.5], look: [SX + 0.2, 0.9, -1.0], fov: 46 }, { pos: [SX + 3.2, 0.85, -6.8], look: [SX + 0.2, 0.9, -1.0], fov: 44 });
    light = STREET; dof = { cInf: 2, focus: 6 };
    if (f < s.a + 6) flash = 1 - (f - s.a) / 6;
  } else if (id === "roofKnock" || id === "groom1" || id === "groom2" || id === "groomAsk") {
    const near = id === "groom2" ? 1 : id === "groomAsk" ? 0.5 : 0;
    cam = mv(f, s, { pos: C(0.01, 0.95 + near * 0.1, 0.72), look: C(0, 1.8, 0.36), fov: 78 - near * 8, roll: Math.PI }, { pos: C(0.01, 1.0 + near * 0.1, 0.7), look: C(0, 1.8, 0.36), fov: 70 - near * 8, roll: Math.PI });
    light = STREET; dof = { cInf: 1.5, focus: 0.5 };
  } else if (id === "gasCam") {
    cam = { pos: [GX + 3.2, 3.5, 3.6], look: [GX + 0.6, 1.0, -0.2], fov: 56 };
    light = GAS; grade = CG; camfx = { fish: 0.28, zoom: 1.0 + 0.004 * (f - s.a), ir: true };
  } else if (id === "reveal") {
    cam = mv(f, s, { pos: [SX + 2.6, 4.2, -3.6], look: [SX, 1.4, 0.0], fov: 46 }, { pos: [SX + 2.0, 3.5, -2.8], look: [SX, 1.5, 0.1], fov: 42 });
    light = STREET; dof = { cInf: 2, focus: 5 };
  } else { // sub
    cam = mv(f, s, { pos: [SX + 2.6, 3.9, -6.4], look: [SX, 1.3, -0.4], fov: 48 }, { pos: [SX + 2.4, 3.7, -7.4], look: [SX, 1.3, -3.2], fov: 48 });
    light = STREET; dof = { cInf: 1.5, focus: 6 };
  }
  if (f >= 868 && id === "reveal" && f < s.a + 6) flash = 1 - (f - s.a) / 6;
  const kk = kick(f, KICKS);
  if (kk) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; const a = id.startsWith("pov") || id.startsWith("groom") || id === "roofKnock" ? 0.006 : 0.02; cam.pos[1] += kk * a; cam.look[1] += kk * a; cam.roll = (cam.roll ?? 0) + kk * 0.012; }
  return { cam, light, dof, grade, camfx, flash, shot: id, ink: id.startsWith("pov") ? 0 : 1 };
};

// ---------------- place ----------------
const ME = "me";
export const place = (E, f, st) => {
  const id = st.shot, O = E.overlay;
  W.car.position.set(CX, 0, CZ);
  W.heads.forEach((m) => (m.visible = !["roofKnock", "groom1", "groom2", "groomAsk"].includes(id)));
  W.wsGlass.visible = f >= 409; W.shoes.visible = id === "street";
  W.sky.visible = ["roofKnock", "groom1", "groom2", "groomAsk"].includes(id);
  const inWash = f < 409;
  W.foam.visible = inWash;
  W.wsInM.visible = inWash; W.wsOut.visible = inWash;
  if (inWash) W.wsIn.set("w" + f, (g, w, h) => drawWS(g, w, h, f));
  W.brushes.forEach((b, i) => (b.rotation.y = f * 0.32 * (i % 2 ? -1 : 1)));
  W.topSpin.rotation.y = 0; W.topBrush.rotation.x = f * 0.25;
  W.wcar.position.z = f < 499 ? -16 : -16 - (f - 499) * 0.3;
  W.wcar.visible = f >= 409 && f < 560;
  const bl = (sd) => blinkAt(f, sd);
  const seat = (o) => special(ME, { blink: bl(5), x: CX - 0.4, y: 0.6, z: CZ + 0.3, h: 1.62, mode: "sit", ...o });
  // ---------- people ----------
  if (id === "dash1") seat({ expr: f < 70 ? "shock" : "nervous", pose: f < 90 ? "cheeks" : "hang", blink: 0, shake: f });
  if (id === "dash2") seat({ expr: "nervous", pose: "point", look: f > 250 ? -1 : 0 });
  if (id === "washWide" || id === "brushTop") seat({ expr: "shock", pose: "cheeks", blink: 0 });
  if (id === "pass1") seat({ expr: "nervous", pose: "hang", look: -1, shake: f > 330 ? f : 0 });
  if (id === "exitWide" || id === "brideCar") {
    const bz = id === "brideCar" ? -15.4 : -15.2;
    special("bride", { expr: "stern", pose: "phoneOut", held: "phone", glow: true, blink: bl(8), x: -1.25, y: 0, z: bz, h: 1.74, mode: "stand", flip: id === "brideCar" });
    special("maid", { expr: "nervous", pose: "hang", blink: bl(9), x: 1.6, y: 0, z: -17.6, h: 1.7, mode: "stand" });
    special("maid2", { expr: "neutral", pose: "phone", held: "phone", glow: true, blink: bl(10), x: 2.4, y: 0, z: -18.4, h: 1.68, mode: "stand" });
    special("attendant", { expr: "smile_closed", pose: "hang", blink: bl(11), x: -3.0, y: 0, z: -9.0, h: 1.78, mode: "stand" });
    if (id === "exitWide") seat({ expr: "nervous", pose: "hang" });
  }
  if (id === "brideWin") {
    seat({ expr: "nervous", pose: "hang", look: -1, blink: bl(5) });
    special("bride", { expr: f < 525 ? "stern" : "pained", pose: "phoneOut", held: "phone", glow: true, blink: bl(8), x: CX - 1.3, y: 0, z: CZ - 0.25, h: 1.74, mode: "stand", flip: true, lit: 1.15 });
  }
  if (id === "lie") seat({ expr: f < 575 ? "nervous" : "smile_closed", pose: "hang", blink: bl(5), shake: f < 575 ? f : 0 });
  if (id === "knock") seat({ expr: f < 652 ? "relief" : "shock", pose: f < 652 ? "hang" : "cheeks", blink: f < 652 ? bl(5) : 0, headTilt: f < 652 ? 0 : -0.05, shake: f >= 652 && f < 672 ? f : 0 });
  if (id === "dazed") seat({ expr: "dazed", pose: "hang", blink: 0.25 });
  const groomFace = id === "groom1" || id === "groom2" || id === "groomAsk";
  if (groomFace || id === "reveal" || id === "sub") {
    const up = id === "groom1" ? smooth((f - 722) / 10) : 1;
    const pose = id === "groomAsk" ? (f > 960 ? "hi" : "hang") : id === "reveal" || id === "sub" ? "hi" : "hang";
    const expr = id === "groom1" ? (f < 750 ? "grin" : "nervous") : id === "groom2" ? "nervous" : id === "groomAsk" ? (f < 965 ? "grin" : "laugh") : "grin";
    // lying prone on the roof, face over the sunroof, head toward the rear
    special("groom", { expr, pose, wet: true, blink: bl(13), x: CX, y: 1.72 + (1 - up) * 0.25, z: CZ - 0.95, h: 1.72, mode: "stand", yaw: 0, rx: Math.PI / 2, shadow: false });
  }
  if (id === "roofKnock") { const k = KNOCK.some((t) => f >= t && f < t + 3); fist(CX - 0.05, 1.7 - (k ? 0.02 : 0), CZ + 0.28, Math.PI / 2, 0); }
  if (id === "gasCam") {
    const u = clamp((f - 811) / 36);
    if (u < 0.55) special("groom", { expr: "grin", pose: "grab", blink: 0, x: CX + 0.1, y: lerp(0.55, 0.95, u / 0.55), z: CZ + 2.3, h: 1.72, mode: "stand", shadow: false });
    else special("groom", { expr: "grin", pose: "hang", blink: 0, x: CX, y: 1.72, z: CZ - 1.08, h: 1.72, mode: "stand", yaw: 0, rx: Math.PI / 2, shadow: false });
    special(ME, { expr: "neutral", pose: "phone", held: "phone", blink: bl(5), x: GX + 0.4, y: 0, z: -6.4, h: 1.75, mode: "stand" });
  }
  if (id === "street" || id === "reveal" || id === "sub" || id === "knock" || id === "dazed") {
    const t = f - 597;
    special("walker1", { expr: "neutral", pose: "phone", held: "phone", glow: true, blink: bl(21), x: SX + lerp(-3.4, 1.4, clamp(t / 420)), y: 0, z: -4.1, h: 1.72, mode: "stroll", phase: (t / 30 * 0.9) % 1 });
    special("walker2", { expr: id === "reveal" ? "shock" : "smile_closed", pose: id === "reveal" ? "point" : "hang", blink: bl(22), x: SX + lerp(3.6, -0.6, clamp(t / 420)), y: 0, z: -4.7, h: 1.8, mode: "stroll", phase: (t / 30 * 0.8) % 1 });
    if (id === "street") seat({ expr: id === "street" ? "relief" : "dazed", pose: "hang", blink: bl(5) });
  }
  // ---------- overlay ----------
  if (id === "exitWide" || id === "brideCar" || id === "brideWin") {
    const bx = id === "brideWin" ? CX - 1.3 : -1.25, bz = id === "brideWin" ? CZ - 0.25 : id === "brideCar" ? -15.4 : -15.2, fl = id !== "exitWide";
    const v = new E.THREE.Vector3(bx + (fl ? -0.3 : 0.3), 1.22, bz).project(E.camera);
    if (v.z < 1) { const X = (v.x + 1) * 540, Y = (1 - v.y) * 960, R0 = (id === "brideWin" ? 230 : 150) * (0.9 + 0.1 * Math.sin(f * 0.7));
      const gr = O.createRadialGradient(X, Y, 4, X, Y, R0); gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.25, "rgba(220,240,255,0.55)"); gr.addColorStop(1, "rgba(200,230,255,0)");
      O.save(); O.globalCompositeOperation = "lighter"; O.fillStyle = gr; O.fillRect(X - R0, Y - R0, 2 * R0, 2 * R0); O.restore(); }
  }
  if (id === "pov1") timeChip(O, "1:14 AM", ease((f + 6) / 10));
  if (id === "gasCam") camUI(O, f, "PUMP 3 · GAS & GO", `2026-12-14  01:${String(2 + Math.floor((f - 811) / 30)).padStart(2, "0")}:${String((17 + f) % 60).padStart(2, "0")}`);
  if (id === "street") { const k = ease((f - 600) / 8); O.save(); O.globalAlpha = k; O.fillStyle = "rgba(16,20,26,.85)"; rrect(O, 300, 150, 480, 120, 60); O.fill(); O.fillStyle = "#fff"; O.font = `64px ${FONT}`; O.textAlign = "center"; O.textBaseline = "middle"; O.fillText("1:21 AM", 540, 214); O.restore(); }
  const cap = captionsAt(PH, f / 30);
  const subOn = f >= SUBF;
  const capY = subOn ? 1400 : id.startsWith("pov") ? 1600 : id === "gasCam" ? 1560 : 1420;
  if (cap) drawCaption(O, cap, capY);
  if (subOn) subscribeBar(O, f - SUBF, CLICK - SUBF, 1620);
};
