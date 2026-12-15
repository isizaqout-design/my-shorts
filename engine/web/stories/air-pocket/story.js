// "A Diver Searching for Bodies Felt a Hand Grab Him" — CRAZY TRUE STORY (survival).
// Facts (verified: Reuters/Maritime Executive, Global News, ExplorersWeb, All That's Interesting): tugboat Jascon-4 capsized in heavy
// swells ~4:50 AM, 26 May 2013, ~30 km off Nigeria; settled upside down ~30 m deep; 12 crew, the cook (29) was the only survivor;
// he was in the toilet, in only his underpants, found an air pocket in a small cabin and waited ~60 hours in cold water;
// South African divers sent to recover bodies found him on 28 May — he grabbed a diver's hand ("He's alive!"); he then spent
// ~2.5 days (about 60 h) in a decompression chamber; in 2015 he became a certified commercial diver.
// The real survivor is shown only as an anonymous generic cartoon cook (no name). Voice 2. 30 fps.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt, drawPerson, OUTFITS } from "../../people.js";
import { tex } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
// picture was blocked on the first voice take; new phrase times are mapped piecewise onto those shot boundaries
const OLDB = [0, 80, 132, 205, 269, 355, 405, 474, 556, 613, 641, 705, 782, 818, 880, 951, 1036, 1138];
const NEWB = [0, 80, 132, 200, 264, 351, 401, 470, 552, 608, 637, 701, 778, 814, 858, 953, 1038, TOTAL];
const remap = (f) => { for (let i = 0; i < NEWB.length - 1; i++) if (f < NEWB[i + 1]) return Math.round(OLDB[i] + (f - NEWB[i]) * (OLDB[i + 1] - OLDB[i]) / (NEWB[i + 1] - NEWB[i])); return OLDB[OLDB.length - 1] - 1; };
let REALF = 0;
const SH = [
  { id: "cold", a: 0, b: 80 }, { id: "grab", a: 80, b: 132 }, { id: "storm", a: 132, b: 205 }, { id: "flip", a: 205, b: 269 },
  { id: "sink", a: 269, b: 355 }, { id: "toilet", a: 355, b: 405 }, { id: "dark", a: 405, b: 474 }, { id: "wait", a: 474, b: 556 },
  { id: "hours", a: 556, b: 613 }, { id: "light", a: 613, b: 641 }, { id: "divers", a: 641, b: 705 }, { id: "reach", a: 705, b: 782 },
  { id: "alive", a: 782, b: 818 }, { id: "warn", a: 818, b: 880 }, { id: "chamber", a: 880, b: 951 }, { id: "later", a: 951, b: 1036 },
  { id: "sub", a: 1036, b: 1138 },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const G1 = 104, G2 = 748, SUBF = 1040, CLICK = 1084;
const KICKS = [0, G1, 205, 269, 355, 450, 613, G2, 782, 951];
const WX = 40, PX = 60, DX = 80, UX = 200; // washroom, air-pocket cabin, support-ship deck, seabed
const WL = 1.15; // waterline inside the air-pocket cabin
let W = {};
const L3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lerp = (a, b, t) => a + (b - a) * t;
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const INK = "#241726";
const SKIN = "#6a3e24";

// ---------------- cards drawn here ----------------
const inkLine = (g, pts, w, col) => { g.lineJoin = "round"; g.lineCap = "round"; for (const [lw, c] of [[w + 12, INK], [w, col]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } };
/** the survivor's bare arm reaching in from the top-left; grip = 0 open hand, 1 closed around the glove (design 600 x 600) */
const drawArm = (g, grip) => {
  g.save(); g.translate(30, 30); g.scale(0.8, 0.8);
  inkLine(g, [[-60, -40], [200, 210], [330, 330]], 70, SKIN);
  const hx = 360, hy = 360;
  g.save(); g.translate(hx, hy); g.rotate(0.78);
  // fingers
  const fl = [0, 1, 2, 3].map((i) => { const a = -0.42 + i * 0.28, L = lerp(120, 62, grip) - Math.abs(i - 1.5) * 10; return [a, L]; });
  for (const [a, L] of fl) { const bx = 52, by = (a) * 110; const ex = bx + Math.cos(a * 0.6) * L, ey = by + Math.sin(a * 0.6) * L; const cx = lerp(ex, bx + 30, grip), cy = lerp(ey, by + 46, grip); inkLine(g, [[bx, by], [lerp((bx + ex) / 2, bx + 46, grip), lerp((by + ey) / 2, by + 6, grip)], [cx, cy]], 26, SKIN); }
  // thumb
  inkLine(g, [[10, 40], [lerp(60, 50, grip), lerp(96, 70, grip)], [lerp(104, 74, grip), lerp(110, 62, grip)]], 28, SKIN);
  // palm
  g.beginPath(); g.ellipse(26, 0, 66, 58, 0, 0, 7); g.fillStyle = SKIN; g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke();
  g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 4; g.beginPath(); g.arc(10, 6, 30, -0.5, 1.2); g.stroke();
  g.restore(); g.restore();
};
/** the diver's black-gloved hand with a yellow torch, from the bottom-right (design 600 x 600) */
const drawGlove = (g) => {
  inkLine(g, [[700, 700], [520, 520], [380, 400]], 110, "#1d1d24");
  g.save(); g.translate(360, 380); g.rotate(-2.35);
  g.fillStyle = "#f2c14e"; g.strokeStyle = INK; g.lineWidth = 8; rrect(g, 20, -26, 170, 52, 12); g.fill(); g.stroke();
  g.fillStyle = "#2b2b33"; rrect(g, 170, -36, 50, 72, 10); g.fill(); g.stroke();
  g.fillStyle = "#fffbe0"; g.beginPath(); g.ellipse(222, 0, 10, 32, 0, 0, 7); g.fill(); g.stroke();
  g.restore();
  g.beginPath(); g.ellipse(360, 380, 74, 62, -0.7, 0, 7); g.fillStyle = "#24242c"; g.fill(); g.strokeStyle = INK; g.lineWidth = 8; g.stroke();
  for (let i = 0; i < 3; i++) { g.strokeStyle = "rgba(255,255,255,.18)"; g.lineWidth = 5; g.beginPath(); g.moveTo(320 + i * 22, 330 + i * 10); g.lineTo(300 + i * 22, 380 + i * 12); g.stroke(); }
};
const bubble = (g) => { g.strokeStyle = "rgba(230,250,255,.9)"; g.lineWidth = 10; g.beginPath(); g.arc(50, 50, 38, 0, 7); g.stroke(); g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.arc(36, 36, 9, 0, 7); g.fill(); };
const ray = (g) => { const gr = g.createLinearGradient(0, 0, 0, 1000); gr.addColorStop(0, "rgba(200,245,255,.55)"); gr.addColorStop(1, "rgba(200,245,255,0)"); g.fillStyle = gr; g.beginPath(); g.moveTo(60, 0); g.lineTo(140, 0); g.lineTo(200, 1000); g.lineTo(0, 1000); g.closePath(); g.fill(); };
const spray = (g) => { g.fillStyle = "rgba(245,252,255,.95)"; g.strokeStyle = "#5a7a9a"; g.lineWidth = 6; for (let i = 0; i < 9; i++) { const x = 80 + (i * 61) % 440, y = 120 + (i * 97) % 300, r = 30 + (i * 13) % 40; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); } };

// ---------------- props built here ----------------
const tugBoat = (E) => {
  const { THREE } = E, g = E.group(0, 0, 0), HP = Math.PI / 2;
  const red = E.mat("#b8322a"), blk = E.mat("#1d1d24"), wht = E.mat("#f4f1ea"), yel = E.mat("#f2c14e");
  S.rbox(g, 7.2, 1.3, 2.6, red, -0.3, 0.65, 0, 0, 0, 0, 0.35);
  S.rbox(g, 1.9, 1.3, 1.9, red, 3.2, 0.7, 0, 0, Math.PI / 4, 0, 0.35);
  S.rbox(g, 7.4, 0.34, 2.7, blk, -0.3, 1.38, 0, 0, 0, 0, 0.12);
  E.box(7.0, 0.06, 2.4, E.mat("#8a8478"), -0.3, 1.5, 0, 0, g);
  E.box(3.4, 1.3, 2.0, wht, -0.6, 1.55, 0, 0, g);
  E.box(2.3, 1.0, 1.8, wht, -0.3, 2.85, 0, 0, g);
  E.box(2.5, 0.12, 2.0, E.mat("#2f5a8a"), -0.3, 3.85, 0, 0, g);
  const win = E.mat("#ffd98a", { emissive: "#ffc860", ei: 0.9 });
  for (const x of [-1.0, -0.3, 0.4]) { const p = E.plane(0.5, 0.42, win, x, 3.42, 0.91, 0, 0, g); p.userData.noink = true; }
  for (const x of [-1.8, -0.9, 0.0, 0.9]) { const p = E.plane(0.32, 0.32, E.mat("#2a3a4a", { emissive: "#ffd98a", ei: 0.4 }), x, 2.25, 1.01, 0, 0, g); p.userData.noink = true; }
  E.cyl(0.32, 0.36, 1.3, yel, -1.7, 2.85, 0, 18, g); E.cyl(0.33, 0.33, 0.3, blk, -1.7, 4.0, 0, 18, g);
  E.cyl(0.05, 0.05, 1.7, E.mat("#e9e4d8"), 0.3, 3.95, 0, 8, g);
  E.sphere(0.09, E.mat("#ff4a3a", { emissive: "#ff3a2a", ei: 1 }), 0.3, 5.0, 0.3, 1, 1, 1, g);
  E.sphere(0.09, E.mat("#4aff7a", { emissive: "#3aff6a", ei: 1 }), 0.3, 5.0, -0.3, 1, 1, 1, g);
  E.sphere(0.1, E.mat("#fffbe0", { emissive: "#fff2b0", ei: 1 }), 0.3, 5.65, 0, 1, 1, 1, g);
  for (let x = -3.4; x <= 2.6; x += 1.0) { const tyre = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.11, 8, 16), blk); tyre.position.set(x, 1.0, 1.36); g.add(tyre); }
  const buoy = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 20), E.mat("#ff7a2a")); buoy.position.set(-1.9, 2.1, 1.02); g.add(buoy);
  for (let x = -3.6; x <= 2.8; x += 0.8) E.cyl(0.025, 0.025, 0.5, wht, x, 1.53, 1.18, 6, g);
  E.box(6.6, 0.04, 0.04, wht, -0.4, 2.02, 1.18, 0, g);
  E.box(0.2, 0.5, 0.2, blk, 2.6, 1.53, 0, 0, g); // towing bitt
  return g;
};

