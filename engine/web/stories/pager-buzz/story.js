// "The Restaurant Pager Buzzed 5 Hours After I Left" — original first-person suspense short with a funny twist.
// Voice 2 (Kokoro am_michael x1.12). 30 fps. Picture timed to phrases.js.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt } from "../../people.js";
import { tex } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
const SH = [
  { id: "cold", a: 0, b: 58 },
  { id: "sofa", a: 58, b: 150 },
  { id: "diner", a: 150, b: 190 },
  { id: "pocket", a: 190, b: 228 },
  { id: "flip", a: 228, b: 272 },
  { id: "sticker", a: 272, b: 326 },
  { id: "map", a: 326, b: 398 },
  { id: "buzz", a: 398, b: 450 },
  { id: "myTable", a: 450, b: 485 },
  { id: "hall", a: 485, b: 582 },
  { id: "doorIn", a: 582, b: 661 },
  { id: "buzz2", a: 661, b: 700 },
  { id: "meShock", a: 700, b: 724 },
  { id: "peep", a: 724, b: 822 },
  { id: "paging", a: 822, b: 870 },
  { id: "ear", a: 870, b: 916 },
  { id: "bill", a: 916, b: 952 },
  { id: "facepalm", a: 952, b: 976 },
  { id: "sub", a: 976, b: TOTAL - 14 },
  { id: "loop", a: TOTAL - 14, b: TOTAL },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const OPEN_A = 490, OPEN_B = 504, OPEN_D = 518, FEET = 632, APRON = 781, SUBF = 985, CLICK = 1024;
const KICKS = [0, 150, 228, 326, 398, 450, 663, 700, 724, 916];
const BUZZ = [[0, 112], [398, 485], [663, 724], [TOTAL - 14, TOTAL]];
const buzzing = (f) => BUZZ.some(([a, b]) => f >= a && f < b);

const HX = 40, DX = 80; // hallway, diner origins (living room at 0)
let W = {};
const L3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x) => Math.max(0, Math.min(1, x));
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const sign = (key, label, bg, fg, w = 512, h = 160, font = "bold 96px 'Archivo Black'") => tex(key, w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, w / 2, h / 2 + 4); });

// ---------------- pager faces ----------------
const drawPagerFront = (g, w, h, f, on) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = "#1d1d24"; rrect(g, 0, 0, w, h, 70); g.fill();
  g.strokeStyle = "#34343e"; g.lineWidth = 10; rrect(g, 14, 14, w - 28, h - 28, 60); g.stroke();
  // LED ring
  const n = 12, lead = Math.floor(f / 2) % n;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2, x = w / 2 + Math.cos(a) * 196, y = h / 2 + Math.sin(a) * 196;
    const lit = on && ((i - lead + n) % n < 4 || (f % 8) < 3);
    if (lit) { g.fillStyle = "rgba(255,60,48,.35)"; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); }
    g.fillStyle = lit ? "#ff4636" : "#4a1c1c"; g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill();
  }
  // LCD
  g.fillStyle = on ? "#2a0a08" : "#1a0c0c"; rrect(g, 116, 150, 280, 212, 22); g.fill();
  g.strokeStyle = "#0c0c10"; g.lineWidth = 8; rrect(g, 116, 150, 280, 212, 22); g.stroke();
  g.textAlign = "center"; g.textBaseline = "middle";
  if (f >= 419 || !on) { g.fillStyle = on ? "#ff6a4a" : "#5a2a22"; g.font = "bold 52px 'Archivo Black'"; g.fillText("TABLE", w / 2, 196);
  g.font = "bold 140px 'Archivo Black'"; g.fillText("7", w / 2, 296); }
  else { g.fillStyle = "#ff6a4a"; g.font = "bold 50px 'Archivo Black'"; g.fillText("PAGING", w / 2, 220); g.fillText(".".repeat(1 + Math.floor(f / 6) % 3), w / 2, 280); }
  g.fillStyle = "#e9e4d8"; g.font = "bold 40px 'Archivo Black'"; g.fillText("ROSA'S", w / 2, 108);
  g.fillStyle = on && (f % 10) < 6 ? "#ff4636" : "#8a8478"; g.font = "bold 34px 'Fira Sans'"; g.fillText(on ? "● READY" : "● ● ●", w / 2, 410);
};
const drawPagerBack = (g, w, h) => {
  g.fillStyle = "#24242c"; rrect(g, 0, 0, w, h, 70); g.fill();
  g.fillStyle = "#3a3a44"; for (const [x, y] of [[60, 60], [452, 60], [60, 452], [452, 452]]) { g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); }
  g.fillStyle = "#fbf7ee"; rrect(g, 56, 96, 400, 330, 18); g.fill();
  g.fillStyle = "#2b2b33"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 38px 'Archivo Black'"; g.fillText("ROSA'S KITCHEN", w / 2, 146);
  g.font = "600 30px 'Fira Sans'"; g.fillText("PLEASE RETURN TO HOST", w / 2, 192);
  g.fillStyle = "#e5322d"; g.fillRect(80, 220, 352, 6);
  g.fillStyle = "#2b2b33"; g.font = "bold 54px 'Archivo Black'"; g.fillText("RANGE:", w / 2, 272);
  g.fillStyle = "#e5322d"; g.font = "bold 104px 'Archivo Black'"; g.fillText("100 m", w / 2, 360);
};
const drawHand = (g, w, h, skin) => {
  g.lineJoin = "round"; g.lineWidth = 9; g.strokeStyle = "#241726"; g.fillStyle = skin;
  // palm + wrist below the pager, fingers peeking at the right edge, thumb on the left
  for (const y of [120, 175, 230, 285]) { g.beginPath(); g.ellipse(398, y, 34, 24, 0, 0, 7); g.fill(); g.stroke(); }
  g.beginPath(); g.ellipse(118, 330, 30, 54, -0.5, 0, 7); g.fill(); g.stroke();
};

