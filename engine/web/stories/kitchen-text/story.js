// "The Text From My Own Number" — original first-person suspense short.
// Voice: Kokoro am_michael x1.12 (work/phrases.json). 30 fps. Picture is timed to the phrase table below.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt } from "../../people.js";
import { tex } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
const T = (s) => Math.round(s * 30);

// ---------------- shots ----------------
const SH = [
  { id: "clock", a: 0, b: 58 },
  { id: "wake", a: 58, b: 137 },
  { id: "scr1", a: 137, b: 190 },
  { id: "laugh", a: 190, b: 258 },
  { id: "buzz2", a: 258, b: 300 },
  { id: "scr2", a: 300, b: 385 },
  { id: "glass", a: 385, b: 462 },
  { id: "scr3", a: 462, b: 527 },
  { id: "scr4", a: 527, b: 628 },
  { id: "shake", a: 628, b: 668 },
  { id: "kitchen", a: 668, b: 770 },
  { id: "frozen", a: 770, b: 809 },
  { id: "clock2", a: 809, b: 910 },
  { id: "scr5", a: 910, b: 962 },
  { id: "morning", a: 962, b: 1112 },
  { id: "sub", a: 1112, b: 1227 },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const KICKS = [T(24.53), 1100];
const BUZZ = [[2, 50], [262, 298], [T(28.45), T(29.9)]];
const buzzing = (f) => BUZZ.some(([a, b]) => f >= a && f < b);

// ---------------- world ----------------
const KX = 20; // kitchen origin x
let W = {};
const sheet = () => P.fabric("#4f74c0", "#ffffff", "check", 3, 3);

export const build = (E) => {
  const { THREE } = E;
  // ---- bedroom (origin) ----
  const r = S.room({ x: 0, z: 0, w: 4, d: 4, h: 2.6, floor: P.planks("#b9814f", 3, 3), wall: P.wallpaper("#8fa9c2", "#7f99b3", 3, 1.5), ceil: P.plaster("#e9e1d3", 2, 2), walls: ["n", "e", "w"] });
  S.window_(r, 1.25, 0.95, -1.99, 0, 1.0, 1.25, true); S.curtains(r, 1.25, 0.75, -2.0, 0, 1.4, 1.65, "#c75d4e");
  S.bed(r, -0.6, -0.8, 0, sheet());
  W.blanket = S.blanket(r, -0.6, 0.55, -0.3, 0, sheet(), 1.46, 1.3, 0.2);
  S.nightstand(r, 0.55, -1.6, 0); S.lamp(r, 0.72, 0.55, -1.72, false);
  W.clock = S.clock(r, 0.42, 0.55, -1.62, -0.25);
  W.glass = S.glass(r, 0.72, 0.55, -1.44, 0);
  W.phoneNS = S.phone(r, 0.5, 0.556, -1.42); W.phoneNS.group.rotation.set(-Math.PI / 2, 0, 0.3);
  S.posterOn(r, -1.94, 1.55, 0.35, Math.PI / 2, "planet", 1, 0.55);
  S.posterOn(r, 0.2, 1.7, -1.93, 0, "game", 2, 0.42);
  S.shelf(r, -1.88, 1.75, -0.6, Math.PI / 2, 0.9, 10, 2);
  S.rug(r, -0.1, 0.9, 1.9, 1.2, "#b0473f"); S.plant(r, 1.65, 0, -1.6, 1.1);
  S.door(r, 1.99, 0.9, -Math.PI / 2, 0.35, "#d8c3a0", "#0c0e18");
  E.box(0.5, 0.06, 0.35, E.mat("#e45b4b"), -1.6, 0, 1.2, 0.4, r); // sneakers / bag on the floor
  E.box(0.4, 0.3, 0.3, E.mat("#3b5b9a"), -1.6, 0, 0.6, -0.2, r);
  W.phoneLap = S.phone(r, -0.6, 0.9, -0.32); W.phoneLap.group.rotation.set(-1.05, 0, 0);
  // ---- kitchen (x = KX) ----
  const k = S.room({ x: KX, z: 0, w: 4.6, d: 4, h: 2.6, floor: P.tiles("#efe9dc", "#c9d7d6", 8, 3, 3), wall: P.wallpaper("#e9d8a8", "#e0cd98", 3, 1.5), ceil: P.plaster("#efe8da", 2, 2), walls: ["n", "e", "w"] });
  W.k = k;
  const bs = E.plane(2.7, 0.62, E.mat(P.subway("#eef1ee", 4, 1)), -0.85, 1.3, -1.99, 0, 0, k);
  S.counter(k, -2.2, -1.7, 2.7, { sinkX: 1.1, cab: "#7fa7a0" });
  S.upperCabs(k, -2.2, 1.65, -1.83, 0.62); S.upperCabs(k, -0.5, 1.65, -1.83, 1.0);
  W.kwin = S.window_(k, -1.1, 1.3, -1.99, 0, 0.9, 0.85, true);
  W.kwinDay = S.window_(k, -1.1, 1.3, -1.985, 0, 0.9, 0.85, false); W.kwinDay.visible = false;
  S.fridge(k, 1.3, -1.62, 0);
  S.plant(k, -1.5, 1.04, -1.85, 0.6, "#4a7bd0"); S.mug(k, -0.25, 1.04, -1.75); S.mug(k, -0.12, 1.04, -1.6, "#4a7bd0");
  E.cyl(0.11, 0.09, 0.16, E.mat("#d94f3d"), -1.9, 1.04, -1.75, 20, k); // kettle
  E.cyl(0.14, 0.1, 0.07, E.mat("#f2c14e"), 0.25, 1.04, -1.75, 20, k); // fruit bowl
  for (let i = 0; i < 3; i++) E.sphere(0.04, E.mat(["#e45b4b", "#f0ad4e", "#5cb85c"][i]), 0.2 + i * 0.05, 1.12, -1.75 + (i % 2) * 0.04, 1, 1, 1, k);
  S.table(k, 1.25, 0.6, 1.0, 0.7); S.chair(k, 0.55, 0.6, Math.PI / 2, "#d9534f"); S.chair(k, 1.25, 1.15, Math.PI, "#d9534f");
  S.door(k, -2.29, 0.9, Math.PI / 2, 0.0, "#d8c3a0", "#0c0e18");
  W.kdoorDay = S.door(k, -2.285, 0.9, Math.PI / 2, 0.0, "#d8c3a0", "#a99c86"); W.kdoorDay.visible = false;
  S.posterOn(k, 2.28, 1.5, -0.4, -Math.PI / 2, "mountain", 0, 0.5);
  S.shelf(k, 2.25, 1.85, 0.6, -Math.PI / 2, 0.8, 7, 5);
  // the spot: a footprint mat in front of the sink
  W.mat = E.plane(0.7, 0.45, E.mat(tex("footmat", 256, 160, (g, R, w, h) => {
    g.fillStyle = "#6a8f5a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e9e4d8"; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = "#e9e4d8"; const foot = (x, y, s) => { g.beginPath(); g.ellipse(x, y, 16 * s, 30 * s, 0, 0, 7); g.fill(); for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x - 12 * s + i * 6 * s, y - 38 * s + Math.abs(i - 1) * 2, 4 * s, 0, 7); g.fill(); } };
    foot(100, 92, 1); foot(156, 92, 1); g.scale(-1, 1);
  })), -1.1, 0.012, -1.0, 0, -Math.PI / 2, k);
  W.puddle = E.plane(0.36, 0.22, E.mat("#7cc0e8", { transparent: true, opacity: 0.55 }), -1.12, 0.016, -0.98, 0, -Math.PI / 2, k); W.puddle.userData.skipND = true;
  // ceiling crack (night) and hole (morning)
  W.crack = E.dynTex(512, 512);
  W.crackP = E.plane(1.2, 1.2, new THREE.MeshBasicMaterial({ map: W.crack.tex, transparent: true }), -1.1, 2.585, -1.0, 0, Math.PI / 2, k); W.crackP.userData.skipND = true;
  W.hole = E.plane(1.1, 0.95, E.mat(tex("hole", 512, 512, (g, R, w, h) => {
    g.clearRect(0, 0, w, h); g.beginPath(); for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, rr = 190 + (R() - 0.5) * 90; g.lineTo(w / 2 + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr * 0.9); } g.closePath();
    g.fillStyle = "#3a2a20"; g.fill(); g.save(); g.clip(); g.strokeStyle = "#8a6a45"; g.lineWidth = 16; for (let x = 40; x < w; x += 46) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (R() - 0.5) * 30, h); g.stroke(); } g.fillStyle = "#1b1410"; for (let x = 60; x < w; x += 46) g.fillRect(x, 0, 18, h); g.restore();
    g.lineWidth = 14; g.strokeStyle = "#1b1410"; g.stroke();
  }), { side: THREE.DoubleSide }), -1.1, 2.584, -1.0, 0, Math.PI / 2, k);
  W.hole.material.transparent = true; W.hole.material.alphaTest = 0.5; W.hole.userData.noink = true;
  W.rubble = E.group(-1.1, 0, -1.0, k);
  const rr = E.rng(7), pm = E.mat(P.plaster("#f6f1e8")), pm2 = E.mat("#e3d9c6"), lath = E.mat(P.wood("#9b7a50"));
  const heap = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.16, 18), E.mat(P.plaster("#e8e0d2"))); heap.scale.set(1, 1, 0.8); heap.position.y = 0.08; heap.castShadow = heap.receiveShadow = true; W.rubble.add(heap);
  for (let i = 0; i < 26; i++) {
    const s = 0.1 + rr() * 0.22, a = rr() * 6.28, d = rr() * 0.5;
    S.rbox(W.rubble, s, 0.025 + rr() * 0.03, s * (0.5 + rr() * 0.7), i % 3 ? pm : pm2, Math.cos(a) * d, 0.04 + 0.14 * (1 - d / 0.5) + rr() * 0.04, Math.sin(a) * d * 0.8, (rr() - 0.5) * 1.1, rr() * 3, (rr() - 0.5) * 1.1, 0.006);
  }
  for (let i = 0; i < 6; i++) { const b = E.box(0.5 + rr() * 0.4, 0.025, 0.04, lath, (rr() - 0.5) * 0.6, 0.12 + rr() * 0.08, (rr() - 0.5) * 0.4, rr() * 3, W.rubble); b.rotation.z = (rr() - 0.5) * 0.5; }
  W.chunk = S.rbox(k, 0.18, 0.045, 0.14, E.mat(P.plaster("#f6f1e8")), -1.1, 2.5, -1.0, 0.3, 0.6, 0.2, 0.015);
  W.lampK = S.ceilingLamp(k, 0.6, 2.6, 0.2, false);
};

