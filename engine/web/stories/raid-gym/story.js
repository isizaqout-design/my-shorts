// "6 Gamers Showed Up at My Door at 2:26 AM… for My Bedroom" — CREEPY STORY (subject: gaming). Voice 2 (Kokoro am_michael x1.12). 30 fps.
// Sets: my bedroom with gaming desk + AR player avatars (x=0), building corridor at night (x=30), my dark entrance hall (x=60).
// Phone UI (monster-catching game "CRITTER QUEST") is drawn in the overlay inside a phone bezel over a blurred 3D background.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt, OUTFITS, SEAT } from "../../people.js";
import { tex } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
// narrator: shaved head, thick auburn beard, fair skin, lime-green tee, charcoal sweatpants, red slippers (new look)
OUTFITS.raidMe = { jacket: "#a6d936", pants: "#2b2d3a", boots: "#d6423a", hat: "none", skin: "#f2c4a4", beard: "#9a4420", moustache: "#9a4420" };
// strangers in the corridor (2 AM players)
OUTFITS.raidRobe = { jacket: "#2fa3a0", pants: "#1f6f6c", dress: "#2fa3a0", boots: "#e9e4d8", hat: "hair", hair: "#1a1412", skin: "#a8704a", moustache: "#1a1412", build: "stout" };
OUTFITS.raidCurl = { jacket: "#f08ab0", pants: "#b05a7a", dress: "#f08ab0", boots: "#f4f1ea", hat: "hair", hair: "#e0b33a", skin: "#f0c8a8" };
OUTFITS.raidTeen = { jacket: "#f2c14e", pants: "#3b3f52", boots: "#f4f1ea", hat: "cap", cap: "#2f7de1", skin: "#7a4a30" };
OUTFITS.raidOld = { jacket: "#8a9ab8", pants: "#5a6a8a", boots: "#6b4a30", hat: "hair", hair: "#eeeae0", skin: "#ecd0b6", moustache: "#eeeae0", glasses: "#3a2418" };
OUTFITS.raidGirl = { jacket: "#e8643a", pants: "#2c2c38", dress: "#e8643a", boots: "#2b2b33", hat: "hair", hair: "#141012", skin: "#c48a5a", glasses: "#141012" };
OUTFITS.raidCap = { jacket: "#4a4f5a", pants: "#2c3e5c", boots: "#e9e4d8", hat: "cap", cap: "#e5322d", skin: "#e0b48f" };
// AR avatars (game players), one flat colour each
const AV = [[-1.0, -1.75, "#ff4fd8", "ZAPQUEEN", 41], [1.0, -1.75, "#3ad0ff", "N1GHTOWL", 27], [-1.08, -0.7, "#ffd23a", "RAIDDAD", 55],
  [1.08, -0.7, "#7dff5a", "GRANDPA_GO", 33], [-0.74, 0.45, "#ff8a3a", "CURLZ", 19], [0.74, 0.45, "#b07aff", "SL33PY", 12]];
AV.forEach(([, , c], i) => { OUTFITS["av" + i] = { jacket: c, pants: c, boots: "#ffffff", hat: "cap", cap: "#ffffff", skin: c }; });
OUTFITS.avRoomie = { jacket: "#5a5f6a", pants: "#3a3d46", boots: "#2a2c33", hat: "cap", cap: "#2a2c33", skin: "#7a7f8a" };

