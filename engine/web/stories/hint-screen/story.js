// "Our Escape Room Hint Screen Typed: HELP, We're Next Door" — first-person suspense short, creepy loop ending.
// Voice 2 (Kokoro am_michael x1.12). 30 fps. Picture timed to phrases.js.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt } from "../../people.js";
import { tex } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
const SH = [
  { id: "cold", a: 0, b: 50 }, { id: "room", a: 50, b: 140 }, { id: "wall", a: 140, b: 172 }, { id: "laugh", a: 172, b: 232 },
  { id: "mon2", a: 232, b: 300 }, { id: "danFace", a: 300, b: 352 }, { id: "mon3", a: 352, b: 440 }, { id: "knock", a: 440, b: 460 },
  { id: "timer", a: 460, b: 506 }, { id: "door", a: 506, b: 571 }, { id: "bookcase", a: 571, b: 640 }, { id: "party", a: 640, b: 714 },
  { id: "thanks", a: 714, b: 772 }, { id: "stare", a: 772, b: 806 }, { id: "thought", a: 806, b: 856 }, { id: "realize", a: 856, b: 880 },
  { id: "behind", a: 880, b: 944 }, { id: "welcome", a: 944, b: 989 }, { id: "sub", a: 989, b: TOTAL - 22 }, { id: "loop", a: TOTAL - 22, b: TOTAL },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const SUBF = 993, CLICK = 1033;
const KICKS = [0, 232, 304, 490, 600, 806, 862, 946];
const UI_SHOTS = ["cold", "mon2", "mon3", "timer", "welcome", "loop"];
const LX = 40; // lobby origin
let W = {};
const L3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x) => Math.max(0, Math.min(1, x));
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const wrap = (g, text, maxW) => { const words = text.split(" "), lines = []; let cur = ""; for (const w of words) { const t = cur ? cur + " " + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; } lines.push(cur); return lines; };
const MONO = "'DejaVu Sans Mono'";

// texts on the Room 3 hint screen
const MSG1 = "HELP, WE'RE NEXT DOOR.";
const MSG2 = "DAN, STOP SMILING.";
const MSG3a = "WE BOOKED THE 6:00 PM GAME.", MSG3b = "NOBODY CAME BACK FOR US.";
const MSG5 = "YOU'RE WELCOME, DAN.";
const MSG4 = "HELP, WE'RE NEXT DOOR.";
const typed = (s, f, t0, cps = 1.4) => s.slice(0, Math.max(0, Math.floor((f - t0) * cps)));

// small in-world screen (wide shots)
const drawSmallScreen = (g, w, h, text, red, timer) => {
  g.fillStyle = "#06150f"; g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(120,255,160,.05)"; for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2);
  g.fillStyle = "#7fe08a"; g.font = "bold 34px 'Fira Sans'"; g.textBaseline = "middle"; g.fillText("HINT • ROOM 3", 24, 34);
  g.fillStyle = timer === "00:00" ? "#ff3b30" : "#7fe08a"; g.font = `bold 44px ${MONO}`; g.textAlign = "right"; g.fillText(timer, w - 22, 36); g.textAlign = "left";
  g.fillStyle = red ? "#ff5a4a" : "#b8ff9a"; g.font = `bold 64px ${MONO}`;
  wrap(g, text, w - 60).forEach((l, i) => g.fillText(l, 30, 140 + i * 78));
};