export const build = (E) => {
  const { THREE } = E;
  const basic = (t, o = {}) => new THREE.MeshBasicMaterial({ map: t, toneMapped: false, ...o });
  // ================= LIVING ROOM (origin) =================
  const lr = S.room({ x: 0, z: 0, w: 5, d: 4.5, h: 2.6, floor: P.planks("#7a5236", 3, 3), wall: P.wallpaper("#8fae9a", "#84a38f", 3, 1.5), ceil: P.plaster("#e9e1d3", 2, 2), walls: ["n", "e", "w"], skirt: "#e9e4d8" });
  const sofaM = E.mat(P.fabric("#c8643a", "#ffffff", "stripe", 2, 1));
  S.rbox(lr, 2.1, 0.42, 0.85, sofaM, -0.3, 0.25, -1.55, 0, 0, 0, 0.08);
  S.rbox(lr, 2.1, 0.62, 0.24, sofaM, -0.3, 0.72, -1.95, -0.1, 0, 0, 0.08);
  for (const sx of [-1.35, 0.75]) S.rbox(lr, 0.22, 0.6, 0.85, sofaM, sx, 0.32, -1.55, 0, 0, 0, 0.07);
  for (const sx of [-0.8, 0.2]) S.rbox(lr, 0.95, 0.14, 0.72, E.mat("#d97a4a"), sx, 0.5, -1.5, 0, 0, 0, 0.06);
  S.rbox(lr, 0.38, 0.34, 0.12, E.mat("#f2c14e"), -1.0, 0.74, -1.78, -0.3, 0.3, 0, 0.05);
  S.table(lr, -0.3, -0.5, 1.0, 0.5, "#5a3b2a").scale.set(1, 0.6, 1);
  E.box(0.24, 0.12, 0.2, E.mat("#e8cf9a"), -0.55, 0.46, -0.5, 0.3, lr); // takeout box
  E.box(0.18, 0.02, 0.05, E.mat("#2b2b33"), -0.05, 0.46, -0.45, -0.4, lr); // remote
  S.mug(lr, 0.1, 0.46, -0.6, "#3fa39a");
  S.rug(lr, -0.3, -0.6, 2.6, 1.6, "#6a4a8a");
  S.shelf(lr, -0.3, 1.75, -2.2, 0, 1.4, 12, 7);
  S.posterOn(lr, -1.1, 1.75, -2.23, 0, "mountain", 4, 0.42); S.posterOn(lr, 0.5, 1.75, -2.23, 0, "planet", 2, 0.42);
  S.window_(lr, -2.49, 0.9, -0.4, Math.PI / 2, 1.1, 1.3, true); S.curtains(lr, -2.48, 0.75, -0.4, Math.PI / 2, 1.5, 1.8, "#d9a03a");
  W.lamp = S.lamp(lr, -1.85, 0.55, -1.75, true, "#f2d38a"); S.nightstand(lr, -1.85, -1.75, 0, "#5a3b2a");
  // my front door (north wall, right) with hallway light under it
  W.aptDoor = E.group(1.75, 0, -2.22, lr); S.door(W.aptDoor, 0, 0, 0, 0, "#e9dcc0", "#07080d");
  E.cyl(0.02, 0.02, 0.01, E.mat("#d7b450"), 0.0, 1.55, 0.115, 12, W.aptDoor).rotation.x = Math.PI / 2;
  W.aStrip = E.plane(0.84, 0.026, E.mat("#ffd9a0", { emissive: "#ffcf80", ei: 1.3 }), 0, 0.014, 0.088, 0, 0, W.aptDoor); W.aStrip.userData.noink = true;
  W.aFeet = [-0.12, 0.12].map((x) => E.plane(0.13, 0.028, new THREE.MeshBasicMaterial({ color: "#1a120a" }), x, 0.014, 0.0895, 0, 0, W.aptDoor));
  E.box(0.06, 0.5, 0.06, E.mat("#2b2b33"), 2.35, 1.5, -2.18, 0, lr); // coat hook rail
  E.box(0.45, 0.7, 0.12, E.mat("#2f9e9a"), 2.32, 0.9, -2.12, 0, lr);  // my jacket on the hook
  // TV glow source + TV (behind camera; only light matters)
  // pager rig
  W.rig = E.group(0, 1.15, -0.4);
  W.pager = E.group(0, 0, 0, W.rig);
  S.rbox(W.pager, 0.108, 0.108, 0.022, E.mat("#1d1d24"), 0, 0, 0, 0, 0, 0, 0.014);
  W.pFront = E.dynTex(512, 512);
  E.plane(0.1, 0.1, basic(W.pFront.tex, { transparent: true }), 0, 0, 0.0115, 0, 0, W.pager).userData.noink = true;
  E.plane(0.1, 0.1, basic(tex("pagerBack", 512, 512, (g, r, w, h) => drawPagerBack(g, w, h)), { transparent: true }), 0, 0, -0.0115, Math.PI, 0, W.pager).userData.noink = true;
  W.hand = E.plane(0.16, 0.16, basic(tex("handPg", 512, 512, (g, r, w, h) => drawHand(g, w, h, "#f6d8c0")), { transparent: true, alphaTest: 0.1 }), 0.005, -0.035, -0.02, 0, 0, W.rig); W.hand.userData.noink = true;

  // ================= HALLWAY (x = HX) =================
  const hw = S.room({ x: HX, z: 0, w: 12, d: 2.2, h: 2.6, floor: P.carpet("#2f5a4a", 6, 1), wall: P.wallpaper("#7a2e3a", "#6c2833", 6, 1.3), ceil: P.plaster("#e9e1d3", 4, 1), walls: ["n", "s", "e", "w"], skirt: "#3a2418" });
  for (const zz of [-1.085, 1.085]) { E.box(12, 0.95, 0.03, E.mat(P.wood("#5a3b2a")), 0, 0, zz, 0, hw); E.box(12, 0.05, 0.06, E.mat("#3a2418"), 0, 0.95, zz, 0, hw); }
  E.box(11, 0.012, 1.0, E.mat(P.carpet("#b0473f", 6, 1)), 0, 0, 0, 0, hw).castShadow = false;
  W.doors = {};
  const mkDoor = (label, x, north, col) => {
    const z = north ? -1.07 : 1.07, ry = north ? 0 : Math.PI;
    const g = E.group(x, 0, z, hw); g.rotation.y = ry;
    const d = S.door(g, 0, 0, 0, 0, col, "#5a3a22");
    E.plane(0.22, 0.12, E.mat(sign("n" + label, label, "#2b2b33", "#e8d8a0", 256, 140, "bold 84px 'Archivo Black'")), 0.0, 1.78, 0.115, 0, 0, d.children[4]);
    E.box(0.5, 0.012, 0.32, E.mat("#4a3a2a"), 0, 0, 0.3, 0, g).castShadow = false;
    W.doors[label] = { g, leaf: d.children[4], x, z };
    return g;
  };
  mkDoor("5A", -1.6, true, "#e9dcc0"); W.myHallDoor = mkDoor("5C", 1.5, true, "#e9dcc0");
  mkDoor("5B", 0.0, false, "#e9dcc0"); mkDoor("5D", 3.3, false, "#e9dcc0");
  mkDoor("5E", -4.0, false, "#e9dcc0");
  E.cyl(0.02, 0.02, 0.01, E.mat("#d7b450"), 0.45, 1.55, 0.03, 12, W.doors["5C"].leaf).rotation.x = Math.PI / 2;
  W.hStrip = E.plane(0.84, 0.026, E.mat("#ffe6b8", { emissive: "#ffd9a0", ei: 0.9 }), 0, 0.014, 0.087, 0, 0, W.myHallDoor); W.hStrip.userData.noink = true;
  for (const x of [-3, 0.8, 4.5]) for (const zz of [-1.08, 1.08]) { E.box(0.16, 0.22, 0.1, E.mat("#e8d8a0", { emissive: "#ffd27a", ei: 0.8 }), x, 1.85, zz * 0.98, 0, hw); }
  for (const x of [-4, -1, 2]) S.ceilingLamp(hw, x, 2.6, 0, true);
  // west end: stairwell door + exit sign
  E.plane(0.95, 2.05, E.mat("#2b3a3a"), -5.93, 1.03, 0, Math.PI / 2, 0, hw);
  E.plane(0.6, 0.2, E.mat(sign("exit", "EXIT", "#1f7a3a", "#ffffff", 256, 90, "bold 64px 'Archivo Black'"), { emissive: "#ffffff", ei: 0.4 }), -5.92, 2.3, 0, Math.PI / 2, 0, hw);
  S.plant(hw, -5.4, 0, -0.75, 1.2); S.plant(hw, 5.5, 0, 0.75, 1.1, "#4a7bd0");
  E.box(0.25, 0.4, 0.15, E.mat("#d63a2f"), 2.6, 1.0, -1.02, 0, hw); // fire extinguisher box
  S.posterOn(hw, -0.4, 1.5, -1.065, 0, "mountain", 8, 0.4); S.posterOn(hw, 1.8, 1.5, 1.065, Math.PI, "wave", 9, 0.4);
  E.box(0.6, 0.35, 0.3, E.mat("#4a7bd0"), 4.4, 0, -0.9, 0.1, hw); // recycling box
  E.box(0.3, 0.4, 0.25, E.mat("#f2c14e"), -2.7, 0, 0.92, -0.2, hw); // kid's scooter box
  // bill held up to the peephole
  W.bill = E.plane(0.14, 0.2, basic(tex("bill", 360, 520, (g, r, w, h) => {
    g.fillStyle = "#fbf7ee"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#2b2b33"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 40px 'Archivo Black'"; g.fillText("ROSA'S", w / 2, 50);
    g.font = "600 30px 'DejaVu Sans Mono'"; g.fillText("TABLE 7", w / 2, 100);
    g.textAlign = "left"; g.font = "500 34px 'DejaVu Sans Mono'";
    [["Lasagna", "18.50"], ["Pizza", "16.00"], ["Drinks", "35.90"]].forEach(([a, b], i) => { g.fillText(a, 24, 160 + i * 50); g.textAlign = "right"; g.fillText(b, w - 24, 160 + i * 50); g.textAlign = "left"; });
    g.fillRect(24, 318, w - 48, 5); g.font = "bold 40px 'Archivo Black'"; g.fillText("TOTAL", 24, 368); g.textAlign = "right"; g.fillText("$70.40", w - 24, 368);
    g.save(); g.translate(w / 2, 462); g.rotate(-0.06); g.strokeStyle = "#e5322d"; g.lineWidth = 8; g.strokeRect(-160, -50, 320, 100); g.fillStyle = "#e5322d"; g.textAlign = "center"; g.font = "bold 70px 'Archivo Black'"; g.fillText("UNPAID", 0, 4); g.restore();
  })), HX + 1.5, 1.42, -0.42, Math.PI, 0); W.bill.userData.noink = true;

  // ================= DINER (x = DX) =================
  const dn = S.room({ x: DX, z: 0, w: 7, d: 6, h: 3.0, floor: P.tiles("#efe9dc", "#2b2b33", 8, 6, 5), wall: P.subway("#f4e9d0", 4, 2), ceil: P.plaster("#e9e1d3", 3, 3), walls: ["n", "e", "w"], skirt: "#b8322e" });
  E.box(7, 0.25, 0.02, E.mat("#b8322e"), 0, 1.05, -2.99, 0, dn);
  E.plane(1.3, 0.46, E.mat(sign("rosas", "ROSA'S", "#1f4a3a", "#ffd27a", 600, 210, "bold 130px 'Archivo Black'"), { emissive: "#ffffff", ei: 0.35 }), -1.6, 2.4, -2.97, 0, 0, dn);
  // counter at the back
  S.counter(dn, -3.0, -2.55, 2.4, { top: "#d9d4c8", cab: "#b8322e" });
  E.box(0.5, 0.35, 0.35, E.mat("#c6ccd3"), -2.4, 1.0, -2.55, 0, dn); // espresso machine
  S.posterOn(dn, 2.4, 1.7, -2.97, 0, "wave", 13, 0.55); S.posterOn(dn, -3.47, 1.7, -0.8, Math.PI / 2, "mountain", 5, 0.55);
  const cloth = E.mat(P.fabric("#d63a2f", "#ffffff", "check", 1, 1));
  const dtable = (x, z) => { S.table(dn, x, z, 1.0, 0.75, "#8a5a35"); E.box(1.06, 0.03, 0.8, cloth, x, 0.765, z, 0, dn); };
  dtable(0, -0.7); dtable(-2.1, -1.6); dtable(2.0, -1.7); dtable(1.9, 0.6);
  for (const [x, z] of [[-2.1, -2.15], [2.0, -2.25], [0, -1.25], [0.75, -0.7], [-0.75, -0.7]]) S.chair(dn, x, z, 0, "#2f6b56");
  // table 7 number stand + glowing pager on the table
  E.box(0.02, 0.16, 0.02, E.mat("#2b2b33"), 0.3, 0.78, -0.5, 0, dn);
  E.plane(0.13, 0.13, E.mat(sign("t7", "7", "#fbf7ee", "#b8322e", 160, 160, "bold 120px 'Archivo Black'")), 0.3, 0.94, -0.49, 0, 0, dn);
  W.dPager = E.group(-0.25, 0.8, -0.45, dn); W.dPager.rotation.x = -Math.PI / 2;
  S.rbox(W.dPager, 0.108, 0.108, 0.022, E.mat("#1d1d24"), 0, 0, 0, 0, 0, 0, 0.014);
  W.dpFront = E.dynTex(512, 512);
  E.plane(0.1, 0.1, basic(W.dpFront.tex, { transparent: true }), 0, 0, 0.0115, 0, 0, W.dPager).userData.noink = true;
  S.mug(dn, 0.1, 0.78, -0.85, "#f4f1ea"); S.glass(dn, -0.05, 0.78, -0.4, 0.7); S.glass(dn, 0.62, 0.78, -0.62, 0.5);
  E.cyl(0.16, 0.16, 0.02, E.mat("#f4f1ea"), -0.2, 0.78, -0.85, 20, dn); E.cyl(0.16, 0.16, 0.02, E.mat("#f4f1ea"), 0.45, 0.78, -0.75, 20, dn);
  for (const x of [-2.1, 0, 2.0]) { const l = S.ceilingLamp(dn, x, 3.0, x === 0 ? -0.7 : -1.6, true); l.scale.set(0.8, 1.6, 0.8); }
};