export const build = (E) => {
  const { THREE } = E, HP = Math.PI / 2;
  // ================= STORM SEA (origin) =================
  const sg = new THREE.PlaneGeometry(110, 80, 110, 80); sg.rotateX(-HP);
  W.sea = new THREE.Mesh(sg, E.mat("#2a628f")); W.sea.position.set(0, 0, -12); W.sea.receiveShadow = true; E.scene.add(W.sea);
  W.sea0 = sg.attributes.position.array.slice();
  W.tug = tugBoat(E);
  // ================= SEABED (x = UX) =================
  E.box(80, 0.2, 60, E.mat(tex("sand", 512, 512, (c, r, w, h) => { c.fillStyle = "#b8a878"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = r() < 0.5 ? "#a8986a" : "#c8b88a"; c.fillRect(r() * w, r() * h, 4 + r() * 8, 2 + r() * 4); } }, 8, 6)), UX, -0.2, -10).castShadow = false;
  for (let i = 0; i < 26; i++) { const a = i * 2.3, r = 4 + (i * 1.7) % 14; S.rbox(E.scene, 0.5 + (i % 4) * 0.3, 0.3 + (i % 3) * 0.2, 0.5 + (i % 5) * 0.2, E.mat(["#5a6a6a", "#6a7a72", "#4a5a5a"][i % 3]), UX + Math.cos(a) * r, 0.1, -6 + Math.sin(a) * r * 0.6, 0, a, 0, 0.15); }
  for (let i = 0; i < 18; i++) { const a = i * 1.9, r = 3 + (i * 2.1) % 12, x = UX + Math.cos(a) * r, z = -5 + Math.sin(a) * r * 0.5; for (let k = 0; k < 3; k++) { const c = E.cyl(0.03, 0.05, 0.6 + k * 0.25, E.mat(["#3f8a5a", "#5aa06a", "#c86a8a"][(i + k) % 3]), x + k * 0.12, 0, z, 6); c.rotation.z = (k - 1) * 0.25; } }
  // ================= WASHROOM (x = WX) =================
  const wr = S.room({ x: WX, z: 0, w: 2.2, d: 2.0, h: 2.3, floor: P.tiles("#3f8a9a", "#e9e4d8", 8, 2, 2), wall: P.tiles("#dff0ee", "#c8e0dc", 6, 2, 2), ceil: P.plaster("#e9e4d8", 1, 1), walls: ["n", "e", "w"], skirt: "#3f8a9a" });
  const tl = E.mat("#fbf7ee");
  E.cyl(0.16, 0.2, 0.38, tl, WX + 0.6, 0, -0.65, 18); S.rbox(E.scene, 0.42, 0.12, 0.5, tl, WX + 0.6, 0.42, -0.6, 0, 0, 0, 0.05); E.box(0.44, 0.42, 0.18, tl, WX + 0.6, 0.48, -0.9);
  E.box(0.5, 0.06, 0.38, tl, WX - 0.6, 0.85, -0.8); E.cyl(0.05, 0.06, 0.85, tl, WX - 0.6, 0, -0.85, 10);
  E.plane(0.5, 0.6, E.mat("#bfe0ea", { emissive: "#6a9aaa", ei: 0.2 }), WX - 0.6, 1.5, -0.98);
  const ph = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 24), E.mat("#c0c6cf")); ph.position.set(WX + 1.08, 1.55, -0.2); ph.rotation.y = HP; E.scene.add(ph);
  E.plane(0.42, 0.42, E.mat("#0d1630", { emissive: "#1a2a4a", ei: 0.5 }), WX + 1.09, 1.55, -0.2, -HP);
  E.box(0.08, 0.5, 0.3, E.mat("#e5322d"), WX - 1.06, 1.2, 0.2); // towel
  W.flood = E.box(2.2, 1, 2.0, E.mat("#2f8aa8", { transparent: true, opacity: 0.7 }), WX, 0, 0); W.flood.userData.noink = true; W.flood.castShadow = false;
  // ================= AIR-POCKET CABIN, UPSIDE DOWN (x = PX) =================
  const pr = S.room({ x: PX, z: 0, w: 3.4, d: 3.2, h: 2.25, floor: P.plaster("#3a4a50", 1, 1), wall: P.wallpaper("#5a7a6a", "#52705f", 2, 1), ceil: P.planks("#7a5a3a", 2, 2), walls: ["n", "e", "w"], skirt: "#3a3a40" });
  const wd = E.mat(P.wood("#6b4a30")), mt = E.mat(P.fabric("#4f74c0", "#ffffff", "stripe"));
  // bunk bolted to the deck — now hanging from the "ceiling"
  for (const sx of [-0.85, 0.85]) for (const sz of [-0.3, 0.3]) E.box(0.06, 0.4, 0.06, wd, PX - 0.7 + sx, 1.85, -1.2 + sz);
  E.box(1.9, 0.1, 0.8, wd, PX - 0.7, 1.75, -1.2); S.rbox(E.scene, 1.8, 0.16, 0.72, mt, PX - 0.7, 1.66, -1.2, 0, 0, 0, 0.06);
  // desk + chair upside down
  E.box(0.9, 0.05, 0.5, wd, PX + 1.05, 1.53, -1.2); for (const sx of [-0.4, 0.4]) for (const sz of [-0.2, 0.2]) E.box(0.05, 0.72, 0.05, wd, PX + 1.05 + sx, 1.53, -1.2 + sz);
  const ch = E.group(PX + 1.0, 2.25, -0.55); ch.rotation.z = Math.PI; S.chair(ch, 0, 0, 0.4, "#c8693e");
  // ceiling light fitting now at the bottom (under water) and a cupboard door
  S.door(pr, 1.69, 0.5, -HP, 0, "#8a6a4a", "#0a1418");
  const port = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 24), E.mat("#c0c6cf")); port.position.set(PX - 0.2, 1.62, -1.58); E.scene.add(port);
  E.plane(0.38, 0.38, E.mat("#06202a", { emissive: "#0a3040", ei: 0.6 }), PX - 0.2, 1.62, -1.59);
  // floating life jacket + bottle on the surface
  W.jacket = S.rbox(E.scene, 0.5, 0.12, 0.38, E.mat("#ff7a2a"), PX + 0.8, WL, 0.2, 0, 0.4, 0, 0.06);
  W.bottle = E.cyl(0.04, 0.04, 0.26, E.mat("#9fd8c0"), PX - 1.1, WL - 0.02, 0.5, 10); W.bottle.rotation.z = HP;
  W.water = E.plane(3.4, 3.2, E.mat("#1d6a7a", { transparent: true, opacity: 0.82, side: THREE.DoubleSide }), PX, WL, 0, 0, -HP);
  W.water.userData.noink = true; W.water.renderOrder = 5; W.water.material.depthWrite = false;
  // ================= SUPPORT-SHIP DECK, DAY (x = DX) =================
  E.box(16, 0.2, 9, E.mat(tex("deck", 512, 512, (c, r, w, h) => { c.fillStyle = "#5f7486"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) { c.fillStyle = "#566a7c"; c.fillRect(0, y, w, 3); } for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(0,0,0,.08)"; c.fillRect(r() * w, r() * h, 30, 6); } }, 4, 2)), DX, -0.2, -1.5);
  W.calm = E.box(160, 0.1, 120, E.mat("#2f7ab0"), DX, -1.6, -40); W.calm.castShadow = false;
  const rl = E.mat("#f2c14e");
  for (let x = DX - 7.5; x <= DX + 7.5; x += 1.0) E.cyl(0.03, 0.03, 1.0, rl, x, 0, -5.8, 6);
  E.box(15.2, 0.05, 0.05, rl, DX, 1.0, -5.8); E.box(15.2, 0.05, 0.05, rl, DX, 0.5, -5.8);
  // decompression chamber (yellow tube, porthole facing the camera)
  const cyc = E.mat("#f2c14e"), dk = E.mat("#2b2b33");
  const tube = E.cyl(0.85, 0.85, 3.2, cyc, DX, 1.15, -1.6, 32); tube.rotation.z = HP; tube.position.set(DX + 1.6, 1.15, -1.6);
  for (const sx of [-1, 1]) E.sphere(0.85, cyc, DX + sx * 1.6, 1.15, -1.6, 0.35, 1, 1);
  for (const sx of [-1.0, 1.0]) E.box(0.3, 0.4, 1.4, dk, DX + sx, 0, -1.6);
  for (const sx of [-1.15, 1.15]) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.87, 0.05, 8, 32), dk); band.rotation.y = HP; band.position.set(DX + sx, 1.15, -1.6); E.scene.add(band); }
  W.port = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 10, 28), E.mat("#c0c6cf")); W.port.position.set(DX + 0.25, 1.3, -0.71); E.scene.add(W.port);
  for (const [x, y] of [[-0.6, 1.75], [-0.25, 1.82]]) { E.cyl(0.08, 0.08, 0.05, E.mat("#fbf7ee"), DX + x, y, -0.85, 16).rotation.x = HP; }
  for (let i = 0; i < 3; i++) { const hose = new THREE.Mesh(new THREE.TorusGeometry(0.5 + i * 0.12, 0.035, 6, 20, Math.PI), E.mat(["#2f7de1", "#e5322d", "#1d1d24"][i])); hose.position.set(DX - 2.0, 0.0, -1.2 + i * 0.12); E.scene.add(hose); }
  // diving bell + crane, containers
  E.cyl(0.7, 0.8, 1.6, E.mat("#e8643a"), DX - 4.0, 0, -2.6, 20); E.sphere(0.7, E.mat("#e8643a"), DX - 4.0, 1.6, -2.6, 1, 0.5, 1);
  E.box(0.3, 4.2, 0.3, E.mat("#f2c14e"), DX - 5.4, 0, -4.2); const arm = E.box(0.25, 0.25, 4.0, E.mat("#f2c14e"), DX - 5.4, 4.0, -3.0); arm.rotation.x = 0.35;
  E.box(2.4, 2.4, 2.0, E.mat("#2f6a8a"), DX + 5.2, 0, -3.6); E.box(2.4, 2.4, 2.0, E.mat("#b8322a"), DX + 5.2, 2.4, -3.6);
  E.box(3.0, 2.6, 2.2, E.mat("#f4f1ea"), DX - 6.5, 0, -3.8);
  // lamp cones for torches/helmets
  W.cones = [0, 1, 2].map(() => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.55, 3.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#fff6c8", transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide })); c.userData.noink = true; c.userData.skipND = true; c.geometry.translate(0, -1.6, 0); E.scene.add(c); return c; });
};

