// "A Dog Found the Stolen World Cup… Then It Vanished Again" — CRAZY TRUE STORY (football).
// Facts: Jules Rimet Trophy stolen 20 Mar 1966 from a guarded exhibition at Westminster Central Hall, London; ransom note threatened
// to melt it; a man was arrested at the handover but the trophy wasn't recovered; 27 Mar 1966 Pickles the collie found it wrapped in
// newspaper while out with his owner; Pickles was invited to the winners' banquet after England won in July 1966; stolen again
// 19 Dec 1983 from the Brazilian football confederation, never recovered. Real people shown only as anonymous generic characters.
// Voice 2 (Kokoro am_michael x1.12). 30 fps. Picture timed to phrases.js.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt } from "../../people.js";
import { tex } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
const SH = [
  { id: "cold", a: 0, b: 49 }, { id: "paper", a: 49, b: 108 }, { id: "case", a: 108, b: 162 }, { id: "host", a: 162, b: 228 },
  { id: "note", a: 228, b: 282 }, { id: "office", a: 282, b: 335 }, { id: "arrest", a: 335, b: 374 }, { id: "notrophy", a: 374, b: 416 },
  { id: "walk", a: 416, b: 503 }, { id: "sniff", a: 503, b: 591 }, { id: "unwrap", a: 591, b: 642 }, { id: "wow", a: 642, b: 662 },
  { id: "win", a: 662, b: 712 }, { id: "party", a: 712, b: 769 }, { id: "brazil", a: 769, b: 828 }, { id: "grab", a: 828, b: 880 },
  { id: "nopickles", a: 880, b: 922 }, { id: "never", a: 922, b: 970 }, { id: "sub", a: 970, b: TOTAL },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const REVEAL = 619, SUBF = 975, CLICK = 1015;
const KICKS = [0, 49, 108, 228, 335, 374, REVEAL, 662, 769, 922];
const OX = 30, SX = 60, BX = 90, RX = 120; // office, street, banquet, Rio
const CASE = [0, 0, -0.6], RCASE = [RX, 0, -0.9];
const BUN = [SX + 0.95, 0, 0.74]; // newspaper bundle at the hedge foot
let W = {};
const L3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lerp = (a, b, t) => a + (b - a) * t;
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const INK = "#241726";

// ---------------- the dog (side view, facing right; design 600 x 420, paws at y = 405) ----------------
const drawDog = (g, d) => {
  const body = d.body ?? "#1f1d24", white = d.white ?? "#fbf7ee", sn = d.sniff ?? 0, ph = d.phase ?? 0, wag = d.wag ?? 0;
  g.lineJoin = "round"; g.lineCap = "round";
  const inkStroke = (pts, w, col) => { for (const [lw, c] of [[w + 12, INK], [w, col]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } };
  const ell = (x, y, rx, ry, col, a = 0, lw = 7) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); if (col) { g.fillStyle = col; g.fill(); } if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); } };
  // tail
  const ta = -0.9 + wag;
  inkStroke([[150, 225], [150 - 60 * Math.cos(ta + 0.5), 225 + 60 * Math.sin(ta + 0.5) * -1], [150 - 105 * Math.cos(ta), 225 - 105 * Math.sin(ta)]], 30, body);
  ell(150 - 112 * Math.cos(ta), 225 - 112 * Math.sin(ta), 22, 16, white, -ta);
  // far legs
  const leg = (x, sw, col) => { inkStroke([[x, 260], [x + sw * 0.4, 330], [x + sw, 392]], 30, col); ell(x + sw + 8, 398, 24, 11, white); };
  leg(200, -16 * Math.sin(ph * 6.283 + 1.6), "#2c2a32"); leg(400, 16 * Math.sin(ph * 6.283 + 1.6), "#2c2a32");
  // body
  ell(290, 240, 150, 72, body);
  g.save(); g.beginPath(); g.ellipse(290, 240, 146, 68, 0, 0, 7); g.clip(); ell(300, 312, 110, 34, white, 0, 0); g.restore();
  // near legs
  leg(175, 16 * Math.sin(ph * 6.283), body); leg(375, -16 * Math.sin(ph * 6.283), body);
  // neck + head
  const hx = 470 + 30 * sn, hy = 140 + 175 * sn, ha = 0.55 * sn;
  inkStroke([[400, 215], [hx - 20, hy + 10]], 96, body);
  ell(410 + 20 * sn, 250 + 40 * sn, 52, 66, white, -0.2);
  g.save(); g.translate(hx, hy); g.rotate(ha);
  ell(62, 18, 52, 30, white); // snout
  ell(0, 0, 64, 56, body); // skull
  g.save(); g.beginPath(); g.ellipse(0, 0, 60, 52, 0, 0, 7); g.clip(); g.fillStyle = white; g.beginPath(); g.moveTo(8, -60); g.lineTo(30, -60); g.lineTo(60, 30); g.lineTo(20, 30); g.closePath(); g.fill(); g.restore();
  ell(108, 6, 15, 12, "#141016", 0, 4); // nose
  g.fillStyle = INK; g.fillRect(70, 30, 34, 4);
  if (d.tongue) { ell(86, 44, 14, 18, "#e8637a", 0, 4); }
  // eye
  ell(22, -12, 13, 14, "#ffffff", 0, 4); ell(26, -11, 7, 8, "#141016", 0, 0); ell(28, -14, 2.5, 2.5, "#ffffff", 0, 0);
  // ear (folded tip)
  g.beginPath(); g.moveTo(-40, -30); g.lineTo(-20, -86); g.lineTo(4, -48); g.closePath(); g.fillStyle = body; g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke();
  g.beginPath(); g.moveTo(-20, -86); g.lineTo(2, -78); g.lineTo(-8, -66); g.closePath(); g.fillStyle = body; g.fill(); g.stroke();
  g.restore();
  // collar / bow tie
  const cx0 = lerp(430, 440, sn), cy0 = lerp(176, 262, sn);
  inkStroke([[cx0 - 26, cy0 - 18], [cx0 + 22, cy0 + 20]], 14, d.collar ?? "#d6334a");
  if (d.bow) { const bx = cx0 + 18, by = cy0 + 30; g.fillStyle = "#d6334a"; g.strokeStyle = INK; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + s * 34, by - 18); g.lineTo(bx + s * 34, by + 18); g.closePath(); g.fill(); g.stroke(); } ell(bx, by, 9, 9, "#ffd84a", 0, 4); }
};
const dog = (E, o) => E.card({ key: "dog|" + [o.sniff ?? 0, o.phase ?? 0, o.wag ?? 0, o.tongue ? 1 : 0, o.bow ? 1 : 0, o.body ?? "", o.white ?? ""].map((v) => (typeof v === "number" ? Math.round(v * 20) / 20 : v)).join("|"),
  cw: 600, ch: 420, h: o.h ?? 0.5, x: o.x, y: o.y ?? 0, z: o.z, flip: o.flip, lit: o.lit, yaw: o.yaw, draw: (g) => drawDog(g, o) });