// ---------------- 2D overlays ----------------
const drawMap = (g, f, a) => {
  const t = (f - a) / 30;
  g.fillStyle = "#1a2130"; g.fillRect(0, 0, 1080, 1920);
  g.save(); const zz = 1 + 0.06 * t; g.translate(540, 900); g.scale(zz, zz); g.translate(-540, -900);
  g.fillStyle = "#33405a"; for (let x = -40; x < 1080; x += 230) for (let y = -60; y < 1920; y += 250) rrect(g, x + 30, y + 30, 170, 190, 14), g.fill();
  g.fillStyle = "#24493a"; rrect(g, 720, 1180, 300, 420, 20); g.fill();
  g.strokeStyle = "#7a86a8"; g.lineWidth = 26; for (let x = 0; x < 1080; x += 230) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1920); g.stroke(); } for (let y = 0; y < 1920; y += 250) { g.beginPath(); g.moveTo(0, y); g.lineTo(1080, y); g.stroke(); }
  const cx = 540, cy = 900, R = 330 * ease(t / 0.5);
  g.fillStyle = "rgba(229,50,45,.18)"; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.setLineDash([26, 18]); g.strokeStyle = "#ff4a3a"; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); g.setLineDash([]);
  const pr = (t * 1.3) % 1; g.strokeStyle = `rgba(255,74,58,${1 - pr})`; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, R * pr, 0, 7); g.stroke();
  // my building pin
  g.fillStyle = "#2f7de1"; g.beginPath(); g.arc(cx, cy, 34, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 8; g.stroke();
  g.fillStyle = "#fff"; g.font = "bold 50px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#2f7de1"; rrect(g, cx - 130, cy - 130, 260, 80, 40); g.fill(); g.fillStyle = "#fff"; g.fillText("MY HOME", cx, cy - 88);
  if (R > 200) { g.fillStyle = "#ff6a5a"; g.font = "bold 64px 'Archivo Black'"; g.fillText("100 m", cx + 150, cy + 250); }
  // restaurant far away, off the top
  g.fillStyle = "rgba(245,246,248,.96)"; rrect(g, 120, 150, 840, 170, 34); g.fill();
  g.fillStyle = "#b8322e"; g.font = "bold 58px 'Archivo Black'"; g.fillText("▲ ROSA'S KITCHEN", 540, 205);
  g.fillStyle = "#3a4250"; g.font = "800 56px 'Fira Sans'"; g.fillText("4.2 km away", 540, 280);
  // unknown dot inside the circle, blinking
  if (t > 0.9) { const k = (f % 12) < 7; g.fillStyle = k ? "#ffd60a" : "rgba(255,214,10,.4)"; const dx = cx - 150 + 60 * (t - 0.9), dy = cy + 140 - 50 * (t - 0.9); g.beginPath(); g.arc(dx, dy, 24, 0, 7); g.fill(); g.fillStyle = "#ffd60a"; g.font = "bold 72px 'Archivo Black'"; g.fillText("?", dx, dy - 80); }
  g.restore();
};
const peephole = (g, f) => {
  g.save(); g.fillStyle = "#050405"; g.beginPath(); g.rect(0, 0, 1080, 1920); g.arc(540, 860, 500, 0, Math.PI * 2, true); g.fill("evenodd");
  const rg = g.createRadialGradient(540, 860, 360, 540, 860, 505); rg.addColorStop(0, "rgba(0,0,0,0)"); rg.addColorStop(1, "rgba(0,0,0,.8)");
  g.fillStyle = rg; g.beginPath(); g.arc(540, 860, 505, 0, 7); g.fill();
  g.strokeStyle = "#8a6a2a"; g.lineWidth = 14; g.beginPath(); g.arc(540, 860, 506, 0, 7); g.stroke();
  g.restore();
};
const buzzLines = (g, cx, cy, r, f) => {
  if ((f % 4) > 2) return;
  g.save(); g.strokeStyle = "#ffffff"; g.lineWidth = 12; g.lineCap = "round";
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(cx, cy, r + i * 46, s > 0 ? -0.5 : Math.PI - 0.5, s > 0 ? 0.5 : Math.PI + 0.5); g.stroke(); }
  g.restore();
};
const bzz = (g, x, y, f, size = 90, col = "#ff4a3a", rot = -0.15) => {
  g.save(); g.translate(x + ((f % 3) - 1) * 6, y); g.rotate(rot); g.font = `bold ${size}px 'Archivo Black'`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = size * 0.2; g.strokeStyle = "#000"; g.strokeText("BZZZ!", 0, 0); g.fillStyle = col; g.fillText("BZZZ!", 0, 0); g.restore();
};

