// "The Valet Brought My Car Back With 40 Extra Miles" — first-person suspense short, gut-punch twist.
// Voice 2 (Kokoro am_michael x1.12). 30 fps. Picture timed to phrases.js.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt, drawPerson, SEAT } from "../../people.js";
import { tex } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
const SH = [
  { id: "cold", a: 0, b: 46 }, { id: "back", a: 46, b: 112 }, { id: "odo", a: 112, b: 171 }, { id: "pass", a: 171, b: 257 },
  { id: "table", a: 257, b: 346 }, { id: "text", a: 346, b: 385 }, { id: "grin", a: 385, b: 470 }, { id: "home", a: 470, b: 521 },
  { id: "drive", a: 521, b: 595 }, { id: "office", a: 595, b: 672 }, { id: "walk", a: 672, b: 714 }, { id: "getin", a: 714, b: 731 },
  { id: "reveal", a: 731, b: 763 }, { id: "laugh", a: 763, b: 787 }, { id: "kiss", a: 787, b: 824 }, { id: "ff", a: 824, b: 884 },
  { id: "booking", a: 884, b: 960 }, { id: "smile", a: 960, b: 1046 }, { id: "sub", a: 1046, b: TOTAL - 22 }, { id: "loop", a: TOTAL - 22, b: TOTAL },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const SUBF = 1050, CLICK = 1074;
const KICKS = [0, 46, 112, 171, 346, 521, 595, 714, 731, 787, 884, 960, 1011];
const IR = ["cold", "pass", "drive", "getin", "reveal", "laugh", "kiss", "ff", "smile", "loop"];
const FRONT = ["office", "walk"];
const UI = ["odo", "text", "booking"];
const RX = 0, IX = 30, CX = 60, OX = 90, HX = 120; // restaurant front, restaurant inside, car cabin, office street, my flat
let W = { pbox: [10, 780, 430, 640] };
const L3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lerp = (a, b, t) => a + (b - a) * t;
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const MONO = "'DejaVu Sans Mono'";
const sign = (key, text, bg, fg, w, h, font) => tex("sg" + key, w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); if (text) { g.fillStyle = fg; g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + 4); } });

// ---------------- characters ----------------
const ME = { jacket: "#24345e", pants: "#3a3a44", boots: "#6b4a30", hat: "hair", hair: "#a19a92", moustache: "#7a736c", skin: "#a8704a", buttons: "#e9e4d8", build: "stout" };
const VALET = { jacket: "#b8322e", pants: "#1d1d24", boots: "#1d1d24", hat: "cap", cap: "#d63a2f", skin: "#f0c8a8", buttons: "#f2c14e" };
const JESS = { jacket: "#2fae9a", pants: "#2c3e5c", boots: "#1d1d24", hat: "hair", hair: "#f0cf7a", dress: "#2fae9a", skin: "#f0c8a8", longHair: true };
const me = { outfit: ME, seed: 61 }, valet = { outfit: VALET, seed: 62 }, jess = { outfit: JESS, seed: 63 };

/** round portrait of a character (for the chat avatar / photo frame) */
const portrait = (g, o, seed, cx, cy, r, bg = "#cfe9ff", expr = "smile") => {
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip(); g.fillStyle = bg; g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  const k = (r * 2) / 300; g.translate(cx - 300 * k, cy - 330 * k); g.scale(k, k);
  drawPerson(g, o, { expr, seed, mode: "stand", pose: "hang" }); g.restore();
  g.save(); g.lineWidth = 6; g.strokeStyle = "#ffffff"; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); g.restore();
};

