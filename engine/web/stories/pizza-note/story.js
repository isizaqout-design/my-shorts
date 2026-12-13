// "A Pizza I Didn't Order Came With a Note in My Handwriting" — original first-person suspense short.
// Voice 2 (Kokoro am_michael x1.12). 30 fps. Picture timed to phrases.js.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt } from "../../people.js";
import { tex } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
const SH = [
  { id: "open", a: 0, b: 130 },
  { id: "lid", a: 130, b: 214 },
  { id: "react", a: 214, b: 266 },
  { id: "sweat", a: 266, b: 366 },
  { id: "dave", a: 366, b: 452 },
  { id: "phone", a: 452, b: 571 },
  { id: "peep", a: 571, b: 673 },
  { id: "want", a: 673, b: 755 },
  { id: "still", a: 755, b: 795 },
  { id: "map", a: 795, b: 890 },
  { id: "dave3", a: 890, b: 936 },
  { id: "morning", a: 936, b: 1012 },
  { id: "table", a: 1012, b: 1072 },
  { id: "lid2", a: 1072, b: 1188 },
  { id: "sub", a: 1188, b: TOTAL },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const KICKS = [182, 488, 897, 1150];
const SMILE = 636, LEAN = 676, BUZZ = 486, ADDR = 1148;
const AX = 30, DX = 60; // my apartment, Dave's apartment

let W = {};
const L3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lerp = (a, b, t) => a + (b - a) * t;
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const Ar = (x, y, z) => [x + AX, y, z];
const Dr = (x, y, z) => [x + DX, y, z];

export const build = (E) => {
  const { THREE } = E;
  // ================= HALLWAY (origin): runs along z, walls at x = ±1.2 =================
  const hw = E.group(0, 0, 0);
  E.box(2.4, 0.1, 13, E.mat(P.carpet("#7a3a3f", 2, 8)), 0, -0.1, 0, 0, hw).castShadow = false;
  E.box(2.4, 0.1, 13, E.mat(P.plaster("#e9e1d3", 2, 8)), 0, 2.6, 0, 0, hw).castShadow = false;
  const wallM = E.mat(P.wallpaper("#d9c9a0", "#cdbb90", 8, 1.5));
  for (const sx of [-1, 1]) { E.box(0.12, 2.6, 13, wallM, sx * 1.26, 0, 0, 0, hw).castShadow = false; E.box(0.04, 0.12, 13, E.mat("#f3efe6"), sx * 1.19, 0, 0, 0, hw); E.box(0.03, 0.05, 13, E.mat("#8a5a35"), sx * 1.19, 0.95, 0, 0, hw); }
  E.box(2.4, 2.6, 0.12, wallM, 0, 0, -6.5, 0, hw); E.box(2.4, 2.6, 0.12, wallM, 0, 0, 6.5, 0, hw);
  W.endWin = S.window_(hw, 0, 0.9, -6.43, 0, 1.0, 1.3, true);
  W.endWinDay = S.window_(hw, 0, 0.9, -6.42, 0, 1.0, 1.3, false);
  // doors: mine (west, z=0), Dave's (east, z=1.4), others
  W.myDoor = S.door(hw, -1.2, 0, Math.PI / 2, 0, "#6a4a8a", "#07080d"); S.plaque(W.myDoor, "4B");
  W.daveDoor = S.door(hw, 1.2, 1.4, -Math.PI / 2, 0, "#3e6d8c", "#ffcf8a"); S.plaque(W.daveDoor, "4C");
  W.daveDark = W.daveDoor.children[0];
  W.daveView = tex("daveView", 512, 1024, (g, r, w, h) => {
    g.fillStyle = "#c7b38a"; g.fillRect(0, 0, w, h); g.fillStyle = "#bba67c"; for (let x = 0; x < w; x += 48) g.fillRect(x, 0, 18, h * 0.62);
    g.fillStyle = "#9a6a40"; g.fillRect(0, h * 0.62, w, h * 0.38); g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 4; for (let y = h * 0.62; y < h; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = "#cfe2f5"; g.fillRect(290, 180, 170, 210); g.strokeStyle = "#f4f1ea"; g.lineWidth = 12; g.strokeRect(290, 180, 170, 210); g.beginPath(); g.moveTo(375, 180); g.lineTo(375, 390); g.stroke();
    g.fillStyle = "#5a9a4a"; g.fillRect(262, 160, 30, 260); g.fillRect(458, 160, 30, 260);
    g.fillStyle = "#8a5a35"; g.fillRect(90, 600, 300, 26); g.fillRect(110, 626, 16, 180); g.fillRect(354, 626, 16, 180);
    g.fillStyle = "#d9b77a"; g.fillRect(170, 572, 140, 28); g.fillStyle = "#d63a2f"; g.beginPath(); g.ellipse(240, 584, 34, 9, 0, 0, 7); g.fill();
    g.strokeStyle = "#0a090c"; g.lineWidth = 5; g.strokeRect(90, 600, 300, 26); g.strokeRect(170, 572, 140, 28);
  });
  W.ladyDoor = S.door(hw, 1.2, -3.0, -Math.PI / 2, 0, "#8c5a3e", "#2a1d14"); S.plaque(W.ladyDoor, "4A");
  S.plaque(S.door(hw, -1.2, -3.6, Math.PI / 2, 0, "#3e8c6a"), "4D");
  S.plaque(S.door(hw, -1.2, 3.8, Math.PI / 2, 0, "#8c3e4a"), "4F");
  S.plaque(S.door(hw, 1.2, 4.4, -Math.PI / 2, 0, "#5a6a8c"), "4E");
  E.plane(0.7, 0.45, E.mat(P.doormat("HI")), -0.75, 0.006, 0, 0, -Math.PI / 2, hw);
  E.plane(0.7, 0.45, E.mat(P.doormat("HOME")), 0.75, 0.006, 1.4, 0, -Math.PI / 2, hw);
  S.plant(hw, 1.0, 0, -5.9, 1.3); S.plant(hw, -1.0, 0, 6.0, 1.2, "#4a7bd0");
  S.posterOn(hw, -1.19, 1.4, -1.8, Math.PI / 2, "wave", 3, 0.5); S.posterOn(hw, 1.19, 1.4, -1.0, -Math.PI / 2, "game", 4, 0.45);
  // shoes + umbrella by Dave's door, bike by 4D
  E.box(0.12, 0.08, 0.28, E.mat("#2b2b33"), 1.0, 0, 2.15); E.box(0.12, 0.08, 0.28, E.mat("#2b2b33"), 0.86, 0, 2.2);
  E.cyl(0.015, 0.015, 0.9, E.mat("#d63a2f"), 1.1, 0, 0.75).rotation.z = 0.15;
  W.lamps = []; W.lampOn = []; W.lampOff = [];
  for (const z of [-4.5, -1.5, 1.5, 4.5]) {
    W.lampOn.push(E.box(0.5, 0.05, 0.5, E.mat("#fff4d8", { emissive: "#fff1c8", ei: 1 }), 0, 2.55, z, 0, hw));
    W.lampOff.push(E.box(0.5, 0.05, 0.5, E.mat("#d8d0c0"), 0, 2.549, z, 0, hw));
  }
  // ================= MY APARTMENT (x = AX) =================
  const ar = S.room({ x: AX, z: 0, w: 4, d: 4, h: 2.6, floor: P.planks("#9a6a40", 3, 3), wall: P.wallpaper("#9fb6c9", "#8fa6ba", 3, 1.5), ceil: P.plaster("#e9e1d3", 2, 2), walls: ["n", "e", "w", "s"] });
  S.counter(ar, -1.9, -1.69, 2.6, { sinkX: 1.9, cab: "#7fa7a0" });
  S.upperCabs(ar, -1.9, 1.5, -1.83, 2.0);
  S.fridge(ar, 1.3, -1.6, 0);
  W.box1 = S.pizzaBox(ar, -0.9, 0.99, -1.62, 0);
  W.phone = S.phone(ar, -0.25, 1.126, -1.62); W.phone.group.rotation.set(-0.5, 0, 0);
  S.mug(ar, -1.5, 0.99, -1.75, "#4a7bd0");
  W.myInDoor = S.door(ar, 1.99, 0.8, -Math.PI / 2, 0, "#6a4a8a", "#07080d");
  S.posterOn(ar, -1.99, 1.5, 0.6, Math.PI / 2, "game", 5, 0.55);
  S.shelf(ar, -1.88, 1.7, -0.4, Math.PI / 2, 0.9, 9, 6);
  S.table(ar, -0.6, 0.6, 1.0, 0.7, "#8a5a35"); S.chair(ar, -0.6, 1.15, Math.PI, "#e2a03a");
  S.plant(ar, 1.7, 0, 1.7, 1.2); S.rug(ar, 0, 0.6, 2.4, 1.6, "#3f6f8f");
  E.box(0.06, 0.06, 0.03, E.mat("#f4f1ea"), AX + 1.99 - 0.05, 1.2, 1.5).rotation.y = Math.PI / 2; // light switch
  // ================= DAVE'S APARTMENT (x = DX) =================
  const dr = S.room({ x: DX, z: 0, w: 4.4, d: 4.4, h: 2.6, floor: P.planks("#b9814f", 3, 3), wall: P.wallpaper("#c7b38a", "#bba67c", 3, 1.5), ceil: P.plaster("#e9e1d3", 2, 2), walls: ["n", "e", "w"] });
  S.window_(dr, 0.9, 0.9, -2.19, 0, 1.3, 1.3, false); S.curtains(dr, 0.9, 0.7, -2.2, 0, 1.8, 1.8, "#5a9a4a");
  S.table(dr, -0.1, -0.5, 1.1, 0.8, "#8a5a35");
  W.box2 = S.pizzaBox(dr, -0.1, 0.77, -0.5, 0);
  S.mug(dr, 0.35, 0.77, -0.7, "#e45b4b");
  const tipped = S.chair(dr, 1.3, -1.2, -0.6, "#d9534f"); tipped.rotation.set(0, -0.6, Math.PI / 2 * 0.98); tipped.position.y = 0.22;
  S.chair(dr, -0.1, -1.15, 0, "#d9534f");
  const couchM = E.mat(P.fabric("#7a5a8a", "#ffffff", "stripe", 2, 1));
  S.rbox(dr, 0.9, 0.42, 2.0, couchM, -1.7, 0.21, 0.3, 0, 0, 0, 0.08); S.rbox(dr, 0.25, 0.55, 2.0, couchM, -2.05, 0.68, 0.3, 0, 0, 0.1, 0.08);
  S.shelf(dr, 1.6, 1.6, -2.08, 0, 1.0, 9, 3); S.plant(dr, 1.9, 0, -1.8, 1.3); S.rug(dr, -0.1, -0.2, 2.6, 2.0, "#b0473f");
  S.posterOn(dr, 2.19, 1.5, 0.2, -Math.PI / 2, "wave", 7, 0.6);
  E.box(0.25, 0.3, 0.2, E.mat("#2b2b33"), DX - 1.9, 0, -1.9);
};

// ---------------- screens ----------------
const lidText = (g, w, h, dave) => {
  g.fillStyle = "#e9d2a0"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(150,110,60,.35)"; g.lineWidth = 3; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(0, i * 13); g.lineTo(w, i * 13 + 4); g.stroke(); }
  g.fillStyle = "rgba(170,120,60,.35)"; g.beginPath(); g.ellipse(400, 110, 50, 34, 0.3, 0, 7); g.fill();
  const lines = ["DON'T OPEN", "THE DOOR", "AGAIN", "TONIGHT."];
  g.save(); g.translate(w / 2, h / 2 - (dave ? 40 : 0));
  if (!dave) {
    g.rotate(-0.04); g.fillStyle = "#15151c"; g.textAlign = "center"; g.textBaseline = "middle";
    lines.forEach((l, i) => { g.save(); g.translate((i % 2 ? 1 : -1) * 5, (i - 1.5) * 100); g.rotate(((i * 37) % 5 - 2) * 0.012); g.font = "bold 66px 'Comic Relief'"; g.fillText(l, 0, 0); g.restore(); });
    g.lineWidth = 7; g.strokeStyle = "#15151c"; g.beginPath(); g.moveTo(-150, 205); g.quadraticCurveTo(0, 190, 150, 203); g.stroke();
  } else {
    // Dave: tall, shaky blue ballpoint capitals, slanted the other way
    g.rotate(0.07); g.fillStyle = "#1d3fb0"; g.textAlign = "center"; g.textBaseline = "middle";
    ["don't open", "the door", "again", "tonight!!"].forEach((l, i) => { g.save(); g.translate((i % 2 ? -1 : 1) * 12, (i - 1.5) * 84); g.rotate(((i * 53) % 7 - 3) * 0.02); g.font = "italic 70px 'Bitter'"; g.transform(1, 0, -0.25, 1, 0, 0); g.fillText(l, 0, 0); g.restore(); });
    g.restore(); g.save(); g.translate(w / 2, h - 70); g.rotate(-0.06);
    g.strokeStyle = "#1d3fb0"; g.lineWidth = 5; g.strokeRect(-130, -42, 260, 84);
    g.fillStyle = "#1d3fb0"; g.font = "bold 58px 'Bitter'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("FOR: 4B", 0, 4);
  }
  g.restore();
};
const notifCard = (g, y, l1, l2) => {
  g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 20; g.fillStyle = "rgba(245,246,248,.97)"; g.beginPath(); g.roundRect(14, y, 512, 170, 30); g.fill(); g.shadowBlur = 0;
  g.fillStyle = "#d63a2f"; g.beginPath(); g.roundRect(32, y + 40, 84, 84, 18); g.fill(); g.fillStyle = "#fff"; g.font = "700 54px 'Archivo Black'"; g.textAlign = "center"; g.fillText("P", 74, y + 102);
  g.textAlign = "left"; g.fillStyle = "#101318"; g.font = "700 40px 'Fira Sans'"; g.fillText(l1, 134, y + 70); g.fillStyle = "#2a3240"; g.font = "600 38px 'Fira Sans'"; g.fillText(l2, 134, y + 124);
};
const drawLock = (g, w, h, f) => {
  const sc = w / 540; g.save(); g.scale(sc, sc);
  const gr = g.createLinearGradient(0, 0, 0, 1160); gr.addColorStop(0, "#1c2a4a"); gr.addColorStop(1, "#3a1f3a"); g.fillStyle = gr; g.fillRect(0, 0, 540, 1160);
  g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "600 40px 'Fira Sans'"; g.fillText("Sunday, Dec 13", 270, 150);
  g.font = "700 190px 'Fira Sans'"; g.fillText("2:20", 270, 340);
  const k = ease((f - BUZZ) / 8);
  if (f >= BUZZ) notifCard(g, lerp(-200, 430, k), "Hot Pizza  🛵", "Your driver is back.");
  g.restore();
};
const drawMap = (g, w, h, f) => {
  const sc = w / 540; g.save(); g.scale(sc, sc);
  g.fillStyle = "#eef1f4"; g.fillRect(0, 0, 540, 1160);
  g.fillStyle = "#d63a2f"; g.fillRect(0, 0, 540, 150); g.fillStyle = "#fff"; g.font = "700 44px 'Fira Sans'"; g.textAlign = "left"; g.fillText("Hot Pizza", 30, 70); g.font = "600 34px 'Fira Sans'"; g.fillText("Driver nearby", 30, 122);
  // floor plan: hallway vertical, flats left and right
  g.fillStyle = "#d7dde4"; g.fillRect(205, 180, 130, 900);
  const flat = (x, y, lab, me) => { g.fillStyle = me ? "#ffe9a8" : "#ffffff"; g.fillRect(x, y, 175, 220); g.strokeStyle = "#7a8796"; g.lineWidth = 5; g.strokeRect(x, y, 175, 220); g.fillStyle = "#2a3240"; g.font = "700 44px 'Fira Sans'"; g.textAlign = "center"; g.fillText(lab, x + 88, y + 125); if (me) { g.font = "700 30px 'Fira Sans'"; g.fillText("YOU", x + 88, y + 170); } };
  flat(25, 200, "4D", 0); flat(25, 480, "4B", 1); flat(25, 760, "4F", 0); flat(340, 300, "4A", 0); flat(340, 600, "4C", 0); flat(340, 880, "4E", 0);
  const t = smooth((f - 812) / 50);
  const x = lerp(232, 312, t), y = lerp(590, 700, t);
  g.strokeStyle = "rgba(214,58,47,.4)"; g.lineWidth = 8; g.setLineDash([12, 12]); g.beginPath(); g.moveTo(232, 590); g.lineTo(x, y); g.stroke(); g.setLineDash([]);
  const pul = 1 + 0.25 * Math.sin(f * 0.4);
  g.fillStyle = "rgba(214,58,47,.25)"; g.beginPath(); g.arc(x, y, 34 * pul, 0, 7); g.fill();
  g.fillStyle = "#d63a2f"; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 5; g.stroke();
  g.fillStyle = "#101318"; g.font = "700 36px 'Fira Sans'"; g.textAlign = "center"; g.fillText(t > 0.95 ? "Arrived: 4C" : "Driver", 270, 1120);
  g.restore();
};

// ---------------- lights ----------------
const HALL_NIGHT = (flick = 1) => ({ bg: "#05060a", sky: "#8a9ad0", ground: "#2a2030", hemi: 0.42 * flick, amb: 0.2, ambCol: "#7a88c0", sun: { i: 0 },
  points: [{ color: "#dfe6ff", i: 1.7 * flick, pos: [0, 2.4, -1.5], dist: 4.5 }, { color: "#dfe6ff", i: 1.7 * flick, pos: [0, 2.4, 1.5], dist: 4.5 }, { color: "#dfe6ff", i: 1.0, pos: [0, 2.4, -4.5], dist: 4 }, { color: "#dfe6ff", i: 1.0, pos: [0, 2.4, 4.5], dist: 4 }], tint: "#c4cbe6", fog: [5, 13] });
const HALL_DAVE = (k) => { const L = HALL_NIGHT(1); L.points = [...L.points.slice(0, 3), { color: "#ffb86a", i: 2.0 * k, pos: [1.0, 1.6, 1.4], dist: 3 }]; return L; };
const HALL_DAY = { bg: "#b8d4ef", sky: "#ffffff", ground: "#8a6a5a", hemi: 1.05, amb: 0.4, ambCol: "#fff1dc", sun: { i: 0 },
  points: [{ color: "#fff6e0", i: 2.0, pos: [0, 2.4, -1.5], dist: 6 }, { color: "#fff6e0", i: 2.0, pos: [0, 2.4, 1.5], dist: 6 }, { color: "#fff6e0", i: 1.8, pos: [0, 2.0, -5.5], dist: 6 }, { color: "#fff1d0", i: 2.4, pos: [1.6, 1.6, 1.4], dist: 4 }], tint: "#ffffff" };
const APT_NIGHT = (glow = 0) => ({ bg: "#05060a", sky: "#5a6fb0", ground: "#1b1830", hemi: 0.55, amb: 0.22, ambCol: "#6b7fc0", sun: { color: "#9db4ff", i: 0.5, dir: [-1, 0.8, 0.6], at: Ar(0, 0.5, -0.5), size: 3.5 },
  points: [{ color: "#ffe6b0", i: 2.2, pos: Ar(-0.6, 2.2, -1.0), dist: 3.5 }, ...(glow ? [{ color: "#bfe6ff", i: glow, pos: Ar(-0.25, 1.25, -1.35), dist: 1.6 }] : [])], tint: "#c8c8e0" });
const APT_DARK = { bg: "#05060a", sky: "#5a6fb0", ground: "#1b1830", hemi: 0.45, amb: 0.2, ambCol: "#6b7fc0", sun: { color: "#9db4ff", i: 0.4, dir: [-1, 0.8, 0.6], at: Ar(1, 0.5, 0.8), size: 3.5 },
  points: [{ color: "#fff1c8", i: 1.4, pos: Ar(1.95, 0.05, 0.8), dist: 2.2 }], tint: "#b0bcea" };
const DAVE_DAY = { bg: "#b8d4ef", sky: "#ffffff", ground: "#8a6a5a", hemi: 0.95, amb: 0.35, ambCol: "#fff1dc", sun: { color: "#fff1d0", i: 1.5, dir: [0.5, 1, -1.2], at: Dr(0, 0.5, -0.4), size: 4 }, points: [{ color: "#fff6e0", i: 1.2, pos: Dr(0, 2.2, 0.8), dist: 5 }], tint: "#ffffff" };
const NG = { sat: 1.05, gain: [1.0, 1.04, 1.14], lift: [0.01, 0.016, 0.045], vig: 0.42 };
const PG = { sat: 0.85, gain: [1.0, 1.06, 1.08], lift: [0.01, 0.02, 0.03], vig: 0.1 };
const DG = { sat: 1.12, gain: [1.06, 1.02, 0.95], lift: [0.012, 0.008, 0], vig: 0.18 };
const PEEP = [-1.06, 1.62, 0.0];
const PH_C = Ar(-0.25, 1.126 - 0.0775 * Math.cos(0.5), -1.62 + 0.0775 * Math.sin(0.5)), PH_N = [0, Math.sin(0.5), Math.cos(0.5)];
const phoneAt = (d, dx = 0) => [PH_C[0] + dx, PH_C[1] + PH_N[1] * d, PH_C[2] + PH_N[2] * d];

// ---------------- frame ----------------
export const frame = (E, f) => {
  const s = shotAt(f), id = s.id;
  let cam, light = HALL_NIGHT(), dof = { cInf: 0 }, grade = NG, camfx = {}, flash = 0, fade = 0;
  if (id === "open") {
    cam = mv(f, s, { pos: [1.0, 1.52, 3.1], look: [-0.45, 1.3, 0.2], fov: 46 }, { pos: [0.9, 1.5, 2.75], look: [-0.45, 1.3, 0.2], fov: 44 });
    light = HALL_NIGHT(f > 40 && f < 50 && f % 4 < 2 ? 0.55 : 1); dof = { cInf: 4, focus: 2.6 };
  } else if (id === "sweat") {
    cam = mv(f, s, { pos: [-0.95, 1.52, -0.25], look: [0.3, 1.38, 0.9], fov: 42 }, { pos: [-0.85, 1.5, -0.12], look: [0.3, 1.4, 0.9], fov: 40 });
    dof = { cInf: 6, focus: 1.7 };
  } else if (id === "dave") {
    cam = mv(f, s, { pos: [-0.85, 1.5, -0.6], look: [1.0, 1.3, 1.6], fov: 42 }, { pos: [-0.75, 1.5, -0.35], look: [1.0, 1.32, 1.6], fov: 40 });
    light = HALL_DAVE(1); dof = { cInf: 5, focus: 2.5 };
  } else if (id === "lid" || id === "lid2") {
    const B = id === "lid" ? Ar(-0.9, 0.99, -1.62) : Dr(-0.1, 0.77, -0.5);
    const C = [B[0], B[1] + 0.25, B[2] - 0.26];
    const at = (d, up, dy = 0) => [C[0], C[1] + up + dy, C[2] + d];
    if (id === "lid") cam = mv(f, s, { pos: at(1.15, 0.4), look: C, fov: 40 }, { pos: at(0.92, 0.18), look: C, fov: 40 });
    else if (f < ADDR) cam = mv(f, { a: s.a, b: ADDR }, { pos: at(1.15, 0.4), look: C, fov: 40 }, { pos: at(0.95, 0.18), look: C, fov: 40 });
    else { const Cl = [C[0], C[1] - 0.12, C[2] + 0.04]; cam = mv(f, { a: ADDR, b: 1190 }, { pos: at(0.95, 0.18), look: C, fov: 40 }, { pos: [Cl[0], Cl[1] + 0.12, Cl[2] + 0.5], look: Cl, fov: 40, roll: 0.03 }, ease); }
    light = id === "lid" ? APT_NIGHT(0) : DAVE_DAY; grade = id === "lid" ? NG : DG; dof = { cInf: 10, focus: 0.9 };
  } else if (id === "react") {
    cam = mv(f, s, { pos: Ar(0.35, 1.5, 0.95), look: Ar(-0.75, 1.3, -0.95), fov: 42 }, { pos: Ar(0.25, 1.48, 0.7), look: Ar(-0.75, 1.32, -0.95), fov: 40 });
    light = APT_NIGHT(0); dof = { cInf: 6, focus: 2.1 };
  } else if (id === "phone" || id === "map") {
    cam = mv(f, s, { pos: phoneAt(0.172), look: PH_C, fov: 40, roll: 0.025 }, { pos: phoneAt(0.152), look: PH_C, fov: 40, roll: -0.02 }, (x) => x);
    for (const bz of [BUZZ, 548]) if (id === "phone" && f >= bz && f < bz + 20) { const b = Math.sin((f - bz) * 2.2) * 0.004 * (1 - (f - bz) / 20); cam.pos = [cam.pos[0] + b, cam.pos[1], cam.pos[2]]; }
    light = APT_NIGHT(1.6); dof = { cInf: 12, focus: 0.16 };
  } else if (id === "peep" || id === "want" || id === "dave3") {
    cam = { pos: PEEP, look: id === "dave3" ? [1.2, 1.45, 0.55] : [1.2, 1.45, 0.25], fov: 100 };
    light = id === "dave3" ? HALL_DAVE(smooth((f - 895) / 10)) : HALL_NIGHT(); grade = PG;
    let z = 1.0, cx = 0.5, cy = 0.5;
    if (id === "peep") { z = lerp(1.3, 1.45, (f - s.a) / (s.b - s.a)); cy = lerp(0.47, 0.52, (f - s.a) / (s.b - s.a)); }
    if (id === "want") { const u = smooth((f - s.a) / 40); z = lerp(1.45, 1.2, u) + 0.0035 * (f - s.a); cy = lerp(0.52, 0.4, u) + 0.0006 * (f - s.a); }
    if (id === "dave3") { z = lerp(1.1, 1.3, smooth((f - s.a) / 40)); cx = 0.58; cy = 0.53; }
    camfx = { fish: 0.55, zoom: z, cx, cy };
    if (id === "dave3") fade = smooth((f - 926) / 10);
  } else if (id === "still") {
    cam = mv(f, s, { pos: Ar(-1.3, 1.5, 1.75), look: Ar(1.6, 1.1, 0.5), fov: 46 }, { pos: Ar(-1.1, 1.48, 1.65), look: Ar(1.6, 1.12, 0.5), fov: 44 });
    light = APT_DARK; dof = { cInf: 4, focus: 3.1 };
  } else if (id === "morning") {
    cam = mv(f, s, { pos: [-0.85, 1.55, 4.6], look: [0.8, 1.2, 1.0], fov: 44 }, { pos: [-0.75, 1.52, 4.1], look: [0.8, 1.22, 1.0], fov: 42 });
    light = HALL_DAY; grade = DG; dof = { cInf: 4, focus: 3.3 };
  } else if (id === "table") {
    cam = mv(f, s, { pos: Dr(-0.2, 1.65, 2.6), look: Dr(-0.1, 0.8, -0.5), fov: 44 }, { pos: Dr(-0.15, 1.45, 1.45), look: Dr(-0.1, 0.82, -0.5), fov: 40 });
    light = DAVE_DAY; grade = DG; dof = { cInf: 5, focus: 2.4 };
  } else {
    cam = mv(f, s, { pos: [0.05, 1.5, 3.4], look: [0.1, 1.3, -2.0], fov: 40 }, { pos: [0.05, 1.5, 3.0], look: [0.05, 1.3, -2.0], fov: 38 });
    light = HALL_DAY; grade = DG; dof = { cInf: 3.5, focus: 2.3 };
  }
  for (const t0 of [457, 936]) if (f >= t0 && f < t0 + 6) flash = 1 - (f - t0) / 6;
  const kk = kick(f, KICKS);
  if (kk) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; cam.pos[1] += kk * 0.02; cam.look[1] += kk * 0.02; cam.roll = (cam.roll ?? 0) + kk * 0.012; }
  return { cam, light, dof, grade, camfx, flash, fade, shot: id };
};

// ---------------- place ----------------
export const place = (E, f, st) => {
  const id = st.shot;
  const day = ["morning", "sub", "table", "lid2"].includes(id);
  W.endWin.visible = !day; W.endWinDay.visible = day;
  W.lampOn.forEach((m) => (m.visible = !day)); W.lampOff.forEach((m) => (m.visible = day));
  W.myDoor.children[4].rotation.y = id === "open" || id === "sweat" || id === "dave" ? 1.35 : 0;
  let dOpen = 0;
  if (id === "dave") dOpen = 1.3;
  if (id === "dave3") dOpen = 1.25 * smooth((f - 893) / 14);
  if (id === "morning") dOpen = -1.35;
  if (id === "sub") dOpen = -0.5;
  W.daveDoor.children[4].rotation.y = dOpen;
  const lit = day ? 0.85 : id === "dave" || id === "dave3" ? 0.45 : 0.0;
  W.daveDark.material = E.mat(W.daveView, { emissive: "#ffffff", emap: W.daveView, ei: lit, tint: day ? "#ffffff" : "#c88a5a" });
  W.myInDoor.children[4].rotation.y = 0;
  W.box1.lid.rotation.x = -(id === "lid" ? 1.85 * ease((f - 134) / 14) : id === "react" ? 1.85 : 0);
  W.box1.inner.set("mine", (g, w, h) => lidText(g, w, h, false));
  W.box1.group.visible = !["still"].includes(id);
  W.box2.lid.rotation.x = -(id === "lid2" ? 1.85 * ease((f - 1074) / 14) : 0);
  W.box2.inner.set("dave", (g, w, h) => lidText(g, w, h, true));
  if (id === "map") W.phone.screen.set("map" + f, (g, w, h) => drawMap(g, w, h, f));
  else W.phone.screen.set("lock" + Math.min(Math.max(f - BUZZ, -1), 9), (g, w, h) => drawLock(g, w, h, f));

  const me = { outfit: "pajamas", seed: 3 };
  const del = { outfit: "delivery", seed: 11 };
  const dave = { outfit: "dave", seed: 17 };
  const bl = (sd) => blinkAt(f, sd);
  const O = E.overlay;
  // ---- hallway, night ----
  if (id === "open" || id === "sweat" || id === "dave") {
    const wake = id === "open" ? (f < 60 ? "neutral" : "nervous") : id === "dave" ? "nervous" : "nervous";
    person({ ...me, expr: wake, pose: id === "dave" ? "shrug" : "hang", blink: bl(3), x: id === "open" ? -0.97 : -0.92, y: 0, z: id === "open" ? -0.12 : 0.0, h: 1.76, look: id === "dave" ? 1 : 0 });
    if (id !== "dave") person({ ...del, expr: id === "sweat" && f >= 320 ? "pained" : "nervous", pose: "boxOut", held: "pizza", blink: bl(11), shake: id === "sweat" ? f : 0, x: id === "sweat" ? 0.3 : 0.05, y: 0, z: id === "sweat" ? 0.9 : 0.62, h: 1.8, look: -1 });
    if (id === "sweat") {
      for (let i = 0; i < 3; i++) { const t = ((f - 266 + i * 11) % 30) / 30; E.card({ key: "drop", cw: 60, ch: 90, h: 0.05, x: 0.3 + (i - 1) * 0.11, y: 1.66 - t * 0.12, z: 0.95, shadow: false, opacity: 1 - t, draw: (g) => { g.fillStyle = "#9fd4ff"; g.strokeStyle = "#0a090c"; g.lineWidth = 5; g.beginPath(); g.moveTo(30, 6); g.quadraticCurveTo(56, 56, 30, 84); g.quadraticCurveTo(4, 56, 30, 6); g.fill(); g.stroke(); } }); }
    }
    if (id === "dave") { const lg = f < 412; person({ ...dave, expr: lg ? "laugh" : "grin", pose: "mugHold", held: "mug", blink: lg ? 0 : bl(17), x: 0.95, y: 0, z: 1.4, h: 1.8, headTilt: lg ? 0.06 * Math.sin(f * 0.8) : 0 }); }
  }
  // ---- my apartment ----
  if (id === "react") { const sh = f >= 226; person({ ...me, expr: sh ? "shock" : "nervous", pose: sh ? "cheeks" : "hang", blink: sh ? 0 : bl(3), shake: sh ? f : 0, x: AX - 0.75, y: 0, z: -0.95, h: 1.76 }); }
  if (id === "still") person({ ...me, expr: "nervous", pose: "mouth", blink: bl(3), shake: f, x: AX + 1.72, y: 0, z: 0.8, h: 1.76, lit: 0.95 });
  // ---- peephole ----
  if (id === "peep" || id === "want") {
    const lean = id === "want" ? smooth((f - LEAN) / 40) : 0, smile = f >= SMILE;
    person({ ...del, expr: smile ? "grin" : "nervous", pose: "boxOut", held: "pizza", blink: smile ? 0 : bl(11), x: lerp(0.15, -0.3, lean), y: 0, z: lerp(0.05, 0.0, lean), h: 1.8, headTilt: smile ? 0.06 + (id === "want" ? 0.05 * Math.sin((f - LEAN) * 0.12) : 0) : 0 });
  }
  if (id === "dave3") {
    person({ ...del, expr: "grin", pose: "boxOut", held: "pizza", blink: 0, x: 0.7, y: 0, z: 0.72, h: 1.8 });
    if (f >= 899) person({ ...dave, expr: f < 912 ? "dazed" : "neutral", pose: "hang", blink: bl(17), x: 1.02, y: 0, z: 1.42, h: 1.8, lit: 1.1 });
  }
  // ---- morning ----
  if (id === "morning") {
    person({ ...me, outfit: "meHoodie", expr: "nervous", pose: "hang", blink: bl(3), x: 0.15, y: 0, z: 1.9, h: 1.76, look: 1 });
    person({ outfit: "carrier", seed: 21, expr: "neutral", pose: "hang", blink: bl(21), x: -0.5, y: 0, z: lerp(-5.0, -3.4, (f - 936) / 76), h: 1.78, mode: "stroll", phase: ((f - 936) / 30 * 0.9) % 1 });
  }
  if (id === "sub") {
    const sh = f >= 1193;
    person({ ...me, outfit: "meHoodie", expr: sh ? "shock" : "nervous", pose: sh ? "cheeks" : "hang", blink: sh ? 0 : bl(3), shake: sh ? f : 0, x: 0.32, y: 0, z: 0.75, h: 1.76, look: -1 });
    const show = smooth((f - 1200) / 16);
    if (show > 0.02) person({ ...del, expr: "grin", pose: "boxOut", held: "pizza", blink: 0, x: -0.3, y: 0, z: -4.6, h: 1.8, opacity: show });
  }
  // ---- overlay ----
  if (["peep", "want", "dave3"].includes(id)) {
    O.save(); O.fillStyle = "#000"; O.beginPath(); O.rect(0, 0, 1080, 1920); O.arc(540, 900, 520, 0, Math.PI * 2, true); O.fill("evenodd");
    const g = O.createRadialGradient(540, 900, 380, 540, 900, 522); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.85)"); O.fillStyle = g; O.beginPath(); O.arc(540, 900, 522, 0, 7); O.fill();
    O.strokeStyle = "rgba(200,200,190,.25)"; O.lineWidth = 6; O.beginPath(); O.arc(540, 900, 516, 0, 7); O.stroke(); O.restore();
  }
  if (id === "open" && f < 95) {
    const a = (f > 85 ? 1 - (f - 85) / 10 : 1);
    O.save(); O.globalAlpha = a; O.fillStyle = "rgba(0,0,0,.55)"; O.beginPath(); O.roundRect(300, 250, 480, 150, 30); O.fill();
    O.fillStyle = "#ff4a3d"; O.font = "700 110px 'DejaVu Sans Mono'"; O.textAlign = "center"; O.textBaseline = "middle"; O.shadowColor = "#ff2a1d"; O.shadowBlur = 20; O.fillText("2:13", 520, 330); O.font = "700 40px 'Fira Sans'"; O.fillText("AM", 700, 300); O.restore();
  }
  const cap = captionsAt(PH, Math.max(f / 30, 0.16));
  const subOn = f >= 1229;
  const peep = ["peep", "want", "dave3"].includes(id);
  if (cap) drawCaption(O, cap, subOn ? 1400 : peep ? 1560 : id === "lid" || id === "lid2" ? 1720 : id === "phone" || id === "map" ? 1800 : 1380);
  if (subOn) subscribeBar(O, f - 1229, 1269 - 1229, 1640);
};