// ---------------- sea motion ----------------
const swell = (x, z, t) => 0.9 * Math.sin(0.22 * x - 1.3 * t) + 0.45 * Math.sin(0.5 * z + 0.9 * t + 0.1 * x) + 0.25 * Math.sin(0.9 * x + 0.7 * z + 2.1 * t);
const updateSea = (t) => {
  const a = W.sea.geometry.attributes.position, b = W.sea0, ox = W.sea.position.x, oz = W.sea.position.z;
  for (let i = 0; i < a.count; i++) a.array[i * 3 + 1] = swell(b[i * 3] + ox, b[i * 3 + 2] + oz, t) * (b[i * 3 + 2] + oz > 6 ? 0.6 : 1);
  a.needsUpdate = true; W.sea.geometry.computeVertexNormals();
};

// ---------------- overlays ----------------
const pill = (g, text, x, y, bg = "#ffd60a", fg = "#111", size = 58, rot = 0) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.font = `bold ${size}px 'Archivo Black'`; const tw = g.measureText(text).width; g.fillStyle = bg; rrect(g, -tw / 2 - 34, -size * 0.85, tw + 68, size * 1.7, 24); g.fill();
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 0, 3); g.restore();
};
const pillIn = (g, f, a, text, x, y, bg, fg, size) => { if (f < a) return; const k = ease((f - a) / 7); g.save(); g.globalAlpha = Math.min(1, (f - a) / 4); g.translate(x, y); g.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); pill(g, text, 0, 0, bg, fg, size); g.restore(); };
const hud = (g, f, label, depth) => {
  g.save(); g.font = "bold 46px 'DejaVu Sans Mono'"; g.textBaseline = "middle"; g.lineWidth = 8; g.strokeStyle = "rgba(0,0,0,.7)";
  const t = (s, x, y, col, al = "left") => { g.textAlign = al; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); };
  if (Math.floor(f / 15) % 2 === 0) { g.fillStyle = "#ff3b30"; g.beginPath(); g.arc(80, 120, 18, 0, 7); g.fill(); }
  t("REC", 112, 120, "#ffffff"); t(label, 1000, 120, "#ffffff", "right");
  t("28.05.2013", 80, 190, "#bff0ff"); t(depth, 1000, 190, "#bff0ff", "right");
  g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 6;
  for (const [x, y, sx, sy] of [[60, 250, 1, 1], [1020, 250, 1, 1], [60, 1380, 1, -1], [1020, 1380, -1, -1]]) { const dx = x < 540 ? 1 : -1; g.beginPath(); g.moveTo(x, y + sy * 70); g.lineTo(x, y); g.lineTo(x + dx * 70, y); g.stroke(); }
  g.restore();
};
const counter = (g, hrs, x, y) => {
  g.save(); g.translate(x, y); g.fillStyle = "rgba(10,20,28,.82)"; rrect(g, -250, -80, 500, 160, 30); g.fill(); g.strokeStyle = "#7fe0ff"; g.lineWidth = 6; rrect(g, -250, -80, 500, 160, 30); g.stroke();
  g.fillStyle = "#ffffff"; g.font = "bold 40px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TRAPPED", 0, -40);
  g.fillStyle = hrs >= 60 ? "#ff5a4a" : "#7fe0ff"; g.font = "bold 76px 'Archivo Black'"; { const n = Math.floor(hrs); g.fillText(`${n} HOUR${n === 1 ? "" : "S"}`, 0, 28); } g.restore();
};
const depthGauge = (g, m, x, y) => {
  g.save(); g.translate(x, y); g.fillStyle = "rgba(5,20,30,.8)"; rrect(g, -200, -110, 400, 220, 34); g.fill(); g.strokeStyle = "#bff0ff"; g.lineWidth = 6; rrect(g, -200, -110, 400, 220, 34); g.stroke();
  g.fillStyle = "#bff0ff"; g.font = "bold 40px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("DEPTH ↓", 0, -56);
  g.fillStyle = "#ffffff"; g.font = "bold 96px 'Archivo Black'"; g.fillText(`${Math.round(m)} m`, 0, 34); g.restore();
};
const rain = (g, f) => { g.save(); g.strokeStyle = "rgba(200,220,255,.35)"; g.lineWidth = 3; for (let i = 0; i < 70; i++) { const x = (i * 157 + f * 23) % 1180 - 50, y = (i * 263 + f * 61) % 2000 - 40; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 14, y + 60); g.stroke(); } g.restore(); };
const stamp = (g, t, text, x, y, col = "#e5322d") => {
  if (t < 0) return; const k = Math.min(1, t / 5), s = 2.2 - 1.2 * ease(k);
  g.save(); g.globalAlpha = Math.min(1, t / 3); g.translate(x, y); g.rotate(-0.12); g.scale(s, s);
  g.strokeStyle = col; g.lineWidth = 16; g.font = "bold 118px 'Archivo Black'"; const tw = g.measureText(text).width;
  g.fillStyle = "rgba(255,255,255,.9)"; rrect(g, -tw / 2 - 40, -95, tw + 80, 190, 24); g.fill(); rrect(g, -tw / 2 - 40, -95, tw + 80, 190, 24); g.stroke();
  g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 0, 8); g.restore();
};

