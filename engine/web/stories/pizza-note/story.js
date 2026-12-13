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
  { id: "knock", a: 0, b: 88 },
  { id: "open", a: 88, b: 176 },
  { id: "sweat", a: 176, b: 268 },
  { id: "dave", a: 268, b: 352 },
  { id: "lid", a: 352, b: 466 },
  { id: "react", a: 466, b: 513 },
  { id: "phone", a: 513, b: 543 },
  { id: "door", a: 543, b: 578 },
  { id: "peep", a: 578, b: 698 },
  { id: "want", a: 698, b: 780 },
  { id: "still", a: 780, b: 820 },
  { id: "dave2", a: 820, b: 887 },
  { id: "dave3", a: 887, b: 932 },
  { id: "morning", a: 932, b: 1010 },
  { id: "table", a: 1010, b: 1090 },
  { id: "lid2", a: 1090, b: 1167 },
  { id: "sub", a: 1167, b: TOTAL },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const KNOCK1 = [14, 22, 30, 58, 66, 74], KNOCK2 = [548, 556, 564], KNOCK3 = [846, 854, 862];
const KICKS = [470, ...KNOCK2, 890, 1126];
const SMILE = 652, LEAN = 700;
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
  const tipped = S.chair(dr, 0.75, 0.1, -0.6, "#d9534f"); tipped.rotation.set(0, -0.6, Math.PI / 2 * 0.98); tipped.position.y = 0.22;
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
  g.fillStyle = "rgba(170,120,60,.35)"; g.beginPath(); g.ellipse(390, 400, 60, 40, 0.3, 0, 7); g.fill(); // grease spot
  const lines = ["DON'T OPEN", "THE DOOR", "AGAIN", "TONIGHT."];
  g.save(); g.translate(w / 2, h / 2 + 10); g.rotate(dave ? 0.09 : -0.05);
  g.fillStyle = dave ? "#b3171d" : "#15151c"; g.textAlign = "center"; g.textBaseline = "middle";
  lines.forEach((l, i) => { g.save(); g.translate((i % 2 ? 1 : -1) * (dave ? 14 : 6), (i - 1.5) * 108); g.rotate(((i * 37) % 5 - 2) * (dave ? 0.03 : 0.012)); g.font = `bold ${dave ? 84 : 80}px 'Comic Relief'`; g.scale(dave ? 1.08 : 1, dave ? 0.92 : 1); g.fillText(l, 0, 0); g.restore(); });
  g.lineWidth = 7; g.strokeStyle = g.fillStyle; g.beginPath(); g.moveTo(-170, 230); g.quadraticCurveTo(0, dave ? 250 : 215, 170, 228); g.stroke();
  g.restore();
};
const drawLock = (g, w, h, f) => {
  const sc = w / 540; g.save(); g.scale(sc, sc);
  const gr = g.createLinearGradient(0, 0, 0, 1160); gr.addColorStop(0, "#1c2a4a"); gr.addColorStop(1, "#3a1f3a"); g.fillStyle = gr; g.fillRect(0, 0, 540, 1160);
  g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "600 30px 'Fira Sans'"; g.fillText("Sunday, December 13", 270, 170);
  g.font = "700 170px 'Fira Sans'"; g.fillText("2:20", 270, 340);
  g.fillStyle = "rgba(245,246,248,.95)"; const y = 470; g.beginPath(); g.roundRect(26, y, 488, 130, 28); g.fill();
  g.fillStyle = "#d63a2f"; g.beginPath(); g.roundRect(46, y + 32, 64, 64, 14); g.fill(); g.fillStyle = "#fff"; g.font = "700 40px 'Archivo Black'"; g.fillText("P", 78, y + 79);
  g.textAlign = "left"; g.fillStyle = "#101318"; g.font = "700 28px 'Fira Sans'"; g.fillText("Hot Pizza", 128, y + 54); g.fillStyle = "#3a4250"; g.font = "500 26px 'Fira Sans'"; g.fillText("Your driver is back at your door", 128, y + 94);
  g.restore();
};