// ---------------- lights ----------------
const APT = (tv) => ({ bg: "#0b0d18", sky: "#7f93c8", ground: "#2a2436", hemi: 0.75, amb: 0.3, ambCol: "#8a94c0", sun: { color: "#9db4ff", i: 0.35, dir: [-0.6, 1, 0.5], at: [0, 0.5, -1], size: 4 },
  points: [{ color: "#ffcf80", i: 1.6, pos: [-1.85, 1.2, -1.5], dist: 3.2 }, { color: "#ffd9a0", i: 0.9, pos: [1.2, 2.0, -0.8], dist: 3 }, { color: "#8fb8ff", i: 1.1 + tv, pos: [-0.3, 1.0, 1.6], dist: 4.5 }, { color: "#ff3b30", i: 0, pos: [0, 1.15, -0.2], dist: 0.8 }], tint: "#dfe2f0" });
const HALL = { bg: "#0d0b10", sky: "#ffe2c0", ground: "#3a2020", hemi: 0.85, amb: 0.32, ambCol: "#d8b898", sun: { color: "#ffe8c8", i: 0.5, dir: [0.3, 1, 0.4], at: [HX, 0.5, 0], size: 7 },
  points: [{ color: "#ffd9a0", i: 1.3, pos: [HX + 0.8, 2.2, 0], dist: 4 }, { color: "#ffd9a0", i: 1.1, pos: [HX - 3, 2.2, 0], dist: 4 }, { color: "#ffd9a0", i: 1.0, pos: [HX + 4.5, 2.2, 0], dist: 4 }], tint: "#f2e4d4" };