// ---------------- lights ----------------
const STORM = (lt) => ({ bg: lt ? "#3a4a78" : "#0d1630", sky: "#8aa0e0", ground: "#1b2240", hemi: 0.9 + lt, amb: 0.32, ambCol: "#7f90c8", sun: { color: "#b8c8ff", i: 0.9 + lt * 2, dir: [-0.5, 1, 0.9], at: [0, 1, 0], size: 9 },
  points: [{ color: "#ffd98a", i: 2.0, pos: [0, 4, 2.5], dist: 8 }], tint: "#c0ccf0", fog: [24, 80] });
const UNDER = { bg: "#0b3a4c", sky: "#7fd0e0", ground: "#0a1a20", hemi: 1.0, amb: 0.35, ambCol: "#6fb8c8", sun: { color: "#bff0ff", i: 1.0, dir: [0.2, 1, 0.4], at: [UX, 0, 0], size: 10 },
  points: [{ color: "#fff6d8", i: 2.4, pos: [UX + 1, 5, 3], dist: 7 }], tint: "#a8dce4", fog: [5, 30] };
const POV = { bg: "#0a3644", sky: "#8fe0f0", ground: "#0a1a20", hemi: 0.95, amb: 0.4, ambCol: "#6fb8c8", points: [{ color: "#fff6d8", i: 3.2, pos: [PX - 0.9, 0.8, 0.7], dist: 3.2 }, { color: "#fff2c0", i: 2.5, pos: [PX - 0.95, 0.62, 0.66], dist: 1.2 }], tint: "#b8e8ee", fog: [0.6, 4.8] };
const WASH = { bg: "#1a1a22", sky: "#fff1dc", ground: "#4a5a5a", hemi: 0.9, amb: 0.32, ambCol: "#fff1dc", sun: { color: "#fff1d0", i: 0.6, dir: [0.3, 1, 0.8], at: [WX, 1, 0], size: 3 },
  points: [{ color: "#ffe9c0", i: 2.0, pos: [WX, 2.1, 0.2], dist: 4 }], tint: "#fff6ee" };