export const build = (E) => {
  const { THREE } = E;
  const basic = (t, o = {}) => new THREE.MeshBasicMaterial({ map: t, toneMapped: false, ...o });
  const HP = Math.PI / 2;
  const glow = (c, i = 1) => E.mat(c, { emissive: c, ei: i });

  // car body builder (faces -z in its own group)
  const car = (parent, col, x, z, ry) => {
    const g = E.group(x, 0, z, parent); g.rotation.y = ry;
    const body = E.mat(col), dark = E.mat("#1d1d24"), trim = E.mat("#c6ccd3"), glassM = E.mat("#1d2a3a");
    S.rbox(g, 1.84, 0.62, 4.3, body, 0, 0.32, 0, 0, 0, 0, 0.16);
    S.rbox(g, 1.62, 0.75, 2.2, glassM, 0, 0.95, 0.3, 0, 0, 0, 0.14);
    S.rbox(g, 1.66, 0.08, 2.0, body, 0, 1.34, 0.35, 0, 0, 0, 0.04);
    for (const [wx, wz] of [[-0.86, -1.35], [0.86, -1.35], [-0.86, 1.35], [0.86, 1.35]]) { const w = E.cyl(0.33, 0.33, 0.22, dark, wx, 0.33, wz, 18, g); w.geometry.translate(0, -0.11, 0); w.rotation.z = HP; w.position.y = 0.33; const h = E.cyl(0.15, 0.15, 0.02, trim, wx + Math.sign(wx) * 0.12, 0.33, wz, 14, g); h.geometry.translate(0, -0.01, 0); h.rotation.z = HP; h.position.y = 0.33; }
    for (const sx of [-0.62, 0.62]) { E.box(0.36, 0.14, 0.04, glow("#fff6c8"), sx, 0.62, -2.15, 0, g); E.box(0.34, 0.12, 0.04, glow("#ff3b30"), sx, 0.66, 2.15, 0, g); }
    for (const sx of [-1, 1]) E.box(0.02, 0.04, 0.22, trim, sx * 0.93, 0.78, -0.1, 0, g);
    return g;
  };

  // ================= RESTAURANT FRONT (x = RX) =================
  const rf = E.group(RX, 0, 0);
  E.box(26, 0.1, 30, E.mat(P.asphalt(8, 8)), 0, -0.1, 6, 0, rf);
  E.box(26, 0.14, 3.2, E.mat(P.concrete(8, 1)), 0, -0.1, -1.6, 0, rf);
  E.box(26, 0.16, 0.2, E.mat("#cfc8bc"), 0, -0.1, 0.02, 0, rf);
  E.box(26, 7, 0.3, E.mat(P.wallpaper("#7a3a2e", "#70342a", 10, 3)), 0, 0, -3.3, 0, rf); // brick-red facade
  // big warm windows with diners inside (painted)
  const winTex = tex("lucaWin", 512, 384, (g, r, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#ffcf7a"); gr.addColorStop(1, "#e88a3a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3; i++) { g.fillStyle = "#fff6e0"; g.beginPath(); g.ellipse(80 + i * 170, 60, 26, 16, 0, 0, 7); g.fill(); }
    for (let i = 0; i < 4; i++) { const x = 60 + i * 130; g.fillStyle = "#f6efe2"; g.fillRect(x - 40, 250, 80, 20); g.fillStyle = "rgba(90,40,30,.75)"; g.beginPath(); g.arc(x - 30, 200, 26, 0, 7); g.arc(x + 30, 205, 24, 0, 7); g.fill(); g.fillRect(x - 52, 220, 44, 50); g.fillRect(x + 8, 222, 44, 48); }
    g.strokeStyle = "#3a2418"; g.lineWidth = 14; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
  });
  for (const wx of [-4.2, -1.4, 3.6]) { E.plane(2.3, 1.7, basic(winTex), wx, 1.55, -3.14, 0, 0, rf).userData.noink = true; E.box(2.5, 0.1, 0.25, E.mat("#3a2418"), wx, 0.66, -3.1, 0, rf); }
  // door + awning + sign
  E.plane(1.1, 2.2, basic(tex("lucaDoor", 220, 440, (g, r, w, h) => { g.fillStyle = "#3a2418"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffcf7a"; g.fillRect(24, 24, w - 48, h - 160); g.fillStyle = "#d7b450"; g.fillRect(w - 50, h / 2, 14, 40); })), 1.1, 1.1, -3.14, 0, 0, rf).userData.noink = true;
  const awn = tex("awning", 512, 128, (g, r, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#f4efe0" : "#b8322e"; g.fillRect(i * 32, 0, 32, h); } });
  { const a = E.plane(12, 1.1, E.mat(awn, { side: THREE.DoubleSide }), 0, 2.75, -2.75, 0, 0, rf); a.rotation.x = -0.9; }
  E.plane(1.8, 0.45, basic(sign("luca", "LUCA'S", "#1d2a24", "#ffd77a", 800, 200, "bold 140px 'Archivo Black'")), 1.3, 3.25, -3.13, 0, 0, rf).userData.noink = true;
  // string lights
  for (let i = 0; i < 26; i++) { const x = -6.5 + i * 0.5; E.sphere(0.05, glow("#ffe9a8", 1.2), x, 3.35 - Math.sin((i % 6) / 6 * Math.PI) * 0.18, -2.3, 1, 1, 1, rf); }
  // valet podium + key box + sign
  S.rbox(rf, 0.6, 1.1, 0.45, E.mat("#2b2b33"), 2.9, 0.55, -1.7, 0, 0, 0, 0.04);
  E.plane(0.56, 0.3, basic(sign("vp", "VALET", "#b8322e", "#ffffff", 280, 150, "bold 70px 'Archivo Black'")), 2.9, 0.82, -1.47, 0, 0, rf).userData.noink = true;
  E.plane(0.6, 0.85, basic(sign("vsign", "VALET", "#f4efe0", "#b8322e", 300, 420, "bold 90px 'Archivo Black'")), 4.3, 0.95, -1.2, -0.4, 0, rf).userData.noink = true;
  E.box(0.05, 0.55, 0.05, E.mat("#2b2b33"), 4.3, 0, -1.2, 0, rf);
  S.plant(rf, -2.6, 0, -2.8, 1.4, "#3a2418"); S.plant(rf, 2.0, 0, -2.85, 1.3, "#3a2418");
  // street lamp + parked cars
  E.cyl(0.05, 0.06, 4.2, E.mat("#2b2b33"), -6.2, 0, -0.3, 10, rf); E.sphere(0.2, glow("#fff1c8", 1.4), -6.2, 4.2, -0.3, 1, 1, 1, rf);
  W.myCar = car(rf, "#e8743a", -1.4, 1.25, HP);
  car(rf, "#5a7ab0", 8.5, 1.3, HP); car(rf, "#d8d4cc", -8.0, 1.3, HP);
  // buildings across the street (background)
  E.plane(26, 7, basic(tex("across", 1024, 280, (g, r, w, h) => { g.fillStyle = "#1b2238"; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) for (let j = 0; j < 4; j++) { g.fillStyle = r() < 0.55 ? "#ffd27a" : "#2a3350"; g.fillRect(12 + i * 39, 30 + j * 60, 22, 34); } })), 0, 3.0, 11, Math.PI, 0, rf).userData.noink = true;

  // ================= RESTAURANT INSIDE (x = IX) =================
  const ri = S.room({ x: IX, z: 0, w: 7, d: 6, h: 3, floor: P.planks("#7a4a2a", 4, 4), wall: P.wallpaper("#1f5a55", "#1b524d", 4, 1.5), ceil: P.plaster("#2a2420", 2, 2), walls: ["n", "e", "w", "s"], skirt: "#3a2418" });
  E.box(7, 1.0, 0.06, E.mat(P.wood("#5a3420")), 0, 0, -2.96, 0, ri); E.box(0.06, 1.0, 6, E.mat(P.wood("#5a3420")), -3.46, 0, 0, 0, ri); E.box(0.06, 1.0, 6, E.mat(P.wood("#5a3420")), 3.46, 0, 0, 0, ri);
  const cloth = E.mat("#f6f2ea");
  W.tables = [[0, 0.2], [-2.0, -1.4], [2.0, -1.4], [-2.2, 1.4], [2.3, 1.2]];
  for (const [tx, tz] of W.tables) {
    S.table(ri, tx, tz, 0.9, 0.8, "#5a3420"); E.box(0.98, 0.2, 0.88, cloth, tx, 0.58, tz, 0, ri); E.box(1.0, 0.02, 0.9, cloth, tx, 0.76, tz, 0, ri);
    E.cyl(0.03, 0.03, 0.12, E.mat("#f4efe0"), tx, 0.78, tz, 10, ri); E.sphere(0.025, glow("#ffb347", 1.5), tx, 0.93, tz, 1, 1.4, 1, ri);
    S.ceilingLamp(ri, tx, 3, tz, true);
  }
  S.chair(ri, 0, -0.42, 0, "#3a2418"); S.chair(ri, 0, 0.82, Math.PI, "#3a2418"); // my chair (north) + HER empty chair (south, nearest the camera)
  for (const [tx, tz] of W.tables.slice(1)) { S.chair(ri, tx - 0.6, tz, HP, "#3a2418"); S.chair(ri, tx + 0.6, tz, -HP, "#3a2418"); }
  E.box(0.24, 0.02, 0.32, E.mat("#f4efe0"), 0, 0.775, 0.5, 0, ri); // her untouched napkin/plate
  E.cyl(0.13, 0.13, 0.02, E.mat("#ffffff"), 0, 0.77, -0.05, 20, ri); E.cyl(0.13, 0.13, 0.02, E.mat("#ffffff"), 0, 0.77, 0.45, 20, ri);
  E.cyl(0.035, 0.025, 0.18, E.mat("#e8dcc0"), 0.22, 0.77, -0.05, 10, ri); E.cyl(0.035, 0.025, 0.18, E.mat("#e8dcc0"), 0.22, 0.77, 0.45, 10, ri);
  E.plane(0.16, 0.08, basic(sign("res", "RESERVED", "#f4efe0", "#b8322e", 320, 160, "bold 54px 'Archivo Black'")), -0.25, 0.83, 0.5, 0, 0, ri).userData.noink = true;
  S.posterOn(ri, -1.5, 1.6, -2.94, 0, "wave", 2, 0.7); S.posterOn(ri, 1.5, 1.6, -2.94, 0, "sun", 5, 0.7);
  S.plant(ri, -3.0, 0, -2.5, 1.4, "#b8322e"); S.plant(ri, 3.0, 0, -2.5, 1.4, "#b8322e");
  S.window_(ri, -3.44, 1.0, 0.4, HP, 1.4, 1.4, true);

  // ================= CAR CABIN (x = CX), roomy so seated cards fit =================
  const cb = E.group(CX, 0, 0);
  const cabM = E.mat("#2f3542"), seatM = E.mat("#5a4a3a"), dark = E.mat("#1d1d24");
  E.box(1.9, 0.1, 3.2, dark, 0, 0.2, 0.4, 0, cb); // floor
  E.box(1.9, 0.08, 3.2, cabM, 0, 2.0, 0.4, 0, cb); // roof
  for (const sx of [-1, 1]) { E.box(0.08, 0.7, 3.2, cabM, sx * 0.98, 0.3, 0.4, 0, cb); E.box(0.08, 0.25, 3.2, cabM, sx * 0.98, 1.75, 0.4, 0, cb); E.box(0.1, 0.8, 0.14, cabM, sx * 0.97, 1.0, 0.95, 0, cb); }
  E.box(1.9, 1.0, 0.08, cabM, 0, 0.3, 2.0, 0, cb); E.box(1.9, 0.3, 0.08, cabM, 0, 1.72, 2.0, 0, cb);
  W.winTex = E.dynTex(512, 256);
  const winMat = basic(W.winTex.tex, { side: THREE.DoubleSide });
  for (const sx of [-1, 1]) { E.plane(1.2, 0.72, winMat, sx * 0.95, 1.37, 0.35, -sx * HP, 0, cb).userData.noink = true; E.plane(0.75, 0.72, winMat, sx * 0.95, 1.37, 1.5, -sx * HP, 0, cb).userData.noink = true; }
  E.plane(1.8, 0.62, winMat, 0, 1.4, 1.95, Math.PI, 0, cb).userData.noink = true;
  for (const sx of [-0.42, 0.42]) {
    S.rbox(cb, 0.58, 0.16, 0.6, seatM, sx, 0.55, 0.42, 0, 0, 0, 0.06);
    S.rbox(cb, 0.58, 0.95, 0.16, seatM, sx, 1.1, 0.82, -0.1, 0, 0, 0.06);
    S.rbox(cb, 0.3, 0.2, 0.12, seatM, sx, 1.72, 0.9, -0.1, 0, 0, 0.04);
  }
  S.rbox(cb, 1.7, 0.16, 0.6, seatM, 0, 0.55, 1.55, 0, 0, 0, 0.06); S.rbox(cb, 1.7, 0.8, 0.16, seatM, 0, 1.05, 1.85, -0.12, 0, 0, 0.06);
  E.box(0.24, 0.35, 0.5, cabM, 0, 0.55, 0.3, 0, cb); // console
  { const sw = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 10, 28), dark); sw.position.set(-0.42, 1.08, 0.06); sw.rotation.x = -0.35; sw.castShadow = true; cb.add(sw); }
  // warm-seat glow on the passenger seat
  W.heat = E.plane(0.5, 0.55, new THREE.MeshBasicMaterial({ map: tex("heat", 256, 256, (g, r, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, "rgba(255,140,40,.95)"); gr.addColorStop(0.6, "rgba(255,90,30,.5)"); gr.addColorStop(1, "rgba(255,60,20,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, toneMapped: false }), 0.42, 0.66, 0.42, 0, -HP, cb);
  W.heat.userData.skipND = true;
  W.heat2 = E.plane(0.5, 0.7, W.heat.material, 0.42, 1.12, 0.72, 0.0, -0.1, cb); W.heat2.userData.skipND = true;

  // ================= OFFICE STREET, seen from the dashcam (x = OX) =================
  const os = E.group(OX, 0, 0);
  E.box(30, 0.1, 40, E.mat(P.asphalt(10, 10)), 0, -0.1, -5, 0, os);
  E.box(30, 0.14, 3.0, E.mat(P.concrete(10, 1)), 0, -0.1, -8.0, 0, os);
  E.box(30, 0.16, 0.2, E.mat("#cfc8bc"), 0, -0.1, -6.45, 0, os);
  const offTex = tex("office", 1024, 1024, (g, r, w, h) => {
    g.fillStyle = "#5a6478"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { const on = r() < 0.35 || (i === 4 && j === 4); g.fillStyle = on ? "#ffe6a0" : "#253048"; g.fillRect(20 + i * 112, 20 + j * 112, 84, 80); }
    g.fillStyle = "#3a4256"; g.fillRect(0, 790, w, 234);
  });
  E.plane(14, 14, basic(offTex), 0, 7, -9.5, 0, 0, os).userData.noink = true;
  // lobby: lit glass doors + sign
  W.lobby = E.plane(2.6, 2.4, basic(tex("lobby", 520, 480, (g, r, w, h) => { g.fillStyle = "#fff3d0"; g.fillRect(0, 0, w, h); g.fillStyle = "#e8d6a8"; g.fillRect(0, h - 90, w, 90); g.fillStyle = "#c9b48a"; g.fillRect(320, 220, 150, 170); g.strokeStyle = "#2b2b33"; g.lineWidth = 16; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); })), 0.6, 1.2, -9.45, 0, 0, os);
  W.lobby.userData.noink = true;
  E.plane(4.4, 0.7, basic(sign("harlow", "HARLOW & CO.", "#1d2433", "#e8f0ff", 1100, 175, "bold 120px 'Archivo Black'")), 0.6, 2.85, -9.44, 0, 0, os).userData.noink = true;
  E.cyl(0.06, 0.07, 4.4, E.mat("#2b2b33"), 4.0, 0, -7.0, 10, os); E.sphere(0.22, glow("#fff1c8", 1.4), 4.0, 4.4, -7.0, 1, 1, 1, os);
  E.cyl(0.06, 0.07, 4.4, E.mat("#2b2b33"), -4.5, 0, -7.0, 10, os); E.sphere(0.22, glow("#fff1c8", 1.4), -4.5, 4.4, -7.0, 1, 1, 1, os);
  S.plant(os, -1.3, 0, -9.0, 1.5, "#3a4256"); S.plant(os, 2.5, 0, -9.0, 1.5, "#3a4256");
  car(os, "#3a6a4a", -4.2, -4.2, 0); car(os, "#d6d0c4", 4.6, -12, 0);
  // my car's hood + dashboard edge in front of the dashcam
  S.rbox(os, 1.84, 0.3, 1.8, E.mat("#e8743a"), 0, 0.72, 0.6, 0, 0, 0, 0.14);
  E.box(1.9, 0.25, 0.4, E.mat("#2f3542"), 0, 0.9, 1.65, 0, os);

  // ================= MY FLAT (x = HX) =================
  const hm = S.room({ x: HX, z: 0, w: 5, d: 4.4, h: 2.7, floor: P.planks("#a8744a", 3, 3), wall: P.wallpaper("#c98a8f", "#bf7f85", 3, 1.5), ceil: P.plaster("#f2ece4", 2, 2), walls: ["n", "e", "w"], skirt: "#f4efe6" });
  const couchM = E.mat(P.fabric("#2f6a4a", "#285e41", "plain", 2, 1));
  S.rbox(hm, 2.2, 0.42, 0.9, couchM, 0, 0.33, -1.5, 0, 0, 0, 0.08); // seat block (rbox y = centre): top = 0.54 (SEAT.couch)
  S.rbox(hm, 2.2, 0.7, 0.22, couchM, 0, 0.8, -1.88, 0, 0, 0, 0.08);
  for (const sx of [-1, 1]) S.rbox(hm, 0.22, 0.32, 0.9, couchM, sx * 1.15, 0.66, -1.5, 0, 0, 0, 0.08);
  for (const sx of [-0.55, 0.55]) E.box(0.06, 0.12, 0.06, E.mat("#3a2418"), sx * 1.8, 0, -1.2, 0, hm);
  S.rbox(hm, 0.45, 0.35, 0.18, E.mat("#e8c45a"), -0.75, 0.74, -1.7, -0.2, 0, 0, 0.06);
  S.rug(hm, 0, -0.5, 2.6, 1.6, "#3a5a8a");
  E.box(0.9, 0.42, 0.5, E.mat(P.wood("#6b4a30")), 0, 0, -0.25, 0, hm); // coffee table
  S.mug(hm, 0.25, 0.42, -0.2, "#e8c45a");
  S.lamp(hm, 1.55, 0, -1.7, true); E.cyl(0.02, 0.02, 1.0, E.mat("#2b2b33"), 1.55, 0, -1.7, 8, hm);
  S.window_(hm, -2.49, 0.95, -0.4, HP, 1.1, 1.3, true); S.curtains(hm, -2.48, 0.8, -0.4, HP, 1.5, 1.7, "#e8c45a");
  S.plant(hm, 2.1, 0, -1.9, 1.3, "#e45b4b");
  // framed couple photo over the couch (me + her)
  E.plane(0.9, 0.62, basic(tex("couplePhoto", 450, 310, (g, r, w, h) => {
    g.fillStyle = "#3a2418"; g.fillRect(0, 0, w, h); g.fillStyle = "#bfe3f0"; g.fillRect(18, 18, w - 36, h - 36);
    portrait(g, ME, 61, 150, 160, 105, "#bfe3f0", "smile"); portrait(g, JESS, 63, 300, 160, 105, "#bfe3f0", "smile");
  })), 0, 1.75, -2.18, 0, 0, hm).userData.noink = true;
  S.shelf(hm, 1.6, 1.5, -2.08, 0, 1.0, 8, 3);
};

// ---------------- overlays ----------------
const pill = (g, text, x, y, bg = "#ffd60a", fg = "#111", size = 58) => {
  g.save(); g.font = `bold ${size}px 'Archivo Black'`; const tw = g.measureText(text).width; g.fillStyle = bg; rrect(g, x - tw / 2 - 34, y - size * 0.85, tw + 68, size * 1.7, 24); g.fill();
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, x, y + 3); g.restore();
};
const pad = (n) => String(Math.floor(n)).padStart(2, "0");
/** dashcam UI: label, clock "HH:MM:SS", speed, fast-forward flag */
const dashUI = (g, f, o) => {
  g.save(); g.fillStyle = "rgba(0,0,0,.88)"; g.fillRect(0, 0, 1080, 220);
  g.font = "700 50px 'Fira Sans'"; g.textBaseline = "middle"; g.textAlign = "left";
  g.fillStyle = f % 30 < 18 ? "#ff3b30" : "rgba(255,59,48,.35)"; g.beginPath(); g.arc(75, 85, 18, 0, 7); g.fill(); g.fillStyle = "#fff"; g.fillText("REC", 108, 88);
  g.textAlign = "right"; g.fillText(o.label, 1030, 88);
  g.font = `500 46px ${MONO}`; g.textAlign = "left"; g.fillStyle = "#f2f2f2"; g.fillText(`12/12/2026  ${o.clock}`, 55, 170);
  if (o.speed !== undefined) { g.textAlign = "right"; g.fillText(`${o.speed} MPH`, 1030, 170); }
  if (o.ff) { g.save(); g.fillStyle = "#ffd60a"; g.font = "bold 70px 'Archivo Black'"; g.textAlign = "center"; g.fillText("▶▶ x64", 540, 320); g.restore(); }
  g.restore();
};
const hiddenBox = (id) => ["cold", "loop"].includes(id);
/** dashcam app clip list on the phone (home shot) */
const drawClips = (g, f, t) => {
  g.save(); const pop = 0.9 + 0.1 * ease(t / 8); g.translate(540, 760); g.scale(pop, pop); g.translate(-540, -760);
  const x0 = 110, y0 = 300, w = 860, h = 900;
  g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 50; g.fillStyle = "#14171f"; rrect(g, x0, y0, w, h, 50); g.fill(); g.shadowColor = "transparent";
  g.fillStyle = "#ff3b30"; g.beginPath(); g.arc(x0 + 90, y0 + 90, 34, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "bold 58px 'Archivo Black'"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("DashCam", x0 + 150, y0 + 94);
  g.fillStyle = "#8a93a6"; g.font = "600 40px 'Fira Sans'"; g.fillText("Tonight's clips", x0 + 60, y0 + 200);
  [["8:30", "CABIN"], ["8:50", "FRONT"], ["8:51", "CABIN"], ["10:13", "CABIN"]].forEach(([tm, lab], i) => {
    const a = 3 + i * 4; if (t < a) return; const k = ease((t - a) / 5), y = y0 + 300 + i * 140;
    g.save(); g.globalAlpha = k; g.translate((1 - k) * 60, 0);
    g.fillStyle = i === 0 && t > 26 ? "#2f7de1" : "#222838"; rrect(g, x0 + 40, y - 55, w - 80, 110, 24); g.fill();
    g.fillStyle = "#0b0d12"; rrect(g, x0 + 60, y - 40, 130, 80, 12); g.fill(); g.fillStyle = "#fff"; g.font = "bold 40px 'Archivo Black'"; g.textAlign = "center"; g.fillText("▶", x0 + 125, y + 2);
    g.textAlign = "left"; g.font = `bold 52px ${MONO}`; g.fillText(tm + " PM", x0 + 220, y + 2); g.font = "bold 40px 'Fira Sans'"; g.fillStyle = "#ffd60a"; g.textAlign = "right"; g.fillText(lab, x0 + w - 70, y + 2); g.restore();
  });
  g.restore();
};
const clockAt = (h, m, s) => `${pad(h)}:${pad(m)}:${pad(s)}`;
/** instrument cluster close-up: trip counter rolling up to +40.2 mi */
const drawOdo = (g, f, t) => {
  g.save(); g.fillStyle = "#07090e"; g.fillRect(0, 0, 1080, 1920);
  const z = 1.12 + 0.002 * t; g.translate(540, 760); g.scale(z, z); g.translate(-540, -900);
  for (const [cx, lab] of [[300, "MPH"], [780, "RPM"]]) {
    g.lineWidth = 16; g.strokeStyle = "#1f2a3a"; g.beginPath(); g.arc(cx, 820, 210, Math.PI * 0.75, Math.PI * 2.25); g.stroke();
    g.strokeStyle = "#3fd6ff"; g.lineWidth = 10; g.beginPath(); g.arc(cx, 820, 210, Math.PI * 0.75, Math.PI * (0.75 + 0.2)); g.stroke();
    for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.75 + i * 0.15); g.strokeStyle = "#8aa0b8"; g.lineWidth = 5; g.beginPath(); g.moveTo(cx + Math.cos(a) * 180, 820 + Math.sin(a) * 180); g.lineTo(cx + Math.cos(a) * 200, 820 + Math.sin(a) * 200); g.stroke(); }
    g.fillStyle = "#8aa0b8"; g.font = "bold 40px 'Fira Sans'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(lab, cx, 900);
    g.strokeStyle = "#ff3b30"; g.lineWidth = 9; g.beginPath(); g.moveTo(cx, 820); const a = Math.PI * 0.8; g.lineTo(cx + Math.cos(a) * 160, 820 + Math.sin(a) * 160); g.stroke();
    g.fillStyle = "#2b2b33"; g.beginPath(); g.arc(cx, 820, 26, 0, 7); g.fill();
  }
  // LCD
  g.fillStyle = "#0e1a22"; rrect(g, 170, 1110, 740, 330, 30); g.fill(); g.strokeStyle = "#3fd6ff"; g.lineWidth = 5; rrect(g, 170, 1110, 740, 330, 30); g.stroke();
  g.fillStyle = "#8ad8f0"; g.font = "bold 52px 'Fira Sans'"; g.textAlign = "left"; g.fillText("TRIP  (since valet)", 215, 1175);
  const v = Math.min(40.2, 40.2 * ease((t - 6) / 26)); const txt = (Math.max(0, v)).toFixed(1);
  g.fillStyle = "#e9fbff"; g.font = `bold 190px ${MONO}`; g.textAlign = "right"; g.fillText(txt, 735, 1335);
  g.font = "bold 70px 'Fira Sans'"; g.textAlign = "left"; g.fillText("mi", 755, 1345);
  g.restore();
  if (t > 30) { const k = 1 + 0.05 * Math.sin(f * 0.6); g.save(); g.translate(540, 300); g.scale(k, k); pill(g, "+40 MILES ?!", 0, 0, "#e5322d", "#fff", 80); g.restore(); }
};
/** chat with Jess */
const drawChat = (g, f, t) => {
  g.save(); g.fillStyle = "rgba(6,10,16,.62)"; g.fillRect(0, 0, 1080, 1920);
  const pop = (0.92 + 0.08 * ease(t / 8)) * (1 + 0.003 * t); g.translate(540, 830); g.scale(pop, pop); g.translate(-540, -830);
  const x0 = 70, y0 = 300, w = 940, h = 1060;
  g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 60; g.fillStyle = "#f4f6f9"; rrect(g, x0, y0, w, h, 54); g.fill(); g.shadowColor = "transparent";
  g.fillStyle = "#ffffff"; rrect(g, x0, y0, w, 220, 54); g.fill(); g.fillRect(x0, y0 + 150, w, 70);
  portrait(g, JESS, 63, x0 + 120, y0 + 112, 70, "#ffd6e0", "smile");
  g.fillStyle = "#101418"; g.font = "bold 62px 'Archivo Black'"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("Jess ♥", x0 + 220, y0 + 95);
  g.fillStyle = "#6a7480"; g.font = "500 40px 'Fira Sans'"; g.fillText("girlfriend", x0 + 222, y0 + 155);
  const bub = (txt, y, a, mine = false) => {
    if (t < a) return; const k = ease((t - a) / 6);
    g.save(); g.globalAlpha = k; g.translate(0, (1 - k) * 40); g.font = "600 54px 'Fira Sans'";
    const lines = txt.split("\n"), bw = Math.max(...lines.map((l) => g.measureText(l).width)) + 70, bh = lines.length * 70 + 40;
    const bx = mine ? x0 + w - 50 - bw : x0 + 50;
    g.fillStyle = mine ? "#2f7de1" : "#e3e8ee"; rrect(g, bx, y, bw, bh, 36); g.fill();
    g.fillStyle = mine ? "#fff" : "#101418"; g.textAlign = "left"; lines.forEach((l, i) => g.fillText(l, bx + 35, y + 55 + i * 70)); g.restore();
  };
  bub("Booked us Luca's ♥\n8:15, valet included!", y0 + 270, -100);
  bub("Can't wait", y0 + 470, -100, true);
  bub("Stuck at work :(\nEnjoy dinner babe", y0 + 610, 2);
  g.fillStyle = "#6a7480"; g.font = "500 38px 'Fira Sans'"; g.textAlign = "left"; if (t >= 2) g.fillText("8:16 PM", x0 + 60, y0 + 820);
  g.restore();
};
/** reservation confirmation (the twist card) */
const drawBooking = (g, f, t) => {
  g.save(); g.fillStyle = "rgba(6,10,16,.6)"; g.fillRect(0, 0, 1080, 1920);
  const pop = (0.92 + 0.08 * ease(t / 8)) * (1 + 0.0022 * t); g.translate(540, 830); g.scale(pop, pop); g.translate(-540, -830);
  const x0 = 70, y0 = 280, w = 940, h = 1080;
  g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 60; g.fillStyle = "#fbf8f2"; rrect(g, x0, y0, w, h, 54); g.fill(); g.shadowColor = "transparent";
  g.fillStyle = "#1d2a24"; rrect(g, x0, y0, w, 200, 54); g.fill(); g.fillRect(x0, y0 + 140, w, 60);
  g.fillStyle = "#ffd77a"; g.font = "bold 84px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("LUCA'S", 540, y0 + 100);
  g.fillStyle = "#101418"; g.font = "bold 54px 'Archivo Black'"; g.fillText("Reservation confirmed", 540, y0 + 285);
  const row = (lab, val, y, a, hi = null) => {
    if (t < a) return; const k = ease((t - a) / 6);
    g.save(); g.globalAlpha = k; g.translate((1 - k) * 60, 0);
    if (hi) { g.fillStyle = hi; rrect(g, x0 + 40, y - 62, w - 80, 124, 24); g.fill(); }
    g.fillStyle = "#6a7480"; g.font = "600 44px 'Fira Sans'"; g.textAlign = "left"; g.fillText(lab, x0 + 80, y);
    g.fillStyle = "#101418"; g.font = "bold 56px 'Archivo Black'"; g.textAlign = "right"; g.fillText(val, x0 + w - 80, y + 2); g.restore();
  };
  const hiT = t >= 18;
  row("Table", "for 2", y0 + 420, 0);
  row("Time", "8:15 – 10:15 PM", y0 + 570, 4, hiT ? "#ffe14a" : null);
  row("Valet", "included", y0 + 720, 8);
  row("Booked by", "Jess", y0 + 870, 12, t >= 40 ? "#ffd0cc" : null);
  g.restore();
  if (t >= 18) { const k = 1 + 0.05 * Math.sin(f * 0.6); g.save(); g.translate(540, 1460); g.scale(k, k); pill(g, "THE WHOLE DINNER", 0, 0, "#ffd60a", "#111", 62); g.restore(); }
};
const drawWindows = (g, w, h, f, mode) => {
  if (mode === "parked") { g.fillStyle = "#2a2440"; g.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { g.fillStyle = "#ffcf7a"; g.fillRect(30 + i * 100, 90, 60, 80); } return; }
  const sp = mode === "ff" ? 60 : 9;
  g.fillStyle = "#151a2a"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 7; i++) { const x = ((i * 173 + f * sp) % (w + 300)) - 150; g.fillStyle = "rgba(255,230,170,.85)"; g.fillRect(x, 40 + (i % 3) * 50, mode === "ff" ? 260 : 120, 18); }
  for (let i = 0; i < 4; i++) { const x = ((i * 241 + f * sp * 1.6) % (w + 300)) - 150; g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.arc(x, 200, 12, 0, 7); g.fill(); }
};

// ---------------- lights ----------------
const NIGHT_OUT = { bg: "#0b1020", sky: "#5a6fb0", ground: "#2a2030", hemi: 0.55, amb: 0.2, ambCol: "#8a8fc0", sun: { color: "#9db4ff", i: 0.35, dir: [0.4, 1, 0.8], at: [RX, 0.5, 0], size: 8 },
  points: [{ color: "#ffc27a", i: 2.4, pos: [RX - 1.2, 2.4, -1.8], dist: 7 }, { color: "#ffc27a", i: 2.2, pos: [RX + 3.0, 2.4, -1.6], dist: 7 }, { color: "#fff1c8", i: 1.2, pos: [RX + 1.5, 2.0, 2.5], dist: 6 }], tint: "#e8e2f4" };
const INSIDE = { bg: "#1a1410", sky: "#ffe2b0", ground: "#3a2418", hemi: 0.6, amb: 0.28, ambCol: "#ffd9a8", sun: { i: 0 },
  points: [{ color: "#ffc27a", i: 2.2, pos: [IX, 2.5, 0.2], dist: 5 }, { color: "#ffc27a", i: 1.6, pos: [IX - 2, 2.5, -1.4], dist: 4 }, { color: "#ffc27a", i: 1.6, pos: [IX + 2, 2.5, -1.4], dist: 4 }, { color: "#fff1dc", i: 1.0, pos: [IX, 1.6, 3.0], dist: 5 }], tint: "#fff4e6" };
const IR_CAB = { bg: "#05060a", sky: "#ffffff", ground: "#777777", hemi: 0.6, amb: 0.34, ambCol: "#ffffff", sun: { i: 0 }, points: [{ color: "#ffffff", i: 4.0, pos: [CX, 1.7, -0.5], dist: 5, decay: 1.1 }], tint: "#ffffff" };
const CAB_WARM = { bg: "#120c08", sky: "#ffd9a8", ground: "#3a2418", hemi: 0.55, amb: 0.28, ambCol: "#ffd9a8", sun: { i: 0 }, points: [{ color: "#ffc27a", i: 2.6, pos: [CX + 0.2, 1.85, 0.0], dist: 4 }, { color: "#ff9a50", i: 1.2, pos: [CX + 0.45, 0.9, 0.3], dist: 1.6 }], tint: "#fff0e0" };
const STREET = { bg: "#0a0e1c", sky: "#5a6fb0", ground: "#2a2030", hemi: 0.55, amb: 0.22, ambCol: "#8a8fc0", sun: { color: "#9db4ff", i: 0.3, dir: [0.3, 1, 0.6], at: [OX, 0.5, -6], size: 10 },
  points: [{ color: "#fff1c8", i: 3, pos: [OX + 4, 4, -6.6], dist: 9 }, { color: "#fff1c8", i: 3, pos: [OX - 4.5, 4, -6.6], dist: 9 }, { color: "#fff3d0", i: 2.4, pos: [OX + 0.6, 1.6, -8.6], dist: 5 }], tint: "#e8e8f6" };
const HOME = { bg: "#0b0d18", sky: "#5a6fb0", ground: "#1b1830", hemi: 0.4, amb: 0.18, ambCol: "#7f8fc0", sun: { i: 0 },
  points: [{ color: "#ffcf8a", i: 1.6, pos: [HX + 1.55, 1.3, -1.6], dist: 4 }, { color: "#9fd4ff", i: 1.3, pos: [HX, 1.0, -0.6], dist: 1.8 }, { color: "#8fa8ff", i: 0.5, pos: [HX - 2, 1.6, 0], dist: 4 }], tint: "#dfe2f4" };
const NG = { sat: 1.12, gain: [1.06, 1.04, 1.08], lift: [0.012, 0.014, 0.03], vig: 0.3 };
const WG = { sat: 1.12, gain: [1.08, 1.02, 0.95], lift: [0.012, 0.008, 0], vig: 0.28 };
const IRG = { sat: 1, gain: [1, 1, 1], lift: [0, 0, 0], vig: 0 };
const DCAM = { pos: [CX, 1.5, -0.62], look: [CX, 1.22, 1.0], fov: 82 };

// ---------------- frame ----------------
export const frame = (E, f) => {
  const s = shotAt(f), id = s.id;
  let cam, light = NIGHT_OUT, dof = { cInf: 0 }, grade = NG, camfx = {}, flash = 0;
  if (IR.includes(id)) {
    cam = DCAM; light = IR_CAB; grade = IRG;
    const z0 = { cold: [1.32, 1.4, 0.4, 0.52], loop: [1.4, 1.32, 0.4, 0.52], pass: [1.2, 1.55, 0.4, 0.5], drive: [1.05, 1.15, 0.55, 0.53], getin: [1.0, 1.04, 0.5, 0.53], reveal: [1.15, 1.4, 0.46, 0.5], laugh: [1.35, 1.3, 0.5, 0.5], kiss: [1.1, 1.3, 0.52, 0.5], ff: [1.0, 1.0, 0.5, 0.53], smile: [1.1, 1.55, 0.58, 0.5] }[id];
    const k = smooth((f - s.a) / (s.b - s.a));
    camfx = { ir: 1, fish: 0.3, zoom: lerp(z0[0], z0[1], k), cx: z0[2], cy: z0[3] };
    if (id === "smile") { const u = smooth((f - 972) / 40); camfx.zoom = lerp(1.05, 1.25, u); camfx.cx = lerp(0.5, 0.42, u); camfx.cy = lerp(0.52, 0.49, u); }
  } else if (FRONT.includes(id)) {
    cam = mv(f, s, { pos: [OX, 1.35, 1.3], look: [OX + 0.3, 1.3, -9], fov: 62 }, { pos: [OX, 1.35, 1.3], look: [OX + 0.3, 1.25, -9], fov: 58 });
    light = STREET; grade = NG; camfx = { fish: 0.25, zoom: id === "walk" ? lerp(1.15, 1.7, smooth((f - 672) / 42)) : lerp(1.0, 1.05, smooth((f - 595) / 77)), cx: id === "walk" ? 0.53 : 0.5, cy: 0.5 };
  } else if (id === "back") {
    cam = mv(f, s, { pos: [RX + 3.4, 1.7, 4.8], look: [RX + 0.9, 0.95, -0.4], fov: 52 }, { pos: [RX + 3.2, 1.65, 4.2], look: [RX + 1.0, 1.0, -0.4], fov: 50 });
    dof = { cInf: 2, focus: 5 }; flash = f < 52 ? 1 - (f - 46) / 6 : 0;
  } else if (id === "warm") {
    cam = mv(f, s, { pos: [CX + 0.88, 1.4, 0.3], look: [CX - 0.4, 0.95, 0.5], fov: 66 }, { pos: [CX + 0.86, 1.35, 0.38], look: [CX - 0.4, 0.92, 0.5], fov: 62 });
    light = CAB_WARM; grade = WG; dof = { cInf: 2, focus: 1.2 };
  } else if (id === "table") {
    cam = mv(f, s, { pos: [IX + 0.35, 1.4, 2.2], look: [IX, 0.95, -0.2], fov: 46 }, { pos: [IX + 0.3, 1.35, 1.8], look: [IX, 0.97, -0.2], fov: 44 });
    light = INSIDE; grade = WG; dof = { cInf: 3, focus: 2.5 };
  } else if (id === "grin") {
    cam = mv(f, s, { pos: [RX + 1.05, 1.55, 2.7], look: [RX + 1.05, 1.2, -0.8], fov: 50 }, { pos: [RX + 1.1, 1.55, 2.2], look: [RX + 1.15, 1.25, -0.8], fov: 48 });
    dof = { cInf: 3, focus: 2.6 };
  } else if (id === "home" || id === "sub" || id === "booking" || id === "text" || id === "odo") {
    const A = { pos: [HX + 0.35, 1.1, 1.3], look: [HX, 0.9, -1.5], fov: 54 }, B = { pos: [HX + 0.25, 1.1, 0.8], look: [HX, 0.9, -1.5], fov: 52 };
    cam = mv(f, s, A, B); light = HOME; dof = { cInf: 3, focus: 2.0 };
    if (id === "home") flash = f < 477 ? 1 - (f - 471) / 6 : 0;
    if (id === "text") { cam = { pos: [IX + 0.7, 1.4, 2.0], look: [IX, 0.95, -0.3], fov: 48 }; light = INSIDE; grade = WG; }
    if (id === "odo") { cam = { pos: [CX + 0.86, 1.35, 0.38], look: [CX - 0.4, 0.92, 0.5], fov: 62 }; light = CAB_WARM; grade = WG; }
  }
  const kk = kick(f, KICKS);
  if (kk && cam) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; const a = IR.includes(id) ? 0.012 : 0.025; cam.pos[1] += kk * a; cam.look[1] += kk * a; cam.roll = (cam.roll ?? 0) + kk * 0.015; }
  return { cam, light, dof, grade, camfx, flash, shot: id };
};

// ---------------- place ----------------
const SEATC = 0.63; // car seat top
export const place = (E, f, st) => {
  const id = st.shot, O = E.overlay;
  const bl = (sd) => blinkAt(f, sd);
  // world state
  const wmode = id === "ff" ? "ff" : id === "warm" || id === "odo" ? "parked" : "drive";
  W.winTex.set(wmode + (wmode === "parked" ? "" : f), (g, w, h) => drawWindows(g, w, h, f, wmode));
  W.heat.visible = W.heat2.visible = id === "warm";
  if (id === "warm") { W.heat.material.opacity = 0.65 + 0.3 * Math.sin(f * 0.35); }
  // ---------- dashcam cabin ----------
  const DRV = [CX - 0.3, 0.48], PAS = [CX + 0.3, 0.48];
  if (IR.includes(id)) {
    const sing = id === "drive"; const hid = ["cold", "loop", "pass"].includes(id);
    const vExpr = hid ? "grin" : sing ? (Math.floor(f / 9) % 2 ? "whistle" : "laugh") : id === "kiss" ? "smile_closed" : id === "laugh" || id === "smile" ? "laugh" : id === "ff" ? "grin" : "smile";
    const lean = id === "kiss" ? smooth((f - 788) / 12) : 0;
    person({ ...valet, expr: vExpr, pose: "mugHold", blink: id === "kiss" && lean > 0.5 ? 1 : bl(62), x: DRV[0] + lean * 0.17, z: DRV[1], h: 1.8, mode: "sit", seat: SEATC, legs: false, headTilt: sing ? 0.08 * Math.sin(f * 0.45) : -0.12 * lean, facing: lean > 0.2 ? 1 : 0, shake: id === "ff" ? f : 0 });
    const herIn = id !== "drive"; const hidden = ["cold", "loop", "pass"].includes(id);
    if (herIn) {
      const drop = id === "getin" ? (1 - ease((f - 714) / 8)) * 0.25 : 0;
      let x = PAS[0] - lean * 0.2, z = PAS[1] - lean * 0.12, h = 1.72;
      if (id === "smile") { const u = smooth((f - 962) / 36); x = lerp(PAS[0], CX + 0.14, u); z = lerp(PAS[1], 0.15, u); }
      const jExpr = id === "getin" ? "smile" : id === "reveal" ? "smile" : id === "laugh" ? "laugh" : id === "kiss" ? "smile_closed" : id === "ff" ? "laugh" : f >= 1011 && f < 1038 ? (Math.floor(f / 5) % 2 ? "smile" : "grin") : "smile";
      person({ ...jess, expr: jExpr, pose: id === "laugh" ? "cheeks" : "hang", blink: id === "kiss" && lean > 0.5 ? 1 : bl(63), x, y: undefined, z, h, mode: "sit", seat: SEATC + drop, legs: false, faceShadow: hidden ? 1 : 0, eyeGlow: hidden, headTilt: hidden ? -0.12 : 0.14 * lean, facing: lean > 0.2 ? -1 : id === "reveal" ? 0 : 0, shake: id === "ff" ? f * 1.3 : 0 });
    }
  }
  // ---------- dashcam front: office ----------
  if (FRONT.includes(id)) {
    person({ outfit: "commuterB", seed: 71, expr: "neutral", pose: "phone", held: "phone", glow: true, blink: bl(71), x: OX - 2.8 + (f - 595) * 0.012, z: -8.2, h: 1.78, mode: "stroll", phase: ((f - 595) / 30) % 1 });
    if (id === "walk") {
      const u = smooth((f - 676) / 36);
      person({ ...jess, expr: "smile", pose: "hang", blink: bl(63), x: lerp(OX + 0.6, OX + 1.3, u), z: lerp(-9.1, -3.4, u), h: 1.72, mode: "stroll", phase: ((f - 672) / 30 * 1.1) % 1, faceShadow: 0.55 });
    }
  }
  // ---------- restaurant front ----------
  if (id === "back" || id === "grin") {
    person({ outfit: "diner2", seed: 72, expr: "smile", pose: "hang", blink: bl(72), x: RX - 0.4, z: -2.2, h: 1.78, mode: "stand" });
    person({ outfit: "diner3", seed: 73, expr: "laugh", pose: "mugHold", blink: bl(73), x: RX + 0.1, z: -2.35, h: 1.7, mode: "stand" });
    person({ outfit: "waiter", seed: 74, expr: "neutral", pose: "hang", blink: bl(74), x: RX + 3.7, z: -2.4, h: 1.78, mode: "stand" });
  }
  if (id === "back") {
    const u = smooth((f - 50) / 40);
    person({ ...valet, expr: "grin", pose: "raise", held: "mykeys", blink: bl(62), x: lerp(RX + 0.9, RX + 1.2, u), z: lerp(0.5, -0.1, u), h: 1.78, mode: u < 0.95 ? "stroll" : "stand", phase: ((f - 46) / 30) % 1 });
    person({ ...me, expr: f < 80 ? "neutral" : "stern", pose: "hang", blink: bl(61), x: RX + 2.0, z: -0.6, h: 1.8, mode: "stand", look: -1 });
  }
  if (id === "grin") {
    const out = f >= 422;
    person({ ...valet, expr: "grin", pose: out ? "armOut" : "hang", blink: bl(62), x: RX + 1.45, z: -0.9, h: 1.78, mode: "stand", flip: true, look: -1 });
    person({ ...me, expr: f < 432 ? "stern" : "dazed", pose: "hang", blink: bl(61), x: RX + 0.78, z: -0.5, h: 1.8, mode: "stand", look: 1 });
  }
  // ---------- warm seat ----------
  if (id === "warm" || id === "odo") person({ ...me, expr: f < 212 ? "stern" : "shock", pose: f < 208 ? "hang" : "point", blink: f < 212 ? bl(61) : 0, x: DRV[0], z: DRV[1], h: 1.8, mode: "sit", seat: SEATC, legs: false, look: 1 });
  // ---------- restaurant inside ----------
  if (id === "table" || id === "text") {
    person({ ...me, expr: f < 312 ? "smile_closed" : "nervous", pose: f < 312 ? "hang" : "phone", held: f < 312 ? undefined : "phone", glow: true, blink: bl(61), x: IX, z: -0.42, h: 1.8, mode: "sit", seat: SEAT.chair });
    const pp = [["party1", IX - 2.6, -1.4, "laugh"], ["party4", IX - 1.4, -1.4, "smile"], ["diner1", IX + 1.4, -1.4, "smile_closed"], ["party3", IX + 2.6, -1.4, "laugh"], ["commuterC", IX - 2.8, 1.4, "smile"], ["party2", IX - 1.6, 1.4, "grin"]];
    pp.forEach(([o, x, z, ex], i) => person({ outfit: o, seed: 80 + i, expr: ex, pose: "hang", blink: bl(80 + i), x, z, h: 1.76, mode: "sit", seat: SEAT.chair, facing: i % 2 ? -1 : 1 }));
    person({ outfit: "waiter", seed: 74, expr: "smile", pose: "mugHold", held: "glass", blink: bl(74), x: IX + 1.4 - (f - 258) * 0.004, z: 0.6, h: 1.78, mode: "stroll", phase: ((f - 258) / 30) % 1 });
  }
  // ---------- my flat ----------
  if (["home", "booking", "sub"].includes(id)) {
    const ex = id === "home" ? "stern" : id === "booking" ? (f < 912 ? "nervous" : "shock") : f < 1072 ? "shock" : "stern";
    person({ ...me, expr: ex, pose: "phone", held: "phone", glow: true, blink: ex === "shock" ? 0 : bl(61), x: HX, z: -1.4, h: 1.8, mode: "sit", seat: SEAT.couch, lit: 1.1 });
  }
  // ---------- overlays ----------
  if (IR.includes(id)) {
    let clock = "", speed = 0, ff = false, label = "CABIN CAM";
    if (id === "cold" || id === "loop" || id === "pass") { clock = clockAt(22, 9, 4 + Math.floor(((id === "pass" ? f - 171 : f % 60)) / 30)); speed = 38; }
    if (id === "drive") { clock = clockAt(20, 30, Math.floor((f - 521) / 30) + 2); speed = 24 + Math.floor((f - 521) / 8); }
    if (["getin", "reveal", "laugh", "kiss"].includes(id)) { clock = clockAt(20, 51, Math.floor((f - 714) / 30) + 3); speed = 0; }
    if (id === "ff") { const m = Math.floor(lerp(51, 133, (f - 824) / 60)); clock = clockAt(20 + Math.floor(m / 60), m % 60, (f * 7) % 60); speed = 30 + (f % 9); ff = true; }
    if (id === "smile") { clock = clockAt(22, 13, Math.floor((f - 960) / 30) + 40); speed = 0; }
    dashUI(O, f, { label, clock, speed, ff });
    if (id === "drive") pill(O, "8:30 PM", 540, 330, "#ffd60a", "#111", 64);
    if (id === "cold" || id === "loop") pill(O, "VALET • IN MY CAR", 540, 330, "#e5322d", "#fff", 60);
    if (id === "pass" && f >= 200) pill(O, "WHO IS SHE?", 540, 330, "#ffd60a", "#111", 66);
    if (hiddenBox(id)) { const [x, y, w, h] = W.pbox; O.save(); O.strokeStyle = "#e5322d"; O.lineWidth = 9; O.strokeRect(x, y, w, h); O.fillStyle = "#e5322d"; O.font = "900 54px 'Fira Sans'"; O.textBaseline = "middle"; const lab = "UNKNOWN PASSENGER"; const lw = O.measureText(lab).width; O.fillRect(x, y - 72, lw + 30, 70); O.fillStyle = "#fff"; O.textAlign = "left"; O.fillText(lab, x + 15, y - 36); O.restore(); }
    if (id === "reveal" && f >= 735) { pill(O, "JESS ?!", 540, 330, "#e5322d", "#fff", 72); portrait(O, JESS, 63, 860, 520, 110, "#ffd6e0", "smile"); }
    if (id === "kiss" && f >= 797) { const k = 1 + 0.15 * Math.sin((f - 797) * 0.5); O.save(); O.translate(540, 700); O.scale(k, k); O.fillStyle = "#ff3b6a"; O.font = "bold 180px 'Archivo Black'"; O.textAlign = "center"; O.textBaseline = "middle"; O.lineWidth = 12; O.strokeStyle = "#fff"; O.strokeText("♥", 0, 0); O.fillText("♥", 0, 0); O.restore(); }
    if (id === "ff") pill(O, "THE WHOLE DINNER", 540, 1380, "#ffd60a", "#111", 60);
    if (id === "smile" && f >= 1011) pill(O, "\"HE NEVER CHECKS IT\"", 540, 330, "#ffffff", "#111", 54);
  }
  if (FRONT.includes(id)) {
    dashUI(O, f, { label: "FRONT CAM", clock: clockAt(20, 50, Math.floor((f - 595) / 30) + 1), speed: 0 });
    if (id === "office") { pill(O, "8:50 PM", 540, 330, "#ffd60a", "#111", 64); if (f >= 627) pill(O, "HER OFFICE", 540, 470, "#e5322d", "#fff", 60); }
  }
  if (id === "odo") drawOdo(O, f, f - 112);
  if (id === "text") drawChat(O, f, f - 346);
  if (id === "booking") drawBooking(O, f, f - 884);
  if (id === "back" && f >= 52) pill(O, "10:15 PM", 540, 280, "#ffd60a", "#111", 66);
  if (id === "warm" && f >= 212) pill(O, "SEAT: STILL WARM", 540, 280, "#ff7a1a", "#fff", 60);
  if (id === "table") pill(O, f < 312 ? "TABLE FOR 2" : "TABLE FOR 1", 540, 280, "#ffd60a", "#111", 62);
  if (id === "grin" && f >= 422) pill(O, "TIP?", 540, 280, "#ffd60a", "#111", 66);
  if (id === "home") drawClips(O, f, f - 470);
  if (IR.includes(id) || FRONT.includes(id) || UI.includes(id)) { const gr = O.createLinearGradient(0, 1400, 0, 1920); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.35, "rgba(0,0,0,.55)"); gr.addColorStop(1, "rgba(0,0,0,.75)"); O.fillStyle = gr; O.fillRect(0, 1400, 1080, 520); }
  const cap = captionsAt(PH, f / 30);
  const subOn = f >= SUBF && id !== "loop";
  const capY = subOn ? 1420 : UI.includes(id) ? 1600 : IR.includes(id) || FRONT.includes(id) ? 1640 : 1540;
  if (cap) drawCaption(O, cap, capY);
  if (subOn) subscribeBar(O, f - SUBF, CLICK - SUBF, 1640);
};