const DINER = { bg: "#1a1008", sky: "#fff0d4", ground: "#5a4030", hemi: 1.0, amb: 0.38, ambCol: "#ffe8c8", sun: { color: "#fff1d8", i: 0.8, dir: [0.3, 1, 0.6], at: [DX, 0.5, -0.8], size: 5 },
  points: [{ color: "#ffcf80", i: 1.4, pos: [DX, 1.9, -0.7], dist: 3 }, { color: "#ffcf80", i: 1.0, pos: [DX - 2.1, 1.9, -1.6], dist: 3 }, { color: "#ffcf80", i: 1.0, pos: [DX + 2.0, 1.9, -1.6], dist: 3 }], tint: "#fff4e4" };
const NG = { sat: 1.1, gain: [1.04, 1.04, 1.08], lift: [0.012, 0.014, 0.03], vig: 0.32 };
const WG = { sat: 1.12, gain: [1.08, 1.03, 0.96], lift: [0.02, 0.012, 0.0], vig: 0.3 };

// pager rig placements: living room (by the sofa) and by the front door
const RIG_A = [0, 1.15, -0.4], RIG_B = [1.3, 1.22, -1.2];
const rigCam = (f, s, R, d0, d1, dy = 0) => mv(f, s, { pos: [R[0], R[1] + dy, R[2] + d0], look: [R[0], R[1] + dy, R[2]], fov: 40, roll: 0.03 }, { pos: [R[0], R[1] + dy, R[2] + d1], look: [R[0], R[1] + dy, R[2]], fov: 40, roll: -0.02 }, ease);