// ---------------- props built here ----------------
const trophy = (E, parent, x, y, z, s = 1) => {
  const g = E.group(x, y, z, parent); g.scale.set(s, s, s);
  const gold = E.mat("#f0c040", { emissive: "#8a5a10", ei: 0.35 }), lap = E.mat("#2a4aa8");
  E.box(0.16, 0.09, 0.16, lap, 0, 0, 0, 0, g); E.box(0.17, 0.015, 0.17, gold, 0, 0.09, 0, 0, g);
  E.cyl(0.035, 0.055, 0.13, gold, 0, 0.105, 0, 12, g);
  E.sphere(0.045, gold, 0, 0.27, 0, 0.9, 1.5, 0.8, g);
  for (const sd of [-1, 1]) { const w = E.sphere(0.05, gold, sd * 0.05, 0.3, -0.01, 0.35, 1.3, 0.25, g); w.rotation.z = -sd * 0.55; }
  E.cyl(0.075, 0.03, 0.07, gold, 0, 0.33, 0, 16, g);
  return g;
};
const glassCase = (E, parent, x, z, plinthCol, frameCol, label) => {
  const g = E.group(x, 0, z, parent), { THREE } = E;
  E.box(0.7, 1.0, 0.7, E.mat(plinthCol), 0, 0, 0, 0, g); E.box(0.78, 0.06, 0.78, E.mat(frameCol), 0, 0.96, 0, 0, g);
  const gl = E.mat("#cfe9ff", { transparent: true, opacity: 0.18, side: THREE.DoubleSide });
  const panels = [];
  for (const [px, pz, ry] of [[0, 0.31, 0], [0, -0.31, 0], [0.31, 0, Math.PI / 2], [-0.31, 0, Math.PI / 2]]) { const p = E.plane(0.62, 0.6, gl, px, 1.32, pz, ry, 0, g); p.userData.noink = true; panels.push(p); }
  const top = E.plane(0.62, 0.62, gl, 0, 1.62, 0, 0, -Math.PI / 2, g); top.userData.noink = true;
  const fm = E.mat(frameCol);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) E.box(0.03, 0.62, 0.03, fm, sx * 0.31, 1.0, sz * 0.31, 0, g);
  E.box(0.66, 0.03, 0.66, fm, 0, 1.61, 0, 0, g);
  if (label) E.plane(0.5, 0.14, E.mat(tex("lbl" + label, 512, 144, (c, r, w, h) => { c.fillStyle = "#1d1d24"; c.fillRect(0, 0, w, h); c.strokeStyle = frameCol; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = "#f2d27a"; c.font = "bold 54px 'Archivo Black'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, w / 2, h / 2 + 3); })), 0, 0.72, 0.352, 0, 0, g);
  // broken front: jagged shards left in the frame + shards on the floor
  const shard = E.mat("#e6f4ff", { transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  const broken = E.group(0, 0, 0, g);
  const tri = (pts, m) => { const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pts.flat(), 3)); geo.computeVertexNormals(); const o = new THREE.Mesh(geo, m); o.userData.noink = true; broken.add(o); return o; };
  tri([[-0.31, 1.02, 0.312], [-0.05, 1.02, 0.312], [-0.31, 1.35, 0.312]], shard); tri([[0.31, 1.6, 0.312], [0.31, 1.2, 0.312], [0.08, 1.6, 0.312]], shard);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.45 + (i % 3) * 0.18; const sx = Math.cos(a) * r * 0.9, sz = 0.5 + Math.abs(Math.sin(a)) * r; tri([[sx, 0.01, sz], [sx + 0.08, 0.01, sz + 0.03], [sx + 0.02, 0.01, sz + 0.09]], E.mat("#e6f4ff")); }
  return { g, front: panels[0], broken };
};
const stanchions = (E, parent, x, z, col = "#d7b450", rope = "#9a1f2a") => {
  for (const [sx, sz] of [[-0.85, 0.75], [0.85, 0.75], [-0.85, -0.55], [0.85, -0.55]]) { E.cyl(0.025, 0.025, 0.9, E.mat(col), x + sx, 0, z + sz, 10, parent); E.cyl(0.11, 0.11, 0.03, E.mat(col), x + sx, 0, z + sz, 16, parent); E.sphere(0.04, E.mat(col), x + sx, 0.92, z + sz, 1, 1, 1, parent); }
  for (const sx of [-0.85, 0.85]) { const c = E.cyl(0.018, 0.018, 1.3, E.mat(rope), x + sx, 0.84, z - 0.55, 8, parent); c.rotation.x = Math.PI / 2; }
  for (const sz of [-0.55, 0.75]) { const c = E.cyl(0.018, 0.018, 1.7, E.mat(rope), x + 0.85, 0.84, z + sz, 8, parent); c.rotation.z = Math.PI / 2; }
};
const sign = (E, parent, w, h, key, draw, x, y, z, ry = 0) => E.plane(w, h, E.mat(tex(key, Math.round(w * 400), Math.round(h * 400), draw)), x, y, z, ry, 0, parent);
const txt = (c, s, x, y, font, col, align = "center") => { c.font = font; c.fillStyle = col; c.textAlign = align; c.textBaseline = "middle"; c.fillText(s, x, y); };

export const build = (E) => {
  const { THREE } = E;
  const HP = Math.PI / 2;
  // ================= EXHIBITION HALL, LONDON 1966 (origin) =================
  const hall = S.room({ x: 0, z: 0, w: 9, d: 7, h: 3.6, floor: P.planks("#8a5a35", 4, 4), wall: P.wallpaper("#7a2f3a", "#6e2833", 4, 2), ceil: P.plaster("#efe6d6", 2, 2), walls: ["n", "e", "w"], skirt: "#e9dcc0" });
  // cream wainscot panels
  E.box(9, 1.0, 0.05, E.mat("#e9dcc0"), 0, 0, -3.47, 0, hall); for (const sx of [-1, 1]) E.box(7, 1.0, 0.05, E.mat("#e9dcc0"), sx * 4.47, 0, 0, HP, hall);
  W.hallCase = glassCase(E, hall, CASE[0], CASE[2], "#2b3a5a", "#d7b450", "WORLD CUP");
  W.hallTrophy = trophy(E, hall, CASE[0], 0.99, CASE[2], 1.15);
  stanchions(E, hall, CASE[0], CASE[2]);
  sign(E, hall, 2.0, 0.6, "hallBanner2", (c, r, w, h) => { c.fillStyle = "#f2e6c8"; c.fillRect(0, 0, w, h); c.strokeStyle = "#7a2f3a"; c.lineWidth = 18; c.strokeRect(9, 9, w - 18, h - 18); txt(c, "STAMP SHOW", w / 2, h / 2 + 6, "bold 96px 'Archivo Black'", "#7a2f3a"); }, 0.3, 2.6, -3.42);
  // stamp display stands along the back + side walls
  const stampTex = tex("stamps", 512, 384, (c, r, w, h) => { c.fillStyle = "#1f2a44"; c.fillRect(0, 0, w, h); const cs = ["#d6334a", "#2f7de1", "#e0a82a", "#4fae5a", "#b05ab0", "#e8643a"]; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = 30 + i * 120, y = 30 + j * 115; c.fillStyle = "#fbf7ee"; c.fillRect(x, y, 90, 90); c.fillStyle = cs[(i + j * 2) % 6]; c.fillRect(x + 10, y + 10, 70, 70); c.fillStyle = "#fbf7ee"; c.beginPath(); c.arc(x + 45, y + 45, 18, 0, 7); c.fill(); } });
  for (const [x, z, ry] of [[-2.6, -3.0, 0], [2.6, -3.0, 0], [-4.0, -1.2, HP], [4.0, -1.2, -HP], [-4.0, 1.0, HP], [4.0, 1.0, -HP]]) {
    const gp = E.group(x, 0, z, hall); gp.rotation.y = ry;
    E.box(1.4, 0.9, 0.6, E.mat(P.wood("#5a3b2a")), 0, 0, 0, 0, gp);
    const top = E.plane(1.3, 0.55, E.mat(stampTex), 0, 0.98, 0.0, 0, -1.1, gp);
    E.box(1.4, 0.05, 0.6, E.mat("#d7b450"), 0, 0.9, 0, 0, gp);
  }
  // tournament poster + clock + lamps + plants
  sign(E, hall, 0.9, 1.3, "wcPoster", (c, r, w, h) => { c.fillStyle = "#f2e6c8"; c.fillRect(0, 0, w, h); c.fillStyle = "#d6334a"; c.fillRect(0, 0, w, 120); txt(c, "WORLD CUP", w / 2, 64, "bold 70px 'Archivo Black'", "#fff"); c.fillStyle = "#fbf7ee"; c.beginPath(); c.arc(w / 2, h * 0.48, 110, 0, 7); c.fill(); c.strokeStyle = "#1d1d24"; c.lineWidth = 10; c.stroke(); c.fillStyle = "#1d1d24"; c.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.2566 - HP; c.lineTo(w / 2 + Math.cos(a) * 40, h * 0.48 + Math.sin(a) * 40); } c.fill(); txt(c, "ENGLAND", w / 2, h * 0.78, "bold 64px 'Archivo Black'", "#2f4aa0"); txt(c, "JULY 1966", w / 2, h * 0.9, "bold 54px 'Archivo Black'", "#d6334a"); }, -4.44, 1.9, -1.2, HP);
  sign(E, hall, 0.9, 1.3, "wcPoster", () => {}, 4.44, 1.9, -1.2, -HP);
  for (const x of [-2.2, 2.2]) S.ceilingLamp(hall, x, 3.6, -0.6, true);
  S.ceilingLamp(hall, 0, 3.6, 0.8, true);
  S.plant(hall, -4.1, 0, -3.1, 1.5, "#d7b450"); S.plant(hall, 4.1, 0, -3.1, 1.5, "#d7b450");
  S.rug(hall, 0, -0.2, 3.2, 3.6, "#2b3a5a");
  // exit doors at the back corner (the thief's way out)
  S.door(hall, -3.6, -3.44, 0, 0.0, "#5a3b2a", "#0c0e18"); S.door(hall, 3.6, -3.44, 0, 0.9, "#5a3b2a", "#0c0e18");

  // ================= FOOTBALL OFFICE (x = OX) =================
  const of = S.room({ x: OX, z: 0, w: 5, d: 4.4, h: 2.8, floor: P.planks("#6b4a30", 3, 3), wall: P.wallpaper("#2f5a4a", "#2a5243", 3, 1.5), ceil: P.plaster("#efe6d6", 2, 2), walls: ["n", "e", "w"], skirt: "#e9dcc0" });
  S.table(of, 0, -0.75, 1.7, 0.85, "#5a3b2a");
  S.chair(of, 0, -1.45, 0, "#7a2f3a");
  W.phoneOld = E.group(OX + 0.55, 0.77, -0.7); E.box(0.22, 0.08, 0.2, E.mat("#1d1d24"), 0, 0, 0, 0, W.phoneOld); const hs = E.box(0.26, 0.05, 0.07, E.mat("#1d1d24"), 0, 0.1, 0, 0, W.phoneOld);
  E.box(0.34, 0.02, 0.26, E.mat("#fbf7ee"), OX - 0.45, 0.77, -0.65, 0.2); E.box(0.3, 0.02, 0.22, E.mat("#e9e4d8"), OX - 0.5, 0.79, -0.7, -0.1);
  S.lamp(null, OX - 0.7, 0.77, -0.95, true, "#3a7a5a");
  S.window_(of, 0.0, 1.0, -2.19, 0, 1.4, 1.2, false);
  S.shelf(of, -1.7, 1.2, -2.08, 0, 1.2, 12, 3); S.shelf(of, -1.7, 1.7, -2.08, 0, 1.2, 10, 5);
  S.shelf(of, 1.7, 1.2, -2.08, 0, 1.2, 11, 7);
  // pennants + a football on the shelf
  for (let i = 0; i < 3; i++) { const c = ["#d6334a", "#fbf7ee", "#2f4aa0"][i]; const m = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.5, -0.12, 0), new THREE.Vector3(0, -0.24, 0)]), E.mat(c, { side: THREE.DoubleSide })); m.geometry.setIndex([0, 1, 2]); m.geometry.computeVertexNormals(); m.position.set(OX + 1.25 + i * 0.05, 2.2 - i * 0.3, -2.17); of.parent.add(m); }
  E.sphere(0.11, E.mat(tex("ball", 256, 128, (c, r, w, h) => { c.fillStyle = "#fbf7ee"; c.fillRect(0, 0, w, h); c.fillStyle = "#1d1d24"; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(i * 44 + (j % 2) * 22, j * 44 + 20, 12, 0, 7); c.fill(); } })), OX + 1.9, 1.85, -2.05);
  S.plant(of, 2.1, 0, -1.8, 1.2, "#c8693e"); S.rug(of, 0, 0.2, 2.6, 1.8, "#7a2f3a");
  S.door(of, 2.49, 0.9, -HP, 0.0, "#5a3b2a", "#0c0e18");

  // ================= SOUTH-LONDON STREET (x = SX) =================
  E.box(46, 0.1, 30, E.mat(P.grass("#6aa04a", 23, 15)), SX, -0.1, -4).castShadow = false;
  E.box(46, 0.02, 1.8, E.mat(P.concrete(23, 1)), SX, 0, 1.4).castShadow = false; // pavement
  E.box(46, 0.03, 0.12, E.mat("#b8b2a6"), SX, 0, 2.3).castShadow = false; // kerb
  E.box(46, 0.02, 6, E.mat(P.asphalt(16, 2)), SX, -0.01, 5.3).castShadow = false;
  for (let x = SX - 22; x < SX + 22; x += 3) E.box(1.4, 0.025, 0.12, E.mat("#e8dfa8"), x, 0, 5.3).castShadow = false;
  // hedges along the front gardens with gate gaps
  const hedgeM = E.mat("#3f7d3a"), hedgeM2 = E.mat("#4a8a40");
  for (let x = SX - 14; x < SX + 14; x += 0.7) { if ([SX - 2.4, SX - 2.4 + 0.7, SX + 3.2, SX + 9.5].some((gx) => Math.abs(x - gx) < 0.3)) continue; S.rbox(E.scene, 0.78, 0.95, 0.6, (Math.round(x * 10) % 2) ? hedgeM : hedgeM2, x, 0.47, 0.2, 0, 0, 0, 0.25); }
  // houses (brick terraces) behind the gardens
  const bricks = (col) => tex("brick" + col, 512, 512, (c, r, w, h) => { c.fillStyle = "#d9cdb8"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < w; x += 64) { c.fillStyle = col; c.globalAlpha = 0.85 + r() * 0.15; c.fillRect(x + 3, y + 3, 58, 26); } c.globalAlpha = 1; });
  W.houseWins = [];
  [[-12, "#a8553a"], [-6, "#9a4a3a"], [0, "#b8653a"], [6, "#a05a48"], [12, "#9a5034"]].forEach(([dx, col], i) => {
    const hx = SX + dx;
    E.box(5.8, 5.2, 3, E.mat(bricks(col), {}), hx, 0, -4.2);
    const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 3.2, 1.8, 4, 1), E.mat("#4a3a3a")); rf.rotation.y = Math.PI / 4; rf.scale.set(1.3, 1, 0.75); rf.position.set(hx, 6.1, -4.2); E.scene.add(rf);
    for (const wx of [-1.6, 1.6]) for (const wy of [1.0, 3.2]) { const w = S.window_(null, hx + wx, wy, -2.68, 0, 1.0, 1.2, false); W.houseWins.push(w); }
    const dg = E.group(hx, 0, -2.69); S.door(dg, 0, 0, 0, 0, ["#2f4aa0", "#d6334a", "#2f6a4a", "#e0a82a", "#1d1d24"][i], "#0c0e18");
    E.box(1.4, 0.03, 2.6, E.mat(P.concrete(1, 2)), hx, 0, -1.3).castShadow = false;
  });
  // red telephone box (generic), lamp posts, parked cars, trees, bins
  const tb = E.group(SX - 4.2, 0, 1.0);
  E.box(0.9, 2.5, 0.9, E.mat("#c8202a"), 0, 0, 0, 0, tb); E.box(1.0, 0.12, 1.0, E.mat("#b01a24"), 0, 2.5, 0, 0, tb);
  E.plane(0.6, 1.5, E.mat("#e9f2ff", { emissive: "#a9c8e8", ei: 0.25 }), 0, 1.05, 0.456, 0, 0, tb);
  for (let i = 0; i < 4; i++) E.box(0.62, 0.03, 0.02, E.mat("#c8202a"), 0, 0.6 + i * 0.4, 0.46, 0, tb);
  sign(E, tb, 0.8, 0.16, "telSign", (c, r, w, h) => { c.fillStyle = "#1d1d24"; c.fillRect(0, 0, w, h); txt(c, "TELEPHONE", w / 2, h / 2 + 2, "bold 44px 'Archivo Black'", "#fbf7ee"); }, 0, 2.32, 0.46);
  W.lamps = [];
  for (const x of [SX - 7, SX + 1.8, SX + 9.8]) { E.cyl(0.05, 0.07, 3.9, E.mat("#2b2b33"), x, 0, 2.05); W.lamps.push(E.box(0.42, 0.2, 0.3, E.mat("#ffe7a8", { emissive: "#ffd27a", ei: 0.0 }), x, 3.85, 2.05)); }
  const car = (x, z, col, ry = 0) => { const c = E.group(x, 0, z); c.rotation.y = ry; S.rbox(c, 3.6, 0.7, 1.6, E.mat(col), 0, 0.62, 0, 0, 0, 0, 0.18); S.rbox(c, 2.0, 0.55, 1.45, E.mat(col), -0.15, 1.15, 0, 0, 0, 0, 0.16); E.box(1.86, 0.42, 1.48, E.mat("#9fc7de", { emissive: "#6a8aa8", ei: 0.2 }), -0.15, 1.12, 0, 0, c); E.box(3.62, 0.1, 1.62, E.mat("#c6ccd3"), 0, 0.42, 0, 0, c); for (const sx of [-1.15, 1.15]) for (const sz of [-0.74, 0.74]) { const w = E.cyl(0.3, 0.3, 0.2, E.mat("#1d1d24"), sx, 0.3, sz, 18, c); w.rotation.x = HP; w.position.y = 0.3; } for (const sz of [-0.55, 0.55]) E.sphere(0.09, E.mat("#fff6c8", { emissive: "#fff2b0", ei: 0.6 }), 1.8, 0.75, sz, 0.5, 1, 1, c); return c; };
  car(SX + 5.0, 3.35, "#2f6a8a"); car(SX - 9.5, 3.35, "#e0a82a"); car(SX + 12.5, 3.35, "#8a2f3a");
  const tree = (x, z, s) => { E.cyl(0.12 * s, 0.16 * s, 1.8 * s, E.mat(P.wood("#6b4a30")), x, 0, z); E.sphere(1.0 * s, E.mat("#4f8f3e"), x, 2.4 * s, z, 1, 1.1, 1); E.sphere(0.7 * s, E.mat("#5aa048"), x + 0.5 * s, 2.9 * s, z + 0.2, 1, 1, 1); };
  tree(SX - 1.0, -1.3, 1.1); tree(SX + 7.0, -1.4, 1.2); tree(SX - 10.5, -1.3, 1.3);
  // the bundle (newspaper tied with string) and its opened state
  const paperTex = tex("newsprint", 512, 512, (c, r, w, h) => { c.fillStyle = "#e9e2cf"; c.fillRect(0, 0, w, h); c.fillStyle = "#3a3630"; txt(c, "NEWS", 130, 60, "bold 70px 'Archivo Black'", "#2b2b33"); for (let y = 110; y < h; y += 22) for (let x = 20; x < w - 20; x += 160) { c.fillStyle = "#8a8478"; c.fillRect(x, y, 130 - ((y + x) % 40), 8); } c.fillStyle = "#b8b2a6"; c.fillRect(300, 30, 180, 120); });
  W.bundle = E.group(BUN[0], 0, BUN[2]);
  S.rbox(W.bundle, 0.34, 0.22, 0.26, E.mat(paperTex), 0, 0.11, 0, 0.08, 0.3, 0.04, 0.06);
  const twine = E.mat("#b8864a"); S.rbox(W.bundle, 0.36, 0.235, 0.02, twine, 0, 0.11, 0, 0.08, 0.3, 0.04, 0.008); S.rbox(W.bundle, 0.02, 0.235, 0.28, twine, 0, 0.11, 0, 0.08, 0.3, 0.04, 0.008);
  W.opened = E.group(BUN[0], 0, BUN[2]);
  for (let i = 0; i < 4; i++) { const p = E.plane(0.36, 0.3, E.mat(paperTex, { side: THREE.DoubleSide }), Math.cos(i * HP) * 0.2, 0.015 + i * 0.002, Math.sin(i * HP) * 0.2, i * HP + 0.3, -HP + 0.25, W.opened); p.rotation.set(-HP + (i % 2 ? 0.3 : 0.2), i * HP + 0.3, 0, "YXZ"); }
  W.streetTrophy = trophy(E, W.opened, 0, 0.02, 0, 1.0);
  W.glint = E.cyl(0.075, 0.035, 0.07, E.mat("#f0c040", { emissive: "#ffd84a", ei: 0.9 }), BUN[0] - 0.02, 0.2, BUN[2] + 0.02, 16); W.glint.rotation.z = 0.35;
  // the leash: a thin dark line updated per frame
  const lg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]);
  W.leash = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: "#3a2418" })); W.leash.userData.noink = true; E.scene.add(W.leash);

  // ================= VICTORY BANQUET (x = BX) =================
  const bq = S.room({ x: BX, z: 0, w: 7, d: 5.4, h: 3.2, floor: P.planks("#a8744a", 4, 3), wall: P.wallpaper("#e9d8b0", "#e0cca0", 4, 1.5), ceil: P.plaster("#f4efe6", 2, 2), walls: ["n", "e", "w"], skirt: "#7a2f3a" });
  E.box(4.6, 0.74, 0.95, E.mat("#fbf7ee"), BX, 0, -0.9); E.box(4.64, 0.04, 0.99, E.mat("#ffffff"), BX, 0.74, -0.9);
  E.box(4.62, 0.12, 0.02, E.mat("#d6334a"), BX, 0.6, -0.42);
  for (const x of [-1.6, -0.8, 0.8, 1.6]) { S.chair(bq, x, -1.95, 0, "#7a2f3a"); E.cyl(0.13, 0.13, 0.012, E.mat("#ffffff"), BX + x, 0.78, -0.75, 24); S.glass(null, BX + x + 0.2, 0.78, -0.95, 0.7); }
  W.bqTrophy = trophy(E, null, BX, 0.78, -0.85, 1.15);
  E.sphere(0.11, E.mat(tex("ball", 256, 128, (c, r, w, h) => { c.fillStyle = "#fbf7ee"; c.fillRect(0, 0, w, h); c.fillStyle = "#1d1d24"; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(i * 44 + (j % 2) * 22, j * 44 + 20, 12, 0, 7); c.fill(); } })), BX + 0.42, 0.89, -0.7);
  // bunting + banner
  sign(E, bq, 3.6, 0.6, "champs", (c, r, w, h) => { c.fillStyle = "#2f4aa0"; c.fillRect(0, 0, w, h); c.strokeStyle = "#f2d27a"; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14); txt(c, "CHAMPIONS!", w / 2, h / 2 + 6, "bold 190px 'Archivo Black'", "#fbf7ee"); }, 0, 2.45, -2.64);
  for (let i = 0; i < 22; i++) { const x = BX - 3.3 + i * 0.31, y = 3.0 - Math.sin((i / 21) * Math.PI) * 0.35; const m = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.12, 0, 0), new THREE.Vector3(0.12, 0, 0), new THREE.Vector3(0, -0.24, 0)]), E.mat(["#d6334a", "#fbf7ee", "#2f4aa0"][i % 3], { side: THREE.DoubleSide })); m.geometry.setIndex([0, 1, 2]); m.geometry.computeVertexNormals(); m.position.set(x, y, -2.6); E.scene.add(m); }
  for (const x of [-1.5, 1.5]) S.ceilingLamp(bq, x, 3.2, -0.4, true);
  S.plant(bq, -3.1, 0, -2.3, 1.5, "#d7b450"); S.plant(bq, 3.1, 0, -2.3, 1.5, "#d7b450");
  S.chair(bq, 2.75, -0.9, -HP, "#7a2f3a"); // Pickles' chair at the table end (seat faces -x)
  S.window_(bq, -3.49, 0.9, 0.6, HP, 1.2, 1.4, true);

  // ================= BRAZIL, 1983: TROPHY ROOM (x = RX) =================
  const rr = S.room({ x: RX, z: 0, w: 6, d: 5, h: 3.0, floor: P.tiles("#e9e4d8", "#cfc8b8", 8, 4, 4), wall: P.wallpaper("#2f7a4a", "#2a6f43", 3, 1.5), ceil: P.plaster("#efe8dc", 2, 2), walls: ["n", "e", "w"], skirt: "#f2c14e" });
  E.box(6, 0.18, 0.05, E.mat("#f2c14e"), RX, 1.0, -2.46);
  W.rioCase = glassCase(E, null, RCASE[0], RCASE[2], "#1d3a2a", "#f2c14e", "JULES RIMET");
  W.rioTrophy = trophy(E, null, RCASE[0], 0.99, RCASE[2], 1.15);
  stanchions(E, null, RCASE[0], RCASE[2], "#c6ccd3", "#1f3a8a");
  // framed photos (abstract teams) + other trophies on shelves
  for (const [x, y] of [[-2.0, 1.9], [-1.2, 1.9], [1.2, 1.9], [2.0, 1.9]]) sign(E, null, 0.6, 0.45, "photo" + x, (c, r, w, h) => { c.fillStyle = "#3a3630"; c.fillRect(0, 0, w, h); c.fillStyle = "#e9e2cf"; c.fillRect(14, 14, w - 28, h - 28); c.fillStyle = "#4fae5a"; c.fillRect(14, h * 0.6, w - 28, h * 0.4 - 14); for (let i = 0; i < 6; i++) { c.fillStyle = "#f2c14e"; c.beginPath(); c.arc(40 + i * 32, h * 0.5, 12, 0, 7); c.fill(); c.fillRect(30 + i * 32, h * 0.5 + 8, 20, 30); } }, RX + x, y, -2.44);
  for (const x of [-2.3, 2.3]) { E.box(0.9, 1.0, 0.45, E.mat(P.wood("#5a3b2a")), RX + x, 0, -2.2); for (const dx of [-0.25, 0.05, 0.3]) { E.cyl(0.04, 0.06, 0.18, E.mat("#c6ccd3"), RX + x + dx, 1.0, -2.2, 12); E.sphere(0.06, E.mat("#c6ccd3"), RX + x + dx, 1.25, -2.2, 1, 0.8, 1); } }
  S.window_(rr, 2.99, 0.9, 0.4, -HP, 1.2, 1.4, true);
  S.door(rr, -2.99, 0.6, HP, 1.1, "#5a3b2a", "#05060a");
  W.torches = [0, 1].map(() => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.4, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#fff6c8", transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })); c.userData.noink = true; c.userData.skipND = true; E.scene.add(c); return c; });
};