const SH = [
  { id: "cold", a: 0, b: 70 }, { id: "map1", a: 70, b: 132 }, { id: "map2", a: 132, b: 208 }, { id: "doorCU", a: 208, b: 250 }, { id: "walk", a: 250, b: 284 },
  { id: "open", a: 284, b: 336 }, { id: "meDoor", a: 336, b: 366 }, { id: "robe", a: 366, b: 420 }, { id: "raidUI", a: 420, b: 485 }, { id: "added", a: 485, b: 546 },
  { id: "gymName", a: 546, b: 599 }, { id: "rule", a: 599, b: 640 }, { id: "lookback", a: 640, b: 692 }, { id: "tap", a: 692, b: 748 }, { id: "photo", a: 748, b: 806 },
  { id: "photoZoom", a: 806, b: 857 }, { id: "addedBy", a: 857, b: 900 }, { id: "roomie", a: 900, b: 936 }, { id: "alone", a: 936, b: 978 },
  { id: "sub", a: 978, b: TOTAL - 14 }, { id: "loop", a: TOTAL - 14, b: TOTAL },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const SUBF = 980, CLICK = 1022, TAPF = 706;
const KICKS = [0, 70, 208, 284, 366, 546, 640, 748, 806, 900, 936];
const CX = 30, NX = 60; // corridor, entrance hall
let W = {};
const L3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lerp = (a, b, t) => a + (b - a) * t;
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

export const build = (E) => {
  const HP = Math.PI / 2;
  // ================= BEDROOM (x = 0) =================
  const wallT = tex("rgWall", 512, 512, (g, r, w, h) => { g.fillStyle = "#1f5a4a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c9a24a"; g.lineWidth = 3; g.globalAlpha = 0.55;
    for (let i = -1; i < 9; i++) for (let j = -1; j < 9; j++) { const x = i * 64 + (j % 2) * 32, y = j * 64; g.beginPath(); g.moveTo(x, y - 18); g.lineTo(x + 12, y); g.lineTo(x, y + 18); g.lineTo(x - 12, y); g.closePath(); g.stroke(); } }, 3, 1.5);
  S.room({ x: 0, z: 0.9, w: 4.2, d: 6.0, h: 2.6, floor: P.planks("#a8784a", 3, 3), wall: wallT, ceil: P.plaster("#e9e1d3", 2, 2), walls: ["n", "e", "w"], skirt: "#e9e1d3" });
  const sheet = P.fabric("#e8644a", "#ffd9c8", "check", 3, 3);
  S.bed(E.scene, 0, -0.95, 0, sheet, "#5a3a2a");
  W.blanket = S.blanket(E.scene, 0, 0.55, -0.8, 0, sheet, 1.46, 1.0, 0.16);
  W.blanket2 = S.blanket(E.scene, 0, 0.64, -0.42, 0, sheet, 1.46, 1.3, 0.2);
  S.rug(E.scene, 0, 0.9, 2.2, 1.3, "#2a3a6a");
  S.window_(E.scene, -2.09, 0.95, -0.4, HP, 1.0, 1.25, true); S.curtains(E.scene, -2.08, 0.75, -0.4, HP, 1.4, 1.65, "#d6a23a");
  // gaming desk (east), monitor, keyboard, chair
  S.table(E.scene, 1.62, 0.95, 0.8, 1.2, "#2b2b33");
  E.box(0.06, 0.5, 0.95, E.mat("#14161c"), 1.95, 0.86, 0.95);
  const monT = tex("rgMon", 512, 300, (g, r, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#2a1a5a"); gr.addColorStop(1, "#0a3a5a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = "#ffd23a"; g.font = "bold 54px 'Archivo Black'"; g.textAlign = "center"; g.fillText("CRITTER", w / 2, 120); g.fillStyle = "#3ad0ff"; g.fillText("QUEST", w / 2, 190); g.fillStyle = "#ff4fd8"; g.fillRect(140, 230, 232, 16); });
  E.plane(0.88, 0.44, E.mat(monT, { emissive: "#ffffff", emap: monT, ei: 0.9 }), 1.915, 0.89, 0.95, -HP).userData.noink = true;
  E.box(0.22, 0.02, 0.5, E.mat("#1d1d24"), 1.6, 0.77, 0.95); E.box(0.18, 0.012, 0.44, E.mat("#ff4fd8", { emissive: "#ff4fd8", ei: 0.7 }), 1.6, 0.785, 0.95);
  // RGB LED strip along the ceiling of the north + east wall
  E.box(4.1, 0.03, 0.03, E.mat("#ff4fd8", { emissive: "#ff4fd8", ei: 1.2 }), 0, 2.5, -2.05);
  E.box(0.03, 0.03, 4.1, E.mat("#3ad0ff", { emissive: "#3ad0ff", ei: 1.2 }), 2.05, 2.5, 0);
  // posters + shelf with figures
  S.posterOn(E.scene, -1.35, 1.6, -2.07, 0, "game", 3, 0.5); S.posterOn(E.scene, 1.35, 1.6, -2.07, 0, "planet", 5, 0.5);
  S.shelf(E.scene, -2.05, 1.7, 1.2, HP, 0.9, 8, 5);
  for (let i = 0; i < 3; i++) E.sphere(0.06, E.mat(["#ff4fd8", "#ffd23a", "#3ad0ff"][i]), -1.98, 1.95, 0.9 + i * 0.25);
  S.plant(E.scene, -1.7, 0, -1.7, 1.0, "#2f7de1");
  W.phoneBed = S.phone(E.scene, 0.6, 0.75, -0.4); W.phoneBed.group.rotation.set(-HP, 0, 0.3); W.phoneBed.group.visible = false;
  // AR floor rings under the avatars
  const ringT = tex("rgRing", 256, 256, (g, r, w, h) => { g.strokeStyle = "#ffffff"; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 100, 0, 7); g.stroke(); g.globalAlpha = 0.35; g.fillStyle = "#ffffff"; g.beginPath(); g.arc(128, 128, 90, 0, 7); g.fill(); });
  W.rings = AV.map(([x, z, c]) => { const m = E.plane(0.62, 0.62, E.mat(ringT, { emissive: c, emap: ringT, ei: 1.2, transparent: true, opacity: 0.85, tint: c }), x, 0.012, z, 0, -HP); m.userData.noink = true; return m; });
  W.roomieRing = E.plane(0.62, 0.62, E.mat(ringT, { emissive: "#ff2a2a", emap: ringT, ei: 1.0, transparent: true, opacity: 0.85, tint: "#ff2a2a" }), 0, 0.012, 0.8, 0, -HP); W.roomieRing.userData.noink = true;

  // ================= CORRIDOR (x = CX) =================
  const cwT = tex("rgCorr", 512, 512, (g, r, w, h) => { g.fillStyle = "#f3e6c8"; g.fillRect(0, 0, w, h); g.fillStyle = "#e9d9b4"; for (let i = 0; i < 8; i++) g.fillRect(i * 64, 0, 6, h * 0.55);
    g.fillStyle = "#6a3a2a"; g.fillRect(0, h * 0.55, w, 14); g.fillStyle = "#5fae96"; g.fillRect(0, h * 0.55 + 14, w, h); g.fillStyle = "#4f9a84"; for (let i = 0; i < 16; i++) g.fillRect(i * 32, h * 0.55 + 14, 4, h); }, 4, 1);
  const carpetT = tex("rgCarpet", 512, 512, (g, r, w, h) => { g.fillStyle = "#a8452a"; g.fillRect(0, 0, w, h); g.fillStyle = "#c9663a"; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) { g.beginPath(); g.arc(i * 64 + 32, j * 64 + 32, 14, 0, 7); g.fill(); } g.strokeStyle = "#e8b04a"; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20); }, 4, 2);
  S.room({ x: CX, z: 0, w: 9, d: 4.4, h: 2.7, floor: carpetT, wall: cwT, ceil: P.plaster("#efe6d6", 3, 2), walls: ["n", "s", "e", "w"], skirt: "#6a3a2a" });
  // my door (north wall, open into the dark flat) + neighbours
  W.myDoor = S.door(E.scene, CX, -2.17, 0, -1.3, "#2f5aa0", "#05060a");
  W.flatGlow = E.plane(0.001, 0.001, E.mat("#7a3ac0", { emissive: "#9a5ae0", ei: 0.9 }), CX + 0.18, 0.55, -2.14); W.flatGlow.userData.noink = true;
  const plq = (label) => tex("rgPlq" + label, 256, 140, (g, r, w, h) => { g.fillStyle = "#2b2b33"; g.fillRect(0, 0, w, h); g.fillStyle = "#f2d27a"; g.font = "bold 92px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, w / 2, h / 2 + 4); });
  E.plane(0.24, 0.13, E.mat(plq("4B")), CX + 0.68, 1.55, -2.19);
  for (const [x, c, l] of [[CX - 3.0, "#c9a227", "4A"], [CX + 3.0, "#8a3a5a", "4C"]]) { S.door(E.scene, x, -2.17, 0, 0, c, "#141622"); E.plane(0.24, 0.13, E.mat(plq(l)), x + 0.68, 1.55, -2.19); }
  for (const [x, c, l] of [[CX - 1.6, "#3a8a5a", "4D"], [CX + 1.7, "#d6643a", "4E"]]) { const d = S.door(E.scene, x, 2.17, Math.PI, 0, c, "#141622"); E.plane(0.24, 0.13, E.mat(plq(l)), x - 0.68, 1.55, 2.19, Math.PI); }
  // sconces + ceiling lamps
  for (const x of [CX - 3.8, CX - 0.8, CX + 1.0, CX + 3.8]) for (const z of [-2.15, 2.15]) { E.box(0.16, 0.22, 0.08, E.mat("#ffe3a0", { emissive: "#ffd27a", ei: 1.0 }), x, 1.9, z); }
  for (const x of [CX - 2.5, CX, CX + 2.5]) E.box(0.7, 0.04, 0.3, E.mat("#fffbea", { emissive: "#fff6d8", ei: 1 }), x, 2.66, 0);
  // notice board, bike, plant, shoe rack, umbrella stand (south wall)
  const noteT = tex("rgNotice", 512, 380, (g, r, w, h) => { g.fillStyle = "#c9925a"; g.fillRect(0, 0, w, h); const items = [["QUIET AFTER 10 PM", "#ffffff"], ["BIKE ROOM KEY → 1A", "#fff3a0"], ["LOST CAT: BISCUIT", "#a8e0ff"]];
    items.forEach(([t, c], i) => { g.fillStyle = c; g.fillRect(24, 24 + i * 115, w - 48, 96); g.fillStyle = "#1d1d24"; g.font = "bold 40px 'Fira Sans'"; g.textAlign = "center"; g.fillText(t, w / 2, 86 + i * 115); g.fillStyle = "#e5322d"; g.beginPath(); g.arc(w / 2, 32 + i * 115, 8, 0, 7); g.fill(); });
    g.strokeStyle = "#6a4a2a"; g.lineWidth = 16; g.strokeRect(0, 0, w, h); });
  E.plane(1.0, 0.74, E.mat(noteT), CX + 0.05, 1.45, 2.19, Math.PI);
  const bike = E.group(CX - 0.4, 0, 2.0); for (const dx of [-0.42, 0.42]) { const wl = E.cyl(0.3, 0.3, 0.04, E.mat("#1d1d24"), dx, 0.3, 0, 24, bike); wl.rotation.x = HP; wl.position.y = 0.32; }
  E.box(0.9, 0.04, 0.04, E.mat("#2f7de1"), 0, 0.55, 0, 0, bike); E.box(0.04, 0.45, 0.04, E.mat("#2f7de1"), 0.25, 0.32, 0, 0, bike); E.box(0.2, 0.05, 0.08, E.mat("#1d1d24"), 0.25, 0.78, 0, 0, bike);
  S.plant(E.scene, CX + 2.7, 0, 1.9, 1.2, "#e5322d"); S.plant(E.scene, CX - 2.3, 0, -1.9, 1.1, "#f2c14e");
  E.box(0.8, 0.35, 0.3, E.mat(P.wood("#7a4a2a")), CX + 1.1, 0, -2.0); for (let i = 0; i < 3; i++) E.box(0.18, 0.08, 0.26, E.mat(["#e5322d", "#f4f1ea", "#2f7de1"][i]), CX + 0.85 + i * 0.25, 0.35, -2.0);

  // ================= MY ENTRANCE HALL (x = NX), dark =================
  const hallT = tex("rgHall", 512, 512, (g, r, w, h) => { g.fillStyle = "#7fb0d6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#a8cbe6"; g.lineWidth = 6; for (let j = 0; j < 10; j++) { g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(i * 64, j * 56 + (i % 2) * 22); g.stroke(); } }, 2, 1.5);
  S.room({ x: NX, z: 0, w: 2.6, d: 4.4, h: 2.6, floor: P.planks("#8a5a35", 2, 3), wall: hallT, ceil: P.plaster("#e9e1d3", 2, 2), walls: ["n", "s", "e", "w"] });
  S.door(E.scene, NX, -2.17, 0, 0, "#2f5aa0", "#141622");
  const stripT = tex("rgStrip", 512, 32, (g, r, w, h) => { g.fillStyle = "#ffd27a"; g.fillRect(0, 0, w, h); g.fillStyle = "#1a1210"; for (const x of [70, 150, 250, 330, 400]) g.fillRect(x, 0, 38, h); });
  W.strip = E.plane(0.84, 0.05, E.mat(stripT, { emissive: "#ffffff", emap: stripT, ei: 1.3 }), NX, 0.025, -2.065); W.strip.userData.noink = true;
  const poolT = tex("rgPool", 256, 256, (g, r, w, h) => { const gr = g.createRadialGradient(128, 0, 4, 128, 0, 200); gr.addColorStop(0, "rgba(255,210,122,.8)"); gr.addColorStop(1, "rgba(255,210,122,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const pool = E.plane(1.3, 0.9, E.mat(poolT, { emissive: "#ffd27a", emap: poolT, ei: 0.2, transparent: true, opacity: 0.5 }), NX, 0.008, -1.85, 0, -HP); pool.userData.noink = true; pool.visible = false;
  // bedroom door ajar at the far (south) end, AR glow inside
  S.door(E.scene, NX + 0.35, 2.17, Math.PI, 0.55, "#e9e1d3", "#8a4ad0");
  // coats on hooks + console with key bowl
  E.box(0.9, 0.05, 0.06, E.mat(P.wood("#6a4a2a")), NX + 1.24, 1.65, -0.6, HP);
  for (let i = 0; i < 3; i++) E.box(0.12, 0.7, 0.28, E.mat(["#3a6a3a", "#c9a227", "#5a3a6a"][i]), NX + 1.2, 0.95, -0.9 + i * 0.32);
  E.box(0.35, 0.75, 0.9, E.mat(P.wood("#8a5a35")), NX - 1.1, 0, 0.6); E.cyl(0.12, 0.08, 0.06, E.mat("#e5322d"), NX - 1.1, 0.75, 0.5);
  E.box(0.06, 0.6, 0.4, E.mat("#d6a23a"), NX - 1.26, 1.2, 0.6);
};

// ---------------- phone UI (overlay) ----------------
const PX = 166, PY = 150, PW = 748, PH2 = 1560; // bezel
const SX = PX + 20, SY = PY + 20, SW = PW - 40, SHh = PH2 - 40; // screen
const font = (g, sz, w = "bold", fam = "Fira Sans") => { g.font = `${w} ${sz}px '${fam}'`; };
const txt = (g, t, x, y, sz, col, align = "center", fam = "Archivo Black") => { g.font = `${sz}px '${fam}'`; g.fillStyle = col; g.textAlign = align; g.textBaseline = "middle"; g.fillText(t, x, y); };
const phoneShell = (g, f, sc, drawScreen) => {
  g.save(); g.translate(540, 930); g.scale(sc, sc); g.translate(-540, -930);
  g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 60; g.fillStyle = "#111216"; rrect(g, PX, PY, PW, PH2, 80); g.fill(); g.shadowColor = "transparent";
  g.save(); rrect(g, SX, SY, SW, SHh, 62); g.clip(); drawScreen(g);
  // status bar
  g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(SX, SY, SW, 86); txt(g, "2:26", SX + 70, SY + 46, 34, "#ffffff", "left", "Fira Sans");
  g.fillStyle = "#ffffff"; rrect(g, SX + SW - 120, SY + 32, 62, 28, 7); g.fill(); g.fillStyle = "#7dff5a"; g.fillRect(SX + SW - 116, SY + 36, 24, 20);
  g.restore();
  g.fillStyle = "#111216"; rrect(g, 540 - 70, SY + 14, 140, 34, 17); g.fill();
  g.restore();
};
const header = (g, sub) => {
  const gr = g.createLinearGradient(SX, SY + 86, SX, SY + 220); gr.addColorStop(0, "#3a1a7a"); gr.addColorStop(1, "#2a1458"); g.fillStyle = gr; g.fillRect(SX, SY + 86, SW, 150);
  txt(g, "CRITTER QUEST", 540, SY + 136, 50, "#ffd23a"); if (sub) txt(g, sub, 540, SY + 196, 36, "#c9b8ff", "center", "Fira Sans");
};
const token = (g, x, y, col, name, s = 1, grey = false) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.ellipse(0, 46, 34, 10, 0, 0, 7); g.fill();
  g.fillStyle = col; g.strokeStyle = "#111"; g.lineWidth = 5; rrect(g, -24, 0, 48, 46, 18); g.fill(); g.stroke();
  g.beginPath(); g.arc(0, -16, 24, 0, 7); g.fill(); g.stroke();
  g.fillStyle = grey ? "#ff3b30" : "#111"; g.beginPath(); g.arc(-8, -18, 4.5, 0, 7); g.arc(8, -18, 4.5, 0, 7); g.fill();
  if (name) { font(g, 36); const w = g.measureText(name).width + 24; g.fillStyle = grey ? "#ff3b30" : "rgba(10,10,20,.8)"; rrect(g, -w / 2, -84, w, 42, 21); g.fill(); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(name, 0, -62); }
  g.restore();
};
const chip = (g, t, x, y, bg, fg = "#fff", sz = 44) => { g.font = `${sz}px 'Archivo Black'`; const w = g.measureText(t).width + 56; g.fillStyle = bg; rrect(g, x - w / 2, y - sz * 0.8, w, sz * 1.6, sz * 0.8); g.fill(); txt(g, t, x, y + 2, sz, fg); };
/** city map around my building (centre cx, cy at zoom z) */
const cityMap = (g, cx, cy, z, f) => {
  g.fillStyle = "#1b2d40"; g.fillRect(SX, SY, SW, SHh);
  g.save(); g.translate(cx, cy); g.scale(z, z);
  g.fillStyle = "#2a5a3a"; g.beginPath(); g.ellipse(-260, -330, 190, 120, 0.3, 0, 7); g.fill(); g.beginPath(); g.ellipse(300, 360, 160, 110, -0.2, 0, 7); g.fill();
  g.strokeStyle = "#3f6488"; g.lineCap = "round";
  for (const [x0, y0, x1, y1, w] of [[-700, -140, 700, -140, 46], [-700, 170, 700, 170, 46], [-160, -900, -160, 900, 40], [190, -900, 190, 900, 40], [-700, 520, 700, -700, 30]]) { g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  g.strokeStyle = "#5a7fa6"; g.lineWidth = 4; g.setLineDash([18, 18]); for (const y of [-140, 170]) { g.beginPath(); g.moveTo(-700, y); g.lineTo(700, y); g.stroke(); } g.setLineDash([]);
  g.fillStyle = "#26384c"; for (const [x, y, w, h] of [[-420, -440, 200, 230], [-420, -80, 200, 200], [-420, 240, 200, 220], [240, -440, 220, 230], [240, -80, 220, 200], [240, 240, 200, 220], [-110, -440, 250, 230], [-110, 240, 250, 240]]) { rrect(g, x, y, w, h, 14); g.fill(); }
  // my building
  g.fillStyle = "#3a5a8a"; g.strokeStyle = "#ffd23a"; g.lineWidth = 8; rrect(g, -110, -90, 250, 210, 16); g.fill(); g.stroke();
  g.restore();
};
const gymTower = (g, x, y, s, t) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = "rgba(255,79,216,.25)"; g.beginPath(); g.ellipse(0, 10, 80 + 12 * Math.sin(t * 0.3), 24, 0, 0, 7); g.fill();
  g.fillStyle = "#e9e4f8"; g.strokeStyle = "#111"; g.lineWidth = 6; g.beginPath(); g.moveTo(-30, 0); g.lineTo(-18, -110); g.lineTo(18, -110); g.lineTo(30, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ff4fd8"; g.beginPath(); g.moveTo(0, -190); g.lineTo(44, -150); g.lineTo(0, -110); g.lineTo(-44, -150); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffffff"; g.globalAlpha = 0.7; g.beginPath(); g.moveTo(-10, -170); g.lineTo(6, -160); g.lineTo(-10, -140); g.fill(); g.globalAlpha = 1;
  g.restore();
};
/** floor plan of my flat: bedroom (left/top), hall, kitchen */
const floorPlan = (g, ox, oy, s, players, roomie, f) => {
  g.fillStyle = "#16243a"; g.fillRect(SX, SY, SW, SHh);
  g.save(); g.translate(ox, oy); g.scale(s, s);
  g.fillStyle = "#22364f"; rrect(g, -320, -420, 640, 840, 10); g.fill();
  g.strokeStyle = "#e9eef6"; g.lineWidth = 12; g.strokeRect(-320, -420, 640, 840);
  g.beginPath(); g.moveTo(-320, 60); g.lineTo(-60, 60); g.moveTo(40, 60); g.lineTo(320, 60); g.moveTo(80, 60); g.lineTo(80, 420); g.stroke();
  // front door gap on the bottom wall
  g.strokeStyle = "#16243a"; g.lineWidth = 16; g.beginPath(); g.moveTo(-200, 420); g.lineTo(-80, 420); g.stroke();
  g.strokeStyle = "#ffd23a"; g.lineWidth = 6; g.beginPath(); g.arc(-200, 420, 120, -Math.PI / 2, 0); g.stroke();
  txt(g, "BEDROOM", -300, -392, 34, "#9fb6d6", "left"); txt(g, "HALL", -120, 250, 36, "#9fb6d6"); txt(g, "KITCHEN", 200, 250, 34, "#9fb6d6"); txt(g, "FRONT DOOR", 40, 480, 30, "#ffd23a", "left");
  // bed
  g.fillStyle = "#e8644a"; g.strokeStyle = "#111"; g.lineWidth = 6; rrect(g, -110, -260, 220, 280, 18); g.fill(); g.stroke();
  g.fillStyle = "#fbf7ee"; rrect(g, -90, -244, 80, 50, 14); g.fill(); g.stroke(); rrect(g, 10, -244, 80, 50, 14); g.fill(); g.stroke();
  // gym tower on the bed
  gymTower(g, 0, -100, 0.9, f);
  for (const p of players) token(g, p.x, p.y, p.c, p.n, 1);
  if (roomie) { const pu = 1 + 0.12 * Math.sin(f * 0.5); g.strokeStyle = "rgba(255,59,48,.8)"; g.lineWidth = 8; g.beginPath(); g.arc(roomie.x, roomie.y + 10, 70 * pu, 0, 7); g.stroke(); token(g, roomie.x, roomie.y, "#5a5f6a", "ROOMMATE", 1.15, true); }
  g.restore();
};
const avPlan = (f, atDoor) => AV.map(([, , c, n], i) => {
  if (atDoor) return { x: -250 + (i % 3) * 90, y: 560 + Math.floor(i / 3) * 100, c, n: "" };
  const a = f * 0.035 + (i / 6) * Math.PI * 2; return { x: Math.cos(a) * 240, y: -100 + Math.sin(a) * 165, c, n };
});
const monster = (g, x, y, s, t) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  const gl = g.createRadialGradient(0, 0, 10, 0, 0, 260); gl.addColorStop(0, "rgba(255,210,58,.7)"); gl.addColorStop(1, "rgba(255,210,58,0)"); g.fillStyle = gl; g.fillRect(-300, -300, 600, 600);
  g.fillStyle = "#1a0e2e"; g.strokeStyle = "#ffd23a"; g.lineWidth = 8; g.beginPath();
  for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI * 2, r = (i % 2 ? 150 : 190) + 8 * Math.sin(t * 0.2 + i); g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.9); } g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ff3b30"; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 50, -20, 26, 16, sd * 0.3, 0, 7); g.fill(); }
  txt(g, "?", 0, 70, 110, "#ffd23a");
  g.restore();
};
const gymCard = (g, f, o) => {
  g.fillStyle = "#f4f1fb"; g.fillRect(SX, SY, SW, SHh); header(g, "GYM DETAILS");
  // photo thumbnail (blurred)
  const ty = SY + 250, th = 520;
  const gr = g.createLinearGradient(SX, ty, SX + SW, ty + th); gr.addColorStop(0, "#3a3550"); gr.addColorStop(1, "#5a4a6a"); g.fillStyle = gr; g.fillRect(SX + 40, ty, SW - 80, th);
  g.save(); g.beginPath(); g.rect(SX + 40, ty, SW - 80, th); g.clip(); g.filter = "blur(12px)";
  g.fillStyle = "#e9e4f0"; g.beginPath(); g.ellipse(430, ty + 150, 110, 55, 0, 0, 7); g.ellipse(650, ty + 150, 110, 55, 0, 0, 7); g.fill();
  g.fillStyle = "#f2c4a4"; g.beginPath(); g.ellipse(540, ty + 215, 85, 70, 0, 0, 7); g.fill(); g.fillStyle = "#9a4420"; g.beginPath(); g.ellipse(540, ty + 285, 95, 50, 0, 0, 7); g.fill();
  g.fillStyle = "#a6d936"; g.fillRect(430, ty + 300, 220, 80); g.fillStyle = "#e8644a"; g.fillRect(SX + 60, ty + 360, SW - 120, 200); g.filter = "none"; g.restore();
  if (o.tapHint) { chip(g, "TAP TO VIEW PHOTO", 540, ty + th / 2, "rgba(10,10,20,.75)", "#fff", 40); }
  const by = ty + th + 40;
  chip(g, o.badge ?? "NEW GYM", SX + 190, by + 30, "#ff4fd8", "#fff", 36);
  if (o.name) { const n = o.name; g.font = "78px 'Archivo Black'"; const tw = Math.min(1, 640 / g.measureText(n).width); g.save(); g.translate(540, by + 150); g.scale(tw, tw); txt(g, n, 0, 0, 78, "#1d1d24"); g.restore(); }
  else txt(g, "NEW GYM ADDED", 540, by + 150, 62, "#1d1d24");
  txt(g, "FLAT 4B  ·  0 m AWAY", 540, by + 240, 40, "#6a5a8a", "center", "Fira Sans");
  g.fillStyle = "#2f7de1"; rrect(g, SX + 90, by + 300, SW - 180, 110, 55); g.fill(); txt(g, "6 PLAYERS HERE", 540, by + 356, 46, "#fff");
};
const ruleCard = (g, f, t) => {
  g.fillStyle = "#f4f1fb"; g.fillRect(SX, SY, SW, SHh); header(g, "HELP");
  txt(g, "HOW TO ADD", 540, SY + 330, 64, "#3a1a7a"); txt(g, "A GYM", 540, SY + 410, 64, "#3a1a7a");
  const steps = [["1", "STAND RIGHT", "NEXT TO IT"], ["2", "TAKE ITS", "PHOTO"], ["3", "SUBMIT", ""]];
  steps.forEach(([n, a, b], i) => {
    const y = SY + 560 + i * 250, hi = i === 0;
    g.fillStyle = hi ? "#ffe3e0" : "#ffffff"; rrect(g, SX + 50, y - 90, SW - 100, 200, 30); g.fill();
    if (hi) { g.strokeStyle = "#e5322d"; g.lineWidth = 8; g.stroke(); }
    g.fillStyle = hi ? "#e5322d" : "#3a1a7a"; g.beginPath(); g.arc(SX + 140, y + 10, 52, 0, 7); g.fill(); txt(g, n, SX + 140, y + 14, 60, "#fff");
    txt(g, a, SX + 220, y - 22, 50, hi ? "#e5322d" : "#1d1d24", "left"); if (b) txt(g, b, SX + 220, y + 44, 50, hi ? "#e5322d" : "#1d1d24", "left");
  });
  if (t > 14) { chip(g, "WITHIN 2 METRES", 540, SY + 1340, "#e5322d", "#fff", 46); }
};
const raidScreen = (g, f, t) => {
  const gr = g.createLinearGradient(SX, SY, SX, SY + SHh); gr.addColorStop(0, "#2a0a4a"); gr.addColorStop(1, "#0a0a2a"); g.fillStyle = gr; g.fillRect(SX, SY, SW, SHh);
  header(g, null);
  txt(g, "LEGENDARY", 540, SY + 320, 78, "#ffd23a"); txt(g, "RAID", 540, SY + 410, 78, "#ffd23a");
  monster(g, 540, SY + 760, 1.05 + 0.12 * Math.abs(Math.sin(t * 0.25)), f);
  const sec = Math.max(0, 59 - Math.floor(t / 30));
  txt(g, `STARTS IN 0:${String(sec).padStart(2, "0")}`, 540, SY + 1080, 54, "#ffffff");
  g.fillStyle = "#e5322d"; rrect(g, SX + 110, SY + 1180, SW - 220, 130, 65); g.fill(); txt(g, "6 / 6 READY", 540, SY + 1248, 54, "#fff");
};
const addedByScreen = (g, f, t) => {
  g.fillStyle = "#0d0d14"; g.fillRect(SX, SY, SW, SHh); header(g, "GYM: SLEEPING GUY");
  txt(g, "ADDED BY", 540, SY + 330, 50, "#9a90b0");
  g.fillStyle = "#2a2a36"; g.beginPath(); g.arc(540, SY + 560, 150, 0, 7); g.fill(); g.strokeStyle = "#ff3b30"; g.lineWidth = 10; g.stroke(); g.globalAlpha = 0.6 * (1 - (t % 20) / 20); g.beginPath(); g.arc(540, SY + 560, 150 + (t % 20) * 5, 0, 7); g.stroke(); g.globalAlpha = 1;
  token(g, 540, SY + 560, "#5a5f6a", null, 3.2, true);
  const k = ease(t / 8); g.save(); g.globalAlpha = k; txt(g, "ROOMMATE", 540, SY + 820, 86, "#ffffff"); g.restore();
  txt(g, "LEVEL 1 · JOINED TONIGHT", 540, SY + 910, 40, "#9a90b0", "center", "Fira Sans");
  g.fillStyle = "#1d1d2a"; rrect(g, SX + 60, SY + 1000, SW - 120, 230, 36); g.fill();
  txt(g, "ADDED 2:25 AM", 540, SY + 1075, 56, "#ffd23a"); txt(g, "1 MINUTE AGO", 540, SY + 1160, 56, "#ff3b30");
};

// ---------------- lights ----------------
const BED = { bg: "#0a0f22", sky: "#5b6fb8", ground: "#1b1830", hemi: 0.9, amb: 0.3, ambCol: "#6b7fc0", sun: { color: "#9db4ff", i: 0.8, dir: [-1, 0.9, 0.4], at: [0, 0.5, -0.6], size: 3.5 },
  points: [{ color: "#bfe6ff", i: 1.8, pos: [0.0, 1.1, 0.55], dist: 2.2 }, { color: "#ff4fd8", i: 1.5, pos: [-1.2, 2.2, -1.6], dist: 4 }, { color: "#3ad0ff", i: 1.6, pos: [1.5, 1.3, 0.9], dist: 3.5 }], tint: "#c0cbf0" };
const FLASH = { bg: "#000000", sky: "#ffffff", ground: "#555555", hemi: 0.45, amb: 0.25, ambCol: "#ffffff", sun: { i: 0 }, points: [{ color: "#ffffff", i: 5, pos: [0, 1.6, 0.9], dist: 5, decay: 1.2 }], tint: "#ffffff" };
const CORR = { bg: "#2a2018", sky: "#fff0d8", ground: "#6a4a3a", hemi: 0.95, amb: 0.3, ambCol: "#ffe8cc", sun: { color: "#fff0dc", i: 0.55, dir: [0.3, 1.5, 0.6], at: [CX, 0.8, 0], size: 6 },
  points: [{ color: "#ffd9a0", i: 1.4, pos: [CX, 2.4, -0.5], dist: 6 }, { color: "#ffd9a0", i: 1.0, pos: [CX - 2.6, 2.4, 0.5], dist: 5 }, { color: "#ffd9a0", i: 1.0, pos: [CX + 2.6, 2.4, 0.5], dist: 5 }, { color: "#bfe6ff", i: 0.9, pos: [CX, 1.5, 0.4], dist: 2.5 }], tint: "#fff4e6" };
const ENTRY = (pz) => ({ bg: "#05060c", sky: "#3a4a8a", ground: "#141020", hemi: 0.6, amb: 0.2, ambCol: "#5a6ab0", sun: { i: 0 },
  points: [{ color: "#ffcf8a", i: 1.1, pos: [NX, 0.03, -1.8], dist: 1.1 }, { color: "#b07aff", i: 1.6, pos: [NX + 0.3, 1.2, 1.8], dist: 3.5 }, { color: "#bfe6ff", i: 1.3, pos: [NX, 1.15, pz + 0.35], dist: 1.8 }], tint: "#a8b4e6" });
const NG = { sat: 1.12, gain: [1.06, 1.06, 1.1], lift: [0.012, 0.014, 0.035], vig: 0.34 };
const UIBG = { cInf: 14, focus: 0.5 };

// cameras
const COLD_A = { pos: [0.0, 1.5, 2.9], look: [0.0, 0.98, -0.6], fov: 62 }, COLD_B = { pos: [0.0, 1.44, 2.2], look: [0.0, 1.02, -0.6], fov: 58 };
const POV_A = { pos: [CX, 1.66, -1.95], look: [CX, 1.2, 1.5], fov: 68 }, POV_B = { pos: [CX, 1.64, -1.8], look: [CX, 1.2, 1.5], fov: 66 };

// ---------------- frame ----------------
export const frame = (E, f) => {
  const s = shotAt(f), id = s.id;
  let cam, light = BED, dof = { cInf: 1.5, focus: 3 }, grade = NG, flash = 0;
  if (id === "cold") { cam = mv(f, s, COLD_A, COLD_B); dof = { cInf: 1, focus: 3.3 }; }
  else if (id === "loop") { cam = mv(f, s, COLD_B, COLD_A); dof = { cInf: 1, focus: 3.3 }; }
  else if (id === "map1" || id === "map2" || id === "roomie") { cam = mv(f, s, { pos: [0.3, 1.4, 2.4], look: [0, 0.9, -0.5], fov: 50 }, { pos: [0.25, 1.4, 2.2], look: [0, 0.9, -0.5], fov: 50 }); dof = UIBG; }
  else if (id === "doorCU") { cam = mv(f, s, { pos: [NX + 0.2, 1.05, 0.55], look: [NX, 0.7, -2.2], fov: 56 }, { pos: [NX + 0.1, 0.6, -0.9], look: [NX, 0.35, -2.2], fov: 52 }); light = ENTRY(99); dof = { cInf: 1.5, focus: 1.8 }; }
  else if (id === "walk") { cam = mv(f, s, { pos: [NX - 0.2, 1.5, -1.6], look: [NX + 0.1, 1.15, 1.5], fov: 50 }, { pos: [NX - 0.2, 1.48, -1.45], look: [NX + 0.1, 1.15, 1.5], fov: 48 }); light = ENTRY(lerp(1.0, 0.0, (f - s.a) / (s.b - s.a))); dof = { cInf: 1.5, focus: 2.0 }; }
  else if (id === "open") { cam = mv(f, s, POV_A, POV_B); light = CORR; dof = { cInf: 1, focus: 2.4 }; flash = f - s.a < 6 ? 0.6 * (1 - (f - s.a) / 6) : 0; }
  else if (id === "meDoor") { cam = mv(f, s, { pos: [CX - 0.3, 1.8, -1.7], look: [CX + 0.15, 1.3, 1.2], fov: 60 }, { pos: [CX - 0.25, 1.78, -1.45], look: [CX + 0.15, 1.3, 1.2], fov: 58 }); light = CORR; dof = { cInf: 1.5, focus: 1.6 }; }
  else if (id === "robe") { cam = mv(f, s, { pos: [CX + 0.1, 1.42, -1.55], look: [CX, 1.3, 0.05], fov: 46 }, { pos: [CX + 0.08, 1.42, -1.35], look: [CX, 1.3, 0.05], fov: 44 }); light = CORR; dof = { cInf: 2, focus: 1.5 }; }
  else if (["raidUI", "added", "gymName", "rule", "tap", "addedBy"].includes(id)) { cam = mv(f, s, POV_A, POV_B); light = CORR; dof = UIBG; grade = { ...NG, gain: [0.8, 0.8, 0.85] }; }
  else if (id === "lookback") { cam = mv(f, s, { pos: [CX + 0.35, 1.5, 0.0], look: [CX - 0.05, 1.25, -2.1], fov: 50 }, { pos: [CX + 0.25, 1.47, -0.55], look: [CX - 0.05, 1.25, -2.1], fov: 46 }); light = CORR; dof = { cInf: 1.5, focus: 1.7 }; }
  else if (id === "photo" || id === "photoZoom") {
    if (id === "photo") cam = mv(f, s, { pos: [0.04, 2.25, 0.95], look: [0, 0.68, -0.85], fov: 56 }, { pos: [0.03, 2.2, 0.75], look: [0, 0.68, -0.9], fov: 54 });
    else cam = mv(f, s, { pos: [0.03, 2.1, -0.4], look: [0, 0.78, -1.2], fov: 46 }, { pos: [0.02, 1.8, -0.75], look: [0, 0.78, -1.25], fov: 42 });
    light = FLASH; grade = { sat: 0.85, gain: [1.0, 1.02, 1.08], lift: [0.01, 0.01, 0.02], vig: 0.6 }; dof = { cInf: 0.6, focus: 1.9 };
    if (id === "photo") flash = f - s.a < 8 ? 1 - (f - s.a) / 8 : 0;
  }
  else if (id === "alone") { cam = mv(f, s, { pos: [CX + 0.15, 1.55, 1.75], look: [CX, 1.15, -2.0], fov: 58 }, { pos: [CX + 0.12, 1.5, 1.35], look: [CX, 1.18, -2.0], fov: 54 }); light = CORR; dof = { cInf: 1, focus: 3.4 }; }
  else if (id === "sub") { cam = mv(f, s, { pos: [0.0, 1.5, 3.1], look: [0.0, 0.95, -0.4], fov: 56 }, { pos: [0.0, 1.4, 2.9], look: [0.0, 1.1, -0.2], fov: 54 }); light = { ...BED, points: [BED.points[1], BED.points[2], { color: "#ff2a2a", i: 1.4, pos: [0, 0.6, 0.9], dist: 2.4 }] }; dof = { cInf: 1, focus: 2.6 }; }
  if (["map1", "doorCU", "open", "robe", "added", "lookback", "alone"].includes(id) && f - s.a < 4 && id !== "open") flash = 0.35 * (1 - (f - s.a) / 4);
  const kk = kick(f, KICKS);
  if (kk && cam) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; cam.pos[1] += kk * 0.025; cam.look[1] += kk * 0.025; cam.roll = (cam.roll ?? 0) + kk * 0.015; }
  return { cam, light, dof, grade, flash, shot: id };
};

// ---------------- place ----------------
const me = { outfit: "raidMe", seed: 141 };
const STR = [ // corridor strangers: outfit, x, z, seed, pose
  ["raidRobe", 0.0, 0.05, 142, "phoneOut"], ["raidCurl", -0.62, 0.6, 143, "phoneHigh"], ["raidTeen", 0.6, 0.55, 144, "phoneHigh"],
  ["raidOld", -1.05, 1.35, 145, "phone"], ["raidGirl", 1.05, 1.3, 146, "phoneHigh"], ["raidCap", 0.3, 1.75, 147, "phoneHigh"]];
const avatars = (f, op = 0.62) => AV.forEach(([x, z, c, n, lv], i) => {
  const bob = Math.sin(f * 0.12 + i) * 0.015;
  person({ outfit: "av" + i, seed: 160 + i, eyeGlow: true, expr: i % 2 ? "stern" : "neutral", pose: i % 3 === 0 ? "wave2" : i % 3 === 1 ? "hang" : "point", blink: blinkAt(f, 160 + i), x, y: 0.02 + bob, z, h: 1.42, opacity: op, lit: 1.7, shadow: false });
  if (i > 1) return;
  E_.card({ key: "tag" + n, cw: 640, ch: 170, h: 0.2, x, y: 1.5 + bob, z, shadow: false, draw: (g) => { g.fillStyle = "rgba(10,10,24,.85)"; rrect(g, 10, 10, 620, 150, 75); g.fill(); g.strokeStyle = c; g.lineWidth = 10; g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(85, 85, 46, 0, 7); g.fill(); g.fillStyle = "#111"; g.font = "bold 44px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(lv), 85, 88); g.fillStyle = "#fff"; g.font = "bold 62px 'Archivo Black'"; g.textAlign = "left"; const tw = g.measureText(n).width, k = Math.min(1, 470 / tw); g.save(); g.translate(150, 88); g.scale(k, 1); g.fillText(n, 0, 0); g.restore(); } });
});
let E_ = null;
const pill = (g, text, x, y, bg = "#ffd60a", fg = "#111", size = 58, rot = 0, sc = 1) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.font = `bold ${size}px 'Archivo Black'`; const tw = g.measureText(text).width; const k = Math.min(1, 940 / (tw + 68)); g.scale(k, k); g.fillStyle = bg; rrect(g, -tw / 2 - 34, -size * 0.85, tw + 68, size * 1.7, 24); g.fill();
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 0, 3); g.restore();
};
const bzz = (O, f, x, y, s = 1) => { const j = (f % 4 < 2 ? 1 : -1) * 6; O.save(); O.translate(x + j, y); O.rotate(-0.15 + (f % 6) * 0.05); O.scale(s, s); txt(O, "BZZ", 0, 0, 64, "#ffd23a"); O.strokeStyle = "#ffd23a"; O.lineWidth = 8; O.lineCap = "round"; for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) { O.beginPath(); O.arc(0, 0, 110 + i * 34, sd > 0 ? -0.5 : Math.PI - 0.5, sd > 0 ? 0.5 : Math.PI + 0.5); O.stroke(); } O.restore(); };

export const place = (E, f, st) => {
  E_ = E;
  const id = st.shot, O = E.overlay, sh = shotAt(f), ts = f - sh.a, bl = (sd) => blinkAt(f, sd);
  const bedroom = ["cold", "loop", "map1", "map2", "roomie", "photo", "photoZoom", "sub"].includes(id);
  W.rings.forEach((m) => (m.visible = ["cold", "loop", "map1", "map2"].includes(id)));
  W.roomieRing.visible = id === "sub" || id === "roomie";
  const lying = id === "photo" || id === "photoZoom"; W.blanket.visible = !lying; W.blanket2.visible = lying;
  // ---- bedroom ----
  if (id === "cold" || id === "loop" || id === "map1" || id === "map2") {
    avatars(f);
    person({ ...me, expr: id === "cold" || id === "loop" ? "shock" : "nervous", pose: "phone", held: "phone", glow: true, blink: id === "cold" ? 0 : bl(141), x: 0, z: -0.02, h: 1.76, mode: "sit", seat: SEAT.bed, legsZ: 0.17, shake: id === "cold" || id === "loop" ? f * 0.6 : 0, lit: 1.15 });
  }
  if (id === "roomie") person({ outfit: "avRoomie", seed: 170, expr: "neutral", pose: "hang", blink: 0, x: 0, y: 0.02, z: 0.8, h: 1.5, opacity: 0.7, lit: 1.0, shadow: false });
  if (id === "photo" || id === "photoZoom") person({ ...me, expr: "neutral", blink: 1, pose: "hang", x: 0, y: 0.79, z: 0.0, h: 1.76, yaw: 0, rx: -Math.PI / 2, shadow: false });
  if (id === "sub") {
    const k = smooth((f - 990) / 30);
    person({ outfit: "avRoomie", seed: 170, expr: "stern", pose: "phoneHigh", held: "phone", glow: true, blink: 0, eyeGlow: true, x: 0, y: 0.02, z: 0.8, h: 1.55, opacity: 0.75 + 0.25 * k, lit: 1.0, shadow: false });
    E.card({ key: "tagRoomie", cw: 640, ch: 170, h: 0.2, x: 0, y: 1.66, z: 0.8, shadow: false, draw: (g) => { g.fillStyle = "rgba(24,6,6,.9)"; rrect(g, 10, 10, 620, 150, 75); g.fill(); g.strokeStyle = "#ff3b30"; g.lineWidth = 10; g.stroke(); g.fillStyle = "#ff3b30"; g.beginPath(); g.arc(85, 85, 46, 0, 7); g.fill(); g.fillStyle = "#111"; g.font = "bold 44px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("1", 85, 88); g.fillStyle = "#fff"; g.font = "bold 62px 'Archivo Black'"; g.textAlign = "left"; g.fillText("ROOMMATE", 150, 88); } });
  }
  // ---- entrance hall ----
  if (id === "walk") {
    const k = (f - sh.a) / (sh.b - sh.a);
    person({ ...me, expr: "nervous", pose: "phone", held: "phone", glow: true, blink: bl(141), x: NX + 0.05, z: lerp(1.2, 0.2, k), h: 1.76, mode: "stroll", phase: (ts / 30 * 0.8) % 1, lit: 0.95 });
  }
  // ---- corridor ----
  const inCorr = ["open", "meDoor", "robe", "raidUI", "added", "gymName", "rule", "tap", "addedBy", "lookback", "alone"].includes(id);
  if (inCorr) {
    const pov = ["open", "meDoor", "raidUI", "added", "gymName", "rule", "tap", "addedBy"].includes(id);
    if (pov || id === "robe") {
      STR.forEach(([o, x, z, sd, pose], i) => {
        if (id === "robe" && i !== 0 && i !== 1 && i !== 2) return;
        let ex = i === 0 ? "grin" : ["nervous", "dazed", "smile", "neutral", "nervous"][i - 1];
        let ps = pose, held = "phone";
        if (id === "robe" && i === 0) { ex = f < 392 ? "nervous" : "grin"; ps = "phoneOut"; }
        if (id === "open" && f < 300) ex = i % 2 ? "shock" : "dazed";
        if (id === "meDoor") { ps = "phoneHigh"; ex = ["smile_closed", "nervous", "grin", "dazed", "smile", "nervous"][i]; }
        person({ outfit: o, seed: sd, expr: ex, pose: ps, held, glow: true, blink: bl(sd), x: CX + x, z, h: i === 5 ? 1.82 : [1.82, 1.7, 1.72, 1.74, 1.68][i], look: id === "robe" && i === 0 ? 0 : (x > 0 ? -0.6 : 0.6), headTilt: i === 0 && id === "robe" ? 0.08 : 0 });
      });
    }
    if (["lookback", "alone"].includes(id)) {
      let ex = "shock", pose = "phone", look = 0, tilt = 0, shk = 0;
      if (id === "meDoor") { ex = "dazed"; pose = "shrug"; }
      if (id === "lookback") { ex = f < 660 ? "nervous" : "shock"; pose = "phone"; look = f < 660 ? 0 : -1; tilt = f < 660 ? 0 : -0.1; }
      if (id === "alone") { ex = "shock"; pose = "cheeks"; shk = f * 0.7; }
      person({ ...me, expr: ex, pose, held: pose === "phone" ? "phone" : undefined, glow: true, blink: bl(141), x: CX, z: -1.92, h: 1.76, look, headTilt: tilt, shake: shk });
      if (id === "alone" && f >= 952) person({ outfit: "avRoomie", seed: 170, expr: "stern", pose: "hang", blink: 0, eyeGlow: true, faceShadow: 0.6, x: CX + 0.3, z: -2.12, h: 1.62, opacity: 0.4 + 0.3 * smooth((f - 952) / 15), lit: 0.6, shadow: false });
      if (id === "alone") {
        const k = smooth((f - 936) / 30);
        [["raidRobe", -0.6, -1.35, 142], ["raidCurl", 0.6, -1.4, 143], ["raidTeen", -0.85, -0.7, 144], ["raidOld", 0.88, -0.65, 145]].forEach(([o, x, z, sd], i) =>
          person({ outfit: o, seed: sd, expr: i % 2 ? "shock" : "dazed", pose: i === 1 ? "cheeks" : "phone", held: i === 1 ? undefined : "phone", glow: true, blink: bl(sd), x: CX + x * (1 + 0.12 * k), z: z + 0.25 * k, h: 1.74, look: x > 0 ? -1 : 1 }));
      }
    }
  }
  // ---------- overlays ----------
  const capUI = ["map1", "map2", "raidUI", "added", "gymName", "rule", "tap", "addedBy", "roomie"].includes(id);
  if (id === "cold" || id === "loop") {
    pill(O, "6 PLAYERS IN MY BEDROOM", 540, 250, "#e5322d", "#fff", 60, -0.02, 1 + 0.02 * Math.sin(f * 0.3));
    pill(O, "2:26 AM", 540, 400, "#1d1d24", "#ffd23a", 56, 0.02);
  }
  if (id === "map1") phoneShell(O, f, 0.94 + 0.003 * ts, (g) => {
    const z = lerp(0.8, 1.5, smooth(ts / 62)); cityMap(g, 540, 980, z, f); gymTower(g, 540 + 15 * z, 980 - 10 * z, 1.1 * z, f);
    for (let i = 0; i < 6; i++) { const a = f * 0.05 + i * 1.05; token(g, 540 + Math.cos(a) * 120 * z, 1010 + Math.sin(a) * 60 * z, AV[i][2], null, 0.75 * z); }
    header(g, "2:26 AM"); chip(g, "NEW GYM: 0 m AWAY", 540, SY + 330, "#ff4fd8", "#fff", 46); chip(g, "6 PLAYERS HERE", 540, SY + 1360, "#2f7de1", "#fff", 50);
  });
  if (id === "map2" || id === "roomie") phoneShell(O, f, 0.97 + 0.001 * ts, (g) => {
    floorPlan(g, 540, 1000, id === "roomie" ? 0.98 : 0.92 + 0.0008 * ts, avPlan(f, id === "roomie"), id === "roomie" ? { x: 150, y: -60 } : null, f);
    header(g, "FLAT 4B"); chip(g, id === "roomie" ? "7 PLAYERS HERE" : "6 PLAYERS IN BEDROOM", 540, SY + 300, "#e5322d", "#fff", 46);
  });
  if (id === "raidUI") phoneShell(O, f, 0.93 + 0.0025 * ts, (g) => raidScreen(g, f, ts));
  if (id === "added") phoneShell(O, f, 0.96 + 0.001 * ts, (g) => gymCard(g, f, { badge: "JUST ADDED" }));
  if (id === "gymName") phoneShell(O, f, 0.97 + 0.0012 * ts, (g) => { const n = "SLEEPING GUY"; gymCard(g, f, { badge: "GYM NAME", name: n.slice(0, Math.min(n.length, Math.floor(ts / 2) + 1)) }); });
  if (id === "rule") phoneShell(O, f, 0.96 + 0.001 * ts, (g) => ruleCard(g, f, ts));
  if (id === "tap") {
    phoneShell(O, f, 0.97 + 0.0008 * ts, (g) => gymCard(g, f, { badge: "GYM", name: "SLEEPING GUY", tapHint: true }));
    if (f >= TAPF - 10) { const t = f - TAPF, x = 800, y = 520; O.save(); if (t >= 0) { O.strokeStyle = "rgba(255,255,255,.9)"; O.lineWidth = 10; O.beginPath(); O.arc(x, y, 40 + t * 6, 0, 7); O.globalAlpha = Math.max(0, 1 - t / 18); O.stroke(); O.globalAlpha = 1; }
      O.fillStyle = "#f2c4a4"; O.strokeStyle = "#111"; O.lineWidth = 6; const py = y + 30 + Math.max(0, -t) * 14 + (t >= 0 && t < 4 ? 8 : 0); rrect(O, x - 46, py, 92, 300, 46); O.fill(); O.stroke(); O.fillStyle = "#fbe0d0"; rrect(O, x - 30, py + 12, 60, 64, 22); O.fill(); O.restore(); }
  }
  if (id === "addedBy") phoneShell(O, f, 0.93 + 0.003 * ts, (g) => addedByScreen(g, f, ts));
  if (id === "photo" || id === "photoZoom") {
    O.fillStyle = "rgba(0,0,0,.82)"; O.fillRect(0, 0, 1080, 230); O.fillRect(0, 1600, 1080, 320);
    txt(O, "GYM PHOTO", 540, 95, 52, "#ffd23a"); txt(O, "SLEEPING GUY", 540, 170, 40, "#ffffff", "center", "Fira Sans");
    if (id === "photoZoom" && f >= 812) pill(O, "TAKEN FROM THE END OF MY BED", 540, 380, "#e5322d", "#fff", 46);
    if (id === "photo" && f >= 756) pill(O, "UPLOADED 2:25 AM", 540, 380, "#e5322d", "#fff", 58, -0.03, 1 + 0.03 * Math.sin(ts * 0.4));
    O.strokeStyle = "rgba(255,255,255,.9)"; O.lineWidth = 8; for (const [x, y, dx, dy] of [[70, 470, 1, 1], [1010, 470, -1, 1], [70, 1540, 1, -1], [1010, 1540, -1, -1]]) { O.beginPath(); O.moveTo(x, y + dy * 80); O.lineTo(x, y); O.lineTo(x + dx * 80, y); O.stroke(); }
    O.fillStyle = "rgba(0,0,0,.6)"; rrect(O, 640, 1440, 380, 90, 20); O.fill(); txt(O, "2:25 AM", 830, 1487, 60, "#ffd23a", "center", "DejaVu Sans Mono");
    if (id === "photo" && ts < 14) { const gl = O.createRadialGradient(540, 900, 10, 540, 900, 700); gl.addColorStop(0, `rgba(255,255,255,${0.6 * (1 - ts / 14)})`); gl.addColorStop(1, "rgba(255,255,255,0)"); O.fillStyle = gl; O.fillRect(0, 0, 1080, 1920); }
  }
  if (id === "doorCU") { bzz(O, f, 260, 1500, 0.9); if (f >= 220) bzz(O, f + 2, 820, 1460, 0.8); if (f >= 232) bzz(O, f + 1, 560, 1700, 0.7); pill(O, "OUTSIDE MY DOOR", 540, 300, "#1d1d24", "#fff", 56); }
  if (id === "open" && f >= 290) pill(O, "6 STRANGERS. 2:26 AM.", 540, 260, "#e5322d", "#fff", 58);
  if (id === "robe" && f >= 392) pill(O, "\"YOUR FLAT'S A GYM NOW\"", 540, 280, "#ffd60a", "#111", 52);
  if (id === "lookback") pill(O, "…RIGHT NEXT TO IT", 540, 280, "#1d1d24", "#fff", 56);
  if (id === "alone" && f >= 946) pill(O, "…SO WHO IS \"ROOMMATE\"?", 540, 270, "#e5322d", "#fff", 64, -0.03, 1 + 0.03 * Math.sin(ts * 0.4));
  const cap = captionsAt(PH, f / 30);
  const subOn = f >= SUBF && id !== "loop";
  const capY = subOn ? 1500 : id === "doorCU" ? 1150 : id === "alone" ? 1720 : capUI ? 1810 : id === "photo" || id === "photoZoom" ? 1720 : 1480;
  if (cap) drawCaption(O, cap, capY);
  if (subOn) subscribeBar(O, f - SUBF, CLICK - SUBF, 1730);
};