// ---------------- phone screen ----------------
const MSGS = [ // [frame shown, side, text]
  [T(4.45), "in", "Don't go to the kitchen."],
  [T(10.15), "in", "I'm serious."], [T(11.11), "in", "You're thirsty."], [T(12.14), "in", "Don't."],
  [T(17.25), "out", "Who is this?"],
  [T(18.64), "in", "You."], [T(19.55), "in", "Ten minutes from now."],
  [T(30.33), "in", "Thanks."], [T(31.08), "in", "It worked."],
];
const TYPE_A = T(15.9), TYPE_B = T(17.15), DOTS_A = T(17.64), DOTS_B = T(18.64);
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const wrap = (g, text, maxW) => { const words = text.split(" "), lines = []; let l = ""; for (const w of words) { const t = l ? l + " " + w : w; if (g.measureText(t).width > maxW && l) { lines.push(l); l = w; } else l = t; } lines.push(l); return lines; };
const drawScreen = (g, w, h, f) => {
  const sc = w / 540; g.save(); g.scale(sc, sc);
  g.fillStyle = "#101318"; g.fillRect(0, 0, 540, 1160);
  // status bar
  g.fillStyle = "#e8edf2"; g.font = "600 26px 'Fira Sans'"; g.textAlign = "left";
  g.fillText(f >= T(26.97) ? "3:17" : "3:07", 34, 46); g.textAlign = "right"; g.fillText("▮▮▮  87%", 506, 46);
  // header
  g.fillStyle = "#1a1f27"; g.fillRect(0, 66, 540, 130);
  g.fillStyle = "#4f8fd0"; g.beginPath(); g.arc(270, 112, 34, 0, 7); g.fill();
  g.fillStyle = "#fff"; g.font = "700 30px 'Fira Sans'"; g.textAlign = "center"; g.fillText("ME", 270, 123);
  g.fillStyle = "#e8edf2"; g.font = "600 26px 'Fira Sans'"; g.fillText("Me (My Number)", 270, 180);
  // bubbles from the bottom up
  const shown = MSGS.filter((m) => f >= m[0]);
  const items = shown.map((m) => ({ side: m[1], text: m[2], age: f - m[0] }));
  const dots = f >= DOTS_A && f < DOTS_B;
  g.font = "500 30px 'Fira Sans'";
  let y = 1010;
  const typing = f >= TYPE_A && f < TYPE_B ? "Who is this?".slice(0, Math.max(0, Math.floor(((f - TYPE_A) / (TYPE_B - TYPE_A)) * 13))) : "";
  // compose bar
  g.fillStyle = "#1a1f27"; g.fillRect(0, 1040, 540, 120); g.fillStyle = "#262c36"; rrect(g, 24, 1060, 420, 64, 32); g.fill();
  g.fillStyle = typing ? "#e8edf2" : "#6f7a88"; g.textAlign = "left"; g.font = "500 28px 'Fira Sans'";
  g.fillText(typing ? typing + (f % 16 < 8 ? "|" : "") : "Message", 48, 1101);
  g.fillStyle = "#4f8fd0"; g.beginPath(); g.arc(486, 1092, 32, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(474, 1078); g.lineTo(502, 1092); g.lineTo(474, 1106); g.fill();
  const list = [...items]; if (dots) list.push({ side: "in", dots: true, age: f - DOTS_A });
  g.font = "500 40px 'Fira Sans'";
  for (let i = list.length - 1; i >= 0 && y > 210; i--) {
    const m = list[i], s = Math.min(1, 0.55 + m.age / 6), pop = m.age < 6 ? 1 + 0.08 * Math.sin((m.age / 6) * Math.PI) : 1;
    const lines = m.dots ? [""] : wrap(g, m.text, 380), bw = m.dots ? 130 : Math.max(...lines.map((l) => g.measureText(l).width)) + 52, bh = lines.length * 50 + 34;
    const x = m.side === "in" ? 28 : 540 - 28 - bw; if (y - bh < 214) break; y -= bh;
    g.save(); const cx = m.side === "in" ? x : x + bw; g.translate(cx, y + bh); g.scale(s * pop, s * pop); g.translate(-cx, -(y + bh));
    g.fillStyle = m.side === "in" ? "#2d3440" : "#2f7de1"; rrect(g, x, y, bw, bh, 26); g.fill();
    g.fillStyle = "#f3f6fa"; g.textAlign = "left";
    if (m.dots) for (let k = 0; k < 3; k++) { g.globalAlpha = 0.4 + 0.6 * Math.max(0, Math.sin(m.age / 4 - k * 0.9)); g.beginPath(); g.arc(x + 32 + k * 23, y + bh / 2, 8, 0, 7); g.fill(); }
    else lines.forEach((l, j) => g.fillText(l, x + 26, y + 58 + j * 50));
    g.restore(); y -= 18;
  }
  g.globalAlpha = 1;
  // first-message time stamp
  if (shown.length) { g.fillStyle = "#8994a3"; g.font = "500 22px 'Fira Sans'"; g.textAlign = "center"; g.fillText("Today 3:07 AM", 270, Math.max(232, y - 6)); }
  g.restore();
};
const screenKey = (f) => {
  const n = MSGS.filter((m) => f >= m[0]); const last = n.length ? f - n[n.length - 1][0] : 99;
  const typing = f >= TYPE_A && f < TYPE_B ? Math.floor(((f - TYPE_A) / (TYPE_B - TYPE_A)) * 13) + "c" + (f % 16 < 8) : "";
  const dots = f >= DOTS_A && f < DOTS_B ? "d" + f : "";
  return [n.length, Math.min(last, 7), typing, dots, f >= T(26.97)].join("|");
};
const lockKey = (f, lit) => "lock" + lit + (f >= T(26.97));
const drawLock = (g, w, h, f, lit) => {
  g.fillStyle = lit ? "#22324f" : "#050608"; g.fillRect(0, 0, w, h);
  if (!lit) return;
  const sc = w / 540; g.save(); g.scale(sc, sc);
  g.fillStyle = "#e8edf2"; g.textAlign = "center"; g.font = "300 120px 'Fira Sans'"; g.fillText(f >= T(26.97) ? "3:17" : "3:07", 270, 260);
  g.fillStyle = "rgba(255,255,255,.92)"; rrect(g, 30, 380, 480, 170, 28); g.fill();
  g.fillStyle = "#4f8fd0"; g.beginPath(); g.arc(90, 440, 34, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "700 26px 'Fira Sans'"; g.fillText("ME", 90, 450);
  g.fillStyle = "#101318"; g.textAlign = "left"; g.font = "700 30px 'Fira Sans'"; g.fillText("Me (My Number)", 140, 432);
  g.font = "500 28px 'Fira Sans'"; g.fillStyle = "#3a4250"; g.fillText(f >= T(26.97) ? "New message" : "New message", 140, 476);
  g.fillText("now", 440, 432);
  g.restore();
};
const drawClock = (g, w, h, txt) => {
  g.fillStyle = "#0a0505"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#ff4a3d"; g.shadowColor = "#ff2a1d"; g.shadowBlur = 18; g.font = "700 88px 'DejaVu Sans Mono'"; g.textAlign = "center"; g.fillText(txt, w / 2 - 14, 86);
  g.shadowBlur = 0; g.font = "700 20px 'Fira Sans'"; g.fillText("AM", w - 26, 40);
};
const crackDraw = (k) => (g, w, h) => {
  const R = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(11);
  g.strokeStyle = "#3a2e24"; g.lineCap = "round";
  const arms = 9;
  for (let i = 0; i < arms; i++) {
    let x = w / 2, y = h / 2, a = (i / arms) * 6.28 + R(), len = (60 + R() * 150) * k;
    g.lineWidth = 7; g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 6; s++) { a += (R() - 0.5) * 0.9; x += Math.cos(a) * len / 6; y += Math.sin(a) * len / 6; g.lineTo(x, y); g.lineWidth = 7 - s; }
    g.stroke();
  }
  g.fillStyle = "rgba(90,60,30,.35)"; g.beginPath(); g.ellipse(w / 2, h / 2, 90 * k + 30, 70 * k + 25, 0, 0, 7); g.fill();
};

// ---------------- camera helpers ----------------
const lerp = (a, b, t) => a + (b - a) * t;
const L3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const K = (x, y, z) => [x + KX, y, z];
const PHONE_LAP = [-0.6, 0.79, -0.32];

const NIGHT_BED = { bg: "#0b1228", sky: "#6b85c8", ground: "#1b1830", hemi: 1.0, amb: 0.3, ambCol: "#6b7fc0", sun: { color: "#a9bfff", i: 0.95, dir: [0.35, 0.9, -1], at: [-0.2, 0.5, -0.8], size: 3.2 }, tint: "#a9b8ea" };
const NIGHT_K = { bg: "#0b1228", sky: "#7b95d8", ground: "#262140", hemi: 1.15, amb: 0.34, ambCol: "#7b8fd0", sun: { color: "#b9cbff", i: 1.5, dir: [0.2, 0.9, -1], at: K(-1, 0.5, -0.6), size: 3.4 }, tint: "#a9b8ea" };
const DAY_K = { bg: "#cfe2f5", sky: "#fff6e4", ground: "#8a7a6a", hemi: 0.95, amb: 0.35, ambCol: "#fff1dc", sun: { color: "#ffe2b0", i: 1.7, dir: [0.35, 0.85, -1], at: K(-0.6, 0.5, -0.6), size: 3.6 }, tint: "#ffffff", points: [{ color: "#fff3dc", i: 0.6, pos: K(0.5, 2.2, 0.5), dist: 6 }] };
const withPts = (L, pts) => ({ ...L, points: [...(L.points ?? []), ...pts] });
const phoneGlow = (pos, i = 1.6) => ({ color: "#bfe6ff", i, pos, dist: 2.2 });
const clockGlow = { color: "#ff5a4a", i: 0.04, pos: [0.42, 0.7, -1.5], dist: 0.9 };
const NIGHT_GRADE = { sat: 1.12, gain: [1.08, 1.08, 1.12], lift: [0.012, 0.016, 0.04], vig: 0.38 };
const DAY_GRADE = { sat: 1.1, gain: [1.04, 1.0, 0.95], lift: [0.01, 0.008, 0.0], vig: 0.22 };

// ---------------- frame: camera, light, dof ----------------
export const frame = (E, f) => {
  const s = shotAt(f), id = s.id;
  let cam, light = NIGHT_BED, dof = { cInf: 0 }, grade = NIGHT_GRADE, flash = 0;
  const kk = kick(f, KICKS);
  if (id === "clock") {
    cam = mv(f, s, { pos: [0.12, 0.9, -0.72], look: [0.52, 0.64, -1.6], fov: 40 }, { pos: [0.2, 0.84, -0.85], look: [0.52, 0.64, -1.6], fov: 38 });
    dof = { cInf: 10, focus: 0.9 }; light = withPts(NIGHT_BED, [phoneGlow([0.5, 0.75, -1.3], 1.0), clockGlow]);
  } else if (id === "wake") {
    cam = mv(f, s, { pos: [-0.2, 1.3, 1.05], look: [-0.6, 1.0, -1.2], fov: 40 }, { pos: [-0.28, 1.28, 0.8], look: [-0.6, 1.02, -1.2], fov: 38 });
    dof = { cInf: 7, focus: 2.15 }; light = withPts(NIGHT_BED, [phoneGlow([-0.6, 0.95, -0.95], 1.8), clockGlow]);
  } else if (id.startsWith("scr")) {
    const n = +id.slice(3), C = [-0.6, 0.861, -0.253], N = [0, 0.867, 0.498], at = (d) => [C[0], C[1] + N[1] * d, C[2] + N[2] * d];
    const a = { pos: at(0.33), look: C, fov: 40, roll: n % 2 ? 0.05 : -0.04 };
    const b = { pos: at(0.3), look: C, fov: 40, roll: n % 2 ? 0.02 : -0.02 };
    cam = mv(f, s, a, b); dof = { cInf: 12, focus: 0.31 }; light = withPts(NIGHT_BED, [phoneGlow([-0.6, 1.05, -0.2], 0.6)]);
  } else if (id === "laugh") {
    cam = mv(f, s, { pos: [-0.85, 1.25, 0.55], look: [-0.6, 1.08, -1.2], fov: 38 }, { pos: [-0.83, 1.25, 0.4], look: [-0.6, 1.1, -1.2], fov: 37 });
    dof = { cInf: 8, focus: 1.7 }; light = withPts(NIGHT_BED, [phoneGlow([-0.6, 0.95, -0.95], 1.6)]);
  } else if (id === "buzz2") {
    cam = mv(f, s, { pos: [-0.3, 1.15, 0.45], look: [-0.6, 1.05, -1.2], fov: 36, roll: -0.03 }, { pos: [-0.34, 1.15, 0.2], look: [-0.6, 1.07, -1.2], fov: 34, roll: -0.05 }, ease);
    dof = { cInf: 9, focus: 1.45 }; light = withPts(NIGHT_BED, [phoneGlow([-0.6, 0.95, -0.95], 2.2)]);
  } else if (id === "glass") {
    cam = mv(f, s, { pos: [1.22, 0.74, -1.4], look: [-0.6, 0.98, -1.22], fov: 40 }, { pos: [1.17, 0.75, -1.41], look: [-0.6, 1.0, -1.22], fov: 38 });
    const rk = smooth((f - (T(14.2) - 8)) / 14);
    dof = { cInf: 10, focus: 1.75 + 0 * rk }; light = withPts(NIGHT_BED, [phoneGlow([-0.6, 0.95, -0.95], 1.4), clockGlow]);
  } else if (id === "shake") {
    cam = mv(f, s, { pos: [-0.5, 1.2, 0.2], look: [-0.6, 1.1, -1.2], fov: 34 }, { pos: [-0.52, 1.2, 0.05], look: [-0.6, 1.1, -1.2], fov: 33 });
    const j = Math.sin(f * 2.3) * 0.004; cam.pos[0] += j; cam.look[0] += j;
    dof = { cInf: 9, focus: 1.3 }; light = withPts(NIGHT_BED, [phoneGlow([-0.6, 0.95, -0.95], 2)]);
  } else if (id === "kitchen") {
    const u = (f - s.a) / (s.b - s.a);
    cam = mv(f, s, { pos: K(0.9, 1.25, 1.6), look: K(-1.0, 1.1, -1.0), fov: 44 }, { pos: K(0.4, 1.3, 0.8), look: K(-1.1, 2.0, -1.0), fov: 42 }, smooth);
    dof = { cInf: 0 }; light = NIGHT_K;
  } else if (id === "frozen") {
    cam = mv(f, s, { pos: [-0.55, 1.2, 0.55], look: [-0.6, 1.08, -1.2], fov: 31 }, { pos: [-0.56, 1.2, 0.4], look: [-0.6, 1.08, -1.2], fov: 30 });
    dof = { cInf: 8, focus: 1.65 }; light = NIGHT_BED;
  } else if (id === "clock2") {
    cam = mv(f, s, { pos: [0.08, 0.9, -0.7], look: [0.52, 0.63, -1.55], fov: 40 }, { pos: [0.14, 0.86, -0.8], look: [0.52, 0.63, -1.55], fov: 38 });
    dof = { cInf: 10, focus: 0.78 };
    light = withPts(NIGHT_BED, [clockGlow, ...(buzzing(f) ? [phoneGlow([0.5, 0.75, -1.3], 1.1)] : [])]);
  } else if (id === "morning") {
    const A = { pos: K(0.35, 1.55, 1.95), look: K(-1.1, 2.05, -1.0), fov: 52 }, M_ = { pos: K(0.1, 1.55, 1.7), look: K(-1.1, 1.0, -0.9), fov: 50 }, B = { pos: K(-0.85, 1.5, 0.35), look: K(-1.1, 0.25, -1.0), fov: 44 };
    const sm = { a: s.a, b: s.a + 55 }, sb = { a: s.a + 55, b: s.b };
    cam = f < sm.b ? mv(f, sm, A, M_, smooth) : mv(f, sb, M_, B, smooth);
    light = DAY_K; grade = DAY_GRADE;
    flash = f < s.a + 6 ? 1 - (f - s.a) / 6 : 0;
  } else {
    cam = mv(f, s, { pos: K(-0.35, 1.45, 1.6), look: K(-0.6, 1.15, -0.3), fov: 40 }, { pos: K(-0.38, 1.44, 1.4), look: K(-0.6, 1.16, -0.3), fov: 38 });
    light = DAY_K; grade = DAY_GRADE; dof = { cInf: 7, focus: 1.75 };
  }
  if (kk) { cam.pos[1] += kk * 0.03; cam.look[1] += kk * 0.03; cam.roll = (cam.roll ?? 0) + kk * 0.012; }
  return { cam, light, dof, grade, flash, shot: id };
};

// ---------------- place: world state, cards, overlay ----------------
export const place = (E, f, st) => {
  const id = st.shot, night = f < 962;
  // screens
  const lit = buzzing(f) || (f >= 58 && f < 770 && !["frozen"].includes(id)) || (f >= T(28.45) && f < 962);
  W.phoneNS.group.visible = f < 58 || id === "clock2";
  if (W.phoneNS.group.visible) W.phoneNS.screen.set(lockKey(f, f < 58 || lit), (g, w, h) => drawLock(g, w, h, f, f < 58 || lit));
  W.phoneLap.group.visible = id.startsWith("scr");
  if (id.startsWith("scr")) W.phoneLap.screen.set(screenKey(f), (g, w, h) => drawScreen(g, w, h, f));
  const ct = f >= T(26.97) ? "3:17" : f >= 809 ? "3:16" : "3:07";
  W.clock.screen.set(ct, (g, w, h) => drawClock(g, w, h, ct));
  // phone vibrating on the nightstand / blanket
  const vib = buzzing(f) ? Math.sin(f * 2.9) * 0.004 : 0;
  W.phoneNS.group.position.x = 0.5 + vib;
  // kitchen states
  const crackK = night ? smooth((f - T(24.53)) / 6) : 0;
  W.crackP.visible = night && crackK > 0.01;
  if (W.crackP.visible) W.crack.set("c" + Math.round(crackK * 20), crackDraw(crackK));
  W.hole.visible = !night; W.rubble.visible = !night; W.kwin.visible = night; W.kwinDay.visible = !night; W.kdoorDay.visible = !night;
  W.puddle.visible = night ? f >= 690 : true; W.puddle.scale.set(night ? 0.6 + 0.4 * smooth((f - 690) / 60) : 1.3, 1, 1);
  // last chunk falls on "water"
  const cf = 1100 - 10, cu = Math.max(0, Math.min(1, (f - cf) / 10));
  W.chunk.visible = !night && f >= 1080; W.chunk.position.y = 2.5 - 2.42 * cu * cu; W.chunk.rotation.x = 0.3 + cu * 2;
  // ---------- cards ----------
  const me = { outfit: "pajamas", seed: 3 };
  const bl = blinkAt(f, 3);
  if (night && id !== "kitchen") {
    let st2 = { expr: "neutral", pose: "phone", held: "phone", glow: lit };
    if (id === "clock") st2 = { expr: "dazed", pose: "blanket", blink: 1 };
    if (id === "wake") st2 = { expr: f < 99 ? "dazed" : "shock", pose: "phone", held: "phone", glow: true, headTilt: f < 99 ? 0.08 : 0 };
    if (id === "laugh") st2 = f < 217 ? { expr: "laugh", pose: "phone", held: "phone", glow: true, headTilt: 0.06 * Math.sin(f * 0.9) } : { expr: "smile", pose: "shrug", glow: true };
    if (id === "buzz2") st2 = { expr: f < 275 ? "smile" : "nervous", pose: "phone", held: "phone", glow: true, look: 0 };
    if (id === "glass") st2 = { expr: f < T(14.2) ? "nervous" : "pained", pose: f < T(14.2) ? "phone" : "throat", held: f < T(14.2) ? "phone" : null, glow: true };
    if (id === "shake") st2 = { expr: "shock", pose: "phone", held: "phone", glow: true, shake: f * 1.0 };
    if (id === "frozen") st2 = { expr: "shock", pose: "blanket" };
    if (id === "clock2") st2 = { expr: "shock", pose: "blanket" };
    const bob = id === "laugh" && f < 217 ? Math.abs(Math.sin(f * 0.45)) * 0.015 : 0;
    person({ ...me, ...st2, blink: st2.blink ?? (st2.expr === "laugh" ? 0 : bl), x: -0.6, y: 0.47 + bob, z: -1.2, h: 1.75, mode: "sit", lit: st2.glow ? 1.25 : 1.0 });
  }
  if (!night) {
    const reveal = f >= 1112;
    if (!reveal) {
      person({ ...me, expr: f < 1000 ? "shock" : "dazed", pose: "glass", held: "glass", blink: f < 1000 ? 0 : bl, x: KX - 0.2, z: 0.35, h: 1.78, mode: "stand" });
      person({ outfit: "robe", seed: 8, expr: "shock", pose: "mouth", held: null, blink: blinkAt(f, 8), x: KX - 1.95, z: 0.6, h: 1.68, mode: "stand" });
      person({ outfit: "worker", seed: 12, expr: "nervous", pose: "hang", blink: blinkAt(f, 12), x: KX - 1.6, z: -0.9, h: 1.8, mode: "stand", look: 0.6, headTilt: -0.12 });
    } else {
      const point = f >= 1119;
      person({ ...me, expr: f >= 1170 ? "grin" : "stern", pose: point ? "point" : "glass", held: point ? null : "glass", blink: bl, x: KX - 0.55, z: -0.3, h: 1.78, mode: "stand" });
      person({ outfit: "robe", seed: 8, expr: "shock", pose: "mouth", blink: blinkAt(f, 8), x: KX - 1.75, z: -0.9, h: 1.68, mode: "stand" });
    }
  }
  // fx cards
  if (buzzing(f) && (id === "clock" || id === "clock2" || id === "buzz2")) {
    const at = id === "clock" || id === "clock2" ? [0.47, 0.57, -1.45] : [-0.6, 0.98, -1.05];
    const ph2 = (f % 8) / 8;
    E.card({ key: "buzz" + Math.round(ph2 * 8), cw: 400, ch: 300, h: 0.14, x: at[0], y: at[1] - 0.02, z: at[2] + 0.04, shadow: false, draw: (g) => {
      g.strokeStyle = "#e8f4ff"; g.lineWidth = 12; g.lineCap = "round";
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const r = 70 + i * 45 + ph2 * 25; g.globalAlpha = 1 - ph2 * 0.6; g.beginPath(); g.arc(200, 170, r, s > 0 ? -0.6 : Math.PI - 0.6, s > 0 ? 0.6 : Math.PI + 0.6); g.stroke(); }
    } });
  }
  if (id === "kitchen") {
    for (const d0 of [672, 694, 716 - 22, 738]) {
      const fall = f - d0;
      if (fall >= 0 && fall < 22) { const t = fall / 22; E.card({ key: "drop", cw: 100, ch: 160, h: 0.06, x: KX - 1.1, y: 2.56 - 2.55 * t * t, z: -1.0, shadow: false, draw: (g) => { g.fillStyle = "#9fd6ff"; g.strokeStyle = "#1b2440"; g.lineWidth = 8; g.beginPath(); g.moveTo(50, 10); g.quadraticCurveTo(95, 100, 50, 150); g.quadraticCurveTo(5, 100, 50, 10); g.fill(); g.stroke(); } }); }
      if (fall >= 22 && fall < 40) { const t = (fall - 22) / 18; E.card({ key: "splash" + Math.round(t * 9), cw: 300, ch: 200, h: 0.16, x: KX - 1.1, y: 0.0, z: -0.98, shadow: false, draw: (g) => { g.strokeStyle = "#cfeaff"; g.lineWidth = 10; g.lineCap = "round"; g.globalAlpha = 1 - t; for (let i = 0; i < 5; i++) { const a = Math.PI + 0.3 + i * 0.6; g.beginPath(); g.moveTo(150 + Math.cos(a) * 30, 180 + Math.sin(a) * 30); g.lineTo(150 + Math.cos(a) * (60 + t * 70), 180 + Math.sin(a) * (60 + t * 90)); g.stroke(); } } }); }
    }
    const cr = f - T(24.53);
    if (cr >= 0 && cr < 26) { const t = cr / 26; E.card({ key: "dust" + Math.round(t * 12), cw: 400, ch: 300, h: 0.55, x: KX - 1.1, y: 2.2 - t * 0.3, z: -0.95, shadow: false, opacity: 1 - t, draw: (g) => { g.fillStyle = "#d9cfc0"; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(200 + Math.cos(i) * 110 * (0.5 + t), 100 + Math.sin(i * 1.7) * 40 + t * 80, 40 + t * 30, 0, 7); g.fill(); } } }); }
  }
  if (!night) {
    // dust motes in the sun + a puff when the last chunk lands
    for (let i = 0; i < 14; i++) { const ph = (f * 0.004 + i * 0.137) % 1; E.card({ key: "mote", cw: 64, ch: 64, h: 0.025, x: KX - 1.6 + (i % 5) * 0.25, y: 0.4 + ph * 1.9, z: -1.3 + (i % 3) * 0.3, shadow: false, opacity: 0.7, draw: (g) => { g.fillStyle = "#fff4d6"; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill(); } }); }
    const lp = f - 1100;
    if (lp >= 0 && lp < 24) { const t = lp / 24; E.card({ key: "dust" + Math.round(t * 12), cw: 400, ch: 300, h: 0.6 + t * 0.4, x: KX - 1.1, y: 0.0, z: -0.85, shadow: false, opacity: 1 - t, draw: (g) => { g.fillStyle = "#e9e0d0"; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(200 + Math.cos(i) * 110 * (0.5 + t), 230 - Math.abs(Math.sin(i * 1.7)) * 60 * (0.5 + t), 40 + t * 30, 0, 7); g.fill(); } } }); }
  }
  // overlay: captions + subscribe bar
  const cap = captionsAt(PH, f / 30);
  const subOn = f >= 1124;
  if (cap) drawCaption(E.overlay, cap, subOn ? 1420 : id.startsWith("scr") ? 1760 : 1360);
  if (subOn) subscribeBar(E.overlay, f - 1124, 1170 - 1124, 1640);
};
