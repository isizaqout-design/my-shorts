// "My Doorbell Camera Caught Me Ringing My Own Doorbell" — original first-person suspense short.
// Voice 2 (Kokoro am_michael x1.12). 30 fps. Picture timed to phrases.js.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt } from "../../people.js";
import { tex } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
const SH = [
  { id: "cam1", a: 0, b: 155 },
  { id: "asleep", a: 155, b: 225 },
  { id: "clip", a: 225, b: 345 },
  { id: "neighbor", a: 345, b: 428 },
  { id: "stayup", a: 428, b: 515 },
  { id: "feed", a: 515, b: 655 },
  { id: "jolt", a: 655, b: 737 },
  { id: "empty", a: 737, b: 783 },
  { id: "notif", a: 783, b: 863 },
  { id: "indoor", a: 863, b: 943 },
  { id: "behind", a: 943, b: 1036 },
  { id: "sub", a: 1036, b: TOTAL },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const RING2 = 685, LIGHTS_OFF = 488, NOTIF = 790;
const KICKS = [RING2 + 1];

const LX = 30, BX = 60; // living room and bedroom origins
let W = {};
const L3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lerp = (a, b, t) => a + (b - a) * t;
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const Lr = (x, y, z) => [x + LX, y, z];
const Br = (x, y, z) => [x + BX, y, z];

export const build = (E) => {
  const { THREE } = E;
  // ================= PORCH + STREET (origin) =================
  const gr = E.box(60, 0.1, 60, E.mat(P.grass("#5f9a46", 30, 30)), 0, -0.1, 10); gr.castShadow = false;
  E.box(60, 0.02, 1.6, E.mat(P.concrete(30, 1)), 0, 0, 6.8).castShadow = false; // sidewalk
  E.box(60, 0.02, 5, E.mat(P.asphalt(20, 2)), 0, -0.005, 10.1).castShadow = false; // street
  for (let x = -28; x < 30; x += 3) E.box(1.4, 0.025, 0.14, E.mat("#e8dfa8"), x, 0, 10.1).castShadow = false;
  E.box(1.2, 0.03, 3.4, E.mat(P.concrete(1, 3)), 0, 0, 4.4).castShadow = false; // path
  // house
  const house = E.group(0, 0, 0);
  E.box(9, 3.4, 0.3, E.mat(P.siding("#c9d6df", 6, 2.5)), 0, 0, -0.15, 0, house);
  E.box(9.4, 0.35, 4.5, E.mat(P.roofTile ? P.roofTile() : "#6b4a3a"), 0, 3.4, -2.0, 0, house);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 3.0, 2.0, 4, 1), E.mat("#7a4a3a")); roof.rotation.y = Math.PI / 4; roof.scale.set(1.6, 1, 0.9); roof.position.set(0, 4.75, -2); roof.castShadow = true; house.add(roof);
  const deck = E.group(0, 0, 0, house);
  E.box(3.6, 0.3, 2.3, E.mat(P.planks("#a8744a", 2, 1.2)), 0, 0, 1.15, 0, deck);
  E.box(1.6, 0.2, 0.35, E.mat(P.planks("#a8744a", 1, 0.2)), 0, 0, 2.45, 0, deck);
  E.box(1.6, 0.1, 0.35, E.mat(P.planks("#a8744a", 1, 0.2)), 0, 0, 2.75, 0, deck);
  for (const sx of [-1.65, 1.65]) E.cyl(0.07, 0.07, 2.55, E.mat("#f4f1ea"), sx, 0.3, 2.15, 12, deck);
  E.box(3.9, 0.14, 2.6, E.mat("#e9e4d8"), 0, 2.85, 1.15, 0, deck);
  for (const sx of [-1, 1]) { const rl = E.box(1.0, 0.06, 0.06, E.mat("#f4f1ea"), sx * 1.15, 0.95, 2.15, 0, deck); for (let i = 0; i < 6; i++) E.box(0.035, 0.62, 0.035, E.mat("#f4f1ea"), sx * (0.7 + i * 0.18), 0.32, 2.15, 0, deck); }
  const pg = E.group(0, 0.3, 0, house);
  S.door(pg, 0, 0.0, 0, 0, "#3e6d8c", "#0c0e18");
  // doorbell + porch light
  E.box(0.07, 0.13, 0.03, E.mat("#2b2b33"), 0.62, 1.12, 0.0, 0, pg);
  W.bellRing = E.cyl(0.018, 0.018, 0.012, E.mat("#9ad7ff", { emissive: "#9ad7ff", ei: 1 }), 0.62, 1.14, 0.018, 16, pg); W.bellRing.rotation.x = Math.PI / 2;
  E.box(0.18, 0.28, 0.12, E.mat("#2b2b33"), -0.72, 1.75, 0.0, 0, pg);
  W.porchLamp = E.box(0.13, 0.2, 0.1, E.mat("#ffe7a8", { emissive: "#ffd27a", ei: 1.0 }), -0.72, 1.79, 0.04, 0, pg);
  E.plane(0.9, 0.45, E.mat(P.doormat("HOME")), 0, 0.006, 0.55, 0, -Math.PI / 2, pg);
  E.plane(0.36, 0.18, E.mat(tex("num", 256, 128, (g, r, w, h) => { g.fillStyle = "#2b2b33"; g.fillRect(0, 0, w, h); g.fillStyle = "#e8d8a0"; g.font = "bold 96px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("27", w / 2, h / 2 + 4); })), 0.62, 1.55, 0.01, 0, 0, pg);
  S.plant(pg, -1.35, 0, 0.45, 1.3, "#c8693e"); S.plant(pg, 1.35, 0, 0.45, 1.1, "#4a7bd0");
  S.chair(pg, 1.15, 1.35, -0.4, "#e2a03a");
  // windows on the facade
  W.facadeWins = [];
  for (const wx of [-2.9, 2.9]) { const w = S.window_(house, wx, 1.0, 0.01, 0, 1.2, 1.3, true); W.facadeWins.push(w); }
  // bushes, mailbox, fence, trees, lamps
  for (let i = 0; i < 8; i++) { const bx = -4.2 + i * 1.2; if (Math.abs(bx) < 1.9) continue; E.sphere(0.45, E.mat("#3f7d3a"), bx, 0.3, 0.45, 1.2, 0.8, 0.9); }
  E.cyl(0.04, 0.04, 1.0, E.mat("#3b3138"), 1.2, 0, 5.9); E.box(0.3, 0.25, 0.45, E.mat("#2f5f9a"), 1.2, 1.0, 5.9);
  for (let x = -12; x <= 12; x += 0.5) if (Math.abs(x) > 0.8) E.box(0.06, 0.7, 0.04, E.mat("#f4f1ea"), x, 0, 5.85);
  E.box(24, 0.06, 0.05, E.mat("#f4f1ea"), 0, 0.55, 5.85);
  const tree = (x, z, s) => { E.cyl(0.12 * s, 0.16 * s, 1.6 * s, E.mat(P.wood("#6b4a30")), x, 0, z); E.sphere(1.0 * s, E.mat("#4f8f3e"), x, 2.2 * s, z, 1, 1.1, 1); E.sphere(0.7 * s, E.mat("#5aa048"), x + 0.5 * s, 2.7 * s, z + 0.2, 1, 1, 1); };
  tree(-4.5, 3.2, 1.3); tree(5.0, 3.6, 1.1); tree(-9, 14, 1.4); tree(9, 14.5, 1.2);
  W.streetLamps = [];
  for (const x of [-7, 7]) { E.cyl(0.06, 0.08, 4.2, E.mat("#2b2b33"), x, 0, 7.6); W.streetLamps.push(E.box(0.5, 0.18, 0.3, E.mat("#ffe7a8", { emissive: "#ffd27a", ei: 1 }), x, 4.15, 7.6)); }
  // houses across the street
  W.farWins = [];
  for (const [x, col] of [[-9, "#e6c9a0"], [0, "#b8cfa8"], [9, "#d8a8a0"]]) {
    E.box(7, 3.2, 5, E.mat(P.siding(col, 5, 2.5)), x, 0, 16.5);
    const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 2.8, 1.8, 4, 1), E.mat("#6b4a3a")); rf.rotation.y = Math.PI / 4; rf.scale.set(1.75, 1, 1.25); rf.position.set(x, 4.1, 16.5); house.parent.add(rf);
    for (const wx of [-2, 2]) { const m = E.plane(1.0, 1.0, E.mat("#ffd46b", { emissive: "#ffcf6b", ei: 0.9 }), x + wx, 1.6, 13.99, Math.PI); W.farWins.push(m); }
    E.plane(0.9, 1.9, E.mat("#5a3b2a"), x, 0.95, 13.99, Math.PI);
  }
  // ================= LIVING ROOM (x = LX) =================
  const lr = S.room({ x: LX, z: 0, w: 5, d: 5, h: 2.6, floor: P.planks("#9a6a40", 3, 3), wall: P.wallpaper("#c7b38a", "#bba67c", 3, 1.5), ceil: P.plaster("#e9e1d3", 2, 2), walls: ["n", "e", "w", "s"] });
  const couchM = E.mat(P.fabric("#6a7fa8", "#ffffff", "stripe", 2, 1));
  S.rbox(lr, 2.2, 0.42, 0.9, couchM, 0, 0.21, 0.35, 0, 0, 0, 0.08);
  S.rbox(lr, 2.2, 0.55, 0.25, couchM, 0, 0.68, 0.72, -0.1, 0, 0, 0.08);
  for (const sx of [-1.1, 1.1]) S.rbox(lr, 0.22, 0.62, 0.9, couchM, sx, 0.31, 0.35, 0, 0, 0, 0.07);
  for (const sx of [-0.5, 0.5]) S.rbox(lr, 0.95, 0.14, 0.75, E.mat("#7a8fb8"), sx, 0.47, 0.32, 0, 0, 0, 0.06);
  S.rbox(lr, 0.4, 0.35, 0.12, E.mat("#e2a03a"), -0.8, 0.68, 0.55, -0.3, 0.3, 0, 0.05);
  S.table(lr, 0, -0.7, 1.1, 0.55, "#8a5a35").scale.set(1, 0.6, 1);
  const can = (x, z, c, tip = 0) => { const m = E.cyl(0.033, 0.033, 0.12, E.mat(c), x, 0.46, z, 14, lr); if (tip) { m.rotation.z = Math.PI / 2; m.position.y = 0.48; } };
  can(-0.25, -0.75, "#3fbf3f"); can(-0.15, -0.62, "#3fbf3f"); can(0.05, -0.8, "#3fbf3f", 1); can(0.32, -0.66, "#e45b4b");
  E.box(0.25, 0.05, 0.18, E.mat("#f2c14e"), 0.3, 0.46, -0.85, 0.4, lr);
  // TV wall
  E.box(1.8, 0.5, 0.45, E.mat(P.wood("#5a3b2a")), 0, 0, -2.25, 0, lr);
  W.tv = E.box(1.5, 0.86, 0.06, E.mat("#101216"), 0, 0.85, -2.35, 0, lr);
  S.plant(lr, -1.9, 0, -2.0, 1.4); S.shelf(lr, 1.4, 1.6, -2.38, 0, 1.0, 9, 4);
  S.posterOn(lr, -2.47, 1.5, 0.2, Math.PI / 2, "wave", 2, 0.6);
  S.window_(lr, 2.49, 0.9, 0.5, -Math.PI / 2, 1.2, 1.3, true); S.curtains(lr, 2.48, 0.7, 0.5, -Math.PI / 2, 1.6, 1.8, "#7a4a6a");
  S.door(lr, -1.2, 2.49, Math.PI, 0.25, "#d8c3a0", "#07080d");
  S.rug(lr, 0, -0.3, 2.6, 1.8, "#3f6f8f");
  W.floorLamp = E.group(1.6, 0, 0.9, lr); E.cyl(0.18, 0.2, 0.04, E.mat("#2b2b33"), 0, 0, 0, 16, W.floorLamp); E.cyl(0.02, 0.02, 1.4, E.mat("#2b2b33"), 0, 0, 0, 8, W.floorLamp);
  W.lampShadeOn = E.cyl(0.18, 0.26, 0.32, E.mat("#f2d38a", { emissive: "#ffd27a", ei: 0.9 }), 0, 1.4, 0, 20, W.floorLamp);
  W.lampShadeOff = E.cyl(0.18, 0.26, 0.32, E.mat("#d8c08a"), 0, 1.4, 0, 20, W.floorLamp);
  // indoor camera on the shelf corner
  E.box(0.1, 0.1, 0.1, E.mat("#f4f1ea"), 2.3, 2.25, -2.3, 0.8, lr);
  W.phoneL = S.phone(lr, -0.05, 1.0, -0.62); W.phoneL.group.rotation.set(-0.5, 0, 0);
  // ================= BEDROOM (x = BX) =================
  const br = S.room({ x: BX, z: 0, w: 4, d: 4, h: 2.6, floor: P.planks("#b9814f", 3, 3), wall: P.wallpaper("#8fa9c2", "#7f99b3", 3, 1.5), ceil: P.plaster("#e9e1d3", 2, 2), walls: ["n", "e", "w"] });
  S.window_(br, 1.25, 0.95, -1.99, 0, 1.0, 1.25, true); S.curtains(br, 1.25, 0.75, -2.0, 0, 1.4, 1.65, "#c75d4e");
  const sheet = P.fabric("#4f74c0", "#ffffff", "check", 3, 3);
  S.bed(br, -0.6, -0.8, 0, sheet); W.bedBlanket = S.blanket(br, -0.6, 0.55, -0.15, 0, sheet, 1.46, 1.55, 0.16);
  S.nightstand(br, 0.55, -1.6, 0); S.lamp(br, 0.72, 0.55, -1.72, false);
  W.clock = S.clock(br, 0.42, 0.55, -1.62, -0.25);
  S.posterOn(br, 0.2, 1.7, -1.93, 0, "game", 2, 0.42); S.shelf(br, -1.88, 1.75, -0.6, Math.PI / 2, 0.9, 10, 2);
  S.rug(br, -0.1, 0.9, 1.9, 1.2, "#b0473f"); S.plant(br, 1.65, 0, -1.6, 1.1);
  S.door(br, 1.99, 0.9, -Math.PI / 2, 0.15, "#d8c3a0", "#0c0e18");
};

// ---------------- camera UI + phone screens ----------------
const pad = (n) => String(Math.floor(n)).padStart(2, "0");
const stamp = (sec) => { const s = Math.max(0, sec); return `2026-12-13  ${pad(4)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`; };
const camTime = (f, id) => {
  if (id === "cam1") return 12 * 60 + 7 + f / 30;
  if (id === "clip") return 12 * 60 + 9 + (f - 225) / 30 * 0.6;
  if (id === "empty") return 12 * 60 + 1 + (f - 685) / 30;
  if (id === "indoor" || id === "behind") return 12 * 60 + 2 + (f - 863) / 30 * 0.5;
  return 12 * 60 + (f - 655) / 30;
};
const camUI = (g, f, o) => {
  g.save(); g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(0, 0, 1080, 210);
  g.font = "700 46px 'Fira Sans'"; g.textBaseline = "middle"; g.textAlign = "left";
  if (o.mode === "live") { g.fillStyle = f % 30 < 18 ? "#ff3b30" : "rgba(255,59,48,.35)"; g.beginPath(); g.arc(70, 78, 16, 0, 7); g.fill(); g.fillStyle = "#fff"; g.fillText("LIVE", 100, 80); }
  else { g.fillStyle = "#fff"; g.fillText("▶  CLIP", 50, 80); }
  g.fillStyle = "#fff"; g.textAlign = "right"; g.fillText(o.label, 1030, 80);
  g.font = "500 40px 'DejaVu Sans Mono'"; g.textAlign = "left"; g.fillStyle = "#f2f2f2"; g.fillText(stamp(o.time), 50, 160);
  if (o.box) { const [x, y, w, h] = o.box; g.strokeStyle = "#ffd60a"; g.lineWidth = 6; g.strokeRect(x, y, w, h); g.fillStyle = "#ffd60a"; g.font = "700 34px 'Fira Sans'"; g.fillRect(x, y - 52, g.measureText(o.boxLabel).width + 28, 48); g.fillStyle = "#111"; g.fillText(o.boxLabel, x + 14, y - 27); }
  if (o.mode === "clip") { g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(60, 1840, 960, 10); g.fillStyle = "#ff3b30"; g.fillRect(60, 1840, 960 * o.progress, 10); g.beginPath(); g.arc(60 + 960 * o.progress, 1845, 16, 0, 7); g.fill(); }
  g.restore();
};
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
/** 2D night-vision drawing of the porch for the phone's live feed */
const porchSketch = (g, x0, y0, w, h, f) => {
  g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
  const gr = g.createRadialGradient(x0 + w * 0.45, y0 + h * 0.5, 20, x0 + w / 2, y0 + h / 2, w * 0.8); gr.addColorStop(0, "#9aa39a"); gr.addColorStop(1, "#1a1d1a"); g.fillStyle = gr; g.fillRect(x0, y0, w, h);
  g.fillStyle = "#4a4f4a"; g.fillRect(x0, y0 + h * 0.7, w, h * 0.3); // deck
  g.strokeStyle = "rgba(0,0,0,.5)"; g.lineWidth = 3; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x0, y0 + h * (0.7 + i * 0.05)); g.lineTo(x0 + w, y0 + h * (0.7 + i * 0.05)); g.stroke(); }
  g.fillStyle = "#cfd6cf"; g.fillRect(x0 + w * 0.12, y0, w * 0.06, h * 0.7); g.fillRect(x0 + w * 0.82, y0, w * 0.06, h * 0.7); // posts
  g.fillStyle = "#6a706a"; g.beginPath(); g.ellipse(x0 + w * 0.5, y0 + h * 0.86, w * 0.22, h * 0.06, 0, 0, 7); g.fill(); // mat
  g.fillStyle = "#3a3f3a"; g.fillRect(x0 + w * 0.36, y0 + h * 0.18, w * 0.28, h * 0.54); g.strokeStyle = "#cfd6cf"; g.lineWidth = 6; g.strokeRect(x0 + w * 0.36, y0 + h * 0.18, w * 0.28, h * 0.54);
  g.fillStyle = "#cfd6cf"; g.beginPath(); g.arc(x0 + w * 0.6, y0 + h * 0.46, 6, 0, 7); g.fill();
  const lg = g.createRadialGradient(x0 + w * 0.27, y0 + h * 0.28, 2, x0 + w * 0.27, y0 + h * 0.28, 70); lg.addColorStop(0, "rgba(255,255,255,.95)"); lg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = lg; g.fillRect(x0, y0, w, h);
  g.fillStyle = "#1e221e"; g.font = "bold 30px 'Archivo Black'"; g.textAlign = "center"; g.fillText("HOME", x0 + w * 0.5, y0 + h * 0.875); g.textAlign = "left";
  g.fillStyle = "#2a2e2a"; g.fillRect(x0 + w * 0.3, y0 + h * 0.75, w * 0.4, h * 0.02);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.08})`; g.fillRect(x0 + ((i * 97 + f * 13) % w), y0 + ((i * 53 + f * 7) % h), 3, 3); }
  g.restore();
};
const drawFeed = (g, w, h, f, o) => {
  const sc = w / 540; g.save(); g.scale(sc, sc);
  g.fillStyle = "#0d0f12"; g.fillRect(0, 0, 540, 1160);
  g.fillStyle = "#e8edf2"; g.font = "600 26px 'Fira Sans'"; g.textAlign = "left"; g.fillText(o.clock, 34, 46); g.textAlign = "right"; g.fillText("▮▮▮  41%", 506, 46);
  g.textAlign = "left"; g.font = "700 34px 'Fira Sans'"; g.fillText("Front Door", 30, 130);
  g.fillStyle = "#ff3b30"; g.beginPath(); g.arc(36, 175, 9, 0, 7); g.fill(); g.fillStyle = "#c9ced6"; g.font = "600 24px 'Fira Sans'"; g.fillText("LIVE", 54, 184);
  porchSketch(g, 20, 220, 500, 620, f);
  g.fillStyle = "#fff"; g.font = "500 24px 'DejaVu Sans Mono'"; g.fillText(stamp(o.time).slice(12), 36, 256);
  // buttons
  for (const [i, lab] of [[0, "🔊"], [1, "🎤"], [2, "📷"]].map((v) => v)) { g.fillStyle = "#1f242c"; g.beginPath(); g.arc(120 + i * 150, 930, 52, 0, 7); g.fill(); g.fillStyle = "#e8edf2"; g.font = "36px 'DejaVu Sans'"; g.textAlign = "center"; g.fillText(["◉", "●", "▣"][i], 120 + i * 150, 944); g.textAlign = "left"; }
  if (o.notif !== undefined && o.notif >= 0) {
    const k = ease(o.notif / 8), y = -150 + 200 * k;
    g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 20; g.fillStyle = "rgba(245,246,248,.97)"; rrect(g, 18, y, 504, 150, 30); g.fill(); g.shadowBlur = 0;
    g.fillStyle = "#2f7de1"; rrect(g, 38, y + 28, 62, 62, 14); g.fill(); g.fillStyle = "#fff"; g.font = "700 30px 'Fira Sans'"; g.textAlign = "center"; g.fillText("◉", 69, y + 70);
    g.textAlign = "left"; g.fillStyle = "#101318"; g.font = "700 28px 'Fira Sans'"; g.fillText("Living Room Camera", 118, y + 52); g.fillStyle = "#3a4250"; g.font = "500 26px 'Fira Sans'"; g.fillText("Person detected · New clip", 118, y + 92); g.fillText("now", 448, y + 52);
  }
  g.restore();
};

// ---------------- lights ----------------
const NIGHT_OUT = { bg: "#0b1228", sky: "#6b85c8", ground: "#1b1830", hemi: 0.9, amb: 0.3, ambCol: "#6b7fc0", sun: { color: "#9db4ff", i: 0.7, dir: [-0.4, 1, 0.8], at: [0, 0, 1.5], size: 6 },
  points: [{ color: "#ffd27a", i: 2.2, pos: [-0.72, 2.0, 0.4], dist: 5 }, { color: "#ffd27a", i: 3, pos: [-7, 4, 7.6], dist: 9 }, { color: "#ffd27a", i: 3, pos: [7, 4, 7.6], dist: 9 }], tint: "#b8c4ea", fog: [8, 40] };
const IR_PORCH = { ...NIGHT_OUT, points: [{ color: "#ffffff", i: 5, pos: [0.62, 1.5, 0.6], dist: 6, decay: 1.2 }, ...NIGHT_OUT.points], tint: "#ffffff" };
const DAY_OUT = { bg: "#9cc5ef", sky: "#ffffff", ground: "#7a8a5a", hemi: 1.0, amb: 0.35, ambCol: "#fff1dc", sun: { color: "#fff1d0", i: 1.9, dir: [0.6, 1.1, 1], at: [0, 0, 2.5], size: 7 }, tint: "#ffffff", fog: [20, 60] };
const LIVING_NIGHT = (lamp) => ({ bg: "#05060a", sky: "#5a6fb0", ground: "#1b1830", hemi: lamp ? 0.7 : 0.5, amb: 0.22, ambCol: "#6b7fc0", sun: { color: "#9db4ff", i: lamp ? 0.3 : 0.55, dir: [1, 0.8, 0.2], at: Lr(0, 0.5, 0.3), size: 3.5 },
  points: lamp ? [{ color: "#ffcf8a", i: 2.4, pos: Lr(1.6, 1.4, 0.9), dist: 5 }] : [{ color: "#bfe6ff", i: 1.6, pos: Lr(-0.1, 1.0, -0.2), dist: 2.4 }], tint: lamp ? "#e8d8c8" : "#a9b8ea" });
const IR_LIVING = { bg: "#05060a", sky: "#ffffff", ground: "#777777", hemi: 0.6, amb: 0.3, ambCol: "#ffffff", sun: { i: 0 }, points: [{ color: "#ffffff", i: 4.5, pos: Lr(2.1, 2.1, -2.1), dist: 7, decay: 1.1 }, { color: "#ffffff", i: 1.5, pos: Lr(-0.1, 1.0, -0.2), dist: 1.5 }], tint: "#ffffff" };
const BED_NIGHT = { bg: "#0b1228", sky: "#6b85c8", ground: "#1b1830", hemi: 1.0, amb: 0.3, ambCol: "#6b7fc0", sun: { color: "#a9bfff", i: 0.95, dir: [0.35, 0.9, -1], at: Br(-0.2, 0.5, -0.8), size: 3.2 }, points: [{ color: "#ff5a4a", i: 0.05, pos: Br(0.42, 0.7, -1.5), dist: 0.9 }], tint: "#a9b8ea" };
const NG = { sat: 1.12, gain: [1.08, 1.08, 1.12], lift: [0.012, 0.016, 0.04], vig: 0.38 };
const DG = { sat: 1.1, gain: [1.04, 1.0, 0.96], lift: [0.01, 0.008, 0], vig: 0.22 };
const IRG = { sat: 1, gain: [1, 1, 1], lift: [0, 0, 0], vig: 0 };
const BELL = [0.62, 1.45, 0.12];

// ---------------- frame ----------------
export const frame = (E, f) => {
  const s = shotAt(f), id = s.id;
  let cam, light, dof = { cInf: 0 }, grade = NG, camfx = {}, flash = 0;
  if (id === "cam1" || id === "clip" || id === "empty") {
    cam = { pos: BELL, look: [0.25, 1.35, 3], fov: 98 };
    light = IR_PORCH; grade = IRG; camfx = { ir: 1, fish: 0.32, zoom: 1.0 + 0.0006 * (f - s.a) };
    if (id === "clip") {
      const z = f < 253 ? lerp(1.1, 1.7, smooth((f - 225) / 20)) : f < 289 ? lerp(1.7, 1.75, smooth((f - 253) / 18)) : lerp(1.75, 1.45, smooth((f - 289) / 26));
      const cy = f < 253 ? lerp(0.5, 0.4, smooth((f - 225) / 20)) : f < 289 ? lerp(0.4, 0.6, smooth((f - 253) / 18)) : lerp(0.66, 0.62, smooth((f - 289) / 26));
      const cx = f < 289 ? 0.55 : lerp(0.55, 0.56, smooth((f - 289) / 26));
      camfx = { ir: 1, fish: 0.32, zoom: z, cx, cy };
    }
    if (id === "empty") camfx = { ir: 1, fish: 0.32, zoom: 1.0 + 0.002 * (f - s.a) };
  } else if (id === "asleep") {
    cam = mv(f, s, { pos: Br(0.6, 1.9, 0.6), look: Br(-0.55, 0.6, -0.9), fov: 44 }, { pos: Br(0.45, 1.75, 0.3), look: Br(-0.55, 0.62, -0.9), fov: 42 });
    light = BED_NIGHT; dof = { cInf: 6, focus: 1.9 };
  } else if (id === "neighbor") {
    cam = mv(f, s, { pos: [0.6, 1.5, 6.6], look: [0.25, 1.2, 2.3], fov: 48 }, { pos: [0.55, 1.48, 6.1], look: [0.25, 1.2, 2.3], fov: 46 });
    light = DAY_OUT; grade = DG; dof = { cInf: 4, focus: 3.4 };
  } else if (id === "stayup") {
    cam = mv(f, s, { pos: Lr(0.5, 1.25, -1.9), look: Lr(-0.1, 0.95, 0.4), fov: 42 }, { pos: Lr(0.4, 1.22, -1.55), look: Lr(-0.1, 0.97, 0.4), fov: 40 });
    light = LIVING_NIGHT(f < LIGHTS_OFF); dof = { cInf: 6, focus: 2.1 };
  } else if (id === "feed" || id === "notif") {
    const C = Lr(-0.05, 1.0 - 0.0775 * Math.cos(0.5), -0.62 + 0.0775 * Math.sin(-0.5) * -1), N = [0, Math.sin(0.5), Math.cos(0.5)];
    const d0 = id === "feed" ? 0.34 : 0.31, d1 = id === "feed" ? 0.27 : 0.29;
    const at = (d) => [C[0], C[1] + N[1] * d, C[2] + N[2] * d];
    cam = mv(f, s, { pos: at(d0), look: C, fov: 40, roll: 0.03 }, { pos: at(d1), look: C, fov: 40, roll: -0.01 });
    light = LIVING_NIGHT(false); dof = { cInf: 12, focus: (d0 + d1) / 2 };
  } else if (id === "jolt") {
    cam = mv(f, s, { pos: Lr(-0.15, 1.15, -1.05), look: Lr(-0.1, 1.08, 0.4), fov: 38 }, { pos: Lr(-0.15, 1.15, -0.95), look: Lr(-0.1, 1.08, 0.4), fov: 37 });
    light = LIVING_NIGHT(false); dof = { cInf: 8, focus: 1.4 };
  } else if (id === "indoor" || id === "behind") {
    cam = { pos: Lr(2.2, 2.2, -2.2), look: Lr(-0.2, 0.7, 0.8), fov: 92 };
    light = IR_LIVING; grade = IRG;
    if (id === "indoor") camfx = { ir: 1, fish: 0.3, zoom: lerp(1.9, 2.1, (f - s.a) / (s.b - s.a)), cx: 0.47, cy: 0.5 };
    else { const u = smooth((f - s.a) / 24), v = smooth((f - s.a - 34) / 55); camfx = { ir: 1, fish: 0.3, zoom: lerp(lerp(2.1, 1.05, u), 2.0, v), cx: lerp(lerp(0.47, 0.5, u), 0.36, v), cy: lerp(lerp(0.5, 0.5, u), 0.56, v) }; }
  } else {
    cam = mv(f, s, { pos: Lr(-0.55, 1.25, -1.55), look: Lr(0.05, 1.12, 0.8), fov: 40 }, { pos: Lr(-0.5, 1.24, -1.35), look: Lr(0.05, 1.13, 0.8), fov: 38 });
    light = LIVING_NIGHT(false); dof = { cInf: 9, focus: 1.95 };
  }
  const kk = kick(f, KICKS);
  if (kk) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; cam.pos[1] += kk * 0.03; cam.look[1] += kk * 0.03; cam.roll = (cam.roll ?? 0) + kk * 0.015; }
  return { cam, light, dof, grade, camfx, flash, shot: id };
};

// ---------------- place ----------------
export const place = (E, f, st) => {
  const id = st.shot;
  const day = id === "neighbor";
  // world state
  W.porchLamp.material = E.mat("#ffe7a8", day ? {} : { emissive: "#ffd27a", ei: 1.0 });
  for (const m of W.farWins) m.visible = !day;
  for (const w of W.facadeWins) w.visible = true;
  const lamp = f < LIGHTS_OFF;
  W.lampShadeOn.visible = lamp; W.lampShadeOff.visible = !lamp;
  const bellLit = (id === "cam1" && f >= 16 && f < 40) || (id === "empty");
  W.bellRing.scale.set(1, 1, 1); W.bellRing.material = E.mat("#9ad7ff", bellLit ? { emissive: "#ffffff", ei: 1.5 } : { emissive: "#9ad7ff", ei: 0.6 });
  W.clock.screen.set("412", (g, w, h) => { g.fillStyle = "#0a0505"; g.fillRect(0, 0, w, h); g.fillStyle = "#ff4a3d"; g.shadowColor = "#ff2a1d"; g.shadowBlur = 18; g.font = "700 88px 'DejaVu Sans Mono'"; g.textAlign = "center"; g.fillText("4:12", w / 2 - 14, 86); g.shadowBlur = 0; g.font = "700 20px 'Fira Sans'"; g.fillText("AM", w - 26, 40); });
  W.phoneL.group.visible = id === "feed" || id === "notif";
  if (W.phoneL.group.visible) {
    const t = 12 * 60 - (655 - f) / 30;
    const key = id + "|" + Math.floor(t) + "|" + (f % 3) + "|" + (id === "notif" ? Math.min(9, f - NOTIF) : "");
    W.phoneL.screen.set(key, (g, w, h) => drawFeed(g, w, h, f, { clock: "4:" + (t >= 720 ? "12" : "11"), time: id === "notif" ? 12 * 60 + 3 : t, notif: id === "notif" ? f - NOTIF : undefined }));
  }
  const bl = blinkAt(f, 3), me = { outfit: "meHoodie", seed: 3 };
  // ---- people ----
  if (id === "cam1" || id === "clip") {
    // the double on the porch, staring into the doorbell lens
    const lean = id === "clip" ? smooth((f - 289) / 26) : 0;
    const press = id === "cam1" && f >= 12 && f < 40;
    person({ ...me, expr: "stern", eyeGlow: true, pose: press ? "point" : "hang", blink: 0, x: lerp(0.28, 0.5, lean), y: 0.3, z: lerp(0.9, 0.55, lean), h: 1.8, mode: "stand", headTilt: 0.05 * lean, lit: 1.1 });
  }
  if (id === "asleep") {
    person({ ...me, outfit: "pajamas", expr: "neutral", blink: 1, pose: "hang", x: BX - 0.6, y: 0.63, z: 0.0, h: 1.75, mode: "stand", yaw: 0, rx: -Math.PI / 2, shadow: false });
  }
  if (id === "neighbor") {
    const ph = (f - s0(id)) / 30;
    person({ ...me, expr: f < 380 ? "nervous" : "pained", pose: "phoneOut", held: "phone", blink: bl, x: -0.4, y: 0.3, z: 1.95, h: 1.78, mode: "stand" });
    person({ outfit: "neighbor", seed: 9, expr: f < 380 ? "laugh" : "grin", pose: "mugHold", held: "mug", blink: f < 380 ? 0 : blinkAt(f, 9), x: 0.95, y: 0.0, z: 3.4, h: 1.82, mode: "stand", headTilt: f < 380 ? 0.06 * Math.sin(f * 0.8) : 0 });
    person({ outfit: "carrier", seed: 21, expr: "smile", pose: "hang", blink: blinkAt(f, 21), x: -2.6 + (f - 345) * 0.012, y: 0, z: 1.2, h: 1.78, mode: "stroll", phase: ((f - 345) / 30 * 0.9) % 1 });
  }
  if (["stayup", "jolt", "indoor", "behind", "sub"].includes(id)) {
    let s2 = { expr: "nervous", pose: "phone", held: "phone", glow: !lamp };
    if (id === "stayup") s2 = { expr: f < 486 ? "stern" : "nervous", pose: "phone", held: "phone", glow: !lamp };
    if (id === "jolt") s2 = f < RING2 ? { expr: "nervous", pose: "phone", held: "phone", glow: true } : { expr: "shock", pose: "phone", held: "phone", glow: true, shake: f, look: f > RING2 + 20 ? -1 : 0 };
    if (id === "indoor" || id === "behind") s2 = { expr: "nervous", pose: "phone", held: "phone", glow: true, eyeGlow: true };
    if (id === "sub") s2 = { expr: "shock", pose: "phone", held: "phone", glow: true, look: f > 1060 ? 1 : 0, blink: 0 };
    const jump = id === "jolt" && f >= RING2 ? Math.max(0, 1 - (f - RING2) / 6) * 0.05 : 0;
    person({ ...me, ...s2, blink: s2.blink ?? bl, x: LX - 0.1, y: 0.34 + jump, z: 0.4, h: 1.75, mode: "sit", lit: s2.glow ? 1.2 : 1.0 });
  }
  if (id === "behind" || id === "sub") {
    // someone in my hoodie behind the couch
    const show = id === "behind" ? 1 : smooth((f - 1062) / 20) * 0.85;
    if (show > 0.02) person({ ...me, seed: 3, expr: "stern", hood: true, faceShadow: id === "behind" ? 0.75 : 0.95, eyeGlow: id === "behind", pose: "hang", blink: 0, x: LX + 0.62, y: 0, z: 1.5, h: 1.85, mode: "stand", lit: id === "sub" ? 0.45 * show : 1.0 });
  }
  // ---- fx ----
  if (id === "jolt" && f >= RING2 && f < RING2 + 18) {
    const t = (f - RING2) / 18;
    E.card({ key: "ring" + Math.round(t * 9), cw: 400, ch: 300, h: 0.5, x: LX - 1.0, y: 1.1, z: 0.9, shadow: false, opacity: 1 - t, draw: (g) => { g.strokeStyle = "#fff"; g.lineWidth = 12; g.lineCap = "round"; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(200, 150, 50 + i * 40 + t * 40, -0.7, 0.7); g.stroke(); } } });
  }
  // ---- overlay ----
  const O = E.overlay;
  if (id === "cam1") camUI(O, f, { mode: "live", label: "FRONT DOOR", time: camTime(f, id), box: f > 8 ? [420, 520, 460, 1180] : null, boxLabel: "MOTION" });
  if (id === "clip") camUI(O, f, { mode: "clip", label: "FRONT DOOR", time: camTime(f, id), progress: 0.2 + (f - 225) / 120 * 0.6 });
  if (id === "empty") camUI(O, f, { mode: "live", label: "FRONT DOOR", time: camTime(f, id) });
  if (id === "indoor") camUI(O, f, { mode: "clip", label: "LIVING ROOM", time: camTime(f, id), progress: 0.1 + (f - 863) / 80 * 0.3 });
  if (id === "behind") { const u = smooth((f - 943 - 30) / 10); camUI(O, f, { mode: "clip", label: "LIVING ROOM", time: camTime(f, id), progress: 0.4 + (f - 943) / 93 * 0.3, box: u > 0.5 ? BOXF(f) : null, boxLabel: "PERSON" }); }
  const cap = captionsAt(PH, f / 30);
  const subOn = f >= 1046;
  const ir = ["cam1", "clip", "empty", "indoor", "behind"].includes(id);
  if (cap) drawCaption(O, cap, subOn ? 1420 : id === "feed" || id === "notif" ? 1760 : ir ? 1560 : 1360);
  if (subOn) subscribeBar(O, f - 1046, 1090 - 1046, 1640);
};
const BOXF = (f) => { const v = smooth((f - 943 - 34) / 55); return [Math.round(lerp(160, 172, v)), Math.round(lerp(680, 610, v)), Math.round(lerp(170, 260, v)), Math.round(lerp(300, 620, v))]; };
const s0 = (id) => SH.find((s) => s.id === id).a;
