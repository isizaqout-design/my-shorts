// "Someone Sent Me 1 Cent… 41 Times" — funny twist story (subject: money). Voice 2 (Kokoro am_michael x1.12). 30 fps.
// Sets: FADE CITY barbershop (x=0), my overflowing bathroom (x=30), Mr. Okafor's raining kitchen downstairs (x=60). Bank-app UI drawn in the overlay.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt, OUTFITS, SEAT } from "../../people.js";
import { tex, card } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
OUTFITS.pennyMe = { jacket: "#e0782a", pants: "#6b7078", boots: "#f4f1ea", hat: "hair", hair: "#7a4a26", skin: "#e8b98f", halfCut: true, halfDY: -2, halfR: 47, cape: "#c0302a", capeStripe: "#f6e9e0" };
OUTFITS.okafor = { jacket: "#b5523a", pants: "#5a4a3a", boots: "#3a2a22", hat: "cap", cap: "#6b5a44", skin: "#7a4a30", moustache: "#ece6dc", glasses: true, build: "stout" };
OUTFITS.barber = { jacket: "#e9e4d8", pants: "#3a3f52", boots: "#2b2b33", hat: "cap", cap: "#1f8a7a", skin: "#c99067", apron: "#2b2b33", moustache: "#1e1a18" };