export const build = (E) => {
  const { THREE } = E;
  const basic = (t, o = {}) => new THREE.MeshBasicMaterial({ map: t, toneMapped: false, ...o });
  const HP = Math.PI / 2;
  // ================= ROOM 3: "THE STUDY" (origin) =================
  const wallTex = P.wallpaper("#1f5a5a", "#1a4e4e", 3, 1.5);
  const lr = S.room({ x: 0, z: 0, w: 5, d: 4.5, h: 2.7, floor: P.planks("#6a4630", 3, 3), wall: wallTex, ceil: P.plaster("#2e2a2a", 2, 2), walls: ["n", "e", "s"], skirt: "#c9a24a" });
  const wallM = E.mat(P.wallpaper("#1f5a5a", "#1a4e4e", 1, 1.5)), goldM = E.mat("#c9a24a");
  // west wall with a hidden opening behind the bookcase (z -1.0 .. 0.2)
  E.box(1.25, 2.7, 0.12, wallM, -2.56, 0, -1.625, HP, lr); E.box(2.05, 2.7, 0.12, wallM, -2.56, 0, 1.225, HP, lr); E.box(1.2, 0.55, 0.12, wallM, -2.56, 2.15, -0.4, HP, lr);
  E.box(1.25, 0.12, 0.16, goldM, -2.5, 0, -1.625, HP, lr); E.box(2.05, 0.12, 0.16, goldM, -2.5, 0, 1.225, HP, lr);
  // bookcase door, hinged at its north edge, swings into the room
  W.bc = E.group(-2.5, 0, -1.0, lr);
  const bcM = E.mat(P.wood("#5a3220"));
  E.box(0.34, 2.15, 0.05, bcM, 0.17, 0, 0.025, 0, W.bc); E.box(0.34, 2.15, 0.05, bcM, 0.17, 0, 1.175, 0, W.bc); E.box(0.34, 0.06, 1.2, bcM, 0.17, 2.09, 0.6, 0, W.bc);
  E.box(0.03, 2.1, 1.12, E.mat("#2a1810"), 0.015, 0.02, 0.6, 0, W.bc);
  for (let i = 0; i < 5; i++) { E.box(0.3, 0.04, 1.1, bcM, 0.2, 0.08 + i * 0.44, 0.6, 0, W.bc); S.shelf(W.bc, 0.2, 0.12 + i * 0.44, 0.6, HP, 1.04, 13 + (i % 2), 3 + i * 2); }
  E.box(0.06, 0.4, 0.06, E.mat("#c9a24a"), 0.36, 1.0, 0.95, 0, W.bc); // one odd lever-book
  // north wall: hint monitor + room sign + corkboard + map
  E.box(1.24, 0.9, 0.08, E.mat("#121216"), 0, 1.05, -2.2, 0, lr);
  W.scr = E.dynTex(640, 440);
  E.plane(1.12, 0.78, basic(W.scr.tex), 0, 1.5, -2.155, 0, 0, lr).userData.noink = true;
  E.plane(0.8, 0.22, E.mat(tex("signStudy", 640, 128, (g, r, w, h) => { g.fillStyle = "#2a1a10"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c9a24a"; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#f2d38a"; g.font = "bold 58px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ROOM 3", w / 2, h / 2 + 3); })), 0, 2.25, -2.24, 0, 0, lr);
  E.plane(0.95, 0.68, E.mat(tex("cork", 512, 368, (g, r, w, h) => { g.fillStyle = "#b8864a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#5a3a20"; g.lineWidth = 18; g.strokeRect(0, 0, w, h); const pts = [[90, 90], [260, 70], [420, 110], [150, 250], [360, 270]]; pts.forEach(([x, y], i) => { g.fillStyle = ["#f4f1ea", "#ffe9a0", "#cfe9ff", "#f4f1ea", "#ffd0d0"][i]; g.fillRect(x - 50, y - 40, 100, 80); g.fillStyle = "#555"; g.fillRect(x - 30, y - 22, 60, 30); }); g.strokeStyle = "#d62a2a"; g.lineWidth = 6; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineTo(90, 90); g.stroke(); pts.forEach(([x, y]) => { g.fillStyle = "#d62a2a"; g.beginPath(); g.arc(x, y - 36, 9, 0, 7); g.fill(); }); })), 1.55, 1.55, -2.24, 0, 0, lr);
  E.plane(0.8, 0.6, E.mat(tex("tmap", 400, 300, (g, r, w, h) => { g.fillStyle = "#e8d3a0"; g.fillRect(0, 0, w, h); g.strokeStyle = "#8a6a3a"; g.lineWidth = 10; g.strokeRect(0, 0, w, h); g.strokeStyle = "#6a8ab0"; g.lineWidth = 5; g.beginPath(); g.moveTo(30, 200); g.bezierCurveTo(120, 120, 220, 260, 370, 150); g.stroke(); g.setLineDash([10, 10]); g.strokeStyle = "#5a3a20"; g.beginPath(); g.moveTo(60, 80); g.lineTo(200, 140); g.lineTo(300, 90); g.stroke(); g.setLineDash([]); g.strokeStyle = "#d62a2a"; g.lineWidth = 10; g.beginPath(); g.moveTo(285, 75); g.lineTo(315, 105); g.moveTo(315, 75); g.lineTo(285, 105); g.stroke(); })), -1.45, 1.6, -2.24, 0, 0, lr);
  // desk, lamp, chair, trunk, globe, rug, ceiling lamp
  S.table(lr, 1.55, -1.55, 1.2, 0.6, "#5a3b2a"); S.lamp(lr, 1.95, 0.77, -1.65, true, "#3fa35a"); S.chair(lr, 1.4, -1.05, Math.PI, "#7a2a2a");
  E.box(0.3, 0.02, 0.22, E.mat("#f4f1ea"), 1.3, 0.77, -1.5, 0.3, lr); E.box(0.18, 0.12, 0.1, E.mat("#2b2b33"), 1.6, 0.77, -1.45, 0, lr);
  S.rbox(lr, 0.8, 0.45, 0.48, E.mat(P.wood("#7a4a2a")), -1.5, 0.23, -1.75, 0, 0, 0, 0.05);
  E.box(0.82, 0.05, 0.5, goldM, -1.5, 0.3, -1.75, 0, lr); E.box(0.12, 0.14, 0.04, E.mat("#e0b33a"), -1.5, 0.3, -1.48, 0, lr);
  E.sphere(0.16, E.mat("#4a8ab0"), 1.1, 0.98, -1.7, 1, 1, 1, lr); E.cyl(0.04, 0.07, 0.1, goldM, 1.1, 0.77, -1.7, 12, lr);
  S.rug(lr, 0, -0.3, 3.2, 2.4, "#7a2a2a"); S.ceilingLamp(lr, 0, 2.7, -0.2, true);
  S.plant(lr, 2.15, 0, 1.6, 1.3, "#2a4a5a");
  // exit door on the east wall + keypad light + EXIT sign
  S.door(lr, 2.44, -0.4, -HP, 0, "#6a2a2a", "#1a0c0c");
  W.keyM = E.mat("#ff2a2a", { emissive: "#ff2a2a", ei: 1 });
  E.box(0.04, 0.16, 0.1, E.mat("#2b2b33"), 2.47, 1.1, 0.3, 0, lr); E.box(0.02, 0.05, 0.05, W.keyM, 2.45, 1.2, 0.3, 0, lr);
  E.plane(0.5, 0.18, E.mat(tex("exitSign", 256, 92, (g, r, w, h) => { g.fillStyle = "#1a7a3a"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 64px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("EXIT", w / 2, h / 2 + 3); }), { emissive: "#ffffff", ei: 0.4 }), 2.43, 2.32, -0.4, -HP, 0, lr);
  // ================= ROOM 2 behind the bookcase (party group) =================
  const r2 = S.room({ x: -5.1, z: 0, w: 4.8, d: 4.5, h: 2.7, floor: P.carpet("#3a2a4a", 3, 3), wall: P.wallpaper("#3a2a5a", "#33244f", 3, 1.5), ceil: P.plaster("#1e1a24", 2, 2), walls: ["n", "w", "s"], skirt: "#8a6ab0" });
  E.plane(2.4, 0.55, E.mat(tex("banner30", 960, 220, (g, r, w, h) => { const cols = ["#ff5a8a", "#ffd60a", "#5ad1ff", "#7fe08a"]; for (let i = 0; i < 12; i++) { g.fillStyle = cols[i % 4]; g.beginPath(); g.moveTo(i * 80, 0); g.lineTo(i * 80 + 80, 0); g.lineTo(i * 80 + 40, 70); g.fill(); } g.fillStyle = "#fff"; g.font = "bold 96px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("HAPPY 30TH JEN!", w / 2, 150); })), -7.44, 2.3, -0.35, HP, 0, r2.parent);
  for (let i = 0; i < 7; i++) E.sphere(0.16, E.mat(["#ff5a8a", "#ffd60a", "#5ad1ff", "#7fe08a"][i % 4]), -6.9 + (i % 3) * 0.5, 0.16 + (i > 4 ? 2.2 : 0), -1.6 + i * 0.5, 0.9, 1.1, 0.9);
  for (let i = 0; i < 3; i++) { E.box(0.42, 0.05, 0.42, E.mat("#d9b77a"), -5.6 + i * 0.3, 0.05 * i, 1.2 - i * 0.2, i * 0.4); }
  S.table(null, -6.2, -1.4, 1.0, 0.6, "#3a2a22"); E.box(0.3, 0.3, 0.3, E.mat("#f6b8c8"), -6.2, 0.77, -1.4, 0);
  // ================= LOBBY / FRONT DESK (x = LX) =================
  const lb = S.room({ x: LX, z: 0, w: 7, d: 5, h: 2.8, floor: P.tiles("#2a2e3a", "#353a48", 8, 4, 3), wall: P.wallpaper("#1c2a4a", "#182440", 4, 1.5), ceil: P.plaster("#22242c", 2, 2), walls: ["n", "e", "w"], skirt: "#e0b33a" });
  const doorCols = ["#c8322e", "#3fa35a", "#e0b33a"];
  [-2.4, -0.8, 0.8].forEach((dx, i) => {
    S.door(lb, dx, -2.45, 0, 0, doorCols[i], "#0c0c12");
    E.plane(0.86, 0.3, E.mat(tex("roomPl" + i, 344, 120, (g, r, w, h) => { g.fillStyle = "#111318"; g.fillRect(0, 0, w, h); g.strokeStyle = doorCols[i]; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = "#fff"; g.font = "bold 70px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ROOM " + (i + 1), w / 2, h / 2 + 4); }), { emissive: "#ffffff", ei: 0.25 }), dx, 2.38, -2.42, 0, 0, lb);
  });
  // blank wall where a 4th door would be: just a small vent
  W.vent = E.plane(0.42, 0.22, E.mat(tex("vent", 168, 88, (g, r, w, h) => { g.fillStyle = "#9aa3a8"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a2e36"; for (let y = 10; y < h - 6; y += 14) g.fillRect(10, y, w - 20, 7); })), 2.4, 0.35, -2.43, 0, 0, lb);
  E.plane(1.6, 0.5, E.mat(tex("neonHQ", 640, 200, (g, r, w, h) => { g.fillStyle = "#14182a"; g.fillRect(0, 0, w, h); g.shadowColor = "#ff5ab0"; g.shadowBlur = 30; g.fillStyle = "#ffd0ec"; g.font = "bold 110px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ESCAPE HQ", w / 2, h / 2 + 4); }), { emissive: "#ffffff", ei: 0.9 }), -3.44, 2.0, 0.4, HP, 0, lb);
  // front desk
  const deskM = E.mat(P.wood("#8a5a35"));
  E.box(2.4, 1.05, 0.6, deskM, 0, 0, 0.3, 0, lb); E.box(2.5, 0.05, 0.7, E.mat("#e9e4d8"), 0, 1.05, 0.3, 0, lb);
  E.plane(1.1, 0.3, E.mat(tex("checkin", 440, 120, (g, r, w, h) => { g.fillStyle = "#e0b33a"; g.fillRect(0, 0, w, h); g.fillStyle = "#14182a"; g.font = "bold 72px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("CHECK-IN", w / 2, h / 2 + 4); })), 0, 0.62, 0.61, 0, 0, lb);
  E.box(0.62, 0.42, 0.05, E.mat("#121216"), 0.5, 1.15, 0.2, 0, lb); E.box(0.06, 0.12, 0.06, E.mat("#121216"), 0.5, 1.07, 0.2, 0, lb);
  W.desk = E.dynTex(512, 320);
  E.plane(0.56, 0.35, basic(W.desk.tex), 0.5, 1.36, 0.23, 0, 0, lb).userData.noink = true;
  E.cyl(0.05, 0.06, 0.04, E.mat("#d7b450"), -0.6, 1.1, 0.4, 16, lb); E.sphere(0.04, E.mat("#d7b450"), -0.6, 1.15, 0.4, 1, 0.6, 1, lb);
  S.mug(lb, -0.2, 1.1, 0.3, "#3fa39a");
  W.chair = E.group(LX + 0.0, 0, -0.55);
  E.cyl(0.25, 0.25, 0.04, E.mat("#2b2b33"), 0, 0.02, 0, 16, W.chair); E.cyl(0.03, 0.03, 0.4, E.mat("#2b2b33"), 0, 0.05, 0, 8, W.chair);
  S.rbox(W.chair, 0.5, 0.1, 0.5, E.mat("#2b2b33"), 0, 0.5, 0, 0, 0, 0, 0.04); S.rbox(W.chair, 0.5, 0.6, 0.08, E.mat("#2b2b33"), 0, 0.85, -0.22, 0, 0, 0, 0.04);
  S.rbox(W.chair, 0.56, 0.62, 0.14, E.mat("#3a5a3a"), 0, 0.88, -0.29, 0.08, 0, 0, 0.06); // coat over the back
  S.plant(lb, -3.0, 0, -1.9, 1.6, "#c8693e"); S.plant(lb, 3.1, 0, -1.9, 1.4, "#3a6a8a");
  E.box(0.9, 0.45, 0.4, E.mat("#5a3b6a"), -2.9, 0, 1.3, 0, lb);
  S.ceilingLamp(lb, -1.2, 2.8, 0.2, true); S.ceilingLamp(lb, 1.4, 2.8, 0.2, true);
  // cable from the hidden room, under the bookcase, along the floor and up into our hint screen
  const cp = [[-3.1, 0.02, -0.45], [-2.6, 0.02, -0.95], [-1.4, 0.02, -1.9], [-0.62, 0.02, -2.18], [-0.6, 0.5, -2.2], [-0.58, 1.08, -2.18]].map((q) => new THREE.Vector3(...q));
  const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cp), 60, 0.03, 8), E.mat("#f2efe6")); cable.castShadow = true; E.scene.add(cable);
  E.box(0.06, 0.04, 0.03, E.mat("#d7b450"), -0.58, 1.06, -2.16, 0);
  W.steam = [0, 1, 2, 3].map((i) => E.sphere(0.035, E.mat("#ffffff", { transparent: true, opacity: 0.45 }), LX - 0.2, 1.25, 0.3));
  W.glowM = new THREE.MeshBasicMaterial({ color: "#c08aff", transparent: true, opacity: 0.8, depthWrite: false });
  W.glow = E.plane(0.5, 1.2, W.glowM, -2.25, 0.012, -0.4, 0, -Math.PI / 2); W.glow.userData.noink = true;
  W.scr.set("init", (g, w, h) => drawSmallScreen(g, w, h, MSG1, false, "HINT 1"));
};

// ---------------- overlays ----------------
const pill = (g, text, x, y, bg = "#ffd60a", fg = "#111", size = 58) => {
  g.save(); g.font = `bold ${size}px 'Archivo Black'`; const tw = g.measureText(text).width; g.fillStyle = bg; rrect(g, x - tw / 2 - 34, y - size * 0.85, tw + 68, size * 1.7, 24); g.fill();
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, x, y + 3); g.restore();
};
/** big hint monitor: lines = [{text, t0, red}], timer string */
const drawMonitor = (g, f, lines, timer, zoom = 1, glitch = 0, ghost = false) => {
  g.save(); g.fillStyle = "rgba(4,6,8,.5)"; g.fillRect(0, 0, 1080, 1920);
  g.translate(540, 720); g.scale(zoom, zoom); g.rotate(0.008 * Math.sin(f * 0.15)); g.translate(-540, -720);
  const x0 = 50, y0 = 400, w = 980, h = 700;
  g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 60; g.fillStyle = "#16171c"; rrect(g, x0, y0, w, h, 44); g.fill(); g.shadowColor = "transparent";
  g.fillStyle = "#06150f"; rrect(g, x0 + 30, y0 + 30, w - 60, h - 60, 26); g.fill();
  g.save(); rrect(g, x0 + 30, y0 + 30, w - 60, h - 60, 26); g.clip();
  g.fillStyle = "rgba(120,255,160,.05)"; for (let y = y0; y < y0 + h; y += 8) g.fillRect(x0, y + (f % 8), w, 3);
  g.fillStyle = "#0d2a1c"; g.fillRect(x0 + 30, y0 + 30, w - 60, 110);
  g.fillStyle = "#7fe08a"; g.font = "bold 50px 'Fira Sans'"; g.textBaseline = "middle"; g.textAlign = "left"; g.fillText("HINT • ROOM 3", x0 + 70, y0 + 86);
  const tr = timer === "00:00"; g.fillStyle = tr ? (f % 10 < 5 ? "#ffffff" : "#ff3b30") : "#7fe08a"; g.font = `bold 76px ${MONO}`; g.textAlign = "right"; g.fillText(timer, x0 + w - 70, y0 + 88); g.textAlign = "left";
  let y = y0 + 250;
  for (const L of lines) {
    const s = typed(L.text, f, L.t0, L.cps ?? 1.5); if (!s && f < L.t0) continue;
    g.font = `bold ${L.size ?? 112}px ${MONO}`; const ls = wrap(g, L.text, w - 160);
    let left = s.length;
    ls.forEach((ln) => {
      const part = ln.slice(0, Math.max(0, left)); left -= ln.length + 1;
      g.shadowColor = L.red ? "#ff3b30" : "#7fe08a"; g.shadowBlur = 28; g.fillStyle = L.red ? "#ff6a5a" : "#c8ffaa"; g.fillText(part, x0 + 80, y);
      g.shadowColor = "transparent";
      if (left < 0 && left > -ln.length - 2 && part.length < ln.length + 1 && (f % 14) < 8) { const cw = g.measureText(part).width; g.fillStyle = L.red ? "#ff6a5a" : "#c8ffaa"; g.fillRect(x0 + 84 + cw, y - 44, 46, 88); }
      y += (L.size ?? 112) * 1.18;
    });
    if (s.length >= L.text.length && (f % 14) < 8 && L === lines[lines.length - 1]) { const cw = g.measureText(ls[ls.length - 1]).width; g.fillStyle = L.red ? "#ff6a5a" : "#c8ffaa"; g.fillRect(x0 + 84 + cw + 10, y - (L.size ?? 112) * 1.18 - 44, 46, 88); }
    y += 40;
  }
  if (ghost) { g.globalAlpha = 0.42; [[300, "#5ad1ff"], [470, "#ff5a8a"], [640, "#ffd60a"], [800, "#7fe08a"]].forEach(([hx, c], i) => { const hy = y0 + h - 70 - (i % 2) * 24; g.fillStyle = "#cfe9dc"; g.beginPath(); g.ellipse(hx, hy, 62, 70, 0, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(hx - 34, hy - 56); g.lineTo(hx + 34, hy - 56); g.lineTo(hx + 6, hy - 150); g.fill(); }); g.globalAlpha = 1; }
  g.restore();
  if (glitch > 0) { for (let i = 0; i < 6; i++) { g.fillStyle = ["rgba(255,0,80,.35)", "rgba(0,255,180,.3)", "rgba(255,214,10,.3)"][i % 3]; g.fillRect(0, 300 + ((i * 337 + f * 211) % 900), 1080, 24 + (i * 17) % 50); } }
  g.restore();
};
const drawTimer = (g, f, t0) => {
  const left = Math.max(0, 3 - Math.floor((f - t0) / 9)), zero = left === 0, zf = t0 + 27;
  g.save(); g.fillStyle = zero ? `rgba(60,0,0,${0.55 + 0.15 * Math.sin(f * 0.6)})` : "rgba(4,6,8,.55)"; g.fillRect(0, 0, 1080, 1920);
  const pop = zero ? 1 + 0.12 * (1 - ease((f - zf) / 8)) : 1 + 0.06 * (1 - ease(((f - t0) % 9) / 6));
  g.translate(540, 700); g.scale(pop, pop);
  g.fillStyle = "#111216"; rrect(g, -470, -230, 940, 400, 40); g.fill(); g.strokeStyle = "#ff3b30"; g.lineWidth = 10; rrect(g, -470, -230, 940, 400, 40); g.stroke();
  g.shadowColor = "#ff3b30"; g.shadowBlur = 50; g.fillStyle = zero && f % 8 < 4 ? "#ffffff" : "#ff3b30"; g.font = `bold 250px ${MONO}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("00:0" + left, 0, -20); g.shadowColor = "transparent";
  g.fillStyle = "#ff8a80"; g.font = "bold 50px 'Archivo Black'"; g.fillText(zero ? "TIME'S UP" : "TIME LEFT", 0, 125);
  g.restore();
  if (zero && f >= zf + 6) pill(g, "🔒 EXIT DOOR: LOCKED", 540, 1080, "#ff3b30", "#fff", 56);
};
const camTile = (g, x, y, w, h, label, kind, f) => {
  g.fillStyle = "#0a0c12"; g.fillRect(x, y, w, h);
  g.fillStyle = kind === 2 ? "#2a1e3a" : kind === 3 ? "#123a3a" : "#2a2a2a"; g.fillRect(x + 8, y + 8, w - 16, h - 16);
  g.fillStyle = kind === 2 ? "#3a2a5a" : kind === 3 ? "#1f5a5a" : "#3a3a3a"; g.fillRect(x + 8, y + 8, w - 16, h * 0.55);
  if (kind === 2) { g.fillStyle = "#ff5a8a"; g.fillRect(x + 30, y + 30, w - 60, 18); }
  if (kind === 3) { g.fillStyle = "#06150f"; g.fillRect(x + w / 2 - 40, y + 30, 80, 54); g.fillStyle = "#5a3220"; g.fillRect(x + 12, y + 40, 40, h - 60); }
  g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(x + 8, y + h - 58, w - 16, 50);
  g.fillStyle = "#fff"; g.font = "bold 40px 'Fira Sans'"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(label, x + 22, y + h - 32);
  g.fillStyle = f % 30 < 15 ? "#ff3b30" : "#6a1a1a"; g.beginPath(); g.arc(x + w - 30, y + 30, 11, 0, 7); g.fill();
};
const drawConsole = (g, f, t0, zoom = 1, sig = 0) => {
  g.save(); g.fillStyle = "rgba(4,6,8,.55)"; g.fillRect(0, 0, 1080, 1920);
  g.translate(540, 760); g.scale(zoom, zoom); g.translate(-540, -760);
  const x0 = 40, y0 = 250, w = 1000, h = 1040;
  g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 60; g.fillStyle = "#1a1c22"; rrect(g, x0, y0, w, h, 40); g.fill(); g.shadowColor = "transparent";
  g.fillStyle = "#0e1220"; rrect(g, x0 + 24, y0 + 24, w - 48, h - 48, 24); g.fill();
  g.fillStyle = "#fff"; g.font = "bold 52px 'Archivo Black'"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("GAME MASTER", x0 + 60, y0 + 90);
  g.fillStyle = "#ff3b30"; g.font = "bold 40px 'Fira Sans'"; g.fillText("● NO ONE LOGGED IN", x0 + 560, y0 + 92);
  const tw = 300, th = 200, ty = y0 + 150;
  camTile(g, x0 + 50, ty, tw, th, "ROOM 1", 1, f); camTile(g, x0 + 350, ty, tw, th, "ROOM 2", 2, f); camTile(g, x0 + 650, ty, tw, th, "ROOM 3", 3, f);
  g.fillStyle = "#8e93a6"; g.font = "bold 44px 'Fira Sans'"; g.fillText("SEND HINT TO:", x0 + 60, y0 + 420);
  g.fillStyle = "#2a3048"; rrect(g, x0 + 60, y0 + 455, w - 120, 96, 20); g.fill();
  g.fillStyle = "#ffd60a"; g.font = "bold 50px 'Archivo Black'"; g.fillText("ROOM 1 • 10:00 PM GROUP", x0 + 95, y0 + 505);
  g.fillStyle = "#0a0c12"; rrect(g, x0 + 60, y0 + 590, w - 120, 300, 22); g.fill(); g.strokeStyle = "#ff3b30"; g.lineWidth = 6; rrect(g, x0 + 60, y0 + 590, w - 120, 300, 22); g.stroke();
  const s = typed(MSG4, f, t0, 0.3);
  g.font = `bold 92px ${MONO}`; g.shadowColor = "#ff3b30"; g.shadowBlur = 24; g.fillStyle = "#ff6a5a";
  const lns = wrap(g, MSG4, w - 220); let left = s.length, yy = y0 + 690;
  lns.forEach((ln) => { const part = ln.slice(0, Math.max(0, left)); left -= ln.length + 1; g.fillText(part, x0 + 100, yy); if (part.length && part.length < ln.length + 1 && left < 0 && f % 14 < 8) { g.shadowColor = "transparent"; g.fillRect(x0 + 104 + g.measureText(part).width, yy - 44, 44, 88); g.shadowColor = "#ff3b30"; } yy += 112; });
  if (!s.length && f % 14 < 8) g.fillRect(x0 + 104, y0 + 646, 44, 88);
  g.shadowColor = "transparent";
  const done = s.length >= MSG4.length;
  if (sig && f >= sig) { const k = ease((f - sig) / 6); g.save(); g.translate(x0 + 560, y0 + 955); g.rotate(-0.06); g.scale(1.6 - 0.6 * k, 1.6 - 0.6 * k); g.globalAlpha = Math.min(1, (f - sig) / 3); g.font = "bold 110px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#ff3b30"; rrect(g, -250, -75, 500, 150, 26); g.fill(); g.fillStyle = "#ffffff"; g.fillText("— DAN", 0, 6); g.restore(); }
  g.font = "bold 44px 'Fira Sans'"; g.fillStyle = done ? "#7fe08a" : f % 20 < 12 ? "#ff8a80" : "#6a3a3a";
  g.fillText(sig && f >= sig ? "SIGNED:" : done ? "SENDING…" : "TYPING…", x0 + 60, y0 + 950);
  g.restore();
};

// ---------------- lights ----------------
const STUDY = (fl = 1) => ({ bg: "#0b0a10", sky: "#ffd9a0", ground: "#3a2a20", hemi: 0.55 * fl, amb: 0.25, ambCol: "#ffcf9a", sun: { i: 0 },
  points: [{ color: "#ffcf80", i: 1.5 * fl, pos: [0, 2.2, -0.2], dist: 5 }, { color: "#9fe8b8", i: 0.9, pos: [0, 1.5, -1.6], dist: 3 }, { color: "#ffd27a", i: 0.9, pos: [1.9, 1.2, -1.5], dist: 2.5 }, { color: "#ffe0b0", i: 0.7 * fl, pos: [0.3, 1.8, 1.6], dist: 4.5 }], tint: "#fff2e4" });
const ALARM = (f) => { const p = 0.5 + 0.5 * Math.sin(f * 0.45); return { bg: "#0a0404", sky: "#ff6a5a", ground: "#2a1010", hemi: 0.35 + 0.25 * p, amb: 0.2, ambCol: "#ff8a7a", sun: { i: 0 },
  points: [{ color: "#ff2a2a", i: 1.2 + 1.4 * p, pos: [0.5, 2.3, -0.2], dist: 6 }, { color: "#9fe8b8", i: 0.5, pos: [0, 1.5, -1.6], dist: 3 }, { color: "#ff4a3a", i: 0.8 * p, pos: [2.2, 1.6, 0.2], dist: 3 }, { color: "#ffb0a0", i: 0.5, pos: [0.3, 1.8, 1.6], dist: 4.5 }], tint: "#ffe0dc" }; };
const PARTY = (f) => ({ bg: "#08060e", sky: "#d8b0ff", ground: "#2a1a30", hemi: 0.5, amb: 0.25, ambCol: "#c8a8ff", sun: { i: 0 },
  points: [{ color: "#c08aff", i: 1.3, pos: [-4.4, 2.0, -0.4], dist: 4.5 }, { color: "#ffcf80", i: 1.6, pos: [-1.4, 1.8, -0.3], dist: 3.2 }, { color: "#ff5a8a", i: 0.7, pos: [-6.5, 1.2, 0.6], dist: 3 }, { color: "#ff4a3a", i: 0.7 + 0.4 * Math.sin(f * 0.45), pos: [0.5, 2.3, -0.2], dist: 5 }], tint: "#f4ecff" });
const LOBBY = (fl = 1) => ({ bg: "#06070c", sky: "#b8c8ff", ground: "#1a1a24", hemi: 0.6 * fl, amb: 0.25, ambCol: "#a8b0d0", sun: { i: 0 },
  points: [{ color: "#fff0d8", i: 1.3 * fl, pos: [LX - 1.2, 2.3, 0.4], dist: 4.5 }, { color: "#fff0d8", i: 1.3 * fl, pos: [LX + 1.4, 2.3, 0.4], dist: 4.5 }, { color: "#ff5ab0", i: 1.2, pos: [LX - 3.0, 2.0, 0.4], dist: 3.5 }, { color: "#cfe0ff", i: 0.8, pos: [LX + 0.3, 1.6, 2.6], dist: 5 }], tint: "#eef0ff" });
const NG = { sat: 1.12, gain: [1.04, 1.02, 1.0], lift: [0.012, 0.01, 0.02], vig: 0.32 };

// ---------------- frame ----------------
export const frame = (E, f) => {
  const s = shotAt(f), id = s.id;
  let cam, light = STUDY(), dof = { cInf: 0 }, grade = NG, flash = 0;
  if (UI_SHOTS.includes(id)) {
    cam = mv(f, s, { pos: [0, 1.45, 1.6], look: [0, 1.3, -2.2], fov: 50 }, { pos: [0, 1.45, 1.2], look: [0, 1.3, -2.2], fov: 48 });
    dof = { cInf: 14, focus: 0.6 };
    if (id === "timer") light = f >= 487 ? ALARM(f) : STUDY();
    if (id === "welcome") light = STUDY(0.6);
  } else if (id === "room") {
    cam = mv(f, s, { pos: [0.1, 1.55, 2.1], look: [0, 1.25, -1.5], fov: 62 }, { pos: [0.02, 1.5, 0.9], look: [0, 1.45, -2.2], fov: 46 });
    dof = { cInf: 3, focus: 2.4 }; flash = f < 53 ? 1 - (f - 50) / 3 : 0;
  } else if (id === "wall") {
    cam = mv(f, s, { pos: [0.2, 1.2, 0.5], look: [-2.4, 0.6, -0.6], fov: 52 }, { pos: [-1.0, 0.8, 0.0], look: [-2.3, 0.3, -1.1], fov: 46 }, ease);
    dof = { cInf: 3, focus: 1.8 };
  } else if (id === "laugh") {
    cam = mv(f, s, { pos: [0.1, 1.45, 2.15], look: [0, 1.2, -0.6], fov: 60 }, { pos: [0.08, 1.43, 1.95], look: [0, 1.22, -0.6], fov: 57 });
    dof = { cInf: 3, focus: 2.1 };
  } else if (id === "danFace") {
    cam = mv(f, s, { pos: [0.05, 1.55, 1.3], look: [0.02, 1.3, -0.2], fov: 46 }, { pos: [0.04, 1.55, 1.0], look: [0.02, 1.32, -0.2], fov: 44 });
    dof = { cInf: 5, focus: 1.3 };
  } else if (id === "knock") {
    cam = mv(f, s, { pos: [-0.4, 1.4, 1.5], look: [-2.2, 1.2, -0.4], fov: 50 }, { pos: [-0.7, 1.38, 1.2], look: [-2.2, 1.2, -0.4], fov: 48 });
    dof = { cInf: 3, focus: 2.0 }; light = STUDY(0.85);
  } else if (id === "door") {
    cam = mv(f, s, { pos: [-0.1, 1.45, 1.6], look: [2.3, 1.1, -0.4], fov: 58 }, { pos: [0.3, 1.42, 1.3], look: [2.3, 1.1, -0.4], fov: 55 });
    dof = { cInf: 3, focus: 2.0 }; light = ALARM(f); if (f > 548 && f % 11 < 2) light.points[0].i *= 0.2;
  } else if (id === "bookcase") {
    cam = mv(f, s, { pos: [0.9, 1.4, 0.7], look: [-2.4, 1.1, -0.5], fov: 54 }, { pos: [0.1, 1.38, 0.45], look: [-2.4, 1.1, -0.35], fov: 50 }, ease);
    dof = { cInf: 3, focus: 2.6 }; light = PARTY(f); light.points[0].i = f < 600 ? 0 : 2.4 * smooth((f - 600) / 14); light.points[0].pos = [-3.2, 1.2, -0.2];
  } else if (id === "party" || id === "stare") {
    cam = id === "party" ? mv(f, s, { pos: [0.9, 1.45, -0.3], look: [-3.5, 1.15, -0.4], fov: 46 }, { pos: [0.3, 1.43, -0.35], look: [-3.5, 1.15, -0.4], fov: 44 })
      : mv(f, s, { pos: [-0.9, 1.5, -0.35], look: [-3.4, 1.3, -0.4], fov: 46 }, { pos: [-1.75, 1.5, -0.38], look: [-3.4, 1.38, -0.4], fov: 40 });
    dof = { cInf: 3, focus: id === "party" ? 3.6 : 2.2 }; light = PARTY(f);
  } else if (id === "thought") {
    cam = mv(f, s, { pos: [-0.6, 1.25, 0.7], look: [-3.2, 1.3, -0.6], fov: 50 }, { pos: [-1.1, 1.25, 0.45], look: [-3.2, 1.32, -0.6], fov: 46 });
    dof = { cInf: 4, focus: 1.9 }; light = PARTY(f);
  } else if (id === "thanks") {
    cam = mv(f, s, { pos: [-4.3, 1.45, -0.35], look: [-1.5, 1.25, -0.4], fov: 48 }, { pos: [-3.9, 1.45, -0.4], look: [-1.5, 1.25, -0.4], fov: 46 });
    dof = { cInf: 3, focus: 2.2 }; light = PARTY(f);
  } else if (id === "realize") {
    cam = mv(f, s, { pos: [-3.75, 1.5, -0.42], look: [-1.95, 1.3, -0.4], fov: 46 }, { pos: [-3.5, 1.5, -0.42], look: [-1.95, 1.32, -0.4], fov: 42 });
    dof = { cInf: 5, focus: 1.1 }; light = PARTY(f);
  } else if (id === "behind") {
    cam = mv(f, s, { pos: [-0.9, 1.45, 1.4], look: [0, 1.4, -2.2], fov: 56 }, { pos: [-0.3, 1.48, 0.5], look: [0, 1.5, -2.2], fov: 48 });
    dof = { cInf: 3, focus: 2.4 }; light = STUDY(0.65);
  } else if (id === "sub") {
    cam = mv(f, s, { pos: [0.0, 1.5, 2.15], look: [0, 1.3, -1.2], fov: 62 }, { pos: [0.0, 1.5, 1.9], look: [0, 1.32, -1.2], fov: 60 });
    dof = { cInf: 3, focus: 2.4 }; light = STUDY(f % 37 < 2 ? 0.3 : 0.75);
  }
  const kk = kick(f, KICKS);
  if (kk && cam) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; const a = UI_SHOTS.includes(id) ? 0.01 : 0.025; cam.pos[1] += kk * a; cam.look[1] += kk * a; cam.roll = (cam.roll ?? 0) + kk * 0.015; }
  return { cam, light, dof, grade, flash, shot: id };
};

// ---------------- place ----------------
const dan = { outfit: "danPurple", seed: 21 }, mia = { outfit: "miaOrange", seed: 22 }, tom = { outfit: "tomCap", seed: 23 }, zoe = { outfit: "zoeGreen", seed: 24 };
const PTY = [{ outfit: "party1", seed: 31, partyHat: "#5ad1ff" }, { outfit: "party2", seed: 32, partyHat: "#ff5a8a" }, { outfit: "party3", seed: 33, partyHat: "#ffd60a" }, { outfit: "party4", seed: 34, partyHat: "#7fe08a" }];
const pale = { lit: 0.95, tint: "#d8dce8" };
export const place = (E, f, st) => {
  const id = st.shot, O = E.overlay;
  const bl = (sd) => blinkAt(f, sd);
  // in-world hint screen content follows the story
  const w5 = typed(MSG5, f, 884, 0.6);
  const scr = f < 232 ? [MSG1, false, "HINT 1"] : f < 352 ? [MSG2, true, "HINT 2"] : f < 487 ? [MSG3b, false, "HINT 3"] : f < 884 ? [MSG3b, true, "00:00"] : [w5 + (f % 14 < 8 ? "_" : ""), true, "HINT 4"];
  W.scr.set(scr.join("|"), (g, w, h) => drawSmallScreen(g, w, h, scr[0], scr[1], scr[2]));
  W.keyM.emissive.set(f >= 487 && f % 12 < 6 ? "#ff2a2a" : f >= 487 ? "#5a0a0a" : "#ff2a2a");
  W.bc.rotation.y = id === "bookcase" ? 1.35 * ease((f - 598) / 30) * (f >= 598 ? 1 : 0) : f >= 640 ? 1.35 : 0;
  W.glow.visible = f < 598;
  W.glowM.opacity = 0.55 + 0.35 * Math.sin(f * 0.5);
  const alarm = f >= 487;
  // ---------- room 3 group (first half) ----------
  if (["room", "wall", "laugh", "danFace", "knock", "door", "bookcase", "timer", "mon2", "mon3", "cold"].includes(id)) {
    const scared = f >= 304;
    const mE = f < 232 ? "laugh" : f < 304 ? "grin" : alarm ? "shock" : "nervous";
    const tE = f < 232 ? "laugh" : f < 304 ? "laugh" : alarm ? "shock" : "nervous";
    const zE = f < 232 ? "smile" : f < 304 ? "grin" : alarm ? "pained" : "nervous";
    const dE = f < 304 ? (f < 172 ? "smile" : "grin") : alarm ? "shock" : f < 330 ? "shock" : "nervous";
    if (id === "knock") {
      person({ ...dan, expr: "nervous", pose: "mouth", blink: bl(21), x: -1.35, y: 0, z: -0.05, h: 1.78, mode: "stand", look: -1 });
      person({ ...tom, expr: "nervous", pose: "hang", blink: bl(23), x: -1.3, y: 0, z: -0.95, h: 1.78, mode: "stand", look: -1 });
      person({ ...mia, expr: "nervous", pose: Math.floor(f / 5) % 2 ? "knock" : "knock2", blink: bl(22), x: -1.85, y: 0, z: -0.25, h: 1.7, mode: "stand", look: -1, flip: true });
    } else if (id === "bookcase") {
      person({ ...mia, expr: "shock", pose: "cheeks", blink: 0, x: 0.5, y: 0, z: -1.75, h: 1.7, mode: "stand", look: -1 });
      person({ ...tom, expr: "shock", pose: "shrug", blink: 0, x: -0.25, y: 0, z: -1.55, h: 1.78, mode: "stand", look: -1 });
      person({ ...dan, expr: "shock", pose: "shrug", blink: 0, x: -0.95, y: 0, z: -1.2, h: 1.78, mode: "stand", look: -1, shake: f * 0.3 });
    } else if (id === "door") {
      person({ ...dan, expr: "shock", pose: Math.floor(f / 4) % 2 ? "grab" : "armOut", blink: 0, x: 2.0, y: 0, z: -0.15, h: 1.78, mode: "stand", look: 1, shake: f * 0.9, rz: Math.sin(f * 1.3) * 0.05 });
      person({ ...tom, expr: "shock", pose: "mouth", blink: 0, x: 1.2, y: 0, z: -1.0, h: 1.78, mode: "stand", look: 1 });
      person({ ...mia, expr: "pained", pose: "cheeks", blink: 0, x: 0.75, y: 0, z: -0.3, h: 1.7, mode: "stand", look: 1 });
    } else {
      person({ ...mia, expr: mE, pose: f < 232 ? "cheeks" : scared ? "mouth" : "hang", blink: bl(22), x: -0.72, y: 0, z: -0.55, h: 1.7, mode: "stand", look: scared ? 1 : 0, shake: alarm ? f * 0.4 : 0 });
      person({ ...tom, expr: tE, pose: f < 304 ? "shrug" : "hang", blink: bl(23), x: 0.75, y: 0, z: -0.6, h: 1.78, mode: "stand", look: scared && f < 460 ? -1 : 0, shake: f < 232 ? f * 0.3 : alarm ? f * 0.4 : 0 });
      person({ ...zoe, expr: zE, pose: f < 304 ? "hang" : "mouth", blink: bl(24), x: 0.3, y: 0, z: -1.15, h: 1.65, mode: "stand", look: scared ? -1 : 0 });
      person({ ...dan, expr: dE, pose: f < 304 ? (f < 172 ? "hang" : "point") : "mouth", blink: f < 304 ? bl(21) : 0, x: -0.02, y: 0, z: -0.2, h: 1.78, mode: "stand", shake: f >= 304 && f < 316 ? f * 0.8 : alarm ? f * 0.3 : 0 });
    }
  }
  // ---------- party group in their room ----------
  if (["bookcase", "party", "stare", "thought"].includes(id) && (id !== "bookcase" || f >= 612)) {
    const app = 1;
    const ex = id === "stare" ? ["shock", "stern", "shock", "stern"] : id === "thought" ? ["shock", "nervous", "pained", "nervous"] : ["pained", "pained", "nervous", "nervous"];
    const pos = [[-2.95, -0.35, 1.8], [-3.45, -0.8, 1.68], [-3.6, 0.05, 1.76], [-4.05, -1.1, 1.66]];
    PTY.forEach((p, i) => { const [x, z, h] = pos[i]; person({ ...p, ...pale, expr: ex[i], pose: id === "thought" && i === 0 ? "point" : i === 2 ? "mouth" : "hang", held: undefined, blink: id === "stare" ? 0 : bl(p.seed), x: x + (id === "bookcase" ? -0.5 * (1 - smooth((f - 612) / 18)) : 0), y: 0, z, h, mode: "stand", headTilt: i === 3 ? 0.12 : i === 1 ? -0.08 : 0, opacity: app, shake: i === 1 ? f * 0.2 : id === "thought" && i === 0 ? f * 0.3 : 0 }); });
  }
  // ---------- us, seen from their room ----------
  if (id === "thanks" || id === "realize") {
    const real = id === "realize" && f >= 860;
    person({ ...dan, expr: id === "thanks" ? "smile" : real ? "shock" : "smile", pose: id === "thanks" ? (Math.floor(f / 7) % 2 ? "hi" : "hi2") : real ? "mouth" : "hang", blink: real ? 0 : bl(21), x: -1.95, y: 0, z: -0.4, h: 1.78, mode: "stand", shake: real ? f * 0.6 : 0 });
    if (id === "thanks") { person({ ...mia, expr: "relief", pose: "hang", blink: bl(22), x: -1.45, y: 0, z: -0.95, h: 1.7, mode: "stand" }); person({ ...tom, expr: "relief_open", pose: "shrug", blink: bl(23), x: -1.35, y: 0, z: 0.1, h: 1.78, mode: "stand" }); }
  }
  // ---------- everyone turns to our screen ----------
  if (id === "behind") {
    person({ ...dan, expr: "shock", pose: "mouth", blink: 0, x: -0.4, y: 0, z: -0.3, h: 1.78, mode: "stand", look: 1, shake: f * 0.4 });
    person({ ...mia, expr: "pained", pose: "cheeks", blink: 0, x: 0.55, y: 0, z: -0.35, h: 1.7, mode: "stand", look: -1 });
    person({ ...PTY[0], ...pale, expr: "shock", pose: "hang", blink: 0, x: -1.35, y: 0, z: -0.6, h: 1.8, mode: "stand", look: 1 });
  }
  if (id === "sub") {
    const G = [[dan, -0.05, -0.15, 1.78, "shock", "mouth"], [mia, -0.65, -0.55, 1.7, "pained", "cheeks"], [tom, 0.65, -0.5, 1.78, "shock", "shrug"], [zoe, 0.3, -1.0, 1.65, "nervous", "mouth"], [PTY[0], -1.05, -0.95, 1.8, "dazed", "hang"], [PTY[1], 1.05, -1.05, 1.68, "nervous", "hang"], [PTY[2], -0.4, -1.3, 1.76, "shock", "hang"], [PTY[3], 0.85, -1.45, 1.66, "pained", "hang"]];
    G.forEach(([o, x, z, h, e, p], i) => person({ ...o, ...(i > 3 ? pale : {}), expr: e, pose: p, blink: bl(o.seed), x, y: 0, z, h, mode: "stand", shake: i === 0 ? f * 0.25 : 0 }));
  }
  // ---------- overlays ----------
  if (id === "cold" || id === "loop") {
    const lt = id === "loop" ? s0(f) : f;
    drawMonitor(O, lt, [{ text: MSG1, t0: -18, cps: 1.1 }], "HINT 1", id === "cold" ? 1.0 + 0.06 * (1 - ease(f / 12)) : 1.0, (id === "cold" && f < 7) || (id === "loop" && f > TOTAL - 3) ? 1 : 0, true);
    pill(O, "9:47 PM", 540, 215, "#ffd60a", "#111", 64); pill(O, "ESCAPE ROOM 3", 540, 335, "rgba(10,12,20,.85)", "#ffffff", 46);
  }
  if (id === "room") pill(O, "9:47 PM • ESCAPE ROOM", 540, 230, "rgba(10,12,20,.85)", "#ffd60a", 52);
  if (id === "mon2") drawMonitor(O, f, [{ text: MSG2, t0: 236, red: true, cps: 0.75 }], "HINT 2", lerp(1.0, 1.08, smooth((f - 232) / 60)), f < 238 ? 1 : 0);
  if (id === "mon3") drawMonitor(O, f, [{ text: MSG3a, t0: 354, cps: 1.3, size: 92 }, { text: MSG3b, t0: 408, cps: 1.3, size: 92 }], "HINT 3", lerp(1.0, 1.05, smooth((f - 352) / 60)));
  if (id === "timer") { drawTimer(O, f, 462); pill(O, "10:00 PM", 540, 215, "#ffd60a", "#111", 60); }
  if (id === "door" && f >= 528) pill(O, "🔒 LOCKED", 540, 260, f % 10 < 6 ? "#ff3b30" : "#8a1a1a", "#ffffff", 64);
  if (id === "party") pill(O, "LOCKED IN SINCE 6:00 PM", 540, 230, "#ff3b30", "#ffffff", 52);
  if (id === "welcome") { drawMonitor(O, f, [{ text: MSG5, t0: 940, red: true, cps: 0.9 }], "HINT 4", lerp(1.04, 1.14, smooth((f - 944) / 45)), f < 949 ? 1 : 0); pill(O, f % 30 < 18 ? "● REC" : "  REC", 540, 230, "#ff3b30", "#ffffff", 56); }
  if (["mon2", "mon3", "cold", "loop", "timer", "welcome"].includes(id)) { const gr = O.createLinearGradient(0, 1320, 0, 1920); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.3, "rgba(0,0,0,.75)"); gr.addColorStop(1, "rgba(0,0,0,.85)"); O.fillStyle = gr; O.fillRect(0, 1320, 1080, 600); }
  const cap = captionsAt(PH, f / 30);
  const subOn = f >= SUBF && id !== "loop";
  const capY = subOn ? 1420 : UI_SHOTS.includes(id) ? 1600 : id === "danFace" || id === "realize" ? 1640 : 1480;
  if (cap) drawCaption(O, cap, capY);
  if (subOn) subscribeBar(O, f - SUBF, CLICK - SUBF, 1640);
};
// loop shot replays the opening frames of the cold open so the last frame flows into frame 0
const s0 = (f) => f - TOTAL + 1;