// ---------------- frame ----------------
export const frame = (E, f) => {
  const s = shotAt(f), id = s.id;
  let cam, light = APT(0.3 * Math.sin(f * 0.9) + 0.2 * Math.sin(f * 2.3)), dof = { cInf: 0 }, grade = NG, camfx = {}, flash = 0;
  if (id === "cold" || id === "buzz" || id === "loop") {
    cam = rigCam(f, s, RIG_A, id === "cold" ? 0.44 : 0.4, id === "cold" ? 0.31 : 0.34);
    dof = { cInf: 12, focus: 0.3 };
    light.points[2].i = buzzing(f) && (f % 6) < 3 ? 1.4 : 0.4;
  } else if (id === "flip" || id === "sticker") {
    cam = id === "flip" ? rigCam(f, s, RIG_A, 0.34, 0.31) : rigCam(f, s, RIG_A, 0.29, 0.25, -0.012);
    dof = { cInf: 12, focus: 0.3 };
  } else if (id === "sofa") {
    cam = mv(f, s, { pos: [0.1, 1.25, 0.95], look: [-0.15, 0.95, -1.6], fov: 46 }, { pos: [0.05, 1.22, 0.55], look: [-0.15, 1.0, -1.6], fov: 44 });
    dof = { cInf: 5, focus: 2.1 }; light.points[2] = { color: "#ff3b30", i: (f % 6) < 3 && f < 112 ? 1.2 : 0.3, pos: [-0.15, 1.3, -1.2], dist: 1.2 };
  } else if (id === "myTable") {
    cam = mv(f, s, { pos: [-0.15, 1.12, -0.05], look: [-0.2, 0.98, -1.55], fov: 40 }, { pos: [-0.18, 1.1, -0.25], look: [-0.2, 0.98, -1.55], fov: 38 });
    dof = { cInf: 7, focus: 1.4 }; light.points[2] = { color: "#ff3b30", i: (f % 6) < 3 ? 1.3 : 0.4, pos: [-0.2, 1.2, -1.2], dist: 1.0 };
  } else if (id === "map") {
    cam = { pos: [0, 1.4, 1.2], look: [0, 1.2, -1.6], fov: 40 };
  } else if (id === "diner" || id === "pocket") {
    light = DINER; grade = WG;
    if (id === "diner") cam = mv(f, s, { pos: [DX + 0.25, 1.45, 2.8], look: [DX - 0.05, 1.0, -1.0], fov: 56 }, { pos: [DX + 0.2, 1.42, 2.45], look: [DX - 0.05, 1.0, -1.0], fov: 54 });
    else cam = mv(f, s, { pos: [DX - 0.5, 1.35, 1.75], look: [DX - 0.7, 1.05, -0.6], fov: 48 }, { pos: [DX - 0.55, 1.3, 1.45], look: [DX - 0.7, 1.0, -0.6], fov: 46 }, ease);
    dof = { cInf: 4, focus: id === "diner" ? 3.0 : 1.6 };
    if (f < 156 && id === "diner") flash = 1 - (f - 150) / 6;
  } else if (id === "hall") {
    cam = mv(f, s, { pos: [HX + 5.4, 1.6, 0.15], look: [HX - 3.5, 1.15, -0.05], fov: 50 }, { pos: [HX + 3.9, 1.5, 0.1], look: [HX - 3.5, 1.15, -0.05], fov: 46 });
    light = HALL; dof = { cInf: 3, focus: 3.5 };
  } else if (id === "doorIn") {
    cam = mv(f, s, { pos: [0.85, 1.5, 0.55], look: [1.35, 1.1, -2.2], fov: 50 }, { pos: [0.95, 1.42, 0.05], look: [1.2, 0.95, -2.2], fov: 50 });
    dof = { cInf: 5, focus: 1.9 };
  } else if (id === "buzz2") {
    cam = rigCam(f, s, RIG_B, 0.4, 0.33);
    dof = { cInf: 12, focus: 0.3 }; light.points[2] = { color: "#ff3b30", i: (f % 6) < 3 ? 1.5 : 0.4, pos: [RIG_B[0], RIG_B[1], RIG_B[2] + 0.2], dist: 0.9 };
  } else if (id === "meShock" || id === "facepalm") {
    cam = mv(f, s, { pos: [1.05, 1.5, -0.05], look: [1.1, 1.38, -1.75], fov: 40 }, { pos: [1.08, 1.48, -0.25], look: [1.1, 1.38, -1.75], fov: 38 });
    dof = { cInf: 7, focus: 1.55 };
    if (id === "meShock") light.points[2] = { color: "#ff3b30", i: (f % 6) < 3 ? 1.6 : 0.4, pos: [1.0, 1.3, -1.4], dist: 1.0 };
  } else if (id === "peep" || id === "bill") {
    const z0 = HX + 1.5, out = id === "peep" && f >= APRON ? smooth((f - APRON) / 14) : 0;
    cam = { pos: [z0, 1.36, -1.0], look: [z0, lerp(1.22, 0.95, out), 1.0], fov: lerp(50, 78, out) };
    if (id === "bill") cam = mv(f, s, { pos: [z0, 1.45, -1.0], look: [z0, 1.45, 1.0], fov: 50 }, { pos: [z0, 1.45, -1.0], look: [z0, 1.47, 1.0], fov: 44 });
    light = HALL; camfx = { fish: 0.45, zoom: 1.0 + 0.002 * (f - s.a) }; grade = { sat: 1.0, gain: [1.05, 1.0, 0.92], lift: [0.02, 0.015, 0.0], vig: 0.2 };
  } else if (id === "paging") {
    cam = mv(f, s, { pos: [HX + 0.55, 1.5, -1.0], look: [HX + 0.15, 1.25, 1.0], fov: 60 }, { pos: [HX + 0.5, 1.48, -0.92], look: [HX + 0.15, 1.25, 1.0], fov: 58 });
    light = HALL; dof = { cInf: 4, focus: 1.3 };
  } else if (id === "ear" || id === "sub") {
    if (id === "ear") cam = mv(f, s, { pos: [HX + 2.1, 1.5, 0.95], look: [HX + 1.45, 1.15, -1.0], fov: 46 }, { pos: [HX + 1.95, 1.45, 0.75], look: [HX + 1.45, 1.1, -1.0], fov: 44 });
    else cam = mv(f, s, { pos: [HX + 1.7, 1.5, 1.0], look: [HX + 1.62, 0.9, -1.0], fov: 62 }, { pos: [HX + 1.7, 1.45, 0.95], look: [HX + 1.62, 0.88, -1.0], fov: 60 });
    light = HALL; dof = { cInf: 3, focus: 1.8 };
  }
  const kk = kick(f, KICKS);
  if (kk) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; const close = ["cold", "buzz", "buzz2", "flip", "sticker", "loop"].includes(id); const a = close ? 0.004 : 0.025; cam.pos[1] += kk * a; cam.look[1] += kk * a; cam.roll = (cam.roll ?? 0) + kk * 0.015; }
  return { cam, light, dof, grade, camfx, flash, shot: id };
};