// ---------------- overlays ----------------
const pill = (g, text, x, y, bg = "#ffd60a", fg = "#111", size = 58, rot = 0) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.font = `bold ${size}px 'Archivo Black'`; const tw = g.measureText(text).width; g.fillStyle = bg; rrect(g, -tw / 2 - 34, -size * 0.85, tw + 68, size * 1.7, 24); g.fill();
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 0, 3); g.restore();
};
const pillIn = (g, f, a, text, x, y, bg, fg, size) => { if (f < a) return; const k = ease((f - a) / 7); g.save(); g.globalAlpha = Math.min(1, (f - a) / 4); g.translate(x, y); g.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); pill(g, text, 0, 0, bg, fg, size); g.restore(); };
const newspaper = (g, t) => {
  const k = ease(t / 12), rot = (1 - k) * 6.283 * 1.5, sc = 0.15 + 0.85 * k * (1 + 0.004 * Math.max(0, t - 12));
  g.save(); g.fillStyle = `rgba(0,0,0,${0.45 * Math.min(1, t / 8)})`; g.fillRect(0, 0, 1080, 1920);
  g.translate(540, 820); g.rotate(rot - 0.04 * k); g.scale(sc, sc);
  const w = 900, h = 1060; g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 50; g.fillStyle = "#efe8d4"; g.fillRect(-w / 2, -h / 2, w, h); g.shadowColor = "transparent";
  g.fillStyle = "#1d1d24"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 84px 'Archivo Black'"; g.fillText("THE DAILY NEWS", 0, -h / 2 + 80);
  g.fillRect(-w / 2 + 40, -h / 2 + 140, w - 80, 6); g.font = "bold 40px 'Fira Sans'"; g.fillText("MARCH 1966", 0, -h / 2 + 180); g.fillRect(-w / 2 + 40, -h / 2 + 212, w - 80, 6);
  g.font = "bold 150px 'Archivo Black'"; g.fillStyle = "#c0202a"; g.fillText("WORLD CUP", 0, -h / 2 + 330); g.fillText("STOLEN!", 0, -h / 2 + 480);
  // photo of the empty case
  g.fillStyle = "#b8b2a6"; g.fillRect(-w / 2 + 50, -h / 2 + 580, 400, 400); g.strokeStyle = "#1d1d24"; g.lineWidth = 6; g.strokeRect(-w / 2 + 50, -h / 2 + 580, 400, 400);
  g.fillStyle = "#4a4640"; g.fillRect(-w / 2 + 170, -h / 2 + 800, 160, 180); g.strokeStyle = "#2b2b33"; g.strokeRect(-w / 2 + 160, -h / 2 + 640, 180, 160);
  g.font = "bold 90px 'Archivo Black'"; g.fillStyle = "#2b2b33"; g.fillText("?", -w / 2 + 250, -h / 2 + 725);
  for (let i = 0; i < 15; i++) { g.fillStyle = "#8a8478"; g.fillRect(20, -h / 2 + 590 + i * 26, 380 - (i * 37) % 90, 10); }
  g.restore();
};
const ransom = (g, t) => {
  const k = ease(t / 10);
  g.save(); g.fillStyle = "rgba(10,8,6,.55)"; g.fillRect(0, 0, 1080, 1920);
  g.translate(540, 800 + (1 - k) * 700); g.rotate(-0.05 + 0.01 * Math.sin(t * 0.08)); const sc = 1 + 0.0015 * t; g.scale(sc, sc);
  g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 40; g.fillStyle = "#f4efe0"; g.fillRect(-430, -470, 860, 900); g.shadowColor = "transparent";
  const rows = [["PAY", "UP"], ["OR", "THE", "CUP"], ["GETS"], ["MELTED", "DOWN"]];
  const cols = [["#e5322d", "#fff"], ["#1d1d24", "#fff"], ["#ffe14a", "#1d1d24"], ["#2f7de1", "#fff"], ["#fbf7ee", "#c0202a"], ["#4fae5a", "#fff"]];
  let ci = 0;
  rows.forEach((row, ri) => {
    const y = -330 + ri * 205; let widths = row.map((w) => w.length * 70 + 40); let x = -widths.reduce((a, b) => a + b + 24, -24) / 2;
    row.forEach((word, wi) => {
      const [bg, fg] = cols[ci++ % cols.length], ww = widths[wi], show = t >= 4 + ci * 2;
      if (show) { g.save(); g.translate(x + ww / 2, y); g.rotate(((ci * 37) % 9 - 4) * 0.02); g.fillStyle = bg; g.fillRect(-ww / 2, -78, ww, 156); g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 3; g.strokeRect(-ww / 2, -78, ww, 156); g.fillStyle = fg; g.font = `bold ${ri === 3 ? 108 : 118}px 'Archivo Black'`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word, 0, 6); g.restore(); }
      x += ww + 24;
    });
  });
  g.restore();
};
const stamp = (g, t, text, x, y) => {
  if (t < 0) return; const k = Math.min(1, t / 5), s = 2.2 - 1.2 * ease(k);
  g.save(); g.globalAlpha = Math.min(1, t / 3); g.translate(x, y); g.rotate(-0.16); g.scale(s, s);
  g.strokeStyle = "#e5322d"; g.lineWidth = 16; g.font = "bold 120px 'Archivo Black'"; const tw = g.measureText(text).width;
  g.fillStyle = "rgba(255,255,255,.85)"; rrect(g, -tw / 2 - 40, -95, tw + 80, 190, 24); g.fill(); rrect(g, -tw / 2 - 40, -95, tw + 80, 190, 24); g.stroke();
  g.fillStyle = "#e5322d"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 0, 8); g.restore();
};
const confetti = (g, f, a) => { const cs = ["#e5322d", "#ffe14a", "#2f7de1", "#fbf7ee", "#4fae5a"]; for (let i = 0; i < 60; i++) { const t = f - a; const x = (i * 197 + Math.sin(t * 0.07 + i) * 60) % 1080, y = ((i * 311) % 1920 + t * (6 + (i % 5))) % 2100 - 120; g.save(); g.translate(x, y); g.rotate(t * 0.1 + i); g.fillStyle = cs[i % 5]; g.fillRect(-10, -6, 20, 12); g.restore(); } };
const burst = (g, t, x, y) => { if (t < 0 || t > 40) return; g.save(); g.translate(x, y); g.rotate(t * 0.02); g.globalAlpha = Math.max(0, 1 - t / 40) * 0.7; g.fillStyle = "#fff2b0"; for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(0, 0); g.lineTo(-40, -900); g.lineTo(40, -900); g.closePath(); g.fill(); } g.restore(); };

