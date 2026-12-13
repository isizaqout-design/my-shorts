// "The Subway Gate Said I Was Already Inside" — original first-person suspense short.
// Voice 2 (Kokoro am_michael x1.12). 30 fps. Picture timed to phrases.js.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt } from "../../people.js";
import { tex } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
const SH = [
  { id: "cold", a: 0, b: 45 },
  { id: "gateScreen", a: 45, b: 95 },
  { id: "gateMed", a: 95, b: 141 },
  { id: "booth", a: 141, b: 229 },
  { id: "cctv", a: 229, b: 276 },
  { id: "meJacket", a: 276, b: 324 },
  { id: "cctvZoom", a: 324, b: 390 },
  { id: "stopLaugh", a: 390, b: 440 },
  { id: "run", a: 440, b: 471 },
  { id: "packed", a: 471, b: 543 },
  { id: "app", a: 543, b: 674 },
  { id: "mystop", a: 674, b: 706 },
  { id: "taxi", a: 706, b: 805 },
  { id: "lockMed", a: 805, b: 865 },
  { id: "lockClose", a: 865, b: 933 },
  { id: "gap", a: 933, b: 968 },
  { id: "sub", a: 968, b: 992 },
  { id: "subLock", a: 992, b: TOTAL },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const STOP = 396, NOTIF = 547, OPEN = 590, EXITHL = 626, RED = 812, LIGHT = 936, FEET = 946, SUBF = 1000, CLICK = 1042;
const KICKS = [0, 45, 229, 324, STOP, RED, 865, LIGHT];

const PX = 40, SX = 80, HX = 120; // platform, street, hallway origins
let W = {};
const L3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lerp = (a, b, t) => a + (b - a) * t;
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const txt = (key, w, h, draw) => tex(key, w, h, draw);
const sign = (key, label, bg, fg, w = 512, h = 160, font = "bold 96px 'Archivo Black'") => txt(key, w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, w / 2, h / 2 + 4); });
const brick = (col = "#9a4a3a", rx = 1, ry = 1) => tex("brick" + col, 512, 512, (g, r, w, h) => {
  g.fillStyle = "#6b6560"; g.fillRect(0, 0, w, h);
  const bh = 32, bw = 96;
  for (let row = 0; row < h / bh; row++) for (let x = (row % 2) * -bw / 2; x < w; x += bw) {
    const k = 0.88 + r() * 0.2; const n = parseInt(col.slice(1), 16);
    const c = (v) => Math.min(255, Math.round(v * k));
    g.fillStyle = `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`; g.fillRect(x + 3, row * bh + 3, bw - 6, bh - 6);
  }
}, rx, ry);