// ---------------- lights ----------------
const HALL_NIGHT = (flick = 1) => ({ bg: "#05060a", sky: "#c8d0b0", ground: "#3a2a2a", hemi: 0.45 * flick, amb: 0.2, ambCol: "#b8c0a0", sun: { i: 0 },
  points: [{ color: "#fff1c8", i: 2.3 * flick, pos: [0, 2.4, -1.5], dist: 5 }, { color: "#fff1c8", i: 2.3 * flick, pos: [0, 2.4, 1.5], dist: 5 }, { color: "#fff1c8", i: 1.6, pos: [0, 2.4, -4.5], dist: 5 }, { color: "#fff1c8", i: 1.6, pos: [0, 2.4, 4.5], dist: 5 }], tint: "#e8e2cc", fog: [6, 14] });
const HALL_DAVE = (k) => { const L = HALL_NIGHT(1); L.points = [...L.points.slice(0, 3), { color: "#ffb86a", i: 3.2 * k, pos: [1.0, 1.6, 1.4], dist: 3.5 }]; return L; };
const HALL_DAY = { bg: "#b8d4ef", sky: "#ffffff", ground: "#8a6a5a", hemi: 0.95, amb: 0.35, ambCol: "#fff1dc", sun: { i: 0 },
  points: [{ color: "#fff6e0", i: 2.0, pos: [0, 2.4, -1.5], dist: 6 }, { color: "#fff6e0", i: 2.0, pos: [0, 2.4, 1.5], dist: 6 }, { color: "#fff6e0", i: 1.8, pos: [0, 2.0, -5.5], dist: 6 }, { color: "#fff1d0", i: 2.2, pos: [1.6, 1.6, 1.4], dist: 4 }], tint: "#ffffff" };
const APT_NIGHT = (glow = 0) => ({ bg: "#05060a", sky: "#5a6fb0", ground: "#1b1830", hemi: 0.55, amb: 0.22, ambCol: "#6b7fc0", sun: { color: "#9db4ff", i: 0.5, dir: [-1, 0.8, 0.6], at: Ar(0, 0.5, -0.5), size: 3.5 },
  points: [{ color: "#ffe6b0", i: 2.2, pos: Ar(-0.6, 2.2, -1.0), dist: 3.5 }, ...(glow ? [{ color: "#bfe6ff", i: glow, pos: Ar(-0.25, 1.25, -1.35), dist: 1.6 }] : [])], tint: "#c8c8e0" });
const APT_DARK = { bg: "#05060a", sky: "#5a6fb0", ground: "#1b1830", hemi: 0.4, amb: 0.18, ambCol: "#6b7fc0", sun: { color: "#9db4ff", i: 0.35, dir: [-1, 0.8, 0.6], at: Ar(1, 0.5, 0.8), size: 3.5 },
  points: [{ color: "#fff1c8", i: 1.4, pos: Ar(1.95, 0.05, 0.8), dist: 2.2 }], tint: "#a9b8ea" };
const DAVE_DAY = { bg: "#b8d4ef", sky: "#ffffff", ground: "#8a6a5a", hemi: 0.95, amb: 0.35, ambCol: "#fff1dc", sun: { color: "#fff1d0", i: 1.5, dir: [0.5, 1, -1.2], at: Dr(0, 0.5, -0.4), size: 4 }, points: [{ color: "#fff6e0", i: 1.2, pos: Dr(0, 2.2, 0.8), dist: 5 }], tint: "#ffffff" };
const NG = { sat: 1.1, gain: [1.06, 1.06, 1.1], lift: [0.012, 0.016, 0.035], vig: 0.38 };
const PG = { sat: 0.85, gain: [1.0, 1.08, 0.98], lift: [0.01, 0.02, 0.01], vig: 0.1 };
const DG = { sat: 1.1, gain: [1.04, 1.0, 0.96], lift: [0.01, 0.008, 0], vig: 0.22 };
const PEEP = [-1.06, 1.62, 0.0];