// ---------------- lights ----------------
const HALL = { bg: "#2a1418", sky: "#fff1dc", ground: "#6a4a3a", hemi: 0.85, amb: 0.3, ambCol: "#fff1dc", sun: { color: "#fff1d0", i: 0.8, dir: [0.4, 1, 0.8], at: [0, 0.5, -0.5], size: 6 },
  points: [{ color: "#ffe3b0", i: 1.6, pos: [-2.2, 3.0, -0.6], dist: 6 }, { color: "#ffe3b0", i: 1.6, pos: [2.2, 3.0, -0.6], dist: 6 }, { color: "#fff6e0", i: 1.4, pos: [0, 2.6, 0.6], dist: 5 }], tint: "#fff6ee" };
const OFFICE = { bg: "#e9f2ff", sky: "#fff6ea", ground: "#8a7a6a", hemi: 0.9, amb: 0.3, ambCol: "#fff1dc", sun: { color: "#fff1d0", i: 0.9, dir: [0.3, 1, 1], at: [OX, 0.5, -0.8], size: 4 },
  points: [{ color: "#ffd9a0", i: 1.4, pos: [OX - 0.7, 1.3, -0.9], dist: 3 }, { color: "#fff6e8", i: 0.9, pos: [OX, 2.2, 0.5], dist: 5 }], tint: "#fff8f0" };