// ---------------- place ----------------
const me = { outfit: "blondeSpecs", seed: 9 };
export const place = (E, f, st) => {
  const id = st.shot, O = E.overlay;
  const bl = (sd) => blinkAt(f, sd);
  // pager rig
  const rigShots = ["cold", "buzz", "loop", "flip", "sticker", "buzz2"];
  W.rig.visible = rigShots.includes(id);
  if (W.rig.visible) {
    const R = id === "buzz2" ? RIG_B : RIG_A, on = buzzing(f);
    const amp = id === "cold" ? 2.2 : 1; const sh = on ? [Math.sin(f * 5.1) * 0.003 * amp, Math.cos(f * 6.7) * 0.003 * amp, Math.sin(f * 4.3) * 0.05 * amp] : [0, 0, 0];
    W.rig.position.set(R[0] + sh[0], R[1] + sh[1], R[2]); W.rig.rotation.set(0, 0, sh[2]);
    W.pager.rotation.y = id === "flip" ? Math.PI * ease((f - 236) / 14) : id === "sticker" ? Math.PI : 0;
    W.pFront.set("p" + (on ? f : "off"), (g, w, h) => drawPagerFront(g, w, h, f, on));
  }
  if (id === "diner" || id === "pocket") W.dpFront.set("d" + (f % 8 < 4), (g, w, h) => drawPagerFront(g, w, h, f, false));
  // light under my door: feet appear once he's outside
  const feet = false;
  W.aFeet.forEach((b) => (b.visible = feet));
  W.dPager.visible = id === "diner";
  // hallway doors
  const op = (t0) => clamp((f - t0) / 8) * 1.1;
  W.doors["5A"].leaf.rotation.y = (id === "hall" ? op(OPEN_A) : ["paging", "ear", "sub"].includes(id) ? 1.1 : 0);
  W.doors["5B"].leaf.rotation.y = (id === "hall" ? op(OPEN_B) : ["paging", "ear", "sub", "peep", "bill"].includes(id) ? 1.1 : 0);
  W.doors["5D"].leaf.rotation.y = (id === "hall" ? op(OPEN_D) * 0.6 : ["ear", "sub", "peep", "bill"].includes(id) ? 0.66 : 0);
  W.doors["5C"].leaf.rotation.y = id === "sub" ? 1.3 * smooth((f - 976) / 10) : 0;
  W.doors["5C"].leaf.visible = !(id === "peep" || id === "bill");
  W.bill.visible = id === "bill";
  if (W.bill.visible) { const u = ease((f - 916) / 8); W.bill.position.set(HX + 1.5 + 0.01 * Math.sin(f * 0.4), lerp(1.1, 1.47, u), -0.3); }

  // ---------- people ----------
  if (id === "sofa") {
    const up = f >= 72;
    person({ ...me, expr: up ? "shock" : "neutral", pose: up ? "phoneOut" : "hang", held: up ? "pager" : undefined, glow: (f % 6) < 3, blink: up ? 0 : bl(9), x: -0.15, y: 0.06, z: -1.5, h: 1.78, mode: "sit", shake: f < 112 ? f : 0, look: up ? 0 : -1 });
  }
  if (id === "myTable") person({ ...me, expr: "shock", pose: "mouth", held: "pager", glow: (f % 6) < 3, blink: 0, x: -0.2, y: 0.06, z: -1.5, h: 1.78, mode: "sit", shake: f });
  if (id === "doorIn") {
    const fast = f < 610 ? 10 : f < 640 ? 6 : 3;
    person({ ...me, expr: f < 640 ? "nervous" : "shock", pose: "phone", held: "pager", glow: (f % fast) < fast / 2, blink: f < 640 ? bl(9) : 0, x: 1.0, y: 0, z: -1.7, h: 1.78, mode: "stand", look: f < 610 ? 1 : f < 630 ? 0 : 1, headTilt: f < 640 ? 0.08 : 0, shadow: false });
  }
  if (false) {
    const lk = f < 610 ? 1 : f < 630 ? 0 : 1;
    person({ ...me, expr: f < 640 ? "nervous" : "shock", pose: "phone", held: "pager", blink: f < 640 ? bl(9) : 0, x: 1.0, y: 0, z: -1.7, h: 1.78, mode: "stand", look: lk, headTilt: f < 640 ? 0.08 : 0 });
  }
  if (id === "meShock") person({ ...me, expr: "shock", pose: "phoneOut", held: "pager", glow: (f % 6) < 3, blink: 0, x: 1.1, y: 0, z: -1.75, h: 1.78, mode: "stand", shake: f, shadow: false });
  if (id === "facepalm") person({ ...me, expr: f < 962 ? "shock" : "nervous", pose: f < 962 ? "hang" : "cheeks", blink: bl(9), x: 1.1, y: 0, z: -1.75, h: 1.78, mode: "stand", headTilt: 0.06, shadow: false });
  if (id === "diner" || id === "pocket") {
    const X = DX;
    if (id === "diner") person({ ...me, expr: "laugh", pose: "hang", blink: bl(9), x: X - 0.62, y: 0, z: -0.42, h: 1.78, mode: "sit", look: 1 });
    else person({ ...me, expr: "smile", pose: f < 212 ? "pocket" : "hang", held: f < 212 ? "pager" : undefined, blink: bl(9), x: X - 0.65, y: 0, z: -0.55, h: 1.78, mode: "stand", look: 1, headTilt: 0.05 });
    person({ outfit: "diner1", seed: 51, expr: "laugh", pose: "mugHold", held: "mug", blink: bl(51), x: X + 0.62, y: 0, z: -0.42, h: 1.7, mode: "sit", look: -1 });
    person({ outfit: "waiter", seed: 52, expr: "smile", pose: "boxOut", held: "pizza", blink: bl(52), x: X + lerp(-1.6, -1.0, (f - 150) / 78), y: 0, z: 0.1, h: 1.8, mode: "stroll", phase: ((f - 150) / 30) % 1 });
    person({ outfit: "diner2", seed: 53, expr: "smile_closed", pose: "glass", held: "glass", blink: bl(53), x: X - 2.1, y: 0, z: -2.15, h: 1.75, mode: "sit" });
    person({ outfit: "diner3", seed: 54, expr: "laugh", pose: "hang", blink: bl(54), x: X + 2.0, y: 0, z: -2.25, h: 1.7, mode: "sit" });
    person({ outfit: "commuterE", seed: 55, expr: "smile", pose: "mugHold", held: "mug", blink: bl(55), x: X + 2.4, y: 0, z: 0.25, h: 1.76, mode: "sit" });
  }
  if (id === "hall") {
    const lookL = -1;
    if (f >= OPEN_A + 3) person({ outfit: "robeMan", seed: 61, expr: f < 540 ? "stern" : "nervous", pose: f < 545 ? "hang" : "throat", blink: bl(61), x: HX - 1.6, y: 0, z: -0.95 + 0.45 * clamp((f - OPEN_A) / 12), h: 1.74, mode: "stand", look: f < 545 ? lookL : 0 });
    if (f >= OPEN_B + 3) person({ outfit: "curlers", seed: 62, expr: f < 552 ? "nervous" : "shock", pose: f < 552 ? "throat" : "cheeks", blink: bl(62), x: HX + 0.0, y: 0, z: 0.95 - 0.45 * clamp((f - OPEN_B) / 12), h: 1.7, mode: "stand", look: f < 552 ? lookL : 0 });
    if (f >= OPEN_D + 3) person({ outfit: "kidPj", seed: 63, expr: "shock", pose: "hang", blink: bl(63), x: HX + 3.12, y: 0, z: 0.62, h: 1.25, mode: "stand", look: lookL });
  }
  if (id === "peep") {
    const close = f < APRON;
    person({ outfit: "waiter", seed: 52, expr: close ? "stern" : "stern", pose: "phoneOut", held: "base", blink: bl(52), x: HX + 1.52, y: 0, z: 0.25, h: 1.8, mode: "stand", headTilt: -0.04 });
    person({ outfit: "curlers", seed: 62, expr: "nervous", pose: "throat", blink: bl(62), x: HX + 0.3, y: 0, z: 0.95, h: 1.7, mode: "stand", look: 1 });
    person({ outfit: "kidPj", seed: 63, expr: "shock", pose: "hang", blink: bl(63), x: HX + 2.5, y: 0, z: 0.85, h: 1.25, mode: "stand", look: -1 });
  }
  if (id === "bill") {
    person({ outfit: "waiter", seed: 52, expr: "stern", pose: "phoneHigh", blink: bl(52), x: HX + 1.52, y: 0, z: -0.15, h: 1.8, mode: "stand" });
  }
  if (id === "paging") {
    person({ outfit: "waiter", seed: 52, expr: "stern", pose: "phoneOut", held: "base", blink: bl(52), x: HX + 0.35, y: 0, z: 0.4, h: 1.8, mode: "stand", headTilt: 0.12, look: -1 });
    person({ outfit: "curlers", seed: 62, expr: "stern", pose: "throat", blink: bl(62), x: HX - 0.15, y: 0, z: 0.9, h: 1.7, mode: "stand", look: 1 });
  }
  if (id === "ear") {
    person({ outfit: "waiter", seed: 52, expr: "stern", pose: "phoneOut", held: "base", blink: bl(52), x: HX + 1.75, y: 0, z: -0.75, h: 1.8, mode: "stand", headTilt: -0.14, look: -1, flip: true });
    person({ outfit: "robeMan", seed: 61, expr: "nervous", pose: "hang", blink: bl(61), x: HX + 0.6, y: 0, z: -0.3, h: 1.74, mode: "stand", look: 1 });
  }
  if (id === "sub") {
    const out = smooth((f - 980) / 14);
    const snatched = f >= 1008;
    person({ ...me, expr: "nervous", pose: snatched ? "cheeks" : "phoneOut", held: snatched ? undefined : "pager", blink: bl(9), x: HX + 1.35, y: 0, z: lerp(-1.25, -0.95, out), h: 1.78, mode: "stand", headTilt: 0.06 });
    person({ outfit: "waiter", seed: 52, expr: snatched ? "grin" : "stern", pose: snatched ? "phoneHigh" : "point", held: snatched ? "pager" : undefined, glow: true, blink: bl(52), x: HX + 1.85, y: 0, z: -0.55, h: 1.8, mode: "stand", look: -1, flip: true });
    person({ outfit: "robeMan", seed: 61, expr: "laugh", pose: "cheeks", blink: bl(61), x: HX + 1.0, y: 0, z: -0.05, h: 1.74, mode: "stand", look: 1 });
    person({ outfit: "kidPj", seed: 63, expr: "laugh", pose: "hang", blink: bl(63), x: HX + 2.45, y: 0, z: -0.15, h: 1.25, mode: "stand", look: 1 });
  }

  if (id === "sub" && f >= 1002 && f < 1010) bzz(E.overlay, 560, 560, f, 80, "#ffd60a", -0.2);
  // ---------- overlay ----------
  if (id === "map") drawMap(O, f, 326);
  if (id === "peep" || id === "bill") peephole(O, f);
  if (rigShots.includes(id) && buzzing(f)) buzzLines(O, 540, 940, 470, f);
  if (id === "cold") {
    const k = 1;
    O.save(); O.globalAlpha = k; O.fillStyle = "rgba(10,12,20,.82)"; rrect(O, 250, 150, 580, 160, 80); O.fill();
    O.fillStyle = "#ffffff"; O.font = "bold 96px 'Archivo Black'"; O.textAlign = "center"; O.textBaseline = "middle"; O.fillText("12:47 AM", 540, 234);
    O.fillStyle = "#ffd60a"; rrect(O, 110, 1240, 860, 110, 24); O.fill(); O.fillStyle = "#111"; O.font = "bold 54px 'Archivo Black'"; O.fillText("LEFT ROSA'S 5 HRS AGO", 540, 1297); O.restore();
  }
  if (id === "cold" || id === "buzz" || id === "buzz2" || id === "loop") bzz(O, id === "buzz2" ? 300 : 790, 470, f, 100);
  if (id === "sofa" && f >= 72 && f < 112) bzz(O, 760, 560, f, 84);
  if (id === "ear" && (f % 20) < 14) bzz(O, 300, 1680, f, 80, "#ff4a3a", 0.1);
  if (id === "diner") {
    const k = ease((f - 152) / 6); O.save(); O.globalAlpha = k; O.fillStyle = "#ffd60a"; rrect(O, 60, 150, 760, 110, 18); O.fill();
    O.fillStyle = "#111"; O.font = "bold 60px 'Archivo Black'"; O.textAlign = "left"; O.textBaseline = "middle"; O.fillText("7:47 PM", 90, 207); O.fillText("TABLE 7", 470, 207); O.restore();
  }
  if (false) {
    O.save(); O.strokeStyle = "#ffd60a"; O.lineWidth = 10; O.beginPath(); O.arc(560, 1090, 120 + 6 * Math.sin(f), 0, 7); O.stroke(); O.restore();
  }
  if (id === "doorIn") {
    const n = f < 605 ? 2 : f < 625 ? 3 : f < 645 ? 4 : 5;
    O.save(); O.fillStyle = "rgba(10,12,20,.85)"; rrect(O, 560, 150, 460, 150, 30); O.fill();
    O.fillStyle = "#fff"; O.font = "bold 44px 'Archivo Black'"; O.textAlign = "left"; O.textBaseline = "middle"; O.fillText("SIGNAL", 590, 225);
    for (let i = 0; i < 5; i++) { O.fillStyle = i < n ? (n >= 5 ? "#ff3b30" : "#ffd60a") : "#3a3f4a"; O.fillRect(815 + i * 38, 260 - (i + 1) * 20, 26, (i + 1) * 20); }
    O.restore();
  }
  const cap = captionsAt(PH, f / 30);
  const subOn = f >= SUBF;
  const capY = subOn ? 1400 : rigShots.includes(id) ? 1640 : id === "map" ? 1660 : id === "peep" || id === "bill" ? 1560 : 1460;
  if (cap) drawCaption(O, cap, capY);
  if (subOn) subscribeBar(O, f - SUBF, CLICK - SUBF, 1620);
};