const DARK = (k) => ({ bg: "#020507", sky: "#4a7a9a", ground: "#050a0c", hemi: 0.7 + 0.3 * k, amb: 0.2 + 0.1 * k, ambCol: "#6aa0c0", points: [{ color: "#9fd8ff", i: 1.2 + 1.4 * k, pos: [PX + 0.2, 1.9, 0.9], dist: 3 }, { color: "#5ac8ff", i: 2.5, pos: [PX - 0.5, 1.9, -0.9], dist: 2 }], tint: "#a8c8d8" });
const POCKET = { bg: "#05090c", sky: "#7ab0c8", ground: "#0a1418", hemi: 0.55, amb: 0.16, ambCol: "#7ab0c8", points: [{ color: "#bfe6ff", i: 2.2, pos: [PX + 0.3, 1.95, 0.9], dist: 3.6 }, { color: "#3fa0b0", i: 1.0, pos: [PX - 1.0, 1.3, -0.5], dist: 2.5 }], tint: "#b8d0dc" };
const DECK = { bg: "#9cc5ef", sky: "#ffffff", ground: "#6a7a8a", hemi: 1.0, amb: 0.34, ambCol: "#fff1dc", sun: { color: "#fff1d0", i: 1.7, dir: [0.6, 1.1, 1], at: [DX, 0, -1.5], size: 8 }, tint: "#ffffff", fog: [30, 120] };
const NG = { sat: 1.12, gain: [1.0, 1.04, 1.1], lift: [0.01, 0.016, 0.035], vig: 0.38 };
const UG = { sat: 1.1, gain: [0.92, 1.04, 1.08], lift: [0.0, 0.02, 0.03], vig: 0.42 };
const DG = { sat: 1.1, gain: [1.04, 1.01, 0.97], lift: [0.01, 0.008, 0], vig: 0.24 };