const SH = [
  { id: "cold", a: 0, b: 62 }, { id: "list", a: 62, b: 128 }, { id: "note", a: 128, b: 196 }, { id: "barber", a: 196, b: 262 },
  { id: "me2", a: 262, b: 298 }, { id: "order", a: 298, b: 330 }, { id: "hi", a: 330, b: 402 }, { id: "bath", a: 402, b: 452 },
  { id: "ceiling", a: 452, b: 502 }, { id: "bike", a: 502, b: 552 }, { id: "bikeUI", a: 552, b: 606 }, { id: "run", a: 606, b: 668 },
  { id: "rain", a: 668, b: 735 }, { id: "typing", a: 735, b: 800 }, { id: "buzz", a: 800, b: 848 }, { id: "request", a: 848, b: 918 },
  { id: "noteUI", a: 918, b: 960 }, { id: "grin", a: 960, b: 996 }, { id: "sub", a: 996, b: TOTAL - 16 }, { id: "loop", a: TOTAL - 16, b: TOTAL },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const SUBF = 999, CLICK = 1036;
const KICKS = [0, 62, 196, 330, 402, 452, 606, 668, 848, 870, 918, 960];
const UI = ["list", "order", "bikeUI", "request", "noteUI"];
const KX = 60, BX = 30; // kitchen / bathroom origins
const ME = { x: 0.3, z: -1.2 }, BARB = { x: -0.42, z: -1.5 }, SEATH = 0.6;
const OK = { x: KX, z: -0.45 };
let W = {};
const L3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lerp = (a, b, t) => a + (b - a) * t;
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

// the 41 one-cent notes, oldest first
const WORDS = "HI, IT'S MISTER OKAFOR, DOWNSTAIRS. YOUR BATH IS RUNNING. WATER IS COMING THROUGH MY CEILING. PLEASE COME HOME. HELLO? IT'S RAINING IN MY KITCHEN. I AM USING AN UMBRELLA. INDOORS. HURRY. THE BIKE IS FINE. THANK YOU FOR ASKING. HURRY. HURRY.".split(" ");

export const build = (E) => {
  const { THREE } = E;
  const HP = Math.PI / 2;
  // ================= FADE CITY BARBERSHOP (x = 0) =================
  const floorT = P.tiles("#f4f1ea", "#26262e", 8, 3, 3);
  const wallT = tex("barbWall", 512, 512, (g, r, w, h) => { g.fillStyle = "#7cc8b6"; g.fillRect(0, 0, w, h); g.fillStyle = "#6fbaa8"; for (let i = 0; i < 16; i++) g.fillRect(i * 32, 0, 14, h); g.fillStyle = "#f4f1ea"; g.fillRect(0, h * 0.62, w, 10); g.fillStyle = "#2b5a52"; g.fillRect(0, h * 0.64, w, h * 0.36); }, 3, 1);
  S.room({ x: 0, z: 0, w: 6.4, d: 5.2, h: 2.9, floor: floorT, wall: wallT, ceil: P.plaster("#f2ece4", 2, 2), walls: ["n", "e", "w"], skirt: "#1d1d24" });
  // mirrors + counter behind the chairs
  const mirT = tex("mirror", 256, 512, (g, r, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#cfe6ee"); gr.addColorStop(1, "#9ec4d2"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.moveTo(40, 0); g.lineTo(90, 0); g.lineTo(10, 160); g.lineTo(-40, 160); g.fill(); g.beginPath(); g.moveTo(140, 0); g.lineTo(160, 0); g.lineTo(80, 160); g.lineTo(60, 160); g.fill(); });
  for (const mx of [-1.95, 0.3]) {
    E.plane(1.0, 1.15, E.mat(mirT, { emissive: "#ffffff", emap: mirT, ei: 0.25 }), mx, 1.75, -2.53);
    E.box(1.12, 0.08, 0.06, E.mat("#d9b450"), mx, 1.13, -2.54); E.box(1.12, 0.08, 0.06, E.mat("#d9b450"), mx, 2.32, -2.54);
    E.box(0.06, 1.27, 0.06, E.mat("#d9b450"), mx - 0.53, 1.13, -2.54); E.box(0.06, 1.27, 0.06, E.mat("#d9b450"), mx + 0.53, 1.13, -2.54);
    E.box(1.3, 0.06, 0.4, E.mat(P.wood("#6b4426")), mx, 0.95, -2.38); E.box(1.3, 0.95, 0.36, E.mat("#2b5a52"), mx, 0, -2.4);
    for (let i = 0; i < 4; i++) E.cyl(0.04, 0.045, 0.16 + (i % 2) * 0.06, E.mat(["#e5322d", "#2f7de1", "#f2c14e", "#f4f1ea"][i]), mx - 0.45 + i * 0.13, 1.01, -2.42, 10);
  }
  // barber pole between mirrors
  const poleT = tex("pole", 256, 512, (g, r, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); for (let i = -6; i < 12; i++) { g.fillStyle = i % 2 ? "#e5322d" : "#2f5ad0"; g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64 + 128); g.lineTo(w, i * 64 + 160); g.lineTo(0, i * 64 + 32); g.fill(); } }, 1, 1);
  W.pole = E.cyl(0.09, 0.09, 0.8, E.mat(poleT), -0.85, 1.35, -2.42, 20); W.poleT = poleT;
  E.cyl(0.11, 0.11, 0.08, E.mat("#d9b450"), -0.85, 1.27, -2.42, 20); E.cyl(0.11, 0.11, 0.08, E.mat("#d9b450"), -0.85, 2.15, -2.42, 20);
  // sign
  const signT = tex("barbSign", 1024, 200, (g, r, w, h) => { g.fillStyle = "#1d1d24"; rrect(g, 4, 4, w - 8, h - 8, 30); g.fill(); g.strokeStyle = "#d9b450"; g.lineWidth = 10; rrect(g, 16, 16, w - 32, h - 32, 22); g.stroke(); g.fillStyle = "#f6e9e0"; g.font = "bold 96px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("FADE CITY", w / 2, h / 2 + 4); });
  E.plane(2.2, 0.43, E.mat(signT, { emissive: "#ffffff", emap: signT, ei: 0.3 }), -0.8, 2.6, -2.52);
  // price board (west wall)
  const priceT = tex("prices", 400, 520, (g, r, w, h) => { g.fillStyle = "#1d1d24"; g.fillRect(0, 0, w, h); g.strokeStyle = "#d9b450"; g.lineWidth = 12; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = "#f6e9e0"; g.font = "bold 56px 'Archivo Black'"; g.textAlign = "left"; g.textBaseline = "middle"; [["CUT", "$20"], ["FADE", "$25"], ["BEARD", "$10"], ["KIDS", "$15"]].forEach(([a, b], i) => { g.fillText(a, 36, 90 + i * 110); g.textAlign = "right"; g.fillText(b, w - 36, 90 + i * 110); g.textAlign = "left"; }); });
  E.plane(0.8, 1.04, E.mat(priceT), -3.18, 1.5, -0.6, HP);
  // window (west wall) to the evening street
  S.window_(E.scene, -3.18, 1.0, 1.0, HP, 1.2, 1.2, true);
  // barber chairs (seat top = SEATH)
  const chairAt = (x, z) => {
    const red = E.mat("#b0283a"), chrome = E.mat("#c6ccd3");
    E.cyl(0.28, 0.3, 0.06, chrome, x, 0, z, 24); E.cyl(0.07, 0.07, 0.38, chrome, x, 0.06, z, 12);
    S.rbox(E.scene, 0.62, 0.16, 0.56, red, x, SEATH - 0.08, z, 0, 0, 0, 0.06);
    S.rbox(E.scene, 0.6, 0.8, 0.12, red, x, SEATH + 0.38, z - 0.3, -0.08, 0, 0, 0.06);
    S.rbox(E.scene, 0.3, 0.16, 0.1, red, x, SEATH + 0.88, z - 0.33, 0, 0, 0, 0.05);
    for (const s of [-1, 1]) { E.box(0.07, 0.05, 0.5, chrome, x + s * 0.36, SEATH + 0.2, z); E.box(0.04, 0.2, 0.04, chrome, x + s * 0.36, SEATH, z + 0.2); }
    E.box(0.5, 0.04, 0.16, chrome, x, 0.22, z + 0.42);
  };
  chairAt(ME.x, ME.z); chairAt(-1.95, -1.2);
  // waiting bench (east wall) + magazine table + plant + coat rack
  E.box(0.45, 0.06, 1.9, E.mat(P.wood("#8a5a35")), 2.85, SEAT.bench - 0.06, -0.5); for (const z of [-1.3, 0.3]) E.box(0.4, SEAT.bench - 0.06, 0.06, E.mat("#2b2b33"), 2.85, 0, z);
  E.box(0.08, 0.5, 1.9, E.mat(P.wood("#8a5a35")), 3.05, SEAT.bench, -0.5);
  S.plant(E.scene, 2.85, 0, 0.85, 1.1, "#2b5a52");
  // ceiling lights
  for (const x of [-1.8, 0.4, 2.2]) { E.cyl(0.25, 0.25, 0.05, E.mat("#fff6e0", { emissive: "#fff2d0", ei: 1 }), x, 2.82, -0.8, 20); }
  // hair clippings on the floor around my chair
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.25 + (i % 5) * 0.08; E.box(0.05, 0.004, 0.012, E.mat("#7a4a26"), ME.x + Math.cos(a) * r, 0.002, ME.z + 0.1 + Math.sin(a) * r * 0.6, a); }

  // ================= MY BATHROOM (x = BX) =================
  S.room({ x: BX, z: 0, w: 3.0, d: 2.8, h: 2.5, floor: P.tiles("#f4f1ea", "#2a4a8a", 6, 3, 3), wall: P.tiles("#e9f6f4", "#bfe6e0", 8, 2, 2), ceil: P.plaster("#f2ece4", 2, 2), walls: ["n", "e", "w"], skirt: "#e9f6f4" });
  const white = E.mat("#f7f5f0"), waterM = E.mat("#5ab8e8", { transparent: true, opacity: 0.62, noink: true }), waterB = E.mat("#7fd0f2", { transparent: true, opacity: 0.5, noink: true });
  S.rbox(E.scene, 1.75, 0.58, 0.78, white, BX - 0.35, 0.29, -0.98, 0, 0, 0, 0.12);
  const surf = E.box(1.62, 0.02, 0.66, waterM, BX - 0.35, 0.585, -0.98); surf.castShadow = false;
  W.spill = E.box(1.5, 0.6, 0.02, waterB, BX - 0.35, 0.0, -0.58); W.spill.castShadow = false;
  W.puddle = E.box(2.8, 0.012, 1.9, waterB, BX, 0.0, 0.1); W.puddle.castShadow = false;
  // tap + stream
  E.box(0.06, 0.06, 0.22, E.mat("#c6ccd3"), BX - 1.05, 0.95, -1.28); E.cyl(0.05, 0.05, 0.08, E.mat("#c6ccd3"), BX - 1.12, 1.02, -1.3, 12);
  W.tapStream = E.cyl(0.025, 0.03, 0.36, E.mat("#9fdcff", { transparent: true, opacity: 0.75, noink: true }), BX - 1.05, 0.6, -1.17, 10); W.tapStream.castShadow = false;
  // rubber duck, towel, shelf, plant
  W.duck = E.group(BX - 0.1, 0.6, -0.95); E.sphere(0.08, E.mat("#f2c14e"), 0, 0.03, 0, 1.2, 0.8, 1, W.duck); E.sphere(0.05, E.mat("#f2c14e"), 0.06, 0.1, 0, 1, 1, 1, W.duck); E.box(0.04, 0.02, 0.04, E.mat("#e8643a"), 0.11, 0.09, 0, 0, W.duck);
  E.box(0.5, 0.7, 0.04, E.mat("#e5322d"), BX + 1.0, 0.9, -1.36); E.box(0.6, 0.04, 0.06, E.mat("#c6ccd3"), BX + 1.0, 1.6, -1.36);
  S.plant(E.scene, BX + 1.25, 0, -0.9, 0.8, "#f2c14e");
  // ================= MR. OKAFOR'S KITCHEN (x = KX) =================
  const kWall = P.wallpaper("#8fb0d8", "#9fbfe4", 3, 1.5);
  S.room({ x: KX, z: 0, w: 4.8, d: 4.4, h: 2.6, floor: P.tiles("#c9653e", "#e08a5a", 8, 3, 3), wall: kWall, ceil: P.plaster("#f2ece4", 2, 2), walls: ["n", "e", "w"], skirt: "#f4efe6" });
  S.counter(E.scene, KX - 2.0, -1.88, 2.6, { sinkX: KX - 1.1, cab: "#e8d8a0", top: "#f4f1ea" });
  S.upperCabs(E.scene, KX - 2.0, 1.5, -2.0, 2.6, "#f2e6b8");
  S.fridge(E.scene, KX + 1.75, -1.75, 0, "#e9eef0");
  S.table(E.scene, KX + 1.3, 0.8, 1.0, 0.75, "#9a6a3e"); S.chair(E.scene, KX + 1.3, 1.35, Math.PI, "#2f7de1"); S.chair(E.scene, KX + 1.3, 0.25, 0, "#2f7de1");
  E.cyl(0.08, 0.06, 0.1, E.mat("#f4f1ea"), KX + 1.2, 0.77, 0.7, 12);
  S.window_(E.scene, KX + 2.38, 1.0, 0.2, -HP, 1.0, 1.1, true); S.curtains(E.scene, KX + 2.36, 0.9, 0.2, -HP, 1.2, 1.4, "#e8643a");
  S.posterOn(E.scene, KX + 0.4, 1.65, -2.18, 0, "wave", 5, 0.4);
  // door (west wall) for my entrance
  W.kdoor = S.door(E.scene, KX - 2.38, 1.0, HP, 0.45, "#4a6a3a", "#2a2420");
  // the bike I sold him, leaning on the west wall
  const bike = E.group(KX - 2.2, 0, -0.75); bike.rotation.y = HP;
  const tyre = E.mat("#1d1d24"), frameM = E.mat("#2f9a5a");
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 8, 32), tyre); w.position.set(s * 0.52, 0.33, 0); bike.add(w); }
  const bar = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), m = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, L, 8), frameM); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); m.rotation.z = Math.atan2(y1 - y0, x1 - x0) - HP; m.castShadow = true; bike.add(m); };
  bar(-0.52, 0.33, -0.05, 0.33); bar(-0.05, 0.33, -0.15, 0.78); bar(-0.15, 0.78, 0.38, 0.78); bar(0.38, 0.78, -0.05, 0.33); bar(0.38, 0.78, 0.52, 0.33); bar(-0.52, 0.33, -0.15, 0.78); bar(0.38, 0.78, 0.42, 0.95);
  E.box(0.22, 0.05, 0.1, E.mat("#1d1d24"), -0.17, 0.8, 0, 0, bike); E.box(0.05, 0.03, 0.4, E.mat("#1d1d24"), 0.42, 0.95, 0, 0, bike);
  bike.rotation.z = 0.0;
  // wet ceiling stain + water streams + pots + puddles
  const stainT = tex("stain", 512, 512, (g, r, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(110,90,60,${0.25 + i * 0.12})`; g.beginPath(); g.ellipse(w / 2, h / 2, 230 - i * 50, 200 - i * 45, 0.3, 0, 7); g.fill(); } g.strokeStyle = "rgba(60,40,30,.8)"; g.lineWidth = 6; g.beginPath(); g.moveTo(120, 260); g.lineTo(200, 230); g.lineTo(260, 280); g.lineTo(340, 240); g.lineTo(400, 270); g.stroke(); });
  const st = E.plane(2.6, 2.4, E.mat(stainT, { transparent: true, noink: true }), KX + 0.1, 2.585, -0.25, 0, HP); st.userData.noink = true;
  W.streams = [];
  const streamM = E.mat("#8fd6ff", { transparent: true, opacity: 0.8, emissive: "#5ab8e8", ei: 0.35, noink: true });
  for (const [x, z, y0, pot] of [[KX - 0.75, -0.95, 0, 1], [KX + 0.7, -0.05, 0, 1], [KX - 0.3, 0.55, 0, 1], [KX - 1.1, -1.25, 0, 0], [KX - 0.45, -1.3, 0, 0], [KX + 0.35, -1.2, 0, 0], [KX + 0.95, -0.85, 0, 0], [KX + 0.55, 0.45, 0, 0], [KX - 0.95, -0.35, 0, 0], [KX + 1.2, -1.4, 0, 0], [KX - 0.1, -1.45, 0, 0]]) {
    E.sphere(pot ? 0.07 : 0.045, E.mat("#8fd6ff", { noink: true }), x, 2.56, z, 1, 0.6, 1).castShadow = false;
    const L = 2.6 - y0, s = E.cyl(pot ? 0.022 : 0.012, pot ? 0.03 : 0.016, L, streamM, x, y0, z, 8); s.castShadow = false; W.streams.push({ x, z, y0, s });
    if (pot) { E.cyl(0.17, 0.14, 0.2, E.mat("#c6ccd3"), x, 0, z, 18); const wt = E.cyl(0.155, 0.155, 0.01, waterM, x, 0.17, z, 18); wt.castShadow = false; }
  }
  W.drops = []; for (let i = 0; i < 18; i++) { const d = E.sphere(0.014, E.mat("#bfe9ff", { noink: true }), 0, 0, 0, 0.7, 1.4, 0.7); d.castShadow = false; W.drops.push(d); }
  const kp = E.box(3.6, 0.01, 2.6, waterB, KX, 0.0, -0.1); kp.castShadow = false;
  W.kitchenLight = new THREE.PointLight("#fff1d8", 0, 7, 1.2); W.kitchenLight.position.set(KX, 2.3, 0.4); E.scene.add(W.kitchenLight);
};

// ---------------- overlay helpers ----------------
const pill = (g, text, x, y, bg = "#ffd60a", fg = "#111", size = 58, rot = 0) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.font = `bold ${size}px 'Archivo Black'`; const tw = g.measureText(text).width; g.fillStyle = bg; rrect(g, -tw / 2 - 34, -size * 0.85, tw + 68, size * 1.7, 24); g.fill();
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 0, 3); g.restore();
};
const coin = (g, x, y, r) => { g.fillStyle = "#e8a83a"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "#ffd36a"; g.beginPath(); g.arc(x, y, r * 0.78, 0, 7); g.fill(); g.fillStyle = "#b5761a"; g.font = `bold ${r * 1.1}px 'Archivo Black'`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("¢", x, y + 2); };
/** "+1¢" notification bubble */
const bubble = (g, x, y, word, s = 1, a = 1) => {
  g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s);
  g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 14; g.fillStyle = "#ffffff"; rrect(g, -200, -58, 440, 120, 30); g.fill(); g.shadowColor = "transparent";
  coin(g, -138, 0, 34);
  g.fillStyle = "#18a058"; g.font = "bold 40px 'Archivo Black'"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("+$0.01", -94, -16);
  g.fillStyle = "#1d1d24"; g.font = "bold 40px 'Archivo Black'"; g.fillText(word ? `“${word}”` : "", -94, 26);
  g.restore();
};
/** bank app phone: mode list|order|bike|request|note; t = frames into the shot */
const phoneUI = (g, mode, t, f) => {
  const X = 140, Y = 150, PW = 800, PHh = 1270;
  g.save();
  g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(0, 0, 1080, 1920);
  const k = ease(t / 6); g.translate(540, Y + PHh / 2); const cr = 0.9 + 0.1 * k + 0.0016 * t; g.scale(cr, cr); g.rotate(0.004 * Math.sin(t * 0.09)); g.translate(-540, -(Y + PHh / 2));
  g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 40; g.fillStyle = "#16161c"; rrect(g, X - 22, Y - 22, PW + 44, PHh + 44, 70); g.fill(); g.shadowColor = "transparent";
  g.fillStyle = "#f3f5f8"; rrect(g, X, Y, PW, PHh, 52); g.fill();
  g.save(); rrect(g, X, Y, PW, PHh, 52); g.clip();
  // header
  g.fillStyle = "#0f8a5f"; g.fillRect(X, Y, PW, 200);
  g.fillStyle = "#fff"; g.font = "bold 36px 'Fira Sans'"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(mode === "request" || mode === "note" ? "6:41 PM" : "6:12 PM", X + 50, Y + 48);
  g.font = "bold 58px 'Archivo Black'"; g.fillText(mode === "bike" ? "Activity · May" : "Activity", X + 50, Y + 135);
  const row = (i, name, note, amt, hi, col = "#18a058", yy) => {
    const y = yy ?? Y + 230 + i * 128;
    if (y > Y + PHh - 20 || y < Y + 150) return;
    g.fillStyle = hi ? "#fff4b8" : "#ffffff"; rrect(g, X + 26, y, PW - 52, 112, 24); g.fill();
    coin(g, X + 90, y + 56, 34);
    g.fillStyle = "#6b7078"; g.font = "bold 32px 'Fira Sans'"; g.textAlign = "left"; g.fillText(name, X + 146, y + 34);
    g.fillStyle = "#1d1d24"; g.font = "bold 44px 'Archivo Black'"; g.fillText(note, X + 146, y + 80);
    g.fillStyle = col; g.font = "bold 44px 'Archivo Black'"; g.textAlign = "right"; g.fillText(amt, X + PW - 50, y + 56); g.textAlign = "left";
  };
  if (mode === "list") {
    const n = Math.min(41, 36 + Math.floor(t / 7)), scroll = 0;
    for (let i = 0; i < 8; i++) { const idx = n - 1 - i; if (idx < 0) break; row(i, "G. OKAFOR", `“${WORDS[idx]}”`, "+$0.01", i === 0 && t % 7 < 4, "#18a058", Y + 230 + i * 128 - scroll); }
    pill(g, `×${n}`, X + PW - 120, Y + 135, "#ffd60a", "#111", 52);
  } else if (mode === "order") {
    g.fillStyle = "#0f8a5f"; g.font = "bold 34px 'Fira Sans'"; g.textAlign = "left";
    const shown = Math.min(15, 1 + Math.floor(t / 2.2));
    for (let i = 0; i < 8; i++) { const idx = i; row(i, "G. OKAFOR", `“${WORDS[idx]}”`, "+$0.01", i < shown && i === Math.min(7, shown - 1)); }
    pill(g, "↓ OLDEST FIRST", X + PW - 230, Y + 135, "#ffd60a", "#111", 40);
  } else if (mode === "bike") {
    row(0, "G. OKAFOR · MAY 3", "“BIKE”", "+$80.00", true, "#18a058");
    row(1, "PIZZA PALACE", "Large pepperoni", "−$14.50", false, "#d6334a");
    row(2, "BUS PASS", "Monthly", "−$45.00", false, "#d6334a");
    row(3, "GYM", "Membership", "−$30.00", false, "#d6334a");
    row(4, "SALARY", "April", "+$1,840.00", false, "#18a058");
    pill(g, "HE PAID ME FOR THE BIKE", 540, Y + 900, "#e5322d", "#fff", 44);
  } else if (mode === "request" || mode === "note") {
    for (let i = 0; i < 8; i++) row(i, "G. OKAFOR", `“${WORDS[40 - i]}”`, "+$0.01", false);
    g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(X, Y, PW, PHh);
    const s = mode === "request" ? 1.3 - 0.3 * ease(t / 7) : 1;
    g.save(); g.translate(540, Y + 640); g.scale(s, s);
    g.fillStyle = "#ffffff"; rrect(g, -340, -400, 680, 800, 44); g.fill();
    g.fillStyle = "#e5322d"; rrect(g, -340, -400, 680, 120, 44); g.fill(); g.fillRect(-340, -330, 680, 50);
    g.fillStyle = "#fff"; g.font = "bold 46px 'Archivo Black'"; g.textAlign = "center"; g.fillText("PAYMENT REQUEST", 0, -336);
    g.fillStyle = "#6b7078"; g.font = "bold 38px 'Fira Sans'"; g.fillText("from G. OKAFOR (downstairs)", 0, -220);
    g.fillStyle = "#1d1d24"; g.font = "bold 118px 'Archivo Black'"; g.fillText("$2,000.00", 0, -100);
    const hi = mode === "note";
    g.fillStyle = hi ? "#fff4b8" : "#f3f5f8"; rrect(g, -290, -10, 580, 200, 26); g.fill();
    g.fillStyle = "#6b7078"; g.font = "bold 34px 'Fira Sans'"; g.fillText("NOTE", 0, 30);
    g.fillStyle = "#1d1d24"; g.font = "bold 48px 'Archivo Black'"; if (!hi) g.fillText("• • •", 0, 110); else { if (t > 4) g.fillText("“New ceiling.", 0, 88); if (t > 28) g.fillText("Nice haircut.”", 0, 148); }
    g.fillStyle = "#18a058"; rrect(g, -290, 240, 270, 110, 55); g.fill(); g.fillStyle = "#d4d6da"; rrect(g, 20, 240, 270, 110, 55); g.fill();
    g.fillStyle = "#fff"; g.font = "bold 46px 'Archivo Black'"; g.fillText("PAY", -155, 298); g.fillStyle = "#5b5f66"; g.fillText("DECLINE", 155, 298);
    g.restore();
  }
  g.restore();
  g.restore();
};

// ---------------- lights ----------------
const SHOP = { bg: "#1a1a24", sky: "#fff6ea", ground: "#5a6a66", hemi: 0.95, amb: 0.3, ambCol: "#fff1dc", sun: { color: "#fff1d0", i: 0.55, dir: [0.3, 1, 0.8], at: [0, 0.8, -1], size: 5 },
  points: [{ color: "#fff2dc", i: 1.2, pos: [0.3, 2.4, 0.4], dist: 6 }, { color: "#dff4ff", i: 0.6, pos: [-2.2, 2.2, 0.5], dist: 5 }], tint: "#fff8f0" };
const BATH = { bg: "#e9f6ff", sky: "#f4fbff", ground: "#7a8a9a", hemi: 0.95, amb: 0.3, ambCol: "#eaf6ff", sun: { color: "#ffffff", i: 0.5, dir: [0.2, 1, 0.8], at: [BX, 0.5, -0.5], size: 3 },
  points: [{ color: "#ffffff", i: 1.2, pos: [BX, 2.2, 0.3], dist: 5 }], tint: "#ffffff" };
const KIT = { bg: "#141822", sky: "#eaf2ff", ground: "#6a5a4a", hemi: 0.85, amb: 0.28, ambCol: "#e8f0ff", sun: { color: "#fff4e0", i: 0.45, dir: [0.4, 1, 0.9], at: [KX, 0.8, -0.3], size: 4.5 },
  points: [{ color: "#fff1d8", i: 1.2, pos: [KX, 2.3, 0.6], dist: 6 }, { color: "#bfe0ff", i: 0.5, pos: [KX - 1.6, 1.8, 1.2], dist: 4 }], tint: "#fbf8f4" };
const FACE = SEATH + 0.72; // seated face height
const SFACE = 1.33; // standing face height (card 1.8)

// ---------------- frame ----------------
export const frame = (E, f) => {
  const s = shotAt(f), id = s.id;
  let cam, light = SHOP, dof = { cInf: 0 }, grade = undefined, flash = 0;
  const near = (x, z, dz = 1.9, yo = 0.1) => ({ pos: [x, FACE + yo, z + dz], look: [x, FACE - 0.05, z] });
  if (id === "cold" || id === "loop") {
    cam = mv(f, { a: 0, b: 62 }, { pos: [ME.x + 0.05, FACE + 0.1, ME.z + 2.25], look: [ME.x - 0.12, FACE - 0.1, ME.z], fov: 48 }, { pos: [ME.x + 0.05, FACE + 0.08, ME.z + 1.95], look: [ME.x - 0.12, FACE - 0.08, ME.z], fov: 46 });
    dof = { cInf: 3, focus: 1.6 };
  } else if (id === "note") {
    cam = mv(f, s, { pos: [ME.x - 0.2, FACE + 0.12, ME.z + 2.3], look: [ME.x - 0.3, FACE - 0.1, ME.z], fov: 48 }, { pos: [ME.x - 0.2, FACE + 0.1, ME.z + 2.0], look: [ME.x - 0.28, FACE - 0.08, ME.z], fov: 46 });
    dof = { cInf: 3, focus: 1.6 };
  } else if (id === "barber") {
    cam = mv(f, s, { pos: [0.9, 1.55, 1.6], look: [-0.25, 1.25, -1.3], fov: 50 }, { pos: [0.75, 1.55, 1.3], look: [-0.3, 1.3, -1.4], fov: 46 });
    dof = { cInf: 2, focus: 3.0 };
  } else if (id === "me2") {
    cam = mv(f, s, { pos: [ME.x + 0.1, FACE + 0.08, ME.z + 1.95], look: [ME.x + 0.02, FACE - 0.04, ME.z], fov: 42 }, { pos: [ME.x + 0.1, FACE + 0.06, ME.z + 1.6], look: [ME.x + 0.02, FACE - 0.02, ME.z], fov: 40 });
    dof = { cInf: 4, focus: 1.3 };
  } else if (id === "list" || id === "order") {
    cam = mv(f, s, { pos: [ME.x, FACE, ME.z + 1.6], look: [ME.x, FACE - 0.1, ME.z], fov: 46 }, { pos: [ME.x, FACE, ME.z + 1.45], look: [ME.x, FACE - 0.1, ME.z], fov: 45 });
    dof = { cInf: 10, focus: 0.5 };
  } else if (id === "hi") {
    cam = mv(f, s, { pos: [OK.x + 0.2, 1.42, OK.z + 2.3], look: [OK.x, 1.12, OK.z], fov: 46 }, { pos: [OK.x + 0.15, 1.4, OK.z + 1.95], look: [OK.x, 1.14, OK.z], fov: 44 });
    light = KIT; dof = { cInf: 3, focus: 1.9 };
  } else if (id === "bath") {
    cam = mv(f, s, { pos: [BX + 0.6, 1.45, 1.25], look: [BX - 0.4, 0.45, -0.95], fov: 52 }, { pos: [BX + 0.45, 1.3, 0.95], look: [BX - 0.45, 0.5, -0.95], fov: 50 });
    light = BATH; dof = { cInf: 2, focus: 2.0 };
  } else if (id === "ceiling") {
    cam = mv(f, s, { pos: [KX - 0.2, 0.9, 1.9], look: [KX - 0.55, 1.5, -1.0], fov: 58 }, { pos: [KX - 0.25, 0.9, 1.6], look: [KX - 0.6, 1.6, -1.0], fov: 56 });
    light = KIT; dof = { cInf: 2, focus: 2.4 };
  } else if (id === "bike") {
    cam = mv(f, s, { pos: [KX - 0.4, 1.4, 1.75], look: [KX - 1.65, 1.0, -0.65], fov: 52 }, { pos: [KX - 0.5, 1.4, 1.45], look: [KX - 1.7, 1.05, -0.65], fov: 50 });
    light = KIT; dof = { cInf: 2, focus: 2.4 };
  } else if (id === "bikeUI") {
    cam = { pos: [KX - 0.5, 1.4, 1.45], look: [KX - 1.7, 1.05, -0.65], fov: 50 }; light = KIT; dof = { cInf: 10, focus: 0.5 };
  } else if (id === "run") {
    cam = mv(f, s, { pos: [ME.x + 0.2, 1.45, 3.3], look: [ME.x - 0.2, 1.05, -1.0], fov: 54 }, { pos: [ME.x + 0.2, 1.45, 3.1], look: [ME.x - 0.1, 1.1, -0.5], fov: 52 });
    dof = { cInf: 1.5, focus: 2.5 };
  } else if (id === "rain") {
    cam = mv(f, s, { pos: [KX - 0.1, 1.6, 4.0], look: [KX - 0.3, 1.25, -0.2], fov: 60 }, { pos: [KX - 0.12, 1.58, 3.7], look: [KX - 0.3, 1.25, -0.2], fov: 58 });
    light = KIT; dof = { cInf: 1.5, focus: 3.4 };
  } else if (id === "typing" || id === "grin") {
    const a = id === "typing" ? { pos: [OK.x + 0.25, 1.3, OK.z + 2.7], look: [OK.x, 1.18, OK.z], fov: 58 } : { pos: [OK.x - 0.1, 1.3, OK.z + 2.7], look: [OK.x, 1.2, OK.z], fov: 58 };
    cam = mv(f, s, a, { pos: [a.pos[0], a.pos[1] - 0.03, a.pos[2] - 0.3], look: a.look, fov: a.fov - 2 });
    light = KIT; dof = { cInf: 3, focus: 2.0 };
  } else if (id === "buzz") {
    cam = mv(f, s, { pos: [KX - 0.8, 1.5, 2.95], look: [KX - 0.95, 1.38, 0.65], fov: 46 }, { pos: [KX - 0.82, 1.5, 2.65], look: [KX - 0.95, 1.4, 0.65], fov: 44 });
    light = KIT; dof = { cInf: 3, focus: 1.7 };
  } else if (id === "request" || id === "noteUI") {
    cam = { pos: [KX - 0.82, 1.5, 2.65], look: [KX - 0.95, 1.4, 0.65], fov: 44 }; light = KIT; dof = { cInf: 10, focus: 0.4 };
  } else if (id === "sub") {
    cam = mv(f, s, { pos: [KX - 0.4, 1.5, 3.8], look: [KX - 0.4, 1.2, 0.1], fov: 54 }, { pos: [KX - 0.4, 1.48, 3.55], look: [KX - 0.4, 1.22, 0.1], fov: 53 });
    light = KIT; dof = { cInf: 1.5, focus: 2.8 };
  }
  if (["hi", "ceiling"].includes(id)) flash = f - s.a < 6 ? 0.8 * (1 - (f - s.a) / 6) : 0;
  if (id === "run" || id === "rain") flash = f - s.a < 5 ? 0.6 * (1 - (f - s.a) / 5) : 0;
  const kk = kick(f, KICKS);
  if (kk && cam) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; const a = 0.02; cam.pos[1] += kk * a; cam.look[1] += kk * a; cam.roll = (cam.roll ?? 0) + kk * 0.015; }
  return { cam, light, dof, grade, flash, shot: id };
};

// ---------------- place ----------------
const me = { outfit: "pennyMe", seed: 41 }, ok = { outfit: "okafor", seed: 42 }, barb = { outfit: "barber", seed: 43 };
export const place = (E, f, st) => {
  const id = st.shot, O = E.overlay;
  const bl = (sd) => blinkAt(f, sd);
  const inShop = ["cold", "loop", "list", "note", "barber", "me2", "order", "run"].includes(id);
  const inKit = ["hi", "ceiling", "bike", "bikeUI", "rain", "typing", "buzz", "request", "noteUI", "grin", "sub"].includes(id);
  // barber pole spins
  W.poleT.offset.y = (f * 0.012) % 1;
  // ---- barbershop ----
  if (inShop) {
    // other customer + barber 2 at the left chair
    person({ outfit: "tomCap", seed: 51, expr: id === "barber" ? "laugh" : id === "run" ? "laugh" : "neutral", blink: bl(51), x: -1.95, z: -1.2, h: 1.76, mode: "sit", seat: SEATH, shake: id === "barber" || id === "run" ? f * 0.5 : 0 });
    person({ outfit: "miaOrange", seed: 52, expr: id === "run" ? "shock" : "smile", pose: "raise", held: "clippers", blink: bl(52), x: -2.45, z: -1.5, h: 1.74, mode: "stand", look: 1 });
    // bench customers
    person({ outfit: "commuterB", seed: 53, expr: id === "barber" || id === "run" ? "laugh" : "neutral", pose: id === "run" ? "point" : "hang", blink: bl(53), x: 2.75, z: -1.0, h: 1.76, mode: "sit", seat: SEAT.bench, look: -1, shake: id === "barber" ? f * 0.5 : 0 });
    person({ outfit: "diner3", seed: 54, expr: id === "barber" ? "grin" : id === "run" ? "shock" : "neutral", pose: "phone", held: "phone", blink: bl(54), x: 2.75, z: 0.05, h: 1.72, mode: "sit", seat: SEAT.bench, look: -1 });
    // me
    if (id !== "run") {
      let ex = "shock", pose = "phoneHigh", look = 0, shake = 0, tilt = 0;
      if (id === "cold" || id === "loop") { ex = "shock"; shake = f * 0.9; }
      if (id === "note") ex = f < 160 ? "dazed" : "nervous";
      if (id === "barber") ex = "nervous";
      if (id === "me2") { ex = f < 280 ? "stern" : "dazed"; tilt = 0.05; }
      person({ ...me, expr: ex, pose, held: "phone", glow: true, blink: id === "cold" ? 0 : bl(41), x: ME.x, z: ME.z, h: 1.78, mode: "sit", seat: SEATH, look, shake, headTilt: tilt });
    } else {
      // getting up and striding to the door (towards camera), cape on, half haircut
      const k = smooth((f - 612) / 52), z = lerp(ME.z + 0.45, 1.05, k), x = lerp(ME.x, ME.x + 0.15, k);
      person({ ...me, expr: "shock", pose: "headGrab", blink: 0, x, z, h: 1.78, mode: "stroll", phase: ((f - 606) / 30 * 1.6) % 1, look: 0 });
    }
    // barber
    let bex = "smile", bpose = "raise", bheld = "clippers", bshake = 0;
    if (id === "cold" || id === "loop") { bex = "shock"; }
    if (id === "note") bex = "dazed";
    if (id === "barber") { bex = f < 236 ? "laugh" : "stern"; bpose = f < 236 ? "raise" : "point"; bheld = f < 236 ? "clippers" : undefined; bshake = f < 236 ? f * 0.5 : 0; }
    if (id === "me2" || id === "order" || id === "list") bex = "neutral";
    if (id === "run") { bex = "shock"; bpose = "shrug"; bheld = undefined; }
    person({ ...barb, expr: bex, pose: bpose, held: bheld, blink: bl(43), x: id === "run" ? ME.x - 0.55 : BARB.x, z: BARB.z, h: 1.8, mode: "stand", look: id === "barber" ? 1 : 0, shake: bshake });
  }
  // ---- bathroom ----
  if (id === "bath") { W.duck.position.y = 0.6 + 0.015 * Math.sin(f * 0.3); W.duck.rotation.y = f * 0.02; W.tapStream.scale.x = W.tapStream.scale.z = 1 + 0.15 * Math.sin(f * 1.7); }
  // ---- kitchen ----
  const raining = inKit;
  for (const st2 of W.streams) st2.s.visible = raining && (st2.s.geometry.parameters.radiusTop > 0.02 || ["rain", "sub", "buzz", "request", "noteUI"].includes(id));
  W.drops.forEach((d, i) => {
    const s2 = W.streams[i % 3], ph = ((f * 0.07 + i * 0.37) % 1);
    d.visible = raining; d.position.set(s2.x + Math.sin(i * 3.1) * 0.18 * ph, 0.25 + ph * 0.5 * Math.abs(Math.sin(i)), s2.z + Math.cos(i * 2.3) * 0.18 * ph);
  });
  if (inKit) {
    const umb = ["rain", "typing", "grin", "sub", "buzz", "request", "noteUI"].includes(id);
    let ex = "nervous", pose = umb ? "umbPhone" : "phone", held = umb ? "umbrella" : "phone", held2 = umb ? "phone" : undefined, look = 0, sh = 0;
    if (id === "hi") { ex = "stern"; sh = f * 0.15; }
    if (id === "ceiling") { ex = "shock"; pose = "shrug"; held = undefined; look = -1; }
    if (id === "bike" || id === "bikeUI") { ex = "stern"; }
    if (id === "rain") ex = "nervous";
    if (id === "typing") ex = f < 770 ? "stern" : "smile_closed";
    if (id === "grin") { ex = "smile_closed"; look = -1; }
    if (id === "sub") { ex = "grin"; look = -1; }
    const okx = id === "bike" || id === "bikeUI" ? KX - 1.3 : id === "ceiling" ? KX - 0.3 : OK.x, okz = id === "bike" || id === "bikeUI" ? -0.35 : id === "ceiling" ? -0.1 : OK.z;
    person({ ...ok, expr: ex, pose, held, held2, glow: true, blink: bl(42), x: okx, z: okz, h: 1.72, mode: "stand", look, shake: sh });
    if (id === "ceiling") { E.cyl; }
    // me in the doorway
    if (["rain", "buzz", "request", "noteUI", "sub", "grin"].includes(id)) {
      let mex = "shock", mpose = "headGrab", mheld, mlook = 1;
      if (id === "buzz" || id === "request" || id === "noteUI") { mex = f < 830 ? "dazed" : "shock"; mpose = "phone"; mheld = "phone"; mlook = 0; }
      if (id === "sub") { mex = f < 1030 ? "shock" : "nervous"; mpose = "cheeks"; mlook = 1; }
      person({ ...me, expr: mex, pose: mpose, held: mheld, glow: true, blink: bl(41), x: KX - 0.95, z: 0.65, h: 1.78, mode: "stand", look: mlook, shake: id === "buzz" && f > 826 ? f * 0.8 : 0 });
    }
  }
  // ---------- overlays ----------
  const t = f - st.shot && 0;
  const sh = shotAt(f), ts = f - sh.a;
  if (id === "cold" || id === "loop") {
    const vf = id === "loop" ? ts : f;
    const CW = ["HURRY.", "BATH", "CEILING.", "WATER", "HELLO?", "UMBRELLA.", "HURRY.", "RAINING", "PLEASE", "COMING", "MY", "KITCHEN."];
    for (let i = 0; i < 12; i++) {
      const right = i % 2 === 1, born = (Math.floor(i / 2) - 2) * 26 - 4, age = vf - born; if (age < 0) continue;
      const y = (right ? 800 : 740) - age * 4.2, x = right ? 790 : 290;
      if (y < 440) continue;
      bubble(O, x, y, CW[i], 0.95 * (born < 0 ? 1 : 0.5 + 0.5 * ease(age / 5)), Math.min(1, (y - 440) / 60));
    }
    pill(O, "6:12 PM", 540, 220, "#ffd60a", "#111", 66);
    pill(O, `+1¢ × ${Math.min(41, 20 + Math.floor(vf * 1.2))}`, 540, 370, "#18a058", "#fff", 64);
  }
  if (id === "note") {
    const ws = ["HURRY.", "ASKING.", "FOR", "YOU", "THANK", "FINE."];
    ws.forEach((w, i) => { const age = ts - i * 9; if (age < 0) return; bubble(O, 540 + (i % 2 ? 200 : -200), 1180 - i * 150 - age * 0.8, w, 0.95 * ease(age / 6) + 0.05); });
    if (ts > 40) pill(O, "???", 540, 300, "#ffd60a", "#111", 80, -0.05);
  }
  if (id === "barber" && f >= 205) pill(O, "“SCAMMER. BLOCK IT.”", 540, 300, "#ffffff", "#111", 56, -0.03);
  if (UI.includes(id)) phoneUI(O, id === "bikeUI" ? "bike" : id === "noteUI" ? "note" : id, ts, f);
  if (id === "hi") {
    const words = ["HI,", "IT'S", "MISTER", "OKAFOR,", "DOWNSTAIRS."];
    words.forEach((w, i) => { const at = [334, 348, 360, 372, 384][i]; if (f < at) return; bubble(O, 290 + (i % 2) * 500, 330 + i * 130, w, 0.95 * ease((f - at) / 5) + 0.05); });
  }
  if (id === "bath") pill(O, "MY BATH", 540, 260, "#2f7de1", "#fff", 62);
  if (id === "ceiling") pill(O, "HIS CEILING", 540, 260, "#e5322d", "#fff", 62);
  if (id === "bike" && f >= 512) pill(O, "THE BIKE I SOLD HIM", 540, 260, "#ffd60a", "#111", 58);
  if (id === "run" && f >= 620) pill(O, "HALF A HAIRCUT", 540, 260, "#e5322d", "#fff", 66, -0.04);
  if (id === "typing") {
    const ws = ["YOU'RE", "HERE.", "HELLO."];
    ws.forEach((w, i) => { const at = 748 + i * 14; if (f < at) return; bubble(O, 540, 300 + i * 140, w, 1.0 * ease((f - at) / 5) + 0.05); });
  }
  if (id === "buzz" && f >= 822) pill(O, "1 NEW NOTIFICATION", 540, 280, "#1d1d24", "#fff", 52);
  const cap = captionsAt(PH, f / 30);
  const subOn = f >= SUBF && id !== "loop";
  const capY = subOn ? 1330 : UI.includes(id) ? 1610 : 1520;
  if (cap) drawCaption(O, cap, capY);
  if (subOn) subscribeBar(O, f - SUBF, CLICK - SUBF, 1700);
};