const STREET_DAY = { bg: "#9cc5ef", sky: "#ffffff", ground: "#7a8a5a", hemi: 1.0, amb: 0.34, ambCol: "#fff1dc", sun: { color: "#fff1d0", i: 1.8, dir: [0.6, 1.1, 1], at: [SX, 0, 1], size: 7 }, tint: "#ffffff", fog: [25, 70] };
const STREET_NIGHT = (cx) => ({ bg: "#0b1228", sky: "#6b85c8", ground: "#1b1830", hemi: 0.85, amb: 0.3, ambCol: "#6b7fc0", sun: { color: "#9db4ff", i: 0.6, dir: [-0.4, 1, 0.8], at: [cx, 0, 1.5], size: 7 },
  points: [{ color: "#ffd27a", i: 3.0, pos: [SX + 9.8, 3.6, 2.05], dist: 8 }, { color: "#ffd27a", i: 3.0, pos: [SX + 1.8, 3.6, 2.05], dist: 8 }, { color: "#ffd27a", i: 3.0, pos: [SX - 7, 3.6, 2.05], dist: 8 }], tint: "#b8c4ea", fog: [10, 40] });
const BANQUET = { bg: "#2a1418", sky: "#fff1dc", ground: "#6a4a3a", hemi: 0.9, amb: 0.32, ambCol: "#fff1dc", sun: { color: "#fff1d0", i: 0.8, dir: [0.3, 1, 1], at: [BX, 0.5, -0.8], size: 5 },
  points: [{ color: "#ffd9a0", i: 1.7, pos: [BX - 1.5, 2.6, -0.4], dist: 5 }, { color: "#ffd9a0", i: 1.7, pos: [BX + 1.5, 2.6, -0.4], dist: 5 }, { color: "#fff2c0", i: 1.0, pos: [BX, 1.4, -0.85], dist: 1.6 }], tint: "#fff3e6" };
const RIO_NIGHT = { bg: "#05070d", sky: "#7a8fd0", ground: "#2b2840", hemi: 0.8, amb: 0.32, ambCol: "#6b7fc0", sun: { color: "#9db4ff", i: 0.5, dir: [-1, 0.8, 0.3], at: [RX, 0.5, -0.8], size: 4 },
  points: [{ color: "#fff6c8", i: 2.6, pos: [RX - 0.4, 1.5, 0.3], dist: 3.5 }, { color: "#fff6c8", i: 1.8, pos: [RX + 0.6, 1.6, 0.4], dist: 3 }, { color: "#ffe3a0", i: 1.0, pos: [RX, 2.6, -0.9], dist: 2.2 }], tint: "#aab8ea" };