// ---------------- frame ----------------
export const frame = (E, f0) => {
  REALF = f0; const f = remap(f0);
  const s = shotAt(f), id = s.id;
  let cam, light = POCKET, dof = { cInf: 0 }, grade = NG, camfx = {}, flash = 0;
  const wob = (a = 1) => [Math.sin(f * 0.07) * 0.02 * a, Math.sin(f * 0.05 + 1) * 0.015 * a];
  if (id === "cold" || id === "grab" || id === "reach") {
    const [wx, wy] = wob(1.4), k = smooth((f - s.a) / (s.b - s.a));
    cam = { pos: [PX - 1.25 + 0.08 * k + wx, 0.72 + wy, 0.62], look: [PX + 0.4, 0.74 + wy, 0.62], fov: id === "cold" ? 50 - 3 * k : 56 - 4 * k };
    light = POV; grade = UG; camfx = { fish: 0.22 };
    if ((id === "grab" && f >= G1) || (id === "reach" && f >= G2)) { const g0 = id === "grab" ? G1 : G2; flash = f < g0 + 5 ? 0.8 * (1 - (f - g0) / 5) : 0; }
  } else if (id === "storm") {
    cam = mv(f, s, { pos: [-2.5, 4.2, 16], look: [0.5, 1.0, 0], fov: 52, roll: 0.05 }, { pos: [-1.5, 3.8, 14], look: [0.5, 1.0, 0], fov: 50, roll: -0.04 });
    const lt = (f > 160 && f < 166) ? 0.8 : 0; light = STORM(lt); flash = lt * 0.25;
  } else if (id === "flip") {
    cam = mv(f, s, { pos: [-1.5, 4.0, 17], look: [0, 1.6, 0], fov: 52, roll: -0.04 }, { pos: [-1.0, 3.4, 16], look: [0, 1.0, 0], fov: 52, roll: 0.06 });
    light = STORM(f > 238 && f < 243 ? 0.8 : 0);
  } else if (id === "sink") {
    cam = mv(f, s, { pos: [UX - 1, 4.5, 15], look: [UX, 7.5, -1], fov: 54 }, { pos: [UX - 0.8, 2.2, 12.5], look: [UX, 2.4, -1], fov: 52 });
    light = UNDER; grade = UG;
  } else if (id === "toilet") {
    const k = smooth((f - s.a) / (s.b - s.a));
    cam = { pos: [WX - 0.1, 1.45, 1.9], look: [WX + 0.05, 1.15, -0.4], fov: 54, roll: 0.06 * Math.sin(f * 0.2) + 0.32 * k };
    light = WASH; grade = DG; dof = { cInf: 2.5, focus: 1.9 }; flash = f < 360 ? 1 - (f - 355) / 5 : 0;
  } else if (id === "dark") {
    const k = smooth((f - 440) / 14);
    cam = mv(f, s, { pos: [PX + 0.35, 1.22, 1.6], look: [PX, 1.72, -0.3], fov: 50, roll: -0.05 }, { pos: [PX + 0.3, 1.24, 1.35], look: [PX, 1.75, -0.3], fov: 48, roll: 0.02 });
    light = DARK(k); grade = { ...NG, vig: 0.5 }; dof = { cInf: 2, focus: 1.6 };
  } else if (id === "wait") {
    cam = mv(f, s, { pos: [PX + 0.6, 2.1, 2.1], look: [PX - 0.1, 1.25, -0.4], fov: 54 }, { pos: [PX + 0.45, 2.05, 1.8], look: [PX - 0.1, 1.3, -0.4], fov: 52 });
    light = POCKET; dof = { cInf: 2, focus: 2.3 };
  } else if (id === "hours") {
    cam = mv(f, s, { pos: [PX + 0.3, 1.75, 1.9], look: [PX - 0.1, 1.5, -0.3], fov: 48 }, { pos: [PX - 0.15, 1.6, 1.2], look: [PX - 0.1, 1.55, -0.3], fov: 42 });
    light = { ...POCKET, hemi: 0.4, points: [POCKET.points[0]] }; grade = { ...NG, sat: 0.85 }; dof = { cInf: 2.5, focus: 1.5 };
  } else if (id === "light") {
    cam = mv(f, s, { pos: [PX - 0.2, 1.55, 1.5], look: [PX - 0.1, 1.5, -0.3], fov: 46 }, { pos: [PX - 0.2, 1.55, 1.3], look: [PX - 0.1, 1.52, -0.3], fov: 44 });
    const k = smooth((f - 616) / 10);
    light = { ...POCKET, hemi: 0.4 + 0.5 * k, points: [{ color: "#fff6d8", i: 0.5 + 4 * k, pos: [PX + 0.6, 1.0, 0.4], dist: 3 }, POCKET.points[1]] };
    dof = { cInf: 2.5, focus: 1.5 }; flash = f >= 618 && f < 623 ? 0.5 * (1 - (f - 618) / 5) : 0;
  } else if (id === "divers") {
    cam = mv(f, s, { pos: [UX + 0.8, 4.6, 9.4], look: [UX + 0.5, 4.6, 0], fov: 54 }, { pos: [UX + 0.7, 4.4, 8.6], look: [UX + 0.5, 4.4, 0], fov: 52 });
    light = UNDER; grade = UG;
  } else if (id === "alive") {
    cam = mv(f, s, { pos: [PX + 0.0, 1.6, 2.4], look: [PX + 0.0, 1.5, -0.4], fov: 52 }, { pos: [PX + 0.0, 1.6, 2.15], look: [PX + 0.0, 1.52, -0.4], fov: 50 });
    light = { ...POCKET, hemi: 0.9, points: [{ color: "#fff6d8", i: 3.0, pos: [PX + 0.6, 2.0, 0.6], dist: 3.5 }, { color: "#ffe9c8", i: 2.2, pos: [PX - 0.4, 1.8, 0.6], dist: 2.2 }] }; flash = f < 787 ? 1 - (f - 782) / 5 : 0;
    dof = { cInf: 2, focus: 2.1 };
  } else if (id === "warn") {
    cam = mv(f, s, { pos: [DX - 0.3, 1.7, 6.6], look: [DX + 0.2, 1.2, -1.4], fov: 54 }, { pos: [DX - 0.2, 1.65, 5.8], look: [DX + 0.2, 1.2, -1.4], fov: 52 });
    light = DECK; grade = DG; dof = { cInf: 2, focus: 6 }; flash = f < 823 ? 1 - (f - 818) / 5 : 0;
  } else if (id === "chamber") {
    cam = mv(f, s, { pos: [DX + 0.25, 1.32, 1.25], look: [DX + 0.25, 1.3, -0.73], fov: 44 }, { pos: [DX + 0.25, 1.31, 0.95], look: [DX + 0.25, 1.3, -0.73], fov: 42 });
    light = DECK; grade = DG; dof = { cInf: 2, focus: 1.4 };
  } else if (id === "later") {
    cam = mv(f, s, { pos: [DX - 0.6, 1.5, 4.4], look: [DX - 0.6, 1.25, 0.5], fov: 50 }, { pos: [DX - 0.6, 1.48, 3.8], look: [DX - 0.6, 1.3, 0.5], fov: 48 });
    light = DECK; grade = DG; dof = { cInf: 2, focus: 3.4 }; flash = f < 956 ? 1 - (f - 951) / 5 : 0;
  } else {
    cam = mv(f, s, { pos: [UX + 1.2, 3.6, 6.4], look: [UX + 0.6, 3.6, 0], fov: 54 }, { pos: [UX + 1.0, 3.4, 5.6], look: [UX + 0.6, 3.4, 0], fov: 52 });
    light = UNDER; grade = UG;
  }
  const kk = kick(f, KICKS);
  if (kk && cam) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; cam.pos[1] += kk * 0.025; cam.look[1] += kk * 0.025; cam.roll = (cam.roll ?? 0) + kk * 0.015; }
  return { cam, light, dof, grade, camfx, flash, shot: id };
};