export const build = (E) => {
  const { THREE } = E;
  const basic = (t, o = {}) => new THREE.MeshBasicMaterial({ map: t, toneMapped: false, ...o });
  // ================= CONCOURSE (origin) =================
  const cc = S.room({ x: 0, z: 0, w: 10, d: 8, h: 3.3, floor: P.tiles("#b9bec4", "#a9aeb5", 8, 5, 4), wall: P.subway("#cfe6dc", 4, 2), ceil: P.plaster("#dfe3e6", 3, 3), walls: ["n", "e", "w"], skirt: "#3a6b5a" });
  E.box(10, 0.5, 0.02, E.mat("#2f6b56"), 0, 1.0, -3.99, 0, cc); // green stripe band
  for (const x of [-3, 0, 3]) for (const z of [-2.2, 0.6, 2.8]) E.box(1.4, 0.05, 0.18, E.mat("#f4fbff", { emissive: "#eaf6ff", ei: 1 }), x, 3.2, z, 0, cc);
  // gates
  W.gateLights = [];
  for (const gx of [-1.5, -0.5, 0.5, 1.5]) {
    E.box(0.22, 1.0, 1.3, E.mat("#aeb6bf"), gx, 0, 0, 0, cc);
    E.box(0.24, 0.05, 1.32, E.mat("#2f3b4a"), gx, 1.0, 0, 0, cc);
    E.box(0.225, 0.08, 1.31, E.mat("#2f7de1"), gx, 0.7, 0, 0, cc);
    const lt = E.box(0.05, 0.02, 0.22, E.mat("#3fdc7a", { emissive: "#3fdc7a", ei: 1 }), gx, 1.05, -0.45, 0, cc); W.gateLights.push(lt);
  }
  W.paddles = [];
  for (const lx of [-1, 0, 1]) for (const s of [-1, 1]) {
    const p = E.box(0.38, 0.6, 0.02, E.mat("#9fd0ff", { transparent: true, opacity: 0.45 }), lx + s * 0.2, 0.42, -0.05, 0, cc); W.paddles.push(p);
  }
  // my gate's screen + reader (on the cabinet at x = 0.5, facing the person entering from +z)
  W.panel = E.group(0.5, 1.05, 0.5, cc); W.panel.rotation.x = -0.55;
  E.box(0.2, 0.36, 0.03, E.mat("#1d2430"), 0, -0.02, -0.015, 0, W.panel);
  W.gateScr = E.dynTex(360, 500);
  const gs = E.plane(0.16, 0.222, basic(W.gateScr.tex), 0, 0.22, 0.002, 0, 0, W.panel); gs.userData.noink = true;
  const rd = E.plane(0.12, 0.09, basic(txt("reader", 256, 192, (g, r, w, h) => { g.fillStyle = "#1d2430"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffd60a"; g.lineWidth = 12; g.beginPath(); g.arc(w / 2, h / 2, 64, 0, 7); g.stroke(); g.fillStyle = "#ffd60a"; g.font = "bold 44px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TAP", w / 2, h / 2 + 2); })), 0, 0.055, 0.002, 0, 0, W.panel); rd.userData.noink = true;
  // hand holding my card over the reader
  W.hand = E.plane(0.09, 0.09, basic(txt("hand2", 256, 256, (g) => {
    g.lineJoin = "round"; g.lineWidth = 7; g.strokeStyle = "#241726";
    g.fillStyle = "#7a4a30"; for (const [x, y] of [[70, 70], [110, 58], [150, 60], [188, 74]]) { g.beginPath(); g.ellipse(x, y, 20, 34, 0, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = "#2f7de1"; rrect(g, 34, 70, 188, 120, 14); g.fill(); g.stroke();
    g.fillStyle = "#fff"; g.fillRect(36, 100, 184, 16); g.font = "bold 32px 'Archivo Black'"; g.textAlign = "center"; g.fillText("METRO", 128, 162);
    g.fillStyle = "#7a4a30"; g.beginPath(); g.ellipse(70, 196, 30, 44, -0.5, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(40, 256); g.quadraticCurveTo(60, 200, 128, 206); g.quadraticCurveTo(200, 200, 216, 256); g.fill(); g.stroke();
  }), { transparent: true, alphaTest: 0.1 }), 0, 0.07, 0.05, 0, 0, W.panel); W.hand.userData.noink = true;
  // booth
  const bo = E.group(-3.2, 0, -0.9, cc);
  E.box(1.8, 2.5, 0.08, E.mat("#7fa7a0"), 0, 0, -0.8, 0, bo);
  for (const sx of [-0.9, 0.9]) E.box(0.08, 2.5, 1.6, E.mat("#7fa7a0"), sx, 0, 0, 0, bo);
  E.box(1.9, 1.0, 0.12, E.mat("#3a6b5a"), 0, 0, 0.8, 0, bo);
  E.box(1.95, 0.05, 0.4, E.mat("#d9d4c8"), 0, 1.0, 0.75, 0, bo);
  E.box(1.9, 0.12, 1.7, E.mat("#2f3b4a"), 0, 2.5, 0, 0, bo);
  E.box(1.9, 0.08, 0.1, E.mat("#2f3b4a"), 0, 2.42, 0.82, 0, bo);
  { const gl = E.plane(1.7, 1.3, new THREE.MeshBasicMaterial({ color: "#cfe9f7", transparent: true, opacity: 0.1, depthWrite: false }), 0, 1.75, 0.82, 0, 0, bo); gl.userData.noink = true; gl.userData.skipND = true; }
  E.plane(1.1, 0.26, E.mat(sign("info", "INFORMATION", "#1f2a44", "#ffffff", 640, 150, "bold 70px 'Archivo Black'")), 0, 2.72, 0.83, 0, 0, bo);
  E.box(0.06, 0.06, 0.06, E.mat("#2b2b33"), 0.8, 2.3, 0.7, 0, bo);
  // monitor on the counter, facing out
  W.mon = E.group(0.28, 1.05, 0.68, bo); W.mon.rotation.y = -0.15;
  E.box(0.06, 0.08, 0.06, E.mat("#2b2b33"), 0, 0, 0, 0, W.mon);
  E.box(0.46, 0.32, 0.03, E.mat("#2b2b33"), 0, 0.07, -0.01, 0, W.mon);
  W.monScr = E.dynTex(640, 420);
  E.plane(0.42, 0.28, basic(W.monScr.tex), 0, 0.23, 0.007, 0, 0, W.mon).userData.noink = true;
  E.box(0.3, 0.02, 0.12, E.mat("#e9e4d8"), -0.3, 1.05, 0.65, 0, bo);
  S.mug(bo, -0.6, 1.05, 0.66, "#e2a03a");
  // signs + ads
  E.plane(2.0, 0.5, E.mat(sign("plat2", "⬇  PLATFORM 2", "#1f2a44", "#ffd60a", 800, 200, "bold 96px 'Archivo Black'")), 0.4, 2.55, -2.0, 0, 0, cc);
  E.cyl(0.01, 0.01, 0.5, E.mat("#2b2b33"), -0.4, 2.8, -2.0, 6, cc); E.cyl(0.01, 0.01, 0.5, E.mat("#2b2b33"), 1.2, 2.8, -2.0, 6, cc);
  E.plane(2.2, 0.55, E.mat(sign("central", "CENTRAL", "#2f6b56", "#ffffff", 800, 200, "bold 120px 'Archivo Black'")), 1.0, 1.9, -3.98, 0, 0, cc);
  S.posterOn(cc, -1.6, 1.6, -3.97, 0, "wave", 5, 0.7); S.posterOn(cc, 3.6, 1.6, -3.97, 0, "game", 7, 0.7);
  S.posterOn(cc, 4.97, 1.6, -1.0, -Math.PI / 2, "wave", 3, 0.7);
  E.box(1.4, 0.06, 0.4, E.mat(P.wood("#8a5a35")), 3.6, 0.42, -3.6, 0, cc); E.box(1.4, 0.42, 0.06, E.mat("#2b2b33"), 3.6, 0, -3.6, 0, cc);
  E.cyl(0.22, 0.2, 0.75, E.mat("#3a6b5a"), -1.8, 0, -3.5, 16, cc);
  // ================= PLATFORM (x = PX) =================
  const pf = E.group(PX, 0, 0);
  E.box(18, 0.1, 4.4, E.mat(P.tiles("#c9c4b8", "#bdb7aa", 8, 9, 2)), 0, -0.1, -0.6, 0, pf);
  E.box(18, 0.012, 0.3, E.mat("#f2c14e"), 0, 0, 1.42, 0, pf);
  for (let x = -8.5; x < 9; x += 0.5) E.box(0.18, 0.014, 0.18, E.mat("#d9a83a"), x, 0, 1.42, 0, pf);
  E.box(18, 1.2, 0.1, E.mat("#2b2a2e"), 0, -1.2, 1.62, 0, pf);
  E.box(18, 0.1, 3.6, E.mat("#3a3530"), 0, -1.3, 3.4, 0, pf).castShadow = false;
  for (const z of [2.6, 3.9]) E.box(18, 0.08, 0.08, E.mat("#9aa3a8"), 0, -1.2, z, 0, pf);
  for (let x = -8.5; x < 9; x += 0.7) E.box(0.2, 0.05, 1.8, E.mat("#5a4030"), x, -1.22, 3.25, 0, pf);
  E.box(18, 5, 0.1, E.mat(P.subway("#e8d9a8", 9, 2.5)), 0, -1.2, 5.2, 0, pf);
  E.box(18, 5, 0.1, E.mat(P.subway("#e8d9a8", 9, 2.5)), 0, -0.1, -2.85, 0, pf);
  E.box(18, 0.4, 0.02, E.mat("#b0473f"), 0, 0.9, -2.79, 0, pf);
  E.box(18, 0.4, 0.02, E.mat("#b0473f"), 0, 0.6, 5.14, 0, pf);
  E.box(18, 0.1, 8.2, E.mat(P.plaster("#d9d4c8", 4, 2)), 0, 3.4, 1.2, 0, pf).castShadow = false;
  for (let x = -8; x <= 8; x += 2.6) E.box(1.3, 0.05, 0.16, E.mat("#f4fbff", { emissive: "#f0f8ff", ei: 1 }), x, 3.3, 0.3, 0, pf);
  for (const x of [-5.2, 0 - 2.6, 2.6, 5.2]) E.box(0.36, 3.4, 0.36, E.mat(P.subway("#e8d9a8", 1, 3)), x, 0, -1.4, 0, pf);
  for (const x of [-6, 0, 6]) E.plane(2.2, 0.55, E.mat(sign("central", "CENTRAL", "#2f6b56", "#ffffff", 800, 200, "bold 120px 'Archivo Black'")), x, 2.0, 5.14, Math.PI, 0, pf);
  for (const x of [-3, 3]) S.posterOn(pf, x, 1.4, 5.14, Math.PI, "wave", 11 + x, 0.9);
  E.plane(0.9, 0.45, E.mat(sign("p2", "2", "#1f2a44", "#ffd60a", 256, 128, "bold 100px 'Archivo Black'")), -2.6, 2.6, -1.21, 0, 0, pf);
  for (const x of [-4, 1.3, 4.2]) { E.box(1.4, 0.06, 0.42, E.mat(P.wood("#8a5a35")), x, 0.42, -2.5, 0, pf); E.box(1.4, 0.42, 0.06, E.mat("#2b2b33"), x, 0, -2.5, 0, pf); }
  E.cyl(0.22, 0.2, 0.75, E.mat("#3a6b5a"), -1.0, 0, -2.5, 16, pf);
  E.box(0.08, 0.08, 0.14, E.mat("#2b2b33"), -5.5, 3.0, -2.6, 0, pf);
  // my phone (held, faces the track side camera)
  W.phone = S.phone(pf, 0.1, 1.42, 1.9); W.phone.group.rotation.set(-0.12, 0.05, 0);
  // ================= STREET (x = SX) =================
  const st = E.group(SX, 0, 0);
  E.box(30, 0.1, 12, E.mat(P.asphalt(10, 4)), 0, -0.12, 6, 0, st).castShadow = false;
  E.box(30, 0.14, 2.0, E.mat(P.concrete(12, 1)), 0, -0.1, 1.0, 0, st).castShadow = false;
  for (let x = -14; x < 15; x += 3) E.box(1.4, 0.02, 0.14, E.mat("#e8dfa8"), x, -0.02, 6.0, 0, st).castShadow = false;
  E.box(16, 9, 0.4, E.mat(brick("#9a4a3a", 6, 12)), 0, 0, -0.2, 0, st);
  E.box(30, 9, 0.4, E.mat(brick("#5a6a8a", 10, 12)), 0, 0, 12.5, 0, st);
  W.stWins = [];
  for (const [x, y, on] of [[-5, 1.0, 1], [-2.6, 1.0, 0], [2.6, 1.0, 1], [5, 1.0, 0], [-5, 3.6, 0], [-2.6, 3.6, 1], [0, 3.6, 0], [2.6, 3.6, 0], [5, 3.6, 1], [-5, 6.2, 1], [-2.6, 6.2, 0], [0, 6.2, 1], [2.6, 6.2, 1], [5, 6.2, 0]]) {
    E.box(1.3, 1.6, 0.06, E.mat("#e9e4d8"), x, y - 0.05, 0.01, 0, st);
    E.plane(1.1, 1.4, on ? E.mat("#ffd46b", { emissive: "#ffcf6b", ei: 0.9 }) : E.mat("#1d2440"), x, y + 0.75, 0.05, 0, 0, st);
  }
  const sd = E.group(0, 0, 0.0, st); S.door(sd, 0, 0.0, 0, 0, "#2f5f8a", "#0c0e18");
  E.plane(0.36, 0.2, E.mat(sign("n12s", "12", "#2b2b33", "#e8d8a0", 256, 140, "bold 90px 'Archivo Black'")), 0, 2.4, 0.06, 0, 0, st);
  E.box(0.18, 0.28, 0.12, E.mat("#2b2b33"), 0.75, 2.0, 0.0, 0, st); E.box(0.13, 0.2, 0.1, E.mat("#ffe7a8", { emissive: "#ffd27a", ei: 1.0 }), 0.75, 2.04, 0.05, 0, st);
  S.plant(st, -0.9, 0, 0.35, 1.2); S.plant(st, 0.95, 0, 0.35, 1.0, "#4a7bd0");
  E.cyl(0.06, 0.08, 4.4, E.mat("#2b2b33"), 3.4, 0, 1.6, 10, st); E.box(0.5, 0.18, 0.3, E.mat("#ffe7a8", { emissive: "#ffd27a", ei: 1 }), 3.4, 4.35, 1.6, 0, st);
  E.cyl(0.06, 0.08, 4.4, E.mat("#2b2b33"), -6.5, 0, 1.6, 10, st); E.box(0.5, 0.18, 0.3, E.mat("#ffe7a8", { emissive: "#ffd27a", ei: 1 }), -6.5, 4.35, 1.6, 0, st);
  E.box(0.5, 0.9, 0.5, E.mat("#3a6b5a"), -2.0, 0, 0.6, 0, st);
  // taxi
  W.taxi = E.group(0, 0, 3.1, st);
  S.rbox(W.taxi, 2.8, 0.55, 1.3, E.mat("#f2c14e"), 0, 0.5, 0, 0, 0, 0, 0.12);
  S.rbox(W.taxi, 1.6, 0.5, 1.2, E.mat("#2b3550"), -0.1, 0.98, 0, 0, 0, 0, 0.1);
  E.box(2.82, 0.08, 1.32, E.mat("#1d1d24"), 0, 0.42, 0, 0, W.taxi);
  E.plane(0.5, 0.16, E.mat(sign("taxi", "TAXI", "#f2c14e", "#1d1d24", 256, 80, "bold 60px 'Archivo Black'")), -0.1, 1.33, 0.12, 0, 0, W.taxi);
  E.box(0.5, 0.16, 0.22, E.mat("#f2c14e"), -0.1, 1.24, 0, 0, W.taxi);
  E.box(0.08, 0.12, 0.3, E.mat("#fff6c8", { emissive: "#fff2b0", ei: 1 }), 1.38, 0.6, 0.35, 0, W.taxi); E.box(0.08, 0.12, 0.3, E.mat("#fff6c8", { emissive: "#fff2b0", ei: 1 }), 1.38, 0.6, -0.35, 0, W.taxi);
  E.box(0.06, 0.1, 0.25, E.mat("#ff3b30", { emissive: "#ff3b30", ei: 1 }), -1.39, 0.62, 0.38, 0, W.taxi);
  W.wheels = [];
  for (const [x, z] of [[-0.9, 0.62], [0.9, 0.62], [-0.9, -0.62], [0.9, -0.62]]) { const w = E.cyl(0.26, 0.26, 0.18, E.mat("#1d1d24"), x, 0.26, z, 16, W.taxi); w.geometry.translate(0, -0.09, 0); w.rotation.x = Math.PI / 2; w.position.y = 0.26; W.wheels.push(w); const hc = E.cyl(0.12, 0.12, 0.02, E.mat("#c6ccd3"), x, 0.26, z + Math.sign(z) * 0.1, 12, W.taxi); hc.geometry.translate(0, -0.01, 0); hc.rotation.x = Math.PI / 2; hc.position.y = 0.26; }
  // ================= HALLWAY (x = HX) =================
  const hw = S.room({ x: HX, z: 0, w: 7, d: 3, h: 2.6, floor: P.planks("#5a3b2a", 4, 2), wall: P.wallpaper("#d9c9a8", "#cdbd9b", 4, 1.5), ceil: P.plaster("#e9e1d3", 3, 2), walls: ["n", "e", "w"], skirt: "#5a3b2a" });
  E.box(7, 0.9, 0.03, E.mat(P.wood("#7a5a3a")), 0, 0, -1.485, 0, hw);
  E.box(7, 0.05, 0.05, E.mat("#5a3b2a"), 0, 0.9, -1.47, 0, hw);
  W.myDoor = E.group(0, 0, -1.47, hw); S.door(W.myDoor, 0, 0, 0, 0, "#3f6b5a", "#0c0e18");
  E.plane(0.22, 0.12, E.mat(sign("n12", "12", "#2b2b33", "#e8d8a0", 256, 140, "bold 90px 'Archivo Black'")), 0.3, 1.62, 0.125, 0, 0, W.myDoor);
  E.box(0.1, 0.22, 0.04, E.mat("#1d1d24"), 0.3, 1.16, 0.085, 0, W.myDoor);
  W.lockScr = E.dynTex(256, 512);
  E.plane(0.08, 0.16, basic(W.lockScr.tex), 0.3, 1.27, 0.107, 0, 0, W.myDoor).userData.noink = true;
  W.strip = E.plane(0.84, 0.03, E.mat("#2a2218"), 0, 0.016, 0.088, 0, 0, W.myDoor);
  W.stripOn = E.plane(0.84, 0.03, E.mat("#ffe2a0", { emissive: "#ffd27a", ei: 1.4 }), 0, 0.016, 0.089, 0, 0, W.myDoor); W.stripOn.userData.noink = true;
  W.feetB = [-0.11, 0.11].map((x) => E.plane(0.11, 0.032, new THREE.MeshBasicMaterial({ color: "#1a120a" }), x, 0.016, 0.0905, 0, 0, W.myDoor));
  W.spill = E.dynTex(256, 256);
  W.spillM = E.plane(1.3, 1.1, basic(W.spill.tex, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 0.01, 0.62, 0, -Math.PI / 2, W.myDoor); W.spillM.userData.noink = true; W.spillM.userData.skipND = true;
  W.nDoor = E.group(1.4, 0, -1.47, hw); W.nLeaf = S.door(W.nDoor, 0, 0, 0, 0.0, "#8a5a35", "#0c0e18");
  E.plane(0.22, 0.12, E.mat(sign("n11", "11", "#2b2b33", "#e8d8a0", 256, 140, "bold 90px 'Archivo Black'")), 0.3, 1.62, 0.125, 0, 0, W.nDoor);
  W.nDoorOpen = E.group(1.4, 0, -1.47, hw); S.door(W.nDoorOpen, 0, 0, 0, 0.5, "#8a5a35", "#3a2a1a");
  E.plane(0.22, 0.12, E.mat(sign("n11", "11", "#2b2b33", "#e8d8a0", 256, 140, "bold 90px 'Archivo Black'")), 0.3, 1.9, 0.03, 0, 0, W.nDoorOpen);
  S.door(hw, -1.6, -1.47, 0, 0, "#8a5a35", "#0c0e18");
  E.plane(0.22, 0.12, E.mat(sign("n13", "13", "#2b2b33", "#e8d8a0", 256, 140, "bold 90px 'Archivo Black'")), -1.3, 1.62, -1.38, 0, 0, hw);
  for (const x of [-2.6, 1.3]) { E.box(0.14, 0.2, 0.1, E.mat("#e8d8a0", { emissive: "#ffd27a", ei: 0.7 }), x, 1.8, -1.44, 0, hw); }
  S.posterOn(hw, 1.35, 1.35, -1.46, 0, "wave", 21, 0.45);
  S.plant(hw, 2.6, 0, -1.2, 1.1); S.ceilingLamp(hw, 0.6, 2.6, 0.0, true);
  E.box(0.35, 0.5, 0.25, E.mat("#4a7bd0"), 2.25, 0, -1.25, 0.2, hw); // neighbour's recycling box
};

// ---------------- UI drawing ----------------
const pad = (n) => String(Math.floor(n)).padStart(2, "0");
const drawGate = (g, w, h, f, state) => {
  g.fillStyle = state === "err" ? "#c81e1e" : "#1d2430"; g.fillRect(0, 0, w, h);
  if (state !== "err") return;
  const blinkOn = (f % 16) < 11;
  g.fillStyle = blinkOn ? "#ff3b30" : "#d62a24"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "#ffffff"; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
  g.lineCap = "round"; g.lineWidth = 26; g.beginPath(); g.moveTo(130, 60); g.lineTo(230, 160); g.moveTo(230, 60); g.lineTo(130, 160); g.stroke();
  g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 50px 'Archivo Black'"; g.fillText("PASSENGER", w / 2, 235);
  g.font = "bold 58px 'Archivo Black'"; g.fillText("ALREADY", w / 2, 305); g.fillText("INSIDE", w / 2, 375);
  g.font = "600 30px 'Fira Sans'"; g.fillText("Card ••41  ·  01:12", w / 2, 450);
};
/** 2D sketch of the platform for the guard's monitor */
const monSketch = (g, w, h, f, man = true) => {
  g.fillStyle = "#11161c"; g.fillRect(0, 0, w, h);
  const x0 = 20, y0 = 60, W2 = w - 40, H2 = h - 80;
  g.save(); g.beginPath(); g.rect(x0, y0, W2, H2); g.clip();
  g.fillStyle = "#9a9a8a"; g.fillRect(x0, y0, W2, H2 * 0.5);
  g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 2; for (let x = x0; x < x0 + W2; x += 22) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + H2 * 0.5); g.stroke(); }
  g.fillStyle = "#b9b4a6"; g.beginPath(); g.moveTo(x0, y0 + H2 * 0.5); g.lineTo(x0 + W2, y0 + H2 * 0.45); g.lineTo(x0 + W2, y0 + H2); g.lineTo(x0, y0 + H2); g.fill();
  g.fillStyle = "#e0b33a"; g.beginPath(); g.moveTo(x0 + W2 * 0.55, y0 + H2); g.lineTo(x0 + W2, y0 + H2 * 0.62); g.lineTo(x0 + W2, y0 + H2 * 0.68); g.lineTo(x0 + W2 * 0.62, y0 + H2); g.fill();
  g.fillStyle = "#2a2a2a"; g.beginPath(); g.moveTo(x0 + W2 * 0.62, y0 + H2); g.lineTo(x0 + W2, y0 + H2 * 0.68); g.lineTo(x0 + W2, y0 + H2); g.fill();
  if (man) { const mx = x0 + W2 * 0.62, my = y0 + H2 * 0.52; g.lineWidth = 5; g.strokeStyle = "#241726"; g.lineJoin = "round";
    g.strokeStyle = "#241726"; g.beginPath(); g.moveTo(mx - 12, my + 40); g.lineTo(mx - 14, my + 110); g.moveTo(mx + 12, my + 40); g.lineTo(mx + 14, my + 110); g.stroke();
    g.fillStyle = "#c8322e"; g.beginPath(); g.ellipse(mx, my, 40, 56, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#241726"; for (const yy of [-20, 0, 20]) { g.beginPath(); g.arc(mx, my + yy, 3.5, 0, 7); g.fill(); }
    g.fillStyle = "#c8322e"; g.beginPath(); g.arc(mx, my - 86, 44, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#3a2418"; g.beginPath(); g.ellipse(mx, my - 82, 28, 32, 0, 0, 7); g.fill();
    g.strokeStyle = "#ffd60a"; g.lineWidth = 5; g.strokeRect(mx - 62, my - 142, 124, 262); }
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${((i * 37 + f * 11) % 10) / 120})`; g.fillRect(x0 + ((i * 97 + f * 13) % W2), y0 + ((i * 53 + f * 7) % H2), 3, 3); }
  g.restore();
  g.fillStyle = "#fff"; g.font = "bold 34px 'Fira Sans'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("● LIVE  CAM 07", w / 2, 32);
};
const camStamp = (sec) => `2026-12-14  01:${pad(12 + Math.floor(sec / 60))}:${pad(sec % 60)}`;
const camUI = (g, f, o) => {
  g.save(); g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(0, 0, 1080, 210);
  g.font = "700 46px 'Fira Sans'"; g.textBaseline = "middle"; g.textAlign = "left";
  g.fillStyle = f % 30 < 18 ? "#ff3b30" : "rgba(255,59,48,.35)"; g.beginPath(); g.arc(70, 78, 16, 0, 7); g.fill(); g.fillStyle = "#fff"; g.fillText("LIVE", 100, 80);
  g.textAlign = "right"; g.fillText("CAM 07 · PLATFORM 2", 1030, 80);
  g.font = "500 40px 'DejaVu Sans Mono'"; g.textAlign = "left"; g.fillStyle = "#f2f2f2"; g.fillText(camStamp(o.time), 50, 160);
  if (o.box) { const [x, y, w, h] = o.box; g.strokeStyle = "#ffd60a"; g.lineWidth = 6; g.strokeRect(x, y, w, h); g.fillStyle = "#ffd60a"; g.font = "700 34px 'Fira Sans'"; g.fillRect(x, y - 52, g.measureText(o.boxLabel).width + 28, 48); g.fillStyle = "#111"; g.fillText(o.boxLabel, x + 14, y - 27); }
  // scanlines + grain
  g.fillStyle = "rgba(0,0,0,.10)"; for (let y = 0; y < 1920; y += 6) g.fillRect(0, y, 1080, 2);
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(255,255,255,${((i * 13 + f * 7) % 9) / 90})`; g.fillRect((i * 197 + f * 131) % 1080, (i * 389 + f * 71) % 1920, 3, 3); }
  g.restore();
};
const drawApp = (g, w, h, f) => {
  const sc = w / 540; g.save(); g.scale(sc, sc);
  const opened = f >= OPEN;
  g.fillStyle = opened ? "#f3f5f8" : "#0f1a2e"; g.fillRect(0, 0, 540, 1160);
  g.fillStyle = opened ? "#101318" : "#e8edf2"; g.font = "600 26px 'Fira Sans'"; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillText("1:16", 34, 46); g.textAlign = "right"; g.fillText("▮▮▮  23%", 506, 46);
  if (!opened) {
    g.textAlign = "center"; g.fillStyle = "#e8edf2"; g.font = "300 150px 'Fira Sans'"; g.fillText("1:16", 270, 300); g.font = "500 30px 'Fira Sans'"; g.fillText("Monday, December 14", 270, 350);
    const k = ease((f - NOTIF) / 8), y = lerp(-200, 420, k);
    if (f >= NOTIF) {
      g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 24; g.fillStyle = "rgba(245,246,248,.98)"; rrect(g, 8, y, 524, 300, 32); g.fill(); g.shadowBlur = 0;
      g.fillStyle = "#2f7de1"; rrect(g, 40, y + 30, 70, 70, 16); g.fill(); g.fillStyle = "#fff"; g.font = "bold 44px 'Archivo Black'"; g.textAlign = "center"; g.fillText("M", 75, y + 82);
      g.textAlign = "left"; g.fillStyle = "#3a4250"; g.font = "600 26px 'Fira Sans'"; g.fillText("METRO GO · now", 128, y + 58);
      g.fillStyle = "#101318"; g.font = "800 62px 'Fira Sans'"; g.fillText("Trip complete ✓", 28, y + 175);
      g.fillStyle = "#3a4250"; g.font = "700 54px 'Fira Sans'"; g.fillText("Exit: Linden Park", 28, y + 255);
    }
    g.restore(); return;
  }
  // opened app
  g.fillStyle = "#2f7de1"; g.fillRect(0, 70, 540, 230);
  g.fillStyle = "#fff"; g.beginPath(); g.arc(90, 185, 46, 0, 7); g.fill(); g.strokeStyle = "#2fbf5a"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(68, 186); g.lineTo(85, 204); g.lineTo(114, 166); g.stroke();
  g.fillStyle = "#fff"; g.textAlign = "left"; g.font = "800 46px 'Fira Sans'"; g.fillText("Trip complete", 160, 175); g.font = "500 28px 'Fira Sans'"; g.fillText("Card ••41  ·  $2.90", 160, 222);
  const stops = [["Central", "1:08 AM"], ["Ash Street", ""], ["Mill Road", ""], ["Linden Park", "1:16 AM"]];
  const x = 70, y0 = 380, dy = 190;
  g.strokeStyle = "#2f7de1"; g.lineWidth = 12; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + dy * 3); g.stroke();
  stops.forEach(([n, tm], i) => {
    const y = y0 + i * dy, last = i === 3, first = i === 0;
    const hl = last && f >= EXITHL;
    if (hl) { const p = ((f - EXITHL) % 24) / 24; g.fillStyle = `rgba(229,50,45,${0.35 * (1 - p)})`; g.beginPath(); g.arc(x, y, 26 + p * 40, 0, 7); g.fill(); g.fillStyle = "rgba(229,50,45,.10)"; rrect(g, 24, y - 62, 500, 124, 20); g.fill(); }
    g.fillStyle = last ? "#e5322d" : "#2f7de1"; g.beginPath(); g.arc(x, y, first || last ? 22 : 14, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, first || last ? 9 : 6, 0, 7); g.fill();
    g.fillStyle = "#101318"; g.font = `${first || last ? 700 : 500} ${first || last ? 40 : 32}px 'Fira Sans'`; g.fillText(n, x + 50, y + (tm ? -4 : 12));
    if (tm) { g.fillStyle = "#3a4250"; g.font = "500 28px 'Fira Sans'"; g.fillText((first ? "Entered " : "Exit ") + tm, x + 50, y + 38); }
    if (last) { g.fillStyle = "#e5322d"; rrect(g, 400, y - 40, 112, 50, 25); g.fill(); g.fillStyle = "#fff"; g.font = "800 28px 'Fira Sans'"; g.textAlign = "center"; g.fillText("EXIT", 456, y - 5); g.textAlign = "left"; }
  });
  g.fillStyle = "#3a4250"; g.font = "500 28px 'Fira Sans'"; g.fillText("🏠  Home stop", x + 50, y0 + dy * 3 + 90);
  g.restore();
};
const drawLock = (g, w, h, f, state) => {
  g.fillStyle = "#0d1014"; g.fillRect(0, 0, w, h);
  if (state === "idle") { g.fillStyle = "#3a4250"; g.beginPath(); g.arc(w / 2, 200, 50, 0, 7); g.fill(); return; }
  const on = state === "red" && (f % 14) < 10;
  g.fillStyle = on ? "#e5322d" : "#9a1e1a"; rrect(g, 14, 14, w - 28, h - 28, 26); g.fill();
  g.strokeStyle = "#fff"; g.lineWidth = 14; g.lineCap = "round";
  g.beginPath(); g.arc(w / 2, 110, 34, Math.PI, 0); g.stroke(); g.fillStyle = "#fff"; rrect(g, w / 2 - 52, 110, 104, 74, 12); g.fill();
  g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 36px 'Archivo Black'";
  g.fillText("RESIDENT", w / 2, 262); g.fillText("ALREADY", w / 2, 320); g.fillText("INSIDE", w / 2, 378);
  g.font = "600 24px 'Fira Sans'"; g.fillText("01:31", w / 2, 450);
};
const drawSpill = (g, w, h, on, feet) => {
  g.clearRect(0, 0, w, h);
  if (on <= 0) return;
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, `rgba(255,214,140,${0.95 * on})`); gr.addColorStop(0.35, `rgba(255,200,120,${0.45 * on})`); gr.addColorStop(1, "rgba(255,190,110,0)");
  g.fillStyle = gr; g.beginPath(); g.moveTo(w * 0.12, 0); g.lineTo(w * 0.88, 0); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  if (feet > 0) {
    g.globalCompositeOperation = "destination-out";
    for (const fx of [0.415, 0.585]) { const gg = g.createLinearGradient(0, 0, 0, h * 0.75); gg.addColorStop(0, `rgba(0,0,0,${feet})`); gg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gg; g.beginPath(); g.ellipse(w * fx, 0, w * 0.06, h * 0.12, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(w * (fx - 0.055), h * 0.06); g.lineTo(w * (fx + 0.055), h * 0.06); g.lineTo(w * (fx + 0.11), h * 0.75); g.lineTo(w * (fx - 0.11), h * 0.75); g.fill(); }
    g.globalCompositeOperation = "source-over";
  }
};

// ---------------- lights ----------------
const CONC = { bg: "#10141a", sky: "#eef7ff", ground: "#4a4f55", hemi: 0.95, amb: 0.32, ambCol: "#dfeaf5", sun: { color: "#f0f6ff", i: 0.85, dir: [0.3, 1, 0.6], at: [0, 0.5, 0], size: 6 },
  points: [{ color: "#ffd9a0", i: 1.2, pos: [-3.2, 2.2, -0.6], dist: 3 }, { color: "#ff4a3a", i: 0, pos: [0.5, 1.3, 0.8], dist: 1.4 }], tint: "#f2f4f8" };
const PLAT = { bg: "#0d1014", sky: "#fff4dc", ground: "#4a4038", hemi: 0.9, amb: 0.3, ambCol: "#efe4cc", sun: { color: "#fff1d8", i: 0.8, dir: [0.2, 1, 0.5], at: [PX, 0.5, 0], size: 7 }, points: [], tint: "#f4efe4" };
const STREET = { bg: "#0b1228", sky: "#8ea4dc", ground: "#2b2840", hemi: 1.15, amb: 0.42, ambCol: "#6b7fc0", sun: { color: "#9db4ff", i: 0.7, dir: [-0.4, 1, 0.9], at: [SX, 0, 1.5], size: 7 },
  points: [{ color: "#ffd27a", i: 2.5, pos: [SX + 3.4, 4.0, 1.8], dist: 8 }, { color: "#ffd27a", i: 1.6, pos: [SX + 0.75, 2.1, 0.5], dist: 3.5 }, { color: "#ffd27a", i: 2.2, pos: [SX - 6.5, 4.0, 1.8], dist: 8 }], tint: "#b8c4ea", fog: [10, 40] };
const HALL = (on, red) => ({ bg: "#0d0b10", sky: "#d8c8a8", ground: "#2a2020", hemi: 0.75, amb: 0.28, ambCol: "#a89880", sun: { color: "#ffe8c8", i: 0.45, dir: [0.4, 1, 0.8], at: [HX, 0.5, -1], size: 4 },
  points: [{ color: "#ffd9a0", i: 1.5, pos: [HX + 0.6, 2.2, 0], dist: 5 }, { color: "#ff3b30", i: red ? 0.9 : 0, pos: [HX + 0.3, 1.27, -1.2], dist: 0.9 }, { color: "#ffcf80", i: on * 0.8, pos: [HX, 0.04, -0.9], dist: 0.7 }], tint: "#e9dccb" });
const NG = { sat: 1.1, gain: [1.06, 1.05, 1.08], lift: [0.012, 0.014, 0.03], vig: 0.34 };
const CG = { sat: 0.55, gain: [1.0, 1.04, 1.02], lift: [0.03, 0.035, 0.03], vig: 0.2 };

// ---------------- frame ----------------
const lockC = [HX + 0.3, 1.27, -1.47 + 0.107];
export const frame = (E, f) => {
  const s = shotAt(f), id = s.id;
  let cam, light = CONC, dof = { cInf: 0 }, grade = NG, camfx = {}, flash = 0;
  if (id === "gateScreen") {
    const C = [0.5, 1.05 + 0.2 * Math.cos(0.55), 0.5 + 0.2 * Math.sin(0.55)], N = [0, Math.sin(0.55), Math.cos(0.55)];
    const at = (d, dy) => [C[0] + 0.02, C[1] + N[1] * d + dy, C[2] + N[2] * d];
    cam = mv(f, s, { pos: at(0.62, 0.0), look: [C[0], C[1] - 0.075, C[2] - 0.04], fov: 42, roll: 0.03 }, { pos: at(0.54, 0.0), look: [C[0], C[1] - 0.07, C[2] - 0.035], fov: 40, roll: -0.01 }, ease);
    dof = { cInf: 8, focus: 0.58 };
  } else if (id === "gateMed") {
    cam = mv(f, s, { pos: [1.2, 1.5, 2.7], look: [0.05, 1.1, 0.3], fov: 46 }, { pos: [1.05, 1.48, 2.35], look: [0.05, 1.12, 0.3], fov: 44 });
    dof = { cInf: 5, focus: 2.4 };
  } else if (id === "booth" || id === "stopLaugh") {
    if (id === "booth") {
      const ry = -0.15, M0 = [-3.2 + 0.28, 1.05 + 0.23, -0.9 + 0.68 + 0.007], N = [Math.sin(ry), 0, Math.cos(ry)];
      cam = mv(f, { a: 141, b: 195 }, { pos: [-3.15, 1.5, 1.5], look: [-3.15, 1.42, -0.6], fov: 46 }, { pos: [-3.12, 1.5, 1.25], look: [-3.12, 1.43, -0.6], fov: 45 });
      if (f >= 195) cam = mv(f, { a: 195, b: 229 }, cam, { pos: [M0[0] + N[0] * 0.8, M0[1], M0[2] + N[2] * 0.8], look: M0, fov: 40 }, ease);
    }
    else cam = mv(f, s, { pos: [-3.3, 1.6, 1.55], look: [-3.35, 1.55, -0.9], fov: 44 }, { pos: [-3.32, 1.64, 0.5], look: [-3.37, 1.62, -0.9], fov: 34 });
    dof = { cInf: 6, focus: id === "booth" ? (f >= 195 ? lerp(2.0, 0.8, smooth((f - 195) / 34)) : 2.0) : 2.1 };
  } else if (id === "monitor") {
    const ry = -0.15, M0 = [-3.2 + 0.28, 1.05 + 0.23, -0.9 + 0.68 + 0.007], N = [Math.sin(ry), 0, Math.cos(ry)];
    const at = (d) => [M0[0] + N[0] * d, M0[1] + 0.0, M0[2] + N[2] * d];
    cam = mv(f, s, { pos: at(1.05), look: M0, fov: 40 }, { pos: at(0.82), look: M0, fov: 40 }, ease);
    dof = { cInf: 8, focus: 0.75 };
  } else if (id === "cold") {
    cam = { pos: [PX - 5.5, 3.0, -2.4], look: [PX + 0.2, 0.7, 0.9], fov: 72 };
    light = PLAT; grade = CG; camfx = { fish: 0.3, zoom: 2.1 + 0.011 * f, cx: 0.5, cy: 0.55 };
  } else if (id === "meJacket") {
    cam = mv(f, s, { pos: [-2.5, 1.45, 2.05], look: [-2.58, 1.2, 0.35], fov: 42 }, { pos: [-2.55, 1.35, 1.85], look: [-2.6, 1.12, 0.35], fov: 40 }, ease);
    dof = { cInf: 6, focus: 1.5 };
  } else if (id === "cctv" || id === "cctvZoom") {
    cam = { pos: [PX - 5.5, 3.0, -2.4], look: [PX + 0.2, 0.7, 0.9], fov: 72 };
    light = PLAT; grade = CG;
    if (id === "cctv") camfx = { fish: 0.3, zoom: 1.0 + 0.0015 * (f - s.a) };
    else { const u = smooth((f - s.a) / 22); camfx = { fish: 0.3, zoom: lerp(1.09, 2.3, u) + 0.007 * (f - s.a), cx: 0.5, cy: lerp(0.5, 0.55, u) }; }
  } else if (id === "run") {
    const u = smooth((f - s.a) / (s.b - s.a));
    cam = { pos: [PX + lerp(-1.2, -0.1, u), 1.9, 3.7], look: [PX + lerp(-1.0, 0.0, u), 0.7, -0.4], fov: 48 };
    light = PLAT; dof = { cInf: 4, focus: 3.1 };
  } else if (id === "packed") {
    cam = mv(f, s, { pos: [PX - 0.5, 1.9, 3.8], look: [PX - 0.1, 0.72, -0.6], fov: 48 }, { pos: [PX + 0.3, 1.8, 3.3], look: [PX + 0.05, 0.8, -0.6], fov: 46 });
    light = PLAT; dof = { cInf: 4, focus: 2.6 };
  } else if (id === "app") {
    const C = [PX + 0.1, 1.42 - 0.0775, 1.9 + 0.0012], N = [0.05, Math.sin(0.12), Math.cos(0.12)];
    const at = (d) => [C[0] + N[0] * d, C[1] + N[1] * d, C[2] + N[2] * d];
    const yN = C[1] + 0.008, yE = C[1] - 0.045;
    const atY = (d, y) => [C[0] + N[0] * d, y + N[1] * d, C[2] + N[2] * d];
    cam = mv(f, { a: s.a, b: OPEN }, { pos: atY(0.26, yN), look: [C[0], yN, C[2]], fov: 40, roll: 0.02 }, { pos: atY(0.2, yN), look: [C[0], yN, C[2]], fov: 40, roll: 0 });
    if (f >= OPEN) cam = mv(f, { a: OPEN, b: EXITHL }, { pos: atY(0.27, C[1]), look: [C[0], C[1], C[2]], fov: 40 }, { pos: atY(0.25, C[1] - 0.01), look: [C[0], C[1] - 0.01, C[2]], fov: 40 });
    if (f >= EXITHL) cam = mv(f, { a: EXITHL, b: EXITHL + 16 }, { pos: atY(0.25, C[1] - 0.01), look: [C[0], C[1] - 0.01, C[2]], fov: 40 }, { pos: atY(0.17, yE), look: [C[0], yE, C[2]], fov: 40 }, ease);
    if (f >= EXITHL + 16) cam.fov = 40 - (f - EXITHL - 16) * 0.12;
    light = PLAT; dof = { cInf: 14, focus: 0.22 };
  } else if (id === "mystop") {
    cam = mv(f, s, { pos: [PX + 0.05, 1.6, 2.6], look: [PX + 0.05, 1.3, 0.6], fov: 42 }, { pos: [PX + 0.05, 1.58, 2.2], look: [PX + 0.05, 1.32, 0.6], fov: 40 }, ease);
    light = PLAT; dof = { cInf: 7, focus: 1.4 };
  } else if (id === "taxi") {
    cam = mv(f, s, { pos: [SX + 0.4, 2.6, 8.4], look: [SX - 0.6, 1.1, 1.0], fov: 46 }, { pos: [SX - 0.1, 1.7, 4.0], look: [SX - 0.25, 1.2, 0.6], fov: 42 });
    light = STREET; dof = { cInf: 3, focus: 6.5 };
    if (f < s.a + 6) flash = 1 - (f - s.a) / 6;
  } else if (id === "lockMed") {
    cam = mv(f, s, { pos: [HX + 0.65, 1.5, 1.6], look: [HX + 0.62, 1.18, -1.4], fov: 48 }, { pos: [HX + 0.62, 1.5, 1.3], look: [HX + 0.6, 1.2, -1.4], fov: 46 });
    light = HALL(0, f >= RED); dof = { cInf: 4, focus: 2.8 };
  } else if (id === "lockClose") {
    const at = (d) => [lockC[0], lockC[1], lockC[2] + d];
    cam = mv(f, s, { pos: at(0.34), look: [lockC[0], lockC[1] - 0.02, lockC[2]], fov: 40 }, { pos: at(0.27), look: [lockC[0], lockC[1] - 0.02, lockC[2]], fov: 40 }, ease);
    light = HALL(0, true); dof = { cInf: 10, focus: 0.3 };
  } else if (id === "subLock") {
    const at = (d) => [lockC[0], lockC[1], lockC[2] + d];
    cam = mv(f, s, { pos: at(0.36), look: [lockC[0], lockC[1] - 0.045, lockC[2]], fov: 40 }, { pos: at(0.31), look: [lockC[0], lockC[1] - 0.045, lockC[2]], fov: 40 });
    light = HALL(1, true); dof = { cInf: 10, focus: 0.33 };
  } else if (id === "gap") {
    cam = mv(f, s, { pos: [HX + 0.15, 0.4, 0.5], look: [HX - 0.02, 0.12, -1.45], fov: 48 }, { pos: [HX + 0.1, 0.36, 0.15], look: [HX - 0.02, 0.1, -1.45], fov: 46 });
    light = HALL(f >= LIGHT ? smooth((f - LIGHT) / 4) : 0, true); dof = { cInf: 5, focus: 1.6 };
  } else {
    cam = mv(f, s, { pos: [HX + 0.42, 1.45, 1.6], look: [HX + 0.38, 1.0, -1.4], fov: 50 }, { pos: [HX + 0.42, 1.42, 1.25], look: [HX + 0.38, 1.0, -1.4], fov: 48 });
    light = HALL(1, true); dof = { cInf: 4, focus: 1.9 };
  }
  const kk = kick(f, KICKS);
  if (kk) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; const a = id === "gateScreen" || id === "lockClose" || id === "app" || id === "subLock" ? 0.006 : 0.03; cam.pos[1] += kk * a; cam.look[1] += kk * a; cam.roll = (cam.roll ?? 0) + kk * 0.015; }
  return { cam, light, dof, grade, camfx, flash, shot: id };
};

// ---------------- place ----------------
const me = { outfit: "redJacket", seed: 5 };
const s0 = (id) => SH.find((s) => s.id === id).a;
export const place = (E, f, st) => {
  const id = st.shot, O = E.overlay;
  const inConc = ["gateScreen", "gateMed", "booth", "monitor", "stopLaugh"].includes(id);
  // gate state
  const err = true;
  W.gateScr.set("g" + ((f % 16) < 11), (g, w, h) => drawGate(g, w, h, f, err ? "err" : "ok"));
  W.gateLights.forEach((m, i) => { m.material = i === 1 || i === 2 ? E.mat("#ff3b30", { emissive: "#ff3b30", ei: (f % 16) < 11 ? 1.3 : 0.5 }) : E.mat("#3fdc7a", { emissive: "#3fdc7a", ei: 1 }); });
  W.hand.visible = id === "gateScreen";
  if (W.hand.visible) { const bob = Math.sin(f * 0.3) * 0.004; W.hand.position.set(0.01, 0.045 + bob, 0.04 + (f < 8 ? (8 - f) * 0.006 : 0)); }
  if (inConc) W.monScr.set("m" + (id === "booth" && f < 160 ? "off" : f % 3), (g, w, h) => { if (id === "booth" && f < 160) { g.fillStyle = "#1d2a3a"; g.fillRect(0, 0, w, h); g.fillStyle = "#9fb6c9"; g.font = "bold 40px 'Fira Sans'"; g.textAlign = "center"; g.fillText("METRO SECURITY", w / 2, h / 2); return; } monSketch(g, w, h, f); });
  W.phone.group.visible = id === "app";
  if (W.phone.group.visible) W.phone.screen.set("a" + f, (g, w, h) => drawApp(g, w, h, f));
  // taxi
  if (id === "taxi") {
    const u = ease((f - 706) / 30), x = f < 754 ? lerp(-9, -1.6, u) : lerp(-1.6, 10, Math.min(1, ((f - 754) / 34) ** 2));
    W.taxi.position.x = x; W.wheels.forEach((w) => (w.rotation.y = -x * 3.8));
  }
  // hallway
  const lightOn = f >= LIGHT ? smooth((f - LIGHT) / 4) : 0, feet = f >= FEET ? smooth((f - FEET) / 8) : 0;
  W.stripOn.visible = lightOn > 0.5; W.strip.visible = !W.stripOn.visible; W.feetB.forEach((b, i) => { b.visible = feet > 0.3; b.position.x = (i ? 0.11 : -0.11) + (i && f > 958 ? Math.min(1, (f - 958) / 6) * 0.05 : 0); });
  W.spill.set("s" + Math.round(lightOn * 10) + "|" + Math.round(feet * 10), (g, w, h) => drawSpill(g, w, h, lightOn, feet));
  const lockState = f >= RED ? "red" : "idle";
  W.lockScr.set("l" + lockState + ((f % 14) < 10), (g, w, h) => drawLock(g, w, h, f, lockState));
  const nOpen = false;
  W.nDoor.visible = !nOpen; W.nDoorOpen.visible = nOpen;

  const bl = (sd) => blinkAt(f, sd);
  // ---------- people ----------
  if (id === "gateMed") {
    person({ ...me, expr: f < 120 ? "shock" : "nervous", pose: "phoneOut", held: "card", blink: bl(5), x: 0.02, y: 0, z: 0.8, h: 1.78, mode: "stand", look: f < 120 ? 0 : 1 });
    person({ outfit: "guard", seed: 7, expr: "grin", pose: "hang", blink: bl(7), x: -3.2, y: 0, z: -1.05, h: 1.8, mode: "stand" });
    person({ outfit: "commuterA", seed: 11, expr: "neutral", pose: "phone", held: "phone", blink: bl(11), x: 1.0 + (f - 95) * 0.004, y: 0, z: -1.4, h: 1.7, mode: "stand" });
    person({ outfit: "commuterB", seed: 12, expr: "smile_closed", pose: "hang", blink: bl(12), x: lerp(3.0, 2.2, (f - 95) / 46), y: 0, z: 1.6, h: 1.82, mode: "stroll", phase: ((f - 95) / 30 * 0.9) % 1 });
  }
  if (id === "booth" || id === "stopLaugh" || id === "meJacket") {
    const stopped = id === "stopLaugh" && f >= STOP;
    const gexpr = stopped ? "shock" : "laugh";
    person({ outfit: "guard", seed: 7, expr: stopped ? "nervous" : gexpr, pose: stopped ? "cheeks" : "shrug", blink: stopped ? 0 : bl(7), x: -3.45, y: 0.12, z: -1.05 - (stopped ? Math.min(1, (f - STOP) / 10) * 0.15 : 0), h: 1.8, mode: "stand", headTilt: stopped ? -0.06 : 0.07 * Math.sin(f * 0.7), lit: 1.05, shake: stopped ? f : 0 });
    if (id === "meJacket") person({ ...me, expr: "shock", pose: "throat", blink: 0, x: -2.62, y: 0, z: 0.35, h: 1.78, mode: "stand", look: 0, shake: f });
    if (id === "booth" || id === "meJacket") person({ outfit: "commuterE", seed: 14, expr: "neutral", pose: "hang", blink: bl(14), x: -1.2, y: 0, z: -2.6, h: 1.76, mode: "stand" });
  }
  if (id === "cctv" || id === "cctvZoom" || id === "cold") {
    const turn = id === "cctvZoom" && f >= 366; person({ ...me, seed: 5, expr: turn ? "grin" : "stern", hood: true, faceShadow: turn ? 0.15 : 0.45, pose: "hang", blink: 0, lit: 1.15, x: PX + 0.6, y: 0, z: 1.12, h: 1.8, mode: "stand" });
    person({ outfit: "commuterC", seed: 21, expr: "neutral", pose: "hang", blink: 1, x: PX - 4.0, y: 0.0, z: -2.35, h: 1.72, mode: "sit" });
    person({ outfit: "commuterD", seed: 22, expr: "neutral", pose: "phone", held: "phone", blink: bl(22), x: PX + 2.8, y: 0, z: -0.8, h: 1.7, mode: "stand" });
    person({ outfit: "commuterB", seed: 23, expr: "neutral", pose: "hang", blink: bl(23), x: PX + 1.6, y: 0, z: -1.9, h: 1.8, mode: "stand" });
  }
  if (id === "run" || id === "packed" || id === "mystop" || id === "app") {
    const crowd = [["commuterA", -1.0, -0.4, "neutral", "phone"], ["commuterC", 0.9, -0.6, "neutral", "hang"], ["commuterD", -0.45, -1.5, "smile", "phone"], ["commuterE", 1.5, -1.7, "neutral", "hang"], ["commuterB", -1.6, -1.9, "neutral", "hang"], ["oldMan", 0.35, -2.2, "neutral", "hang"], ["hoodie", 2.1, -0.2, "neutral", "phone"], ["lady", -2.3, -0.7, "neutral", "hang"]];
    crowd.forEach(([o, x, z, e, p], i) => person({ outfit: o, seed: 30 + i, expr: e, pose: p, held: p === "phone" ? "phone" : undefined, blink: bl(30 + i), x: PX + x, y: 0, z, h: o === "oldMan" ? 1.72 : 1.76 + (i % 3) * 0.03, mode: "stand", look: i % 2 ? 1 : -1 }));
    if (id === "run") { const u = clamp((f - 440) / 28); person({ ...me, expr: "nervous", pose: "hang", blink: 0, x: PX + lerp(-1.9, 0.05, u), y: 0, z: 0.6, h: 1.78, mode: u < 1 ? "stroll" : "stand", phase: ((f - 440) / 30 * 2.0) % 1 }); }
    if (id === "packed") { const fr = f >= 505; const lk = fr ? (Math.floor(f / 6) % 2 ? 1 : -1) : f < 490 ? -1 : 1; person({ ...me, expr: fr ? "shock" : "nervous", pose: fr ? "cheeks" : "hang", blink: bl(5), x: PX + 0.05, y: 0, z: 0.6, h: 1.78, mode: "stand", look: lk, shake: fr ? f : 0 }); }
    if (id === "mystop") person({ ...me, expr: "shock", pose: "phone", held: "phone", glow: true, blink: 0, x: PX + 0.05, y: 0, z: 0.6, h: 1.78, mode: "stand", shake: f });
  }
  if (id === "taxi") {
    if (f >= 736) { const u = clamp((f - 738) / 50); const p = u < 0.6 ? [lerp(-1.9, -0.7, u / 0.6), 1.75] : [lerp(-0.7, -0.2, (u - 0.6) / 0.4), lerp(1.75, 0.6, (u - 0.6) / 0.4)]; person({ ...me, expr: "nervous", pose: "hang", blink: 0, x: SX + p[0], y: 0, z: p[1], h: 1.78, mode: u > 0 && u < 1 ? "stroll" : "stand", phase: ((f - 742) / 30 * 2.0) % 1 }); }
    person({ outfit: "worker", seed: 41, expr: "neutral", pose: "phone", held: "phone", glow: true, blink: bl(41), x: SX + 1.6, y: 0, z: 0.9, h: 1.8, mode: "stand", look: -1 });
    person({ outfit: "commuterD", seed: 42, expr: "smile", pose: "hang", blink: bl(42), x: SX + lerp(5.5, 3.0, (f - 706) / 99), y: 0, z: 1.3, h: 1.7, mode: "stroll", phase: ((f - 706) / 30 * 0.9) % 1 });
  }
  if (id === "lockMed") {
    const tap = f >= 809;
    person({ ...me, expr: f < RED ? "nervous" : "shock", pose: tap ? "phoneOut" : "phone", held: "phone", glow: true, blink: f < RED ? bl(5) : 0, x: HX + 0.85, y: 0, z: -0.8, h: 1.78, mode: "stand", flip: true });
  }
  if (id === "gap") person({ ...me, expr: "shock", pose: "phone", held: "phone", blink: 0, x: HX + 0.5, y: 0, z: -0.5, h: 1.78, mode: "stand" });
  if (id === "sub") {
    const back = smooth((f - 968) / 24);
    person({ ...me, expr: "shock", pose: "cheeks", blink: 0, x: HX + 0.6, y: 0, z: lerp(-0.75, -0.45, back), h: 1.78, mode: "stand", look: -1 });
  }
  // ---------- overlay ----------
  if (id === "cctv" || id === "cctvZoom") {
    const box = id === "cctv" ? (f > 236 ? [445, 770, 190, 390] : null) : null;
    camUI(O, f, { time: (f - 229) / 30, box, boxLabel: "PERSON" });
  }
  if (id === "cold") {
    camUI(O, f, { time: 3 + f / 30, box: null });
    const k = ease(f / 5), gl = f < 4 || (f > 20 && f < 23);
    O.save(); O.translate(gl ? 14 : 0, 0); O.globalAlpha = Math.min(1, k + 0.3);
    O.fillStyle = (f % 16) < 11 ? "rgba(214,30,30,.94)" : "rgba(170,20,20,.94)"; O.fillRect(40, 260, 1000, 300);
    O.strokeStyle = "#fff"; O.lineWidth = 8; O.strokeRect(56, 276, 968, 268);
    O.fillStyle = "#fff"; O.textAlign = "center"; O.textBaseline = "middle"; O.font = "bold 74px 'Archivo Black'"; O.fillText("✕ PASSENGER", 540, 340); O.fillText("ALREADY INSIDE", 540, 430);
    O.font = "600 46px 'Fira Sans'"; O.fillText("Card ••41  ·  Gate 2  ·  01:12", 540, 505);
    if (gl) { O.globalAlpha = 0.5; O.fillStyle = "#fff"; for (let i = 0; i < 6; i++) O.fillRect(0, 300 + i * 260 + (f * 37) % 90, 1080, 14); }
    O.restore();
  }
  if (id === "taxi") {
    const k = ease((f - 712) / 8); O.save(); O.globalAlpha = k; O.translate(0, (1 - k) * -40);
    O.fillStyle = "rgba(245,246,248,.96)"; rrect(O, 60, 120, 960, 250, 40); O.fill();
    O.textAlign = "left"; O.textBaseline = "middle"; O.font = "800 58px 'Fira Sans'";
    const tm = 26 + Math.floor((f - 706) / 33);
    O.fillStyle = "#101318"; O.fillText("🚕  Taxi home", 110, 195); O.textAlign = "right"; O.fillStyle = "#2fbf5a"; O.fillText("1:" + tm, 970, 195);
    O.textAlign = "left"; O.fillStyle = "#5a6270"; O.fillText("🚆  Next train", 110, 300); O.textAlign = "right"; O.fillStyle = "#e5322d"; O.fillText("1:34", 970, 300);
    O.restore();
  }
  const cap = captionsAt(PH, f / 30);
  const subOn = f >= SUBF;
  const capY = id === "subLock" ? 1560 : subOn ? 1400 : id === "app" ? 1770 : id === "gateScreen" || id === "lockClose" ? 1640 : id === "cctv" || id === "cctvZoom" || id === "cold" ? 1560 : id === "mystop" ? 1500 : 1380;
  if (cap) drawCaption(O, cap, capY);
  if (subOn) subscribeBar(O, f - SUBF, CLICK - SUBF, id === "subLock" ? 1760 : 1620);
};
const clamp = (x) => Math.max(0, Math.min(1, x));