const RIO_DAY = { bg: "#e9f2ff", sky: "#fff6ea", ground: "#8a7a6a", hemi: 0.95, amb: 0.32, ambCol: "#fff1dc", sun: { color: "#fff1d0", i: 1.0, dir: [-1, 1, 0.6], at: [RX, 0.5, -0.8], size: 5 },
  points: [{ color: "#fff6e0", i: 1.6, pos: [RX, 2.6, -0.4], dist: 5 }], tint: "#fff8f0" };
const DG = { sat: 1.1, gain: [1.04, 1.01, 0.97], lift: [0.01, 0.008, 0], vig: 0.24 };
const NG = { sat: 1.12, gain: [1.06, 1.06, 1.1], lift: [0.012, 0.016, 0.035], vig: 0.36 };
const OLD = { sat: 1.0, gain: [1.06, 1.0, 0.9], lift: [0.02, 0.012, 0], vig: 0.3 };

// ---------------- frame ----------------
export const frame = (E, f) => {
  const s = shotAt(f), id = s.id;
  let cam, light = HALL, dof = { cInf: 0 }, grade = OLD, camfx = {}, flash = 0;
  const C = CASE;
  if (id === "cold") {
    cam = mv(f, s, { pos: [0.9, 1.4, 3.2], look: [0.1, 1.05, -0.4], fov: 54, roll: 0.05 }, { pos: [0.95, 1.36, 2.55], look: [0.3, 1.1, -0.2], fov: 50, roll: 0.0 });
    dof = { cInf: 3, focus: 2.0 };
  } else if (id === "paper") {
    cam = mv(f, s, { pos: [0, 1.6, 3.2], look: [0, 1.2, -0.6], fov: 56 }, { pos: [0, 1.6, 2.9], look: [0, 1.2, -0.6], fov: 54 });
    dof = { cInf: 10, focus: 1.0 };
  } else if (id === "case") {
    cam = mv(f, s, { pos: [0.2, 1.45, 1.35], look: [0, 1.15, -0.6], fov: 50 }, { pos: [0.15, 1.42, 1.1], look: [0, 1.15, -0.6], fov: 48 });
    dof = { cInf: 3, focus: 1.8 }; flash = f < 114 ? 1 - (f - 108) / 6 : 0;
  } else if (id === "host") {
    cam = mv(f, s, { pos: [-2.2, 1.7, 3.0], look: [-3.6, 1.6, -1.2], fov: 54 }, { pos: [-2.0, 1.7, 2.6], look: [-3.8, 1.75, -1.2], fov: 50 });
    dof = { cInf: 2.5, focus: 3.4 };
  } else if (id === "note") {
    cam = mv(f, s, { pos: [OX, 1.4, 1.2], look: [OX, 1.0, -1.2], fov: 50 }, { pos: [OX, 1.35, 1.0], look: [OX, 1.0, -1.2], fov: 48 });
    light = OFFICE; grade = DG; dof = { cInf: 12, focus: 0.8 };
  } else if (id === "office") {
    cam = mv(f, s, { pos: [OX + 0.2, 1.3, 1.0], look: [OX, 1.0, -1.3], fov: 50 }, { pos: [OX + 0.15, 1.3, 0.75], look: [OX, 1.02, -1.3], fov: 48 });
    light = OFFICE; grade = DG; dof = { cInf: 3, focus: 2.1 };
  } else if (id === "arrest" || id === "notrophy") {
    const cx = SX + 7.6;
    cam = id === "arrest" ? mv(f, s, { pos: [cx + 0.2, 1.45, 4.6], look: [cx, 1.15, 1.3], fov: 50 }, { pos: [cx + 0.15, 1.45, 4.2], look: [cx, 1.15, 1.3], fov: 48 })
      : mv(f, s, { pos: [cx + 0.15, 1.5, 3.7], look: [cx + 0.15, 1.3, 1.2], fov: 48 }, { pos: [cx + 0.15, 1.5, 3.4], look: [cx + 0.15, 1.32, 1.2], fov: 46 });
    light = STREET_NIGHT(cx); grade = NG; dof = { cInf: 3, focus: id === "arrest" ? 3.2 : 2.2 };
  } else if (id === "walk") {
    const wx = SX - 1.9 + (f - 416) / 30 * 0.55 + 0.35; cam = { pos: [wx, 1.2, 3.5 - (f - 416) * 0.002], look: [wx, 0.85, 1.0], fov: 52 };
    light = STREET_DAY; grade = DG; dof = { cInf: 2.5, focus: 3.3 }; flash = f < 422 ? 1 - (f - 416) / 6 : 0;
  } else if (id === "sniff") {
    cam = mv(f, s, { pos: [SX + 0.4, 1.15, 3.5], look: [SX + 0.45, 0.8, 0.8], fov: 54 }, { pos: [SX + 0.6, 0.8, 2.6], look: [SX + 0.75, 0.4, 0.8], fov: 50 });
    light = STREET_DAY; grade = DG; dof = { cInf: 3, focus: 1.7 };
  } else if (id === "unwrap") {
    const k = smooth((f - 591) / 26);
    cam = { pos: [BUN[0] + 0.05, lerp(0.6, 0.52, k), BUN[2] + lerp(1.3, 1.05, k)], look: [BUN[0], 0.14, BUN[2]], fov: 42 };
    if (f >= REVEAL) { const u = smooth((f - REVEAL) / 20); cam.pos = [BUN[0] + 0.05, lerp(0.62, 0.55, u), BUN[2] + lerp(1.7, 1.45, u)]; cam.look = [BUN[0], 0.22, BUN[2]]; }
    light = STREET_DAY; grade = DG; dof = { cInf: 5, focus: 0.85 }; flash = f >= REVEAL && f < REVEAL + 6 ? 1 - (f - REVEAL) / 6 : 0;
  } else if (id === "wow") {
    cam = mv(f, s, { pos: [SX + 0.55, 1.2, 3.3], look: [SX + 0.55, 0.6, 0.6], fov: 56 }, { pos: [SX + 0.55, 1.18, 3.1], look: [SX + 0.55, 0.62, 0.6], fov: 54 });
    light = STREET_DAY; grade = DG; dof = { cInf: 2.5, focus: 2.2 };
  } else if (id === "win") {
    cam = mv(f, s, { pos: [BX, 1.4, 2.5], look: [BX, 1.05, -1.2], fov: 56 }, { pos: [BX, 1.38, 2.25], look: [BX, 1.07, -1.2], fov: 54 });
    light = BANQUET; grade = DG; dof = { cInf: 2.5, focus: 3.0 }; flash = f < 668 ? 1 - (f - 662) / 6 : 0;
  } else if (id === "party") {
    cam = mv(f, s, { pos: [BX + 0.75, 1.35, 1.5], look: [BX + 0.75, 1.0, -0.9], fov: 50 }, { pos: [BX + 0.8, 1.32, 1.2], look: [BX + 0.8, 1.0, -0.9], fov: 48 });
    light = BANQUET; grade = DG; dof = { cInf: 3, focus: 2.1 };
  } else if (id === "brazil" || id === "grab") {
    cam = id === "brazil" ? mv(f, s, { pos: [RX + 0.4, 1.5, 2.6], look: [RX, 1.1, -0.9], fov: 52 }, { pos: [RX + 0.3, 1.45, 2.2], look: [RX, 1.1, -0.9], fov: 50 })
      : mv(f, s, { pos: [RX - 0.6, 1.4, 2.6], look: [RX - 0.8, 1.1, -0.4], fov: 54, roll: -0.03 }, { pos: [RX - 0.8, 1.38, 2.3], look: [RX - 1.3, 1.1, -0.2], fov: 52, roll: 0.02 });
    light = RIO_NIGHT; grade = NG; dof = { cInf: 2.5, focus: 2.4 }; flash = f >= 769 && f < 775 ? 1 - (f - 769) / 6 : 0;
  } else if (id === "nopickles") {
    cam = mv(f, s, { pos: [RX + 0.9, 1.45, 2.4], look: [RX, 1.05, -0.9], fov: 52 }, { pos: [RX + 0.8, 1.42, 2.1], look: [RX, 1.05, -0.9], fov: 50 });
    light = RIO_DAY; grade = DG; dof = { cInf: 2.5, focus: 2.9 };
  } else if (id === "never") {
    cam = mv(f, s, { pos: [RX, 1.5, 1.4], look: [RCASE[0], 1.15, RCASE[2]], fov: 46 }, { pos: [RX, 1.42, 0.75], look: [RCASE[0], 1.15, RCASE[2]], fov: 44 });
    light = RIO_DAY; grade = { ...DG, sat: 0.7 }; dof = { cInf: 3, focus: 1.8 };
  } else {
    // sub: night, a modern dog-walker; the dog stops at a newspaper bundle under a hedge — with a gold glint
    cam = mv(f, s, { pos: [SX + 0.4, 1.55, 3.8], look: [SX + 0.45, 0.5, 0.8], fov: 56 }, { pos: [SX + 0.45, 1.5, 3.5], look: [SX + 0.5, 0.42, 0.8], fov: 54 });
    light = { ...STREET_NIGHT(SX), hemi: 1.25, amb: 0.45 }; grade = NG; dof = { cInf: 2, focus: 3.0 };
  }
  const kk = kick(f, KICKS);
  if (kk && cam) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; cam.pos[1] += kk * 0.025; cam.look[1] += kk * 0.025; cam.roll = (cam.roll ?? 0) + kk * 0.015; }
  return { cam, light, dof, grade, camfx, flash, shot: id };
};