// ---------------- place ----------------
const cook = { outfit: "cookVest", seed: 41 };
const portView = (f) => (g) => {
  g.save(); g.beginPath(); g.arc(200, 200, 196, 0, 7); g.clip(); g.fillStyle = "#1a3038"; g.fillRect(0, 0, 400, 400);
  g.fillStyle = "#2a4a52"; g.fillRect(0, 0, 400, 120);
  g.translate(-70, -100); g.scale(0.9, 0.9);
  drawPerson(g, OUTFITS.cookVest, { pose: "hi", expr: "relief", blink: blinkAt(f, 41), seed: 41 });
  g.restore();
  g.save(); g.globalAlpha = 0.22; g.fillStyle = "#cfefff"; g.beginPath(); g.moveTo(60, 90); g.lineTo(140, 40); g.lineTo(180, 80); g.lineTo(90, 150); g.closePath(); g.fill(); g.restore();
};
export const place = (E, f0, st) => {
  const f = remap(f0);
  const id = st.shot, O = E.overlay, HP = Math.PI / 2;
  const bl = (sd) => blinkAt(f, sd);
  // ---- world state ----
  const onSea = id === "storm" || id === "flip";
  W.sea.visible = onSea;
  for (const c of W.cones) c.visible = false;
  W.tug.visible = onSea || ["sink", "divers", "sub"].includes(id);
  if (onSea) {
    const t = f / 30; updateSea(t);
    const y = swell(0, 0, t) - 0.45, sx = (swell(1, 0, t) - swell(-1, 0, t)) / 2, sz = (swell(0, 1, t) - swell(0, -1, t)) / 2;
    let rx = -sz * 0.35, ry = 0.25, yy = y;
    if (id === "flip") { const k = smooth((f - 212) / 48); rx = lerp(rx, -Math.PI * 0.97, k); yy = lerp(y, y + 1.0, k); W.tug.position.set(0, yy + Math.sin(k * Math.PI) * 1.6, 0); }
    else W.tug.position.set(0, yy, 0);
    W.tug.rotation.set(rx, ry, Math.atan(sx) * 0.9, "YXZ");
    // spray
    const sp = id === "flip" ? Math.max(0, 1 - Math.abs(f - 232) / 22) : 0.3 + 0.3 * Math.sin(f * 0.3);
    if (sp > 0.05) for (let i = 0; i < 4; i++) E.card({ key: "spray" + i, cw: 600, ch: 500, h: 1.2 + sp * 2.2, x: -3 + i * 2.2 + Math.sin(f * 0.2 + i) * 0.3, y: yy + 0.2 + (i % 2) * 0.3, z: 1.6, shadow: false, opacity: Math.min(1, sp + 0.2), draw: spray });
  } else if (id === "sink") {
    const k = smooth((f - 269) / 80);
    W.tug.position.set(UX, lerp(12, 4.0, k), -1); W.tug.rotation.set(Math.PI, 0.35, 0.06 * Math.sin(f * 0.05), "YXZ");
  } else if (id === "divers" || id === "sub") { W.tug.position.set(UX, 4.0, -1); W.tug.rotation.set(Math.PI, 0.35, 0, "YXZ"); }
  W.flood.visible = id === "toilet";
  if (id === "toilet") { const k = smooth((f - 362) / 40); W.flood.scale.y = 0.02 + 0.7 * k; }
  W.jacket.visible = !["cold", "grab", "reach"].includes(id); W.jacket.position.y = WL + 0.02 * Math.sin(f * 0.1); W.bottle.position.y = WL - 0.01 + 0.015 * Math.sin(f * 0.13 + 1);
  // underwater rays + particles
  if (["sink", "divers", "sub"].includes(id)) {
    for (let i = 0; i < 5; i++) E.card({ key: "ray", cw: 200, ch: 1000, h: 14, x: UX - 5 + i * 2.6 + Math.sin(f * 0.02 + i) * 0.4, y: -1, z: -4 + (i % 2) * 2, shadow: false, opacity: 0.5, rz: 0.15, draw: ray });
    for (let i = 0; i < 14; i++) { const y = ((i * 1.37 + f * 0.03) % 8); E.card({ key: "bub", cw: 100, ch: 100, h: 0.12 + (i % 3) * 0.05, x: UX - 3 + (i * 0.71) % 6, y, z: 1 + (i % 4) * 0.8, shadow: false, draw: bubble }); }
  }
  // ---- people / cards ----
  if (id === "cold" || id === "grab" || id === "reach") {
    const g0 = id === "grab" ? G1 : id === "reach" ? G2 : 9999;
    const a0 = id === "cold" ? 0 : id === "grab" ? -20 : 705;
    const k = id === "cold" ? 0.86 + smooth(f / 80) * 0.08 : id === "grab" ? 0.94 + 0.06 * smooth((f - 80) / (G1 - 80)) : 0.5 + 0.5 * smooth((f - 705) / (G2 - 705));
    const grip = f >= g0 ? Math.min(1, (f - g0) / 4) : 0, sh = f >= g0 ? Math.sin(f * 1.7) * 0.012 : 0;
    // diver's glove + torch (near camera, bottom-right)
    E.card({ key: "glove", cw: 600, ch: 600, h: 0.36, x: PX - 0.75 + sh, y: 0.46 + 0.015 * Math.sin(f * 0.09), z: 0.70, shadow: false, lit: 1.2, draw: drawGlove });
    // the survivor's arm reaching down through the surface
    E.card({ key: "arm" + Math.round(grip * 4), cw: 600, ch: 600, h: lerp(0.5, 0.4, k), x: lerp(PX - 0.25, PX - 0.66, k) + sh, y: lerp(0.95, 0.52, k), z: lerp(0.5, 0.69, k), shadow: false, lit: 1.35, draw: (g) => drawArm(g, grip / 1) });
    for (let i = 0; i < 10; i++) { const y = ((i * 0.37 + f * 0.012) % 1.1); E.card({ key: "bub", cw: 100, ch: 100, h: 0.03 + (i % 3) * 0.015, x: PX - 0.9 + (i * 0.23) % 1.4, y: 0.1 + y, z: 0.1 + (i % 4) * 0.2, shadow: false, draw: bubble }); }
  }
  if (id === "toilet") {
    const k = smooth((f - 362) / 30);
    person({ ...cook, expr: f < 368 ? "nervous" : "shock", pose: "cheeks", blink: 0, x: WX - 0.1, y: 0, z: -0.15, h: 1.8, mode: "stand", shake: f > 365 ? f : 0, tilt: 0.12 * k });
    if (f > 366) for (let i = 0; i < 3; i++) E.card({ key: "spray" + i, cw: 600, ch: 500, h: 0.5 + 0.5 * k, x: WX + 1.0, y: 0.3 + i * 0.3, z: 0.3 - i * 0.3, shadow: false, opacity: 0.8, draw: spray });
  }
  if (id === "dark") {
    const k = smooth((f - 440) / 14);
    person({ ...cook, expr: k < 0.5 ? "pained" : "shock", pose: "grab", blink: bl(41), x: PX, y: lerp(0.2, 0.45, k), z: -0.3, h: 1.8, mode: "stand", headTilt: lerp(-0.1, 0.05, k), shake: k < 0.5 ? f * 0.6 : 0 });
  }
  if (id === "wait" || id === "hours" || id === "light") {
    const k = id === "light" ? smooth((f - 616) / 10) : 0;
    person({ ...cook, expr: id === "wait" ? "pained" : id === "hours" ? "dazed" : k > 0.3 ? "shock" : "dazed", pose: k > 0.5 ? "point" : "blanket", blink: id === "light" ? 0 : bl(41), x: PX - 0.1, y: 0.42, z: -0.3, h: 1.8, mode: "stand", shake: id === "wait" ? f * 0.5 : 0, headTilt: id === "hours" ? (f < 590 ? 0.06 + 0.14 * smooth((f - 556) / 30) : 0.2 - 0.2 * smooth((f - 590) / 4)) : 0, tilt: id === "hours" ? 0.05 * smooth((f - 556) / 30) : 0, look: k > 0.3 ? 1 : 0 });
    if (id === "light" && k > 0.05) E.card({ key: "beam", cw: 200, ch: 1000, h: 2.4, x: PX + 0.95, y: 0.7, z: -0.75, yaw: 0, rz: lerp(-0.2, 0.6, k), shadow: false, opacity: 0.85 * k, draw: ray });
  }
  if (id === "divers" || id === "sub") {
    const list = id === "divers" ? [["diverY", 51, -0.2, 6.2, 4.4, 1.4], ["diverR", 52, 1.3, 6.6, 4.9, 1.0]] : [["cookDiver", 43, 0.6, 3.1, 2.2, 1.4]];
    list.forEach(([o, sd, x, y0, y1, z], i) => {
      const k = smooth((f - (id === "divers" ? 641 : 1036)) / 60);
      const y = lerp(y0, y1, k) + 0.05 * Math.sin(f * 0.1 + i);
      person({ outfit: o, seed: sd, expr: id === "sub" ? "smile" : "stern", pose: "armOut", held: "torch", glow: true, blink: bl(sd), x: UX + x, y, z, h: 1.8, mode: "stand", rz: -0.35, lit: 1.1 });
      const c = W.cones[i]; c.visible = true; c.position.set(UX + x + 0.55, y + 1.0, z + 0.05); c.rotation.set(0, 0, 0.9);
      for (let b = 0; b < 4; b++) E.card({ key: "bub", cw: 100, ch: 100, h: 0.1 + (b % 2) * 0.06, x: UX + x - 0.1 + (b % 2) * 0.15, y: y + 1.9 + ((f * 0.03 + b * 0.4) % 1.6), z: z + 0.05, shadow: false, draw: bubble });
    });
  }
  if (id === "alive") {
    const k = smooth((f - 782) / 12);
    person({ ...cook, expr: "relief_open", pose: "wave", blink: 0, x: PX - 0.4, y: 0.42, z: -0.3, h: 1.8, mode: "stand", shake: f * 0.4 });
    person({ outfit: "diverY", seed: 51, expr: "shock", pose: "shrug", blink: 0, x: PX + 0.42, y: lerp(0.0, 0.5, k), z: -0.4, h: 1.8, mode: "stand", flip: true });
  }
  if (id === "warn") {
    person({ outfit: "crewA", seed: 61, expr: "stern", pose: "point", blink: bl(61), x: DX - 1.1, y: 0, z: 0.2, h: 1.82, mode: "stand" });
    person({ outfit: "crewB", seed: 62, expr: "nervous", pose: "hang", blink: bl(62), x: DX + 1.6, y: 0, z: 0.1, h: 1.78, mode: "stand", flip: true });
    person({ outfit: "diverR", seed: 52, expr: "neutral", pose: "hang", blink: bl(52), x: DX - 1.9, y: 0, z: -1.0, h: 1.8, mode: "stand", glow: false });
    E.card({ key: "port", cw: 400, ch: 400, h: 0.44, x: DX + 0.25, y: 1.08, z: -0.735, yaw: 0, shadow: false, draw: portView(f) });
  }
  if (id === "chamber") {
    E.card({ key: "port" + blinkAt(f, 41), cw: 400, ch: 400, h: 0.44, x: DX + 0.25, y: 1.08, z: -0.735, yaw: 0, shadow: false, draw: portView(f) });
    person({ outfit: "crewC", seed: 63, expr: "smile", pose: "point", blink: bl(63), x: DX + 1.3, y: 0, z: -0.3, h: 1.8, mode: "stand", flip: true });
  }
  if (id === "later") {
    person({ outfit: "cookDiver", seed: 43, expr: "grin", pose: "hi", glow: false, blink: bl(43), x: DX - 1.0, y: 0, z: 0.5, h: 1.8, mode: "stand" });
    person({ outfit: "diverY", seed: 51, expr: "smile", pose: "hi2", glow: false, blink: bl(51), x: DX - 0.15, y: 0, z: 0.4, h: 1.8, mode: "stand", flip: true });
    person({ outfit: "crewA", seed: 61, expr: "laugh", pose: "wave", blink: bl(61), x: DX - 2.4, y: 0, z: -0.8, h: 1.82, mode: "stand" });
    person({ outfit: "crewB", seed: 62, expr: "grin", pose: "wave2", blink: bl(62), x: DX + 1.2, y: 0, z: -0.9, h: 1.78, mode: "stand", flip: true });
  }

  // ---- overlays ----
  if (id === "cold" || id === "grab" || id === "reach") hud(O, f, "HELMET CAM", "30 m");
  if (id === "cold") pillIn(O, f, 3, "SEARCHING FOR BODIES…", 540, 330, "#ffffff", "#111", 54);
  if (id === "grab" && f >= G1) stamp(O, f - G1, "A HAND?!", 540, 360);
  if (id === "reach" && f >= G2) stamp(O, f - G2, "GRABBED!", 540, 360);
  if (onSea) rain(O, f);
  if (id === "storm") pillIn(O, f, 136, "26 MAY 2013 · 4:50 AM", 540, 300, "#ffd60a", "#111", 58);
  if (id === "flip") pillIn(O, f, 214, "📍 OFF NIGERIA", 540, 300, "#ffffff", "#111", 62);
  if (id === "sink") { depthGauge(O, lerp(0, 30, smooth((f - 269) / 80)), 540, 360); pillIn(O, f, 300, "12 MEN ON BOARD", 540, 600, "#e5322d", "#fff", 60); }
  if (id === "toilet") pillIn(O, f, 360, "THE COOK", 540, 300, "#ffffff", "#111", 70);
  if (id === "dark" && f >= 447) pillIn(O, f, 447, "AIR POCKET", 540, 300, "#7fe0ff", "#111", 72);
  if (id === "wait") counter(O, lerp(1, 20, smooth((f - 474) / 82)), 540, 320);
  if (id === "hours") counter(O, lerp(20, 60, smooth((f - 556) / 30)), 540, 320);
  if (id === "divers") pillIn(O, f, 645, "BODY RECOVERY DIVERS", 540, 300, "#ffffff", "#111", 56);
  if (id === "alive") stamp(O, f - 783, "HE'S ALIVE!", 540, 340, "#1f9a4a");
  if (id === "warn") pillIn(O, f, 822, "⚠ SURFACE FAST = DEATH", 540, 300, "#e5322d", "#fff", 54);
  if (id === "chamber") { pillIn(O, f, 884, "PRESSURE CHAMBER", 540, 290, "#ffd60a", "#111", 60); pillIn(O, f, 900, "ANOTHER 60 HOURS", 540, 440, "#ffffff", "#111", 60); }
  if (id === "later") { pillIn(O, f, 953, "2 YEARS LATER", 540, 290, "#ffd60a", "#111", 64); pillIn(O, f, 985, "COOK ➜ PRO DIVER", 540, 440, "#3fa3c9", "#fff", 62); }
  if (id === "sub") pillIn(O, f, 1040, "TRUE STORY", 540, 300, "#ffffff", "#111", 62);
  const cap = captionsAt(PH, f0 / 30);
  const subOn = f >= SUBF;
  if (cap) drawCaption(O, cap, subOn ? 1420 : 1500);
  if (subOn) subscribeBar(O, f - SUBF, CLICK - SUBF, 1640);
};