// ---------------- frame ----------------
export const frame = (E, f) => {
  const s = shotAt(f), id = s.id;
  let cam, light = HALL_NIGHT(), dof = { cInf: 0 }, grade = NG, camfx = {}, flash = 0, fade = 0;
  const flick = f > 30 && f < 40 && f % 4 < 2 ? 0.55 : 1;
  if (id === "knock") {
    cam = mv(f, s, { pos: [0.75, 1.55, 3.4], look: [-0.75, 1.3, 0.1], fov: 42 }, { pos: [0.6, 1.5, 2.7], look: [-0.75, 1.3, 0.1], fov: 40 });
    light = HALL_NIGHT(flick); dof = { cInf: 5, focus: 2.9 };
  } else if (id === "open") {
    cam = mv(f, s, { pos: [0.85, 1.5, 2.3], look: [-0.7, 1.35, 0.15], fov: 42 }, { pos: [0.75, 1.48, 2.0], look: [-0.7, 1.35, 0.15], fov: 40 });
    dof = { cInf: 4, focus: 2.1 };
  } else if (id === "sweat") {
    cam = mv(f, s, { pos: [-0.95, 1.52, -0.1], look: [0.3, 1.38, 0.9], fov: 40 }, { pos: [-0.85, 1.5, 0.0], look: [0.3, 1.4, 0.9], fov: 38 });
    dof = { cInf: 6, focus: 1.55 };
  } else if (id === "dave") {
    cam = mv(f, s, { pos: [-0.85, 1.5, -0.6], look: [1.0, 1.3, 1.6], fov: 42 }, { pos: [-0.75, 1.5, -0.35], look: [1.0, 1.32, 1.6], fov: 40 });
    light = HALL_DAVE(1); dof = { cInf: 5, focus: 2.5 };
  } else if (id === "lid" || id === "lid2") {
    const B = id === "lid" ? Ar(-0.9, 0.99, -1.62) : Dr(-0.1, 0.77, -0.5);
    const C = [B[0], B[1] + 0.25, B[2] - 0.26];
    const at = (d, up) => [C[0], C[1] + up, C[2] + d];
    const late = id === "lid2" && f >= 1122;
    if (!late) cam = mv(f, s, { pos: at(1.05, 0.38), look: C, fov: 40 }, { pos: at(0.8, 0.14), look: C, fov: 40 });
    else cam = mv(f, { a: 1122, b: s.b }, { pos: at(0.78, 0.12), look: C, fov: 40, roll: 0 }, { pos: at(0.62, 0.08), look: C, fov: 40, roll: 0.04 });
    light = id === "lid" ? APT_NIGHT(0) : DAVE_DAY; grade = id === "lid" ? NG : DG; dof = { cInf: 10, focus: 0.7 };
  } else if (id === "react") {
    cam = mv(f, s, { pos: Ar(0.2, 1.5, 0.75), look: Ar(-0.75, 1.32, -0.95), fov: 40 }, { pos: Ar(0.1, 1.48, 0.45), look: Ar(-0.75, 1.36, -0.95), fov: 38 });
    light = APT_NIGHT(0); dof = { cInf: 6, focus: 1.85 };
  } else if (id === "phone") {
    const C = Ar(-0.25, 1.126 - 0.0775 * Math.cos(0.5), -1.62 + 0.0775 * Math.sin(0.5)), N = [0, Math.sin(0.5), Math.cos(0.5)];
    const at = (d) => [C[0], C[1] + N[1] * d, C[2] + N[2] * d];
    cam = mv(f, s, { pos: at(0.34), look: C, fov: 40, roll: 0.03 }, { pos: at(0.28), look: C, fov: 40, roll: -0.02 });
    light = APT_NIGHT(1.6); dof = { cInf: 12, focus: 0.31 };
  } else if (id === "door") {
    cam = mv(f, s, { pos: Ar(-0.75, 1.45, -0.7), look: Ar(1.95, 1.15, 0.8), fov: 42 }, { pos: Ar(-0.6, 1.45, -0.6), look: Ar(1.95, 1.15, 0.8), fov: 40 });
    light = APT_DARK; dof = { cInf: 5, focus: 2.3 };
  } else if (id === "peep" || id === "want" || id === "dave2" || id === "dave3") {
    cam = { pos: PEEP, look: id === "dave2" || id === "dave3" ? [1.2, 1.45, 0.55] : [1.2, 1.45, 0.25], fov: 100 };
    light = id === "dave3" ? HALL_DAVE(smooth((f - 890) / 10)) : HALL_NIGHT(); grade = PG;
    let z = 1.0, cx = 0.5, cy = 0.5;
    if (id === "peep") { z = lerp(1.0, 1.25, smooth((f - s.a) / (s.b - s.a))); cy = lerp(0.5, 0.56, smooth((f - s.a) / (s.b - s.a))); }
    if (id === "want") { const u = smooth((f - s.a) / 40); z = lerp(1.25, 1.15, u) + 0.0035 * (f - s.a); cy = lerp(0.56, 0.4, u) + 0.0006 * (f - s.a); }
    if (id === "dave2") { z = lerp(1.0, 1.1, (f - s.a) / (s.b - s.a)); cx = lerp(0.5, 0.56, smooth((f - s.a) / 40)); }
    if (id === "dave3") { z = lerp(1.1, 1.3, smooth((f - s.a) / 40)); cx = 0.58; cy = 0.53; }
    camfx = { fish: 0.55, zoom: z, cx, cy };
    if (id === "dave3") fade = smooth((f - 922) / 10);
  } else if (id === "still") {
    cam = mv(f, s, { pos: Ar(0.15, 1.45, 0.95), look: Ar(1.8, 1.3, 0.8), fov: 40 }, { pos: Ar(0.3, 1.45, 0.9), look: Ar(1.8, 1.32, 0.8), fov: 38 });
    light = APT_DARK; dof = { cInf: 6, focus: 1.6 };
  } else if (id === "morning") {
    cam = mv(f, s, { pos: [-0.85, 1.55, -1.9], look: [0.7, 1.25, 1.9], fov: 44 }, { pos: [-0.75, 1.52, -1.5], look: [0.7, 1.25, 1.9], fov: 42 });
    light = HALL_DAY; grade = DG; dof = { cInf: 4, focus: 3.2 };
  } else if (id === "table") {
    cam = mv(f, s, { pos: Dr(-0.2, 1.65, 2.6), look: Dr(-0.1, 0.8, -0.5), fov: 44 }, { pos: Dr(-0.15, 1.45, 1.45), look: Dr(-0.1, 0.82, -0.5), fov: 40 });
    light = DAVE_DAY; grade = DG; dof = { cInf: 5, focus: 2.4 };
  } else {
    cam = mv(f, s, { pos: [0.05, 1.5, 3.4], look: [0.1, 1.3, -2.0], fov: 40 }, { pos: [0.05, 1.5, 3.0], look: [0.05, 1.3, -2.0], fov: 38 });
    light = HALL_DAY; grade = DG; dof = { cInf: 3.5, focus: 2.1 };
  }
  for (const t0 of [513, 932]) if (f >= t0 && f < t0 + 6) flash = 1 - (f - t0) / 6;
  const kk = kick(f, KICKS) + 0.4 * kick(f, KNOCK1.filter(() => id === "knock"));
  if (kk) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; cam.pos[1] += kk * 0.025; cam.look[1] += kk * 0.025; cam.roll = (cam.roll ?? 0) + kk * 0.012; }
  return { cam, light, dof, grade, camfx, flash, fade, shot: id };
};