// ---------------- place ----------------
const walker = { outfit: "dogMan", seed: 61 };
const setLeash = (hand, collar) => { const p = W.leash.geometry.attributes.position; const mid = [(hand[0] + collar[0]) / 2, Math.min(hand[1], collar[1]) - 0.12, (hand[2] + collar[2]) / 2]; [hand, mid, collar].forEach((v, i) => p.setXYZ(i, ...v)); p.needsUpdate = true; W.leash.visible = true; };
export const place = (E, f, st) => {
  const id = st.shot, O = E.overlay;
  const bl = (sd) => blinkAt(f, sd);
  const inHall = ["cold", "paper", "case", "host"].includes(id);
  // ---- world state ----
  const stolen66 = true; // every hall shot is after the theft
  W.hallTrophy.visible = !stolen66; W.hallCase.front.visible = !stolen66; W.hallCase.broken.visible = stolen66;
  const bundleOpen = id === "wow" || (id === "unwrap" && f >= REVEAL);
  W.bundle.visible = ["sniff", "unwrap", "sub"].includes(id) && !bundleOpen; W.opened.visible = bundleOpen;
  if (id === "sub") W.bundle.visible = true;
  W.glint.visible = id === "sub" && f > 998;
  if (W.glint.visible) { const sp = Math.abs(Math.sin(f * 0.25)); E.card({ key: "spark" + Math.round(sp * 6), cw: 200, ch: 200, h: 0.08 + 0.1 * sp, x: BUN[0] - 0.08, y: 0.22, z: BUN[2] + 0.12, shadow: false, draw: (g) => { g.fillStyle = "#fffbe0"; g.translate(100, 100); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -95); g.lineTo(14, -14); g.lineTo(-14, -14); g.closePath(); g.fill(); } g.beginPath(); g.arc(0, 0, 20, 0, 7); g.fill(); } }); }
  W.leash.visible = false;
  const night = ["arrest", "notrophy", "sub"].includes(id);
  for (const l of W.lamps) l.material = E.mat("#ffe7a8", night ? { emissive: "#ffd27a", ei: 1.0 } : {});
  const rioStolen = id === "grab" || id === "nopickles" || id === "never";
  W.rioTrophy.visible = !rioStolen; W.rioCase.front.visible = !rioStolen; W.rioCase.broken.visible = rioStolen;
  for (const t of W.torches) t.visible = false;

  // ---- people ----
  if (id === "cold") {
    // the thief hurrying away from the smashed case with the trophy (face hidden by cap shadow); guards shouting behind
    const k = (f - 0) / 49;
    person({ outfit: "thief66", seed: 71, expr: "nervous", look: -1, faceShadow: 0.3, pose: "boxOut", held: "cup", blink: 0, x: lerp(0.15, 0.62, k), y: 0, z: lerp(0.3, 0.7, k), h: 1.8, mode: "stroll", phase: (f / 30 * 2.2) % 1, headTilt: -0.08 });
    if (f < 22) for (let i = 0; i < 7; i++) { const t = (f + 4) / 26; E.card({ key: "shard" + i, cw: 120, ch: 120, h: 0.2, x: CASE[0] + (i - 3) * 0.12 * (1 + 3 * t), y: 1.3 + (i % 3) * 0.1 + 1.2 * t - 2.2 * t * t, z: CASE[2] + 0.35 + 1.0 * t, rz: f * 0.3 + i, shadow: false, draw: (g) => { g.fillStyle = "rgba(220,240,255,.9)"; g.strokeStyle = "#5a7a9a"; g.lineWidth = 6; g.beginPath(); const pts = [[10, 30], [60, 8], [74, 46], [112, 60], [70, 78], [44, 114], [34, 70]]; pts.forEach(([a, b], j) => (j ? g.lineTo((a + i * 7) % 120, b) : g.moveTo(a, b))); g.closePath(); g.fill(); g.stroke(); } }); }
    person({ outfit: "guard66", seed: 72, expr: "shock", pose: "point", blink: 0, x: -1.6, y: 0, z: -1.9, h: 1.82, mode: "stroll", phase: (f / 30 * 1.4) % 1, shake: f });
    person({ outfit: "guard66b", seed: 73, expr: "shock", pose: "cheeks", blink: 0, x: -2.4, y: 0, z: -2.6, h: 1.78, mode: "stand" });
  }
  if (id === "paper" || id === "host") {
    person({ outfit: "guard66", seed: 72, expr: "nervous", pose: "cheeks", blink: bl(72), x: -0.9, y: 0, z: -0.1, h: 1.82, mode: "stand" });
    person({ outfit: "visitorA", seed: 74, expr: "shock", pose: "mouth", blink: bl(74), x: -3.2, y: 0, z: -0.4, h: 1.7, mode: "stand" });
    person({ outfit: "visitorB", seed: 75, expr: "nervous", pose: "point", blink: bl(75), x: -2.3, y: 0, z: 0.6, h: 1.78, mode: "stand", flip: true });
    person({ outfit: "guard66b", seed: 73, expr: "stern", pose: "hang", blink: bl(73), x: 1.1, y: 0, z: -1.6, h: 1.78, mode: "stand" });
    person({ outfit: "commuterE", seed: 76, expr: "dazed", pose: "shrug", blink: bl(76), x: 2.4, y: 0, z: 0.2, h: 1.76, mode: "stand" });
  }
  if (id === "case") {
    person({ outfit: "guard66", seed: 72, expr: f < 130 ? "shock" : "pained", pose: "cheeks", blink: f < 130 ? 0 : bl(72), x: -0.75, y: 0, z: -0.2, h: 1.82, mode: "stand", shake: f < 130 ? f : 0 });
    person({ outfit: "guard66b", seed: 73, expr: "shock", pose: "point", blink: 0, x: 0.8, y: 0, z: -0.35, h: 1.78, mode: "stand", flip: true });
  }
  if (id === "office" || id === "note") {
    person({ outfit: "official", seed: 77, expr: id === "note" ? "nervous" : f < 300 ? "nervous" : "shock", pose: "boxOut", held: "note", blink: f > 300 ? 0 : bl(77), x: OX, z: -1.38, h: 1.78, mode: "sit", seat: 0.46, shake: f > 300 ? f : 0 });
    if (id === "office") person({ outfit: "commuterC", seed: 78, expr: "nervous", pose: "mouth", blink: bl(78), x: OX + 1.25, y: 0, z: -0.6, h: 1.74, mode: "stand", flip: true });
  }
  if (id === "arrest") {
    const cx = SX + 7.6;
    person({ outfit: "suspect", seed: 79, expr: "nervous", pose: "boxOut", held: "case", blink: bl(79), x: cx, y: 0, z: 1.3, h: 1.78, mode: "stand", shake: f });
    person({ outfit: "cop", seed: 80, expr: "stern", pose: "grab", blink: bl(80), x: cx - 0.62, y: 0, z: 1.2, h: 1.82, mode: "stand" });
    person({ outfit: "cop2", seed: 81, expr: "stern", pose: "grab", blink: bl(81), x: cx + 0.62, y: 0, z: 1.2, h: 1.84, mode: "stand", flip: true });
  }
  if (id === "notrophy") {
    const cx = SX + 7.6;
    person({ outfit: "cop2", seed: 81, expr: "dazed", pose: "shrug", blink: bl(81), x: cx + 0.5, y: 0, z: 1.3, h: 1.84, mode: "stand" });
    person({ outfit: "suspect", seed: 79, expr: "smile_closed", pose: "shrug", blink: bl(79), x: cx - 0.3, y: 0, z: 1.05, h: 1.78, mode: "stand" });
  }
  if (id === "walk") {
    const t = (f - 416) / 30, x = SX - 1.9 + t * 0.55, z = 1.15;
    person({ ...walker, expr: "smile", pose: "armOut", blink: bl(61), x, y: 0, z, h: 1.78, mode: "stroll", phase: (t * 1.2) % 1, headTilt: 0.04 * Math.sin(t * 3) });
    const dx = x + 0.72, ph = (t * 2.2) % 1;
    dog(E, { x: dx, z: z + 0.15, h: 0.5, phase: ph, wag: 0.35 * Math.sin(f * 0.6), tongue: true, yaw: 0 });
    setLeash([x + 0.33, 0.83, z + 0.02], [dx + 0.18, 0.37, z + 0.16]);
    person({ outfit: "commuterD", seed: 62, expr: "smile", pose: "hang", blink: bl(62), x: SX + 2.6 - t * 0.4, y: 0, z: 1.75, h: 1.7, mode: "stroll", phase: (t * 1.1) % 1 });
    person({ outfit: "worker", seed: 63, expr: "neutral", pose: "hang", blink: bl(63), x: SX - 4.6, y: 0, z: -1.6, h: 1.8, mode: "stand" });
  }
  if (id === "sniff") {
    const sn = smooth((f - 512) / 14), bob = f > 530 ? 0.08 * Math.sin(f * 0.9) : 0;
    dog(E, { x: SX + 0.46, z: 0.86, h: 0.5, phase: 0, sniff: Math.min(1, sn + bob), wag: f > 535 ? 0.5 * Math.sin(f * 0.9) : 0, yaw: 0 });
    person({ ...walker, expr: f < 545 ? "neutral" : "nervous", pose: "armOut", blink: bl(61), x: SX + 0.05, y: 0, z: 1.15, h: 1.78, mode: "stand", look: 1 });
    setLeash([SX + 0.38, 0.83, 1.17], [SX + 0.77, lerp(0.37, 0.22, sn), 0.87]);
  }
  if (id === "unwrap" && f >= REVEAL) {
    // gold burst behind the trophy
    E.card({ key: "rays", cw: 600, ch: 600, h: 0.9, x: BUN[0], y: -0.2, z: BUN[2] - 0.12, shadow: false, opacity: 0.55, draw: (g) => { g.translate(300, 300); g.fillStyle = "#fff2b0"; for (let i = 0; i < 14; i++) { g.rotate(Math.PI / 7); g.beginPath(); g.moveTo(0, 0); g.lineTo(-30, -300); g.lineTo(30, -300); g.closePath(); g.fill(); } } });
  }
  if (id === "wow") {
    person({ ...walker, expr: "shock", pose: "cheeks", blink: 0, x: SX + 0.1, y: 0, z: 0.9, h: 1.78, mode: "stand", shake: f });
    dog(E, { x: SX + 0.55, z: 0.95, h: 0.5, wag: 0.6 * Math.sin(f * 1.1), tongue: true, flip: true, yaw: 0 });
  }
  if (id === "win") {
    const guests = [["guestA", -1.55, 82], ["guestB", -0.75, 83], ["guestC", 0.75, 84], ["guestD", 1.55, 85]];
    for (const [o, x, sd] of guests) person({ outfit: o, seed: sd, expr: sd % 2 ? "laugh" : "grin", pose: (Math.floor(f / 8) + sd) % 2 ? "wave" : "wave2", blink: 0, x: BX + x, y: 0, z: -1.6, h: 1.78, mode: "stand", headTilt: 0.05 * Math.sin(f * 0.4 + sd) });
    person({ outfit: "party1", seed: 86, expr: "laugh", pose: "hi", blink: 0, x: BX - 2.5, y: 0, z: -1.9, h: 1.8, mode: "stand" });
    person({ outfit: "party3", seed: 87, expr: "grin", pose: "hi2", blink: 0, x: BX + 2.5, y: 0, z: -1.9, h: 1.78, mode: "stand", flip: true });
  }
  if (id === "party") {
    // Pickles standing on his own chair at the table end, bow tie on; guests laughing
    dog(E, { x: BX + 1.0, y: 0.76, z: -0.75, h: 0.5, bow: true, tongue: true, wag: 0.6 * Math.sin(f * 1.0), flip: true, yaw: 0 });
    
    
    person({ ...walker, outfit: "dogMan", expr: "grin", pose: "glass", held: "glass", blink: bl(61), x: BX + 0.15, y: 0, z: -1.6, h: 1.78, mode: "stand" });
  }
  if (id === "brazil") {
    const k = smooth((f - 775) / 40);
    person({ outfit: "robber", seed: 91, expr: "stern", faceShadow: 0.3, lit: 1.5, pose: "raise", held: "crowbar", blink: 0, x: lerp(RX - 1.6, RX - 0.55, k), y: 0, z: -0.3, h: 1.8, mode: k < 0.98 ? "stroll" : "stand", phase: (f / 30 * 1.4) % 1 });
    person({ outfit: "robber", seed: 92, expr: "stern", faceShadow: 0.3, lit: 1.5, pose: "point", blink: 0, x: lerp(RX - 2.2, RX + 0.6, k), y: 0, z: -0.15, h: 1.76, mode: k < 0.98 ? "stroll" : "stand", phase: (f / 30 * 1.4 + 0.5) % 1 });
    W.torches.forEach((t, i) => { t.visible = true; t.position.set(RX - 0.4 + i * 0.9, 1.3, -0.3); t.rotation.set(Math.PI / 2 + 0.35, 0, i ? 0.4 : -0.2); });
  }
  if (id === "grab") {
    const t = (f - 828) / 30;
    person({ outfit: "robber", seed: 92, expr: "grin", faceShadow: 0.3, lit: 1.5, pose: "boxOut", held: "cup", blink: 0, x: RX - 0.7 - t * 0.8, y: 0, z: 0.05, h: 1.76, mode: "stroll", phase: (t * 1.8) % 1 });
    person({ outfit: "robber", seed: 91, expr: "stern", faceShadow: 0.3, lit: 1.5, pose: "raise", held: "crowbar", blink: 0, x: RX - 1.55 - t * 0.6, y: 0, z: -0.3, h: 1.8, mode: "stroll", phase: (t * 1.8 + 0.4) % 1 });
  }
  if (id === "nopickles") {
    person({ outfit: "guard", seed: 93, expr: "shock", pose: "cheeks", blink: 0, x: RX - 0.85, y: 0, z: -0.45, h: 1.82, mode: "stand", shake: f < 895 ? f : 0 });
    person({ outfit: "sixc", seed: 94, expr: "pained", pose: "shrug", blink: bl(94), x: RX + 0.95, y: 0, z: -0.3, h: 1.78, mode: "stand", flip: true });
  }
  if (id === "sub") {
    const sn = smooth((f - 990) / 14);
    dog(E, { x: SX + 0.46, z: 0.86, h: 0.5, sniff: sn, wag: 0.4 * Math.sin(f * 0.8), body: "#c98a3a", white: "#f6e6c8", collar: "#2f7de1", yaw: 0 });
    person({ outfit: "nowMan", seed: 95, expr: f < 1000 ? "neutral" : "shock", pose: "armOut", blink: f < 1000 ? bl(95) : 0, x: SX + 0.05, y: 0, z: 1.15, h: 1.78, mode: "stand", look: 1 });
    setLeash([SX + 0.38, 0.83, 1.17], [SX + 0.77, lerp(0.37, 0.22, sn), 0.87]);
  }

  // ---- overlays ----
  if (id === "cold") { pillIn(O, f, 2, "STOLEN!", 540, 300, "#e5322d", "#fff", 84); }
  if (id === "paper") newspaper(O, f - 49);
  if (id === "case") pillIn(O, f, 112, "📍 LONDON", 540, 300, "#ffd60a", "#111", 66);
  if (id === "host") pillIn(O, f, 182, "ENGLAND HOSTS IT IN JULY", 540, 300, "#2f4aa0", "#fff", 56);
  if (id === "note") ransom(O, f - 228);
  if (id === "office") pillIn(O, f, 290, "RANSOM NOTE", 540, 300, "#e5322d", "#fff", 64);
  if (id === "arrest") pillIn(O, f, 340, "ARRESTED", 540, 300, "#2f7de1", "#fff", 70);
  if (id === "notrophy") pillIn(O, f, 380, "TROPHY: ✗ NOT FOUND", 540, 300, "#e5322d", "#fff", 60);
  if (id === "walk") { pillIn(O, f, 418, "ONE WEEK LATER", 540, 300, "#ffd60a", "#111", 64); pillIn(O, f, 478, "🐾 PICKLES", 700, 1150, "#ffffff", "#111", 56); }
  if (id === "unwrap" && f >= REVEAL) { burst(O, f - REVEAL, 540, 900); pillIn(O, f, REVEAL + 4, "THE WORLD CUP!", 540, 300, "#ffd60a", "#111", 76); }
  if (id === "win") { confetti(O, f, 662); pillIn(O, f, 664, "JULY 1966: ENGLAND WIN!", 540, 300, "#d6334a", "#fff", 58); }
  if (id === "party") { confetti(O, f, 662); pillIn(O, f, 722, "VIP GUEST 🐾", 540, 300, "#ffd60a", "#111", 70); }
  if (id === "brazil") pillIn(O, f, 772, "1983 · BRAZIL", 540, 300, "#4fae5a", "#fff", 72);
  if (id === "grab") pillIn(O, f, 832, "STOLEN AGAIN", 540, 300, "#e5322d", "#fff", 72);
  if (id === "nopickles") pillIn(O, f, 884, "NO PICKLES THIS TIME", 540, 300, "#ffffff", "#111", 58);
  if (id === "never") { pillIn(O, f, 924, "STILL MISSING", 540, 300, "#1d1d24", "#fff", 64); stamp(O, f - 934, "NEVER FOUND", 540, 980); }
  
  const cap = captionsAt(PH, f / 30);
  const subOn = f >= SUBF;
  const capY = subOn ? 1420 : id === "paper" || id === "note" ? 1600 : 1500;
  if (cap) drawCaption(O, cap, capY);
  if (subOn) subscribeBar(O, f - SUBF, CLICK - SUBF, 1640);
};