// ---------------- place ----------------
const knockPose = (f, ks) => ks.some((k) => f >= k - 3 && f < k + 2) ? (ks.some((k) => f >= k - 1 && f < k + 2) ? "knock2" : "knock") : null;
export const place = (E, f, st) => {
  const id = st.shot;
  const day = ["morning", "sub", "table", "lid2"].includes(id);
  W.endWin.visible = !day; W.endWinDay.visible = day;
  W.lampOn.forEach((m) => (m.visible = !day)); W.lampOff.forEach((m) => (m.visible = day));
  // doors
  const myOpen = id === "open" || id === "sweat" || id === "dave" ? 1.35 : 0;
  W.myDoor.children[4].rotation.y = myOpen;
  let dOpen = 0;
  if (id === "dave") dOpen = 1.3;
  if (id === "dave3") dOpen = 1.25 * smooth((f - 888) / 14);
  if (["morning", "sub"].includes(id)) dOpen = 1.5;
  W.daveDoor.children[4].rotation.y = dOpen;
  W.daveDark.material = E.mat(day ? "#bfb39c" : "#6a4a2a", { emissive: day ? "#d8ccb0" : "#d0904a", ei: day ? 0.45 : (id === "dave" || id === "dave3" ? 0.6 : 0.0) });
  W.myInDoor.children[4].rotation.y = 0;
  // pizza boxes
  const lid1 = id === "lid" ? 1.85 * ease((f - 354) / 14) : id === "react" || id === "phone" ? 1.85 : 0;
  W.box1.lid.rotation.x = -lid1;
  W.box1.inner.set("mine", (g, w, h) => lidText(g, w, h, false));
  W.box1.group.visible = !["door", "still"].includes(id);
  const lid2 = id === "lid2" ? 1.85 * ease((f - 1092) / 14) : 0;
  W.box2.lid.rotation.x = -lid2;
  W.box2.inner.set("dave", (g, w, h) => lidText(g, w, h, true));
  W.phone.screen.set("lock", (g, w, h) => drawLock(g, w, h, f));

  const me = { outfit: "pajamas", seed: 3 };
  const del = { outfit: "delivery", seed: 11 };
  const dave = { outfit: "dave", seed: 17 };
  const bl = (sd) => blinkAt(f, sd);
  const O = E.overlay;
  // ---- hallway, night ----
  if (id === "knock") {
    const kp = knockPose(f, KNOCK1);
    person({ ...del, expr: "nervous", pose: kp ?? "boxOut", held: kp ? null : "pizza", blink: bl(11), x: -0.55, y: 0, z: 0.55, h: 1.8, look: -1 });
  }
  if (id === "open" || id === "sweat" || id === "dave") {
    const wake = id === "open" ? f < 120 ? "dazed" : "neutral" : id === "dave" ? "nervous" : "dazed";
    person({ ...me, expr: wake, pose: id === "dave" ? "shrug" : "hang", blink: id === "open" && f < 100 ? 0.6 : bl(3), x: -1.0, y: 0, z: 0.0, h: 1.76, look: id === "dave" ? 1 : 0 });
    const sweatExpr = id === "sweat" ? (f < 232 ? "nervous" : "pained") : "nervous";
    if (id !== "dave") person({ ...del, expr: sweatExpr, pose: "boxOut", held: "pizza", blink: bl(11), shake: id === "sweat" ? f : 0, x: id === "sweat" ? 0.3 : -0.1, y: 0, z: id === "sweat" ? 0.9 : 0.45, h: 1.8, look: id === "dave" ? 1 : -1 });
    if (id === "sweat") {
      for (let i = 0; i < 3; i++) { const t = ((f - 176 + i * 11) % 30) / 30; E.card({ key: "drop", cw: 60, ch: 90, h: 0.05, x: 0.3 + (i - 1) * 0.11, y: 1.66 - t * 0.12, z: 0.95, shadow: false, opacity: 1 - t, draw: (g) => { g.fillStyle = "#9fd4ff"; g.strokeStyle = "#0a090c"; g.lineWidth = 5; g.beginPath(); g.moveTo(30, 6); g.quadraticCurveTo(56, 56, 30, 84); g.quadraticCurveTo(4, 56, 30, 6); g.fill(); g.stroke(); } }); }
    }
    if (id === "dave") {
      const lg = f < 320;
      person({ ...dave, expr: lg ? "laugh" : "grin", pose: "mugHold", held: "mug", blink: lg ? 0 : bl(17), x: 0.95, y: 0, z: 1.4, h: 1.8, headTilt: lg ? 0.06 * Math.sin(f * 0.8) : 0 });
    }
  }
  // ---- my apartment ----
  if (id === "react") {
    const sh = f >= 469;
    person({ ...me, expr: sh ? "shock" : "nervous", pose: sh ? "cheeks" : "hang", blink: sh ? 0 : bl(3), shake: sh ? f : 0, x: AX - 0.75, y: 0, z: -0.95, h: 1.76 });
  }
  if (id === "door") {
    person({ ...me, expr: f < 548 ? "nervous" : "shock", pose: "phone", held: "phone", glow: true, blink: f < 548 ? bl(3) : 0, look: 1, x: AX + 1.05, y: 0, z: -0.05, h: 1.76, lit: 0.95 });
  }
  if (id === "still") {
    person({ ...me, expr: "nervous", pose: "mouth", blink: bl(3), shake: f, x: AX + 1.72, y: 0, z: 0.8, h: 1.76, lit: 0.9 });
  }
  // ---- peephole ----
  if (id === "peep" || id === "want") {
    const lean = id === "want" ? smooth((f - LEAN) / 40) : 0;
    const smile = f >= SMILE;
    person({ ...del, expr: smile ? "grin" : "nervous", pose: "boxOut", held: "pizza", blink: smile ? 0 : bl(11), x: lerp(0.15, -0.3, lean), y: 0, z: lerp(0.05, 0.0, lean), h: 1.8, headTilt: smile ? 0.06 + (id === "want" ? 0.05 * Math.sin((f - LEAN) * 0.12) : 0) : 0 });
  }
  if (id === "dave2") {
    const walk = smooth((f - 822) / 22);
    const kp = knockPose(f, KNOCK3);
    person({ ...del, expr: "grin", pose: kp ?? "boxOut", held: kp ? null : "pizza", blink: 0, x: lerp(0.15, 0.7, walk), y: 0, z: lerp(0.05, 0.72, walk), h: 1.8, mode: walk > 0.02 && walk < 0.98 ? "stroll" : "stand", phase: ((f - 822) / 30 * 1.2) % 1 });
  }
  if (id === "dave3") {
    person({ ...del, expr: "grin", pose: "boxOut", held: "pizza", blink: 0, x: 0.7, y: 0, z: 0.72, h: 1.8 });
    if (f >= 894) person({ ...dave, expr: f < 908 ? "dazed" : "neutral", pose: "hang", blink: bl(17), x: 1.02, y: 0, z: 1.42, h: 1.8, lit: 1.1 });
  }
  // ---- morning ----
  if (id === "morning") {
    person({ ...me, outfit: "meHoodie", expr: "nervous", pose: "hang", blink: bl(3), x: 0.55, y: 0, z: 1.0, h: 1.76, look: 1 });
    person({ outfit: "lady", seed: 23, expr: "nervous", pose: "mugHold", held: "mug", blink: bl(23), x: 0.9, y: 0, z: 4.1, h: 1.62 });
    person({ outfit: "carrier", seed: 21, expr: "neutral", pose: "hang", blink: bl(21), x: -0.45, y: 0, z: lerp(5.6, 3.8, (f - 932) / 78), h: 1.78, mode: "stroll", phase: ((f - 932) / 30 * 0.9) % 1 });
  }
  if (id === "sub") {
    const sh = f >= 1180;
    person({ ...me, outfit: "meHoodie", expr: sh ? "shock" : "nervous", pose: sh ? "cheeks" : "hang", blink: sh ? 0 : bl(3), shake: sh ? f : 0, x: 0.32, y: 0, z: 0.75, h: 1.76, look: -1 });
    const show = smooth((f - 1172) / 16);
    if (show > 0.02) person({ ...del, expr: "grin", pose: "boxOut", held: "pizza", blink: 0, x: -0.3, y: 0, z: -4.6, h: 1.8, opacity: show });
  }
  // ---- overlay ----
  if (["peep", "want", "dave2", "dave3"].includes(id)) {
    O.save(); O.fillStyle = "#000"; O.beginPath(); O.rect(0, 0, 1080, 1920); O.arc(540, 900, 520, 0, Math.PI * 2, true); O.fill("evenodd");
    const g = O.createRadialGradient(540, 900, 380, 540, 900, 522); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.85)"); O.fillStyle = g; O.beginPath(); O.arc(540, 900, 522, 0, 7); O.fill();
    O.strokeStyle = "rgba(200,200,190,.25)"; O.lineWidth = 6; O.beginPath(); O.arc(540, 900, 516, 0, 7); O.stroke(); O.restore();
  }
  if (id === "knock" && f < 70) {
    const a = Math.min(1, f / 6) * (f > 60 ? 1 - (f - 60) / 10 : 1);
    O.save(); O.globalAlpha = a; O.fillStyle = "rgba(0,0,0,.55)"; O.beginPath(); O.roundRect(300, 250, 480, 150, 30); O.fill();
    O.fillStyle = "#ff4a3d"; O.font = "700 110px 'DejaVu Sans Mono'"; O.textAlign = "center"; O.textBaseline = "middle"; O.shadowColor = "#ff2a1d"; O.shadowBlur = 20; O.fillText("2:13", 520, 330); O.font = "700 40px 'Fira Sans'"; O.fillText("AM", 700, 300); O.restore();
  }
  const cap = captionsAt(PH, f / 30);
  const subOn = f >= 1178;
  const peep = ["peep", "want", "dave2", "dave3"].includes(id);
  if (cap) drawCaption(O, cap, subOn ? 1400 : peep ? 1560 : id === "lid" || id === "lid2" || id === "phone" ? 1700 : 1380);
  if (subOn) subscribeBar(O, f - 1178, 1218 - 1178, 1640);
};
