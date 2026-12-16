// "Desert Island. 1 Coin. 1 Vending Machine." — WHAT WOULD YOU DO? (subject: survival). Voice 2 (Kokoro am_michael x1.12). 30 fps.
// World: small sand island (shore r ~6.4), vending machine at the origin facing +z (front z = .46, back plate z = -.46), sea and ship at -z.
import { tex, dynTex, rng, overlayRaw } from "../../engine.js";
import { cast, crab, bonesCard, gull, palm, shipCard, boatCard, drawCast, drawCrab, drawCoin, drawBottle, drawFlare, drawShip } from "../../castaway.js";
import { INK } from "../../toon.js";
import { blinkAt } from "../../people.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
// shots were blocked on an earlier take; line 7 was re-voiced 9 frames longer, so real frames map onto story frames
const MAP = [[0, 0], [446, 446], [529, 525], [564, 555], [3000, 2991]];
const toStory = (f) => { for (let i = 1; i < MAP.length; i++) if (f <= MAP[i][0]) { const [a, A] = MAP[i - 1], [b, B] = MAP[i]; return Math.round(A + (B - A) * (f - a) / (b - a)); } };
const STOT = toStory(TOTAL);
const SH = [
  { id: "cold", a: 0, b: 28 }, { id: "coin", a: 28, b: 53 }, { id: "wide", a: 53, b: 91 }, { id: "works", a: 91, b: 115 }, { id: "slotA", a: 115, b: 147 }, { id: "dry", a: 147, b: 198 },
  { id: "slotB", a: 198, b: 235 }, { id: "ship", a: 235, b: 279 }, { id: "easy", a: 279, b: 303 }, { id: "freeze", a: 303, b: 314 }, { id: "sticker", a: 314, b: 374 }, { id: "tomorrow", a: 374, b: 404 }, { id: "wait", a: 404, b: 446 },
  { id: "back", a: 446, b: 490 }, { id: "tally", a: 490, b: 525 }, { id: "stop", a: 525, b: 555 }, { id: "rescued", a: 555, b: 582 }, { id: "bones", a: 582, b: 610 }, { id: "under", a: 610, b: 636 }, { id: "stuck", a: 636, b: 661 },
  { id: "hang", a: 661, b: 701 }, { id: "drops", a: 701, b: 735 }, { id: "jams", a: 735, b: 778 }, { id: "leaving", a: 778, b: 817 }, { id: "optA", a: 817, b: 867 }, { id: "optB", a: 867, b: 932 }, { id: "comment", a: 932, b: 967 },
  { id: "snatch", a: 967, b: 1013 }, { id: "loop", a: 1013, b: STOT },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const SUBF = 967, CLICK = 996, BACK = ["back", "tally", "stop", "under", "stuck"], HP = Math.PI / 2;
const KICKS = [0, 8, 16, 28, 40, 91, 115, 198, 235, 303, 314, 490, 525, 582, 617, 716, 752, 778, 817, 867, 932, 975];
// caption wording: digits for the count, non-breaking spaces so no one-letter caption chunks
const CAP = { "Comment A or B.": "Comment A\u00a0or\u00a0B.", "But on the back, someone waited fifty-two Mondays.": "But on the back, someone waited| 52 Mondays.", "One push drops it, or jams it for good.": "One push drops\u00a0it, or jams it| for good." };
const ONE = PH.phrases.map((p) => ({ phrases: [{ ...p, text: CAP[p.text] ?? p.text }] }));
let W = {};
const lerp = (a, b, t) => a + (b - a) * t, lin = (x) => Math.max(0, Math.min(1, x)), L3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const mv = (f, s, A, B, e = lin) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 45, B.fov ?? A.fov ?? 45, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const fit = (g, txt, x, y, max, size) => { g.font = `bold ${size}px 'Archivo Black'`; const w = g.measureText(txt).width; if (w > max) g.font = `bold ${Math.floor(size * max / w)}px 'Archivo Black'`; g.fillText(txt, x, y); };
const basic = (E, map, o = {}) => { const m = new E.THREE.MeshBasicMaterial({ map, side: o.side ?? E.THREE.DoubleSide, transparent: !!o.transparent, alphaTest: o.alphaTest ?? 0, color: o.color ?? "#ffffff", opacity: o.opacity ?? 1, depthWrite: !o.transparent, fog: o.fog ?? true }); m.userData.noink = true; return m; };
/** machine front canvas (1060 x 1760) -> world */
const MX = (cx) => (cx / 1060 - 0.5) * 1.39, MY = (cy) => 2.37 - cy / 1760 * 2.31;

// ---------------- machine art ----------------
const coil = (g, x, y, r, n = 3) => { for (let i = n - 1; i >= 0; i--) { g.beginPath(); g.ellipse(x + i * 7, y - i * 9, r, r * 0.9, 0, 0, 7); g.lineWidth = 17; g.strokeStyle = INK; g.stroke(); g.lineWidth = 8; g.strokeStyle = i ? "#8fa0bc" : "#e2e9f4"; g.stroke(); } };
const drawFront = (g, w, h, st) => {
  g.fillStyle = "#e3243b"; g.fillRect(0, 0, w, h); g.fillStyle = "#b81630"; g.fillRect(0, h - 40, w, 40);
  // sign
  g.fillStyle = st.on ? "#ffd62e" : "#c79a22"; g.strokeStyle = INK; g.lineWidth = 14; rrect(g, 34, 34, w - 68, 232, 34); g.fill(); g.stroke(); g.fillStyle = "#c81e2e"; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, "THIRSTY?", w / 2, 156, 800, 190);
  for (let i = 0; i < 12; i++) for (const y of [58, 242]) { g.fillStyle = st.on && (i + st.blink) % 2 ? "#ffffff" : "#ff8a1e"; g.beginPath(); g.arc(84 + i * 81, y, 11, 0, 7); g.fill(); }
  // two bays
  for (const [x, hl] of [[46, st.hl === "A"], [546, st.hl === "B"]]) {
    g.save(); rrect(g, x, 300, 468, 690, 26); g.clip(); const gr = g.createLinearGradient(0, 300, 0, 990); gr.addColorStop(0, hl ? "#fff6c8" : "#dff3ff"); gr.addColorStop(0.35, hl ? "#ffe27a" : "#8fcdf2"); gr.addColorStop(1, hl ? "#f0a83a" : "#3f78b8"); g.fillStyle = gr; g.fillRect(x, 300, 468, 690); g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(x, 300, 468, 30); g.fillStyle = "#2b3a66"; g.fillRect(x, 930, 468, 60); g.restore();
  }
  coil(g, 280, 690, 150); drawBottle(g, 280, 690, 1.45, 0, 1); g.beginPath(); g.ellipse(280, 690, 150, 135, 0, 0.5, 2.64); g.lineWidth = 19; g.strokeStyle = INK; g.stroke(); g.lineWidth = 9; g.strokeStyle = "#ffffff"; g.stroke();
  coil(g, 780, 440, 92); drawFlare(g, 780, 486, 1.42, st.swing); g.beginPath(); g.ellipse(780, 440, 92, 83, 0, 0.9, 2.2); g.lineWidth = 19; g.strokeStyle = INK; g.stroke(); g.lineWidth = 9; g.strokeStyle = "#ffffff"; g.stroke();
  for (const x of [46, 546]) { g.fillStyle = "rgba(255,255,255,.22)"; g.beginPath(); g.moveTo(x + 50, 960); g.lineTo(x + 230, 320); g.lineTo(x + 300, 320); g.lineTo(x + 120, 960); g.fill(); g.strokeStyle = INK; g.lineWidth = 16; rrect(g, x, 300, 468, 690, 26); g.stroke(); }
  for (const [x, t, c] of [[280, "WATER", "#1f6fe0"], [780, "FLARE", "#f0641e"]]) { g.fillStyle = "#fff"; g.lineWidth = 12; rrect(g, x - 190, 1010, 380, 96, 20); g.fill(); g.stroke(); g.fillStyle = c; fit(g, t, x, 1062, 340, 78); }
  for (const [x, t, c, d, hl] of [[230, "A", "#2f8bff", "#1a55b0", "A"], [830, "B", "#ff7a1e", "#b84a0a", "B"]]) { const P = st.press === hl ? 10 : 0; g.fillStyle = INK; g.beginPath(); g.arc(x, 1262, 128, 0, 7); g.fill(); g.fillStyle = d; g.beginPath(); g.arc(x, 1262, 114, 0, 7); g.fill(); g.fillStyle = st.hl === hl || (st.hl === "AB" && st.blink) ? "#fff2a0" : c; g.beginPath(); g.arc(x, 1250 + P, 104, 0, 7); g.fill(); g.fillStyle = st.hl === hl || (st.hl === "AB" && st.blink) ? d : "#fff"; g.font = "bold 150px 'Archivo Black'"; g.fillText(t, x, 1260 + P); }
  g.fillStyle = "#d4dbe6"; g.lineWidth = 12; rrect(g, 408, 1142, 244, 244, 24); g.fill(); g.stroke(); g.fillStyle = INK; rrect(g, 512, 1166, 36, 130, 14); g.fill(); g.fillStyle = "#c81e2e"; fit(g, "1 COIN", 530, 1344, 210, 58);
  g.fillStyle = "#2b2b38"; g.lineWidth = 14; rrect(g, 60, 1436, 560, 250, 26); g.fill(); g.stroke(); g.fillStyle = "#454858"; rrect(g, 88, 1464, 504, 150, 16); g.fill(); g.fillStyle = "#aab2c4"; fit(g, "PUSH", 340, 1542, 300, 80);
  g.save(); g.translate(838, 1560); g.rotate(0.05); g.fillStyle = "#fffdf2"; g.lineWidth = 10; rrect(g, -168, -124, 336, 248, 14); g.fill(); g.stroke(); g.fillStyle = "#1d4fb8"; g.fillRect(-163, -119, 326, 62); g.fillStyle = "#fff"; fit(g, "REFILLED", 0, -86, 300, 54); g.fillStyle = "#1d1d2a"; fit(g, "EVERY", 0, -16, 250, 62); g.fillStyle = "#e3243b"; fit(g, "MONDAY", 0, 68, 300, 84); g.restore();
};
const jag = (g, pts, lw, col, R) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = "round"; g.beginPath(); pts.forEach(([x, y], i) => { const jx = (R() - 0.5) * 8, jy = (R() - 0.5) * 8; i ? g.lineTo(x + jx, y + jy) : g.moveTo(x + jx, y + jy); }); g.stroke(); };
const scratch = (g, x0, y0, x1, y1, lw, R) => { const pts = []; for (let i = 0; i <= 5; i++) pts.push([lerp(x0, x1, i / 5), lerp(y0, y1, i / 5)]); jag(g, pts, lw + 9, "#4a5a70", R); jag(g, pts, lw, "#ffffff", R); };
const backTex = () => tex("mback", 1060, 1760, (g, r, w, h) => {
  g.fillStyle = "#8fa6bd"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(60,80,110,.16)"; for (let i = 0; i < 40; i++) g.fillRect(0, r() * h, w, 3 + r() * 7); g.strokeStyle = INK; g.lineWidth = 12; g.strokeRect(26, 26, w - 52, h - 52); g.fillStyle = "#5a6c84"; for (const [x, y] of [[60, 60], [w - 60, 60], [60, h - 60], [w - 60, h - 60]]) { g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); }
  g.textAlign = "center"; g.textBaseline = "middle"; const scr = (t, y, size, rot = 0) => { g.save(); g.translate(w / 2, y); g.rotate(rot); g.font = `bold ${size}px 'Comic Relief'`; const k = Math.min(1, 880 / g.measureText(t).width); g.scale(k, k); g.lineJoin = "round"; g.strokeStyle = "#3c4a60"; g.lineWidth = 24; g.strokeText(t, 0, 0); g.strokeStyle = g.fillStyle = "#ffffff"; g.lineWidth = 8; g.strokeText(t, 0, 0); g.fillText(t, 0, 0); g.restore(); };
  scr("MONDAYS WAITED", 160, 150, -0.02);
  // 52 = ten fives + two
  for (let k = 0; k < 11; k++) { const x = 110 + (k % 4) * 222, y = 300 + Math.floor(k / 4) * 220; for (let i = 0; i < (k < 10 ? 4 : 2); i++) scratch(g, x + i * 40, y + 4, x + i * 40 - 4, y + 150, 13, r); if (k < 10) scratch(g, x - 30, y + 120, x + 152, y + 34, 13, r); }
  scr("B GETS", 1230, 230, -0.03); scr("STUCK", 1490, 280, -0.03);
});

export const build = (E) => {
  overlayRaw(true);
  const T3 = E.THREE;
  // ---- sky domes (day / sunset / night) ----
  const dome = (key, stops, sun, stars, cl) => { const t = tex("sky" + key, 2048, 1024, (g, r, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h * 0.52); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); if (stars) for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.6})`; g.beginPath(); g.arc(r() * w, r() * h * 0.46, 1 + r() * 2, 0, 7); g.fill(); }
      for (const [x, y, rr, c1, c2] of sun) { g.fillStyle = c2; g.beginPath(); g.arc(x, y, rr * 1.5, 0, 7); g.fill(); g.fillStyle = c1; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
      for (let i = 0; i < 12; i++) { const x = i / 12 * w + r() * 60, y = h * (0.30 + r() * 0.15), k = 0.5 + r() * 0.7; for (const [pass, col] of [[0, cl[1]], [1, cl[0]]]) { g.fillStyle = col; for (const [dx, dy, rr] of [[-70, 8, 26], [-34, -10, 36], [8, -22, 42], [48, -6, 32], [80, 10, 22]]) { g.beginPath(); g.arc(x + dx * k, y + (dy + (pass ? -5 : 5)) * k, rr * k, 0, 7); g.fill(); } } } });
    const m = new T3.Mesh(new T3.SphereGeometry(260, 48, 32), new T3.MeshBasicMaterial({ map: t, side: T3.BackSide, fog: false, depthWrite: false })); m.material.userData.noink = true; m.userData.noInk = true; m.renderOrder = -5; E.scene.add(m); return m; };
  W.sky = { day: dome("d", [[0, "#1f9be8"], [0.6, "#6fd0fb"], [1, "#c9f2ff"]], [], false, ["#ffffff", "#cfe9f8"]), sunset: dome("s", [[0, "#5a3a9a"], [0.45, "#e8608a"], [0.8, "#ffa24e"], [1, "#ffe08a"]], [[1536, 450, 44, "#fff6c0", "rgba(255,240,170,.35)"]], false, ["#ffc9a8", "#d8688a"]), night: dome("n", [[0, "#0c1244"], [0.7, "#27378a"], [1, "#4a62b8"]], [[1600, 250, 40, "#fffbe0", "rgba(255,250,220,.16)"]], true, ["#4a5aa8", "#36448a"]) };
  // ---- sea ----
  const seaT = tex("sea", 512, 512, (g, r, w, h) => { g.fillStyle = "#19a9cf"; g.fillRect(0, 0, w, h); g.lineCap = "round"; for (let i = 0; i < 16; i++) { const x = r() * w, y = r() * h, l = 26 + r() * 40; for (const ox of [-w, 0, w]) { g.strokeStyle = i % 3 ? "#5fd6ea" : "#ffffff"; g.lineWidth = 6; g.beginPath(); g.moveTo(x + ox - l, y); g.quadraticCurveTo(x + ox - l / 2, y - 12, x + ox, y); g.quadraticCurveTo(x + ox + l / 2, y - 12, x + ox + l, y); g.stroke(); } } }, 90, 90);
  W.seaT = seaT; W.sea = E.plane(520, 520, basic(E, seaT), 0, -0.17, 0, 0, -HP); W.seaTex = seaT;
  const ringT = (key, fn) => tex(key, 1024, 1024, (g, r) => fn(g, r));
  const wob = (g, R, a, n, sd) => { g.beginPath(); for (let i = 0; i <= 120; i++) { const t = i / 120 * Math.PI * 2, k = R * (1 + a * Math.sin(t * n + sd) + a * 0.6 * Math.sin(t * (n * 2 + 1) + sd * 2)); g.lineTo(512 + Math.cos(t) * k, 512 + Math.sin(t) * k); } g.closePath(); };
  W.shal = E.plane(26, 26, basic(E, ringT("shal", (g) => { for (const [R, c] of [[500, "rgba(90,225,225,.45)"], [400, "rgba(130,240,225,.6)"], [320, "rgba(180,250,230,.8)"]]) { g.fillStyle = c; wob(g, R, 0.02, 7, R); g.fill(); } }), { transparent: true }), 0, -0.16, 0, 0, -HP);
  W.foam = E.plane(14.8, 14.8, basic(E, ringT("foam", (g) => { g.fillStyle = "#ffffff"; wob(g, 478, 0.012, 11, 1); g.fill(); }), { transparent: true }), 0, -0.15, 0, 0, -HP); W.sea.receiveShadow = W.shal.receiveShadow = W.foam.receiveShadow = false;
  // ---- sand ----
  const sandT = tex("sand", 1024, 1024, (g, r, w, h) => { g.fillStyle = "#ffdf98"; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? "rgba(214,150,70,.4)" : "rgba(255,250,220,.75)"; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 3, 1.5 + r() * 2, 0, 0, 7); g.fill(); } g.strokeStyle = "rgba(222,160,84,.4)"; g.lineWidth = 5; g.lineCap = "round"; for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * h, l = 24 + r() * 50; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 14, x + l, y); g.stroke(); } });
  const lg = new T3.LatheGeometry([[0, 0], [4.4, 0], [5.4, -0.05], [6.4, -0.16], [7.4, -0.5]].map(([x, y]) => new T3.Vector2(x, y)), 64), pa = lg.attributes.position, uv = lg.attributes.uv; for (let i = 0; i < pa.count; i++) uv.setXY(i, pa.getX(i) / 4, pa.getZ(i) / 4); lg.computeVertexNormals();
  const isl = new T3.Mesh(lg, E.mat(sandT, { side: T3.DoubleSide, noink: true })); isl.receiveShadow = true; E.scene.add(isl);
  // ---- vending machine ----
  W.m = E.group(0, 0, 0); const red = E.mat("#e3243b"), dk = E.mat("#8a1226");
  E.box(1.5, 2.42, 0.9, red, 0, 0, 0, 0, W.m); E.box(1.58, 0.1, 0.98, dk, 0, 2.42, 0, 0, W.m); E.box(1.58, 0.1, 0.98, dk, 0, -0.03, 0, 0, W.m);
  W.front = dynTex(1060, 1760); W.frontMat = new T3.MeshBasicMaterial({ map: W.front.tex, fog: false }); W.frontMat.userData.noink = true; E.plane(1.39, 2.31, W.frontMat, 0, MY(880), 0.462, 0, 0, W.m);
  W.backMat = new T3.MeshBasicMaterial({ map: backTex() }); W.backMat.userData.noink = true; E.plane(1.39, 2.31, W.backMat, 0, MY(880), -0.462, Math.PI, 0, W.m);
  const stripeT = tex("mside", 512, 900, (g, r, w, h) => { g.fillStyle = "#e3243b"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(0, 420); g.bezierCurveTo(180, 260, 330, 620, 512, 430); g.lineTo(512, 560); g.bezierCurveTo(330, 750, 180, 390, 0, 550); g.fill(); }); for (const sd of [-1, 1]) E.plane(0.88, 2.3, E.mat(stripeT), sd * 0.755, 1.2, 0, sd * HP, 0, W.m);
  E.cyl(0.03, 0.03, 0.3, E.mat("#8a93a8"), 0.35, 2.5, 0, 10, W.m); const sol = E.group(0.35, 2.84, 0, W.m); sol.rotation.x = 0.5; E.box(0.8, 0.05, 0.55, E.mat(tex("solar", 256, 180, (g, r, w, h) => { g.fillStyle = "#1d3f8a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#9fc4f0"; g.lineWidth = 6; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); } for (let i = 0; i <= 3; i++) { g.beginPath(); g.moveTo(0, i * 60); g.lineTo(w, i * 60); g.stroke(); } })), 0, 0, 0, 0, sol);
  // ---- beach clutter ----
  W.crate = E.group(0.95, 0, 1); const wd = E.mat(tex("crt", 256, 256, (g, r, w, h) => { g.fillStyle = "#c98a4a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#7a4a22"; g.lineWidth = 8; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } g.lineWidth = 10; g.strokeRect(4, 4, w - 8, h - 8); })); E.box(0.82, 0.55, 0.62, wd, 0, -0.03, 0, 0, W.crate);
  const rock = E.mat("#9aa0b4"), rk = (x, z, s) => { E.sphere(s, rock, x, 0.02, z, 1.25, 0.75, 1); E.sphere(s * 0.6, rock, x + s * 1.1, 0, z + s * 0.4, 1.2, 0.8, 1); }; rk(-3.6, -2.6, 0.5); rk(4.2, -1.2, 0.42); rk(-4.3, 2.2, 0.4); rk(3.4, 3.6, 0.36);
  const log = E.cyl(0.13, 0.16, 1.7, E.mat("#a8764a"), -2.9, 0.12, 1.2, 14); log.rotation.z = HP; log.rotation.y = 0.5; const star = (x, z, c) => { const sh = new T3.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 0.07 : 0.17; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(r, 0); } const m = new T3.Mesh(new T3.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }), E.mat(c)); m.rotation.x = -HP; m.position.set(x, 0.01, z); m.castShadow = true; E.scene.add(m); }; star(-1.5, 2.6, "#ff7a5a"); star(1.8, 2.3, "#ff9ac0"); star(2.2, -2.6, "#ff7a5a"); star(-1.4, -2.2, "#ffb03a");
  // wheel tracks of a hand cart from the machine to the water (clue: someone really does come)
  for (const x of [1.45, 1.8]) for (let i = 0; i < 15; i++) { const m = E.plane(0.1, 0.17, E.mat("#dca85e", { noink: true }), x + i * 0.14, 0.008, 0.4 + i * 0.3, 0.43, -HP); m.receiveShadow = true; }
};

// ---------------- overlay helpers ----------------
const pill = (g, text, x, y, bg = "#ffd60a", fg = "#111", size = 58, rot = 0, sc = 1) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.font = `bold ${size}px 'Archivo Black'`; const tw = g.measureText(text).width, k = Math.min(1, 920 / tw); g.scale(k, k); g.lineWidth = 12; g.strokeStyle = INK; g.fillStyle = bg; rrect(g, -tw / 2 - 34, -size * 0.85, tw + 68, size * 1.7, 24); g.stroke(); g.fill(); g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 0, 4); g.restore(); };
const popS = (t) => (t < 0 ? 0 : t < 3 ? 0.7 + 0.45 * (t / 2) : 1 + 0.15 * Math.max(0, 1 - (t - 3) / 5));
const pop = (g, text, x, y, t, bg, fg, size, rot = 0) => { if (t >= 0) pill(g, text, x, y, bg, fg, size, rot, popS(t)); };
const stamp = (g, text, x, y, t, col = "#e5322d", size = 110, rot = -0.12) => { if (t < 0) return; const s = t < 5 ? 2.2 - 1.2 * ease(t / 5) : 1; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.globalAlpha = Math.min(1, t / 3); g.font = `bold ${size}px 'Archivo Black'`; const tw = g.measureText(text).width; g.fillStyle = "#ffffff"; rrect(g, -tw / 2 - 34, -size * 0.75, tw + 68, size * 1.5, 18); g.fill(); g.strokeStyle = col; g.lineWidth = 14; g.stroke(); g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 0, 6); g.restore(); };
const choice = (g, L, text, x, y, col, t, k = 1) => { if (t < 0) return; const s = k * (t < 6 ? 0.5 + 0.5 * ease(t / 6) : 1 + 0.015 * Math.sin(t * 0.3)); g.save(); g.translate(x, y); g.scale(s, s); g.font = "bold 66px 'Archivo Black'"; const tw = g.measureText(text).width, w = tw + 230; g.fillStyle = "#fff"; g.strokeStyle = INK; g.lineWidth = 14; rrect(g, -w / 2, -80, w, 160, 80); g.stroke(); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(-w / 2 + 82, 0, 62, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "bold 82px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(L, -w / 2 + 82, 5); g.fillStyle = "#1d1d24"; g.font = "bold 66px 'Archivo Black'"; g.textAlign = "left"; g.fillText(text, -w / 2 + 166, 5); g.restore(); };
const proj = (E, x, y, z) => { E.camera.updateMatrixWorld(); const v = new E.THREE.Vector3(x, y, z).project(E.camera); return [(v.x * 0.5 + 0.5) * 1080, (0.5 - v.y * 0.5) * 1920]; };
const tag = (g, text, x, y, f, bg = "#ffd60a", size = 62) => { const b = Math.abs(Math.sin(f * 0.22)) * 14; g.save(); g.translate(x, y - b); g.fillStyle = bg; g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = "round"; g.beginPath(); g.moveTo(-34, 44); g.lineTo(34, 44); g.lineTo(0, 92); g.closePath(); g.stroke(); g.fill(); g.restore(); pill(g, text, x, y - b, bg, INK, size); };
const burst = (g, x, y, t, k = 1) => { if (t < 0 || t > 9) return; g.save(); g.translate(x, y); g.scale(k, k); g.lineJoin = "round"; for (const [R, c] of [[1, "#ffd60a"], [0.6, "#fff"]]) { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); for (let i = 0; i < 20; i++) { const r = R * (i % 2 ? 62 : 150) * Math.min(1, 0.55 + t * 0.15) * (t > 6 ? 1 - (t - 6) * 0.25 : 1), a = i * Math.PI / 10 + 0.2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); if (R === 1) g.stroke(); g.fill(); } g.restore(); };
const shineLines = (g, f, x, y, r0, r1, n = 14, col = "rgba(255,255,255,.85)") => { g.save(); g.translate(x, y); g.rotate(f * 0.02); g.strokeStyle = col; g.lineCap = "round"; g.lineWidth = 10; for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = 1 + 0.12 * Math.sin(f * 0.5 + i * 2); g.beginPath(); g.moveTo(Math.cos(a) * r0 * k, Math.sin(a) * r0 * k); g.lineTo(Math.cos(a) * r1 * k, Math.sin(a) * r1 * k); g.stroke(); } g.restore(); };
const sun = (g, f, x, y, R) => { g.save(); g.translate(x, y); g.rotate(f * 0.012); g.fillStyle = "#ffb41e"; g.strokeStyle = INK; g.lineWidth = 11; g.lineJoin = "round"; g.beginPath(); for (let i = 0; i < 28; i++) { const r = R * (i % 2 ? 1.08 : 1.42 + 0.06 * Math.sin(f * 0.4 + i)), a = i / 28 * 6.283; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.stroke(); g.fill(); g.fillStyle = "#ffe14a"; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore(); };
const bokehBeach = (g, f, dark = 0) => { const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, "#2aa4ec"); gr.addColorStop(0.46, "#b8ecff"); gr.addColorStop(0.461, "#1fb2d2"); gr.addColorStop(0.62, "#8ff0e0"); gr.addColorStop(0.621, "#ffe6a8"); gr.addColorStop(1, "#f6c878"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); };

/** view from INSIDE the machine looking out through the glass: you + crab pressed against it, the coil and the flare(s) in front */
const inside = (g, f, o) => {
  const t = o.t, sw = o.swing ?? Math.sin(f * 0.17) * 0.13;
  bokehBeach(g, f); g.save(); g.translate(540, 940); const z = 1 + t * 0.0016; g.scale(z, z); g.translate(-540, -940);
  if (o.ship !== false) { g.save(); g.translate(60 + t * 0.9, 770); g.scale(0.26, 0.26); drawShip(g); g.restore(); }
  g.save(); g.translate(-230 + (o.youX ?? 0), 520); g.scale(1.6, 1.6); drawCast(g, { who: "you", expr: o.expr, L: [225, 420], R: [590, 430], look: o.look ?? [0.5, -0.6], blink: o.blink, shake: o.shake, sweat: f }); g.restore();
  g.save(); g.translate(490, 1080); g.scale(0.62, 0.62); drawCrab(g, { expr: o.crab ?? "smug", L: [190, 250], R: [720, 240], look: [-0.5, -0.8], held: undefined }); g.restore();
  // glass: breath fog, shine
  g.fillStyle = "rgba(255,255,255,.28)"; g.beginPath(); g.ellipse(470, 1190, 170, 90, 0, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.2)"; for (const [x, w] of [[120, 130], [330, 50], [800, 160]]) { g.beginPath(); g.moveTo(x, 1500); g.lineTo(x + 420, 300); g.lineTo(x + 420 + w, 300); g.lineTo(x + w, 1500); g.fill(); }
  g.restore();
  // machine frame seen from inside
  g.fillStyle = "#26335e"; g.strokeStyle = INK; g.lineWidth = 16; g.fillRect(0, 0, 1080, 250); g.beginPath(); g.moveTo(0, 250); g.lineTo(1080, 250); g.stroke(); g.fillRect(0, 1480, 1080, 440); g.beginPath(); g.moveTo(0, 1480); g.lineTo(1080, 1480); g.stroke(); for (const x of [-10, 1020]) { g.fillStyle = "#1d2850"; g.fillRect(x, 0, 70, 1920); g.beginPath(); g.moveTo(x ? x : 60, 250); g.lineTo(x ? x : 60, 1480); g.stroke(); }
  g.fillStyle = "#fff6c0"; rrect(g, 120, 196, 840, 34, 17); g.fill(); g.lineWidth = 8; g.stroke();
  // coil rings coming towards us, flare on the last one
  const ring = (x, y, r, front) => { g.lineCap = "round"; for (const [lw, c] of [[34, INK], [17, "#e6edf8"]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.ellipse(x, y, r, r * 0.92, 0, front ? 0.35 : Math.PI, front ? Math.PI - 0.35 : Math.PI * 2 + 0.35); g.stroke(); if (!front) { g.beginPath(); g.ellipse(x, y, r, r * 0.92, 0, Math.PI - 0.4, Math.PI * 2 + 0.4); g.stroke(); } } };
  const cx = o.cx ?? 700, cy = 400; for (let i = 3; i >= 0; i--) ring(cx + i * 34, cy - i * 22, 150 - i * 10, false);
  g.save(); g.beginPath(); g.rect(60, 0, 960, 1472); g.clip(); for (const F of o.flares ?? [{ x: cx, y: cy + 92, rot: sw }]) drawFlare(g, F.x, F.y, 2.15, F.rot, -1, F.cord !== false); g.restore();
  ring(cx, cy, 150, true);
};

// ---------------- lights ----------------
const DAY = { bg: "#c4f0ff", fog: [60, 330], sky: "#ffffff", ground: "#ffe0a8", hemi: 1.15, amb: 0.36, ambCol: "#fffdf4", sun: { color: "#fff4d0", i: 1.5, dir: [0.75, 1.5, 0.95], at: [0, 0, 0.6], size: 7 }, tint: "#ffffff" };
const DAYB = { ...DAY, sun: { ...DAY.sun, dir: [0.6, 1.5, -1.0], at: [0, 0, -0.8] } };
const SUNSET = { ...DAY, bg: "#ffd890", sky: "#ffd0b0", ground: "#c87a6a", hemi: 1.0, amb: 0.3, ambCol: "#ffd8c0", sun: { color: "#ffb060", i: 1.6, dir: [-0.9, 0.9, 0.7], at: [0, 0, 0.6], size: 8 }, tint: "#ffe4cc" };
const NIGHT = { ...DAY, bg: "#4a62b8", sky: "#9ab0ff", ground: "#4a5590", hemi: 0.75, amb: 0.3, ambCol: "#a8b8ff", sun: { color: "#c8d6ff", i: 0.7, dir: [0.6, 1.4, 0.7], at: [0, 0, 0.6], size: 7 }, points: [{ color: "#ffe6a0", i: 9, pos: [0, 1.6, 1.7], dist: 6 }], tint: "#c6d0ff" };

const coldA = { pos: [-0.04, 1.32, 6.75], look: [-0.04, 1.22, 0.9], fov: 45 }, coldB = { pos: [-0.04, 1.3, 6.45], look: [-0.04, 1.22, 0.9], fov: 45 };
export const frame = (E, rf) => {
  const f = toStory(rf);
  const s = shotAt(f), id = s.id; let cam, light = DAY, dof = { cInf: 2.4, focus: 5 }, grade = { sat: 1.12, vig: 0.2 }, flash = 0;
  if (id === "cold") cam = mv(f, s, coldA, coldB);
  else if (id === "coin") { cam = mv(f, s, { pos: [-0.08, 1.3, 6.3], look: [-0.08, 1.18, 1] }, { pos: [-0.08, 1.28, 6.0], look: [-0.08, 1.16, 1] }); dof = { cInf: 4, focus: 3.5 }; }
  else if (id === "wide") { cam = mv(f, s, { pos: [2.2, 5.2, 18], look: [0, 1.6, 0], fov: 50 }, { pos: [0.6, 2.8, 11], look: [0, 1.6, 0], fov: 50 }, smooth); dof = { cInf: 0 }; }
  else if (id === "works") cam = mv(f, s, { pos: [-0.75, 0.75, 4.9], look: [-0.12, 1.42, 0.2], fov: 48 }, { pos: [-0.6, 0.8, 4.3], look: [-0.12, 1.42, 0.2], fov: 48 });
  else if (id === "slotA") { cam = mv(f, s, { pos: [MX(280), 1.02, 4.5], look: [MX(280) * 0.85, 1.02, 0.46] }, { pos: [MX(280), 0.98, 3.72], look: [MX(280), 0.98, 0.46] }, smooth); dof = { cInf: 0 }; }
  else if (id === "slotB") { cam = mv(f, s, { pos: [MX(780), 1.02, 4.5], look: [MX(780) * 0.85, 1.02, 0.46] }, { pos: [MX(780), 0.98, 3.72], look: [MX(780), 0.98, 0.46] }, smooth); dof = { cInf: 0 }; }
  else if (id === "dry") { cam = mv(f, s, { pos: [0, 1.25, 4.9], look: [0.05, 1.12, 1.2] }, { pos: [0, 1.3, 4.2], look: [0.05, 1.18, 1.2] }); dof = { cInf: 3.5, focus: 3.4 }; }
  else if (id === "ship") { cam = mv(f, s, { pos: [0.1, 1.2, 1.4], look: [0.5, 2.1, -5.5], fov: 50 }, { pos: [0.1, 1.2, 0.9], look: [0.5, 2.1, -5.5], fov: 50 }); dof = { cInf: 0 }; }
  else if (id === "easy") { cam = mv(f, s, { pos: [-0.12, 1.25, 5.0], look: [-0.12, 1.1, 0.8] }, { pos: [-0.12, 1.2, 4.6], look: [-0.12, 1.06, 0.8] }); dof = { cInf: 2, focus: 3.6 }; }
  else if (id === "freeze") cam = mv(f, { a: 313, b: 323 }, { pos: [-0.12, 1.2, 4.6], look: [-0.12, 1.06, 0.8] }, { pos: [0.36, 0.5, 2.6], look: [MX(760), MY(1520), 0.46] }, smooth);
  else if (id === "sticker") { cam = mv(f, s, { pos: [MX(838) - 0.05, MY(1500), 2.7], look: [MX(838) - 0.05, MY(1500), 0.46] }, { pos: [MX(838), MY(1550), 1.5], look: [MX(838), MY(1550), 0.46] }, ease); dof = { cInf: 0 }; }
  else if (id === "tomorrow") cam = mv(f, s, { pos: [0, 1.1, 4.9], look: [0, 1.5, 1] }, { pos: [0, 1.1, 4.5], look: [0, 1.5, 1] });
  else if (id === "wait") { cam = mv(f, s, { pos: [0.42, 1.3, 8.9], look: [0.42, 1.35, 0], fov: 44 }, { pos: [0.42, 1.3, 8.2], look: [0.42, 1.35, 0], fov: 44 }); dof = { cInf: 0 }; }
  else if (id === "back") { cam = mv(f, s, { pos: [-2.4, 1.4, -6.2], look: [0.2, 1.25, -0.4] }, { pos: [0.1, 1.4, -5.9], look: [0.22, 1.3, -0.4] }, ease); light = DAYB; dof = { cInf: 2, focus: 5 }; }
  else if (id === "tally") { cam = mv(f, s, { pos: [0.0, 1.8, -4.1], look: [0, 1.7, -0.46] }, { pos: [0.0, 1.76, -3.55], look: [0, 1.66, -0.46] }); light = DAYB; dof = { cInf: 0 }; }
  else if (id === "stop") { cam = mv(f, s, { pos: [0.26, 1.4, -5.9], look: [0.24, 1.28, -0.8] }, { pos: [0.24, 1.4, -5.3], look: [0.22, 1.3, -0.8] }); light = DAYB; dof = { cInf: 2, focus: 3.4 }; }
  else if (id === "under") { cam = mv(f, s, { pos: [0.02, 1.5, -3.9], look: [0, 1.28, -0.46] }, { pos: [0, 0.95, -3.35], look: [0, 0.86, -0.46] }, smooth); light = DAYB; dof = { cInf: 0 }; }
  else if (id === "stuck") { cam = mv(f, s, { pos: [0.4, 1.3, -6.0], look: [0.36, 1.2, -0.8] }, { pos: [0.4, 1.3, -5.6], look: [0.36, 1.2, -0.8] }); light = DAYB; dof = { cInf: 2, focus: 3.4 }; }
  else if (id === "rescued") { cam = mv(f, s, { pos: [0.2, 1.2, 0.2], look: [0.35, 1.35, -7], fov: 46 }, { pos: [0.5, 1.2, -0.3], look: [0.6, 1.35, -7], fov: 46 }); light = SUNSET; dof = { cInf: 0 }; }
  else if (id === "bones") { cam = mv(f, s, { pos: [0.5, 1.0, 6.5], look: [0.6, 1.15, 0.5] }, { pos: [0.68, 0.95, 5.6], look: [0.66, 1.05, 0.5] }); light = NIGHT; dof = { cInf: 1.5, focus: 4 }; grade = { sat: 1.1, vig: 0.3 }; }
  else if (["hang", "jams"].includes(id) || (id === "drops" && f < 719)) { cam = coldA; dof = { cInf: 0 }; }
  else if (id === "drops") cam = mv(f, { a: 719, b: 735 }, { pos: [0.42, 1.2, 5.1], look: [0.42, 1.4, 1] }, { pos: [0.42, 1.2, 4.8], look: [0.42, 1.4, 1] });
  else if (id === "leaving") { cam = mv(f, s, { pos: [0, 1.25, 1.2], look: [0.1, 1.95, -5.5], fov: 50 }, { pos: [0, 1.25, 0.6], look: [0.1, 1.95, -5.5], fov: 50 }); dof = { cInf: 0 }; }
  else if (id === "optA") { cam = mv(f, s, { pos: [-0.3, 1.15, 5.0], look: [-0.25, 1.3, 0.5] }, { pos: [-0.35, 1.15, 4.5], look: [-0.3, 1.3, 0.5] }); light = SUNSET; dof = { cInf: 2, focus: 4 }; }
  else if (id === "optB") { cam = mv(f, s, { pos: [-0.05, 1.15, 5.8], look: [-0.05, 1.3, 0.5] }, { pos: [0, 1.1, 5.0], look: [0, 1.2, 0.5] }); dof = { cInf: 2, focus: 4 }; }
  else if (id === "comment") cam = mv(f, s, { pos: [0, 1.3, 6.0], look: [0.02, 1.5, 0.9] }, { pos: [0, 1.3, 5.6], look: [0.02, 1.5, 0.9] });
  else if (id === "snatch") cam = mv(f, s, { pos: [0.0, 1.1, 6.2], look: [0.0, 0.82, 0.9] }, { pos: [0.0, 1.05, 5.8], look: [0.0, 0.8, 0.9] });
  else cam = mv(f, s, { pos: [-0.04, 1.2, 6.4], look: [-0.04, 1.0, 0.9] }, coldA, smooth);
  if (["rescued", "bones", "wait", "optA"].includes(id) || f >= 610 && f < 616 || f >= 867 && f < 873) flash = f - s.a < 6 ? 0.55 * (1 - (f - s.a) / 6) : 0;
  const kk = kick(f, KICKS); if (kk) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; cam.pos[1] += kk * 0.02; cam.look[1] += kk * 0.02; cam.roll = (cam.roll ?? 0) + kk * 0.014; }
  return { cam, light, dof, grade, flash, shot: id };
};

/** world point -> canvas px of a cast / crab card (yaw 0, or PI when back = -1) */
const unrot = (wx, wy, o, y0) => { const a = -(o.rz ?? 0), dx = wx - o.x, dy = wy - y0; return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)]; };
const toYou = (wx, wy, o) => { const [dx, dy] = unrot(wx, wy, o, o.y ?? -0.06); return [400 + dx * (o.back ? -1 : 1) / o.h * 1000, 1000 - dy / o.h * 1000]; };
const toCrab = (wx, wy, o) => { const [dx, dy] = unrot(wx, wy, o, o.y ?? -0.04); return [450 + dx / o.h * 640, 640 - dy / o.h * 640]; };
const coinCard = (E, x, y, z, r, rz = 0) => E.card({ key: "coin1", cw: 240, ch: 240, scale: 1.4, h: r * 2, x, y: y - r, z, yaw: 0, rz, shadow: false, draw: (g) => drawCoin(g, 120, 120, 100) });

export const place = (E, rf, st) => {
  const f = toStory(rf);
  const s = shotAt(f), id = s.id, ts = f - s.a, O = E.overlay, bl = (sd) => blinkAt(f, sd), back = BACK.includes(id);
  const env = st.light === NIGHT ? "night" : st.light === SUNSET ? "sunset" : "day"; for (const k in W.sky) W.sky[k].visible = k === env; W.sky[env].rotation.y = f * 0.0004 + (env === "sunset" ? 0.12 : env === "night" ? 0.1 : 0);
  W.sea.material.color.set(env === "day" ? "#ffffff" : env === "sunset" ? "#ffa88a" : "#4a5cc0"); W.shal.material.color.set(env === "day" ? "#ffffff" : env === "sunset" ? "#ffc8a0" : "#6a80d8"); W.foam.material.color.set(env === "night" ? "#a8b8f8" : "#ffffff");
  W.seaTex.offset.set(Math.sin(f * 0.02) * 0.03, f * 0.0016); const fs = 1 + 0.018 * Math.sin(f * 0.07); W.foam.scale.set(fs, fs, 1);
  W.frontMat.color.set(env === "night" ? "#fff4d8" : env === "sunset" ? "#ffe6cc" : "#ffffff"); W.backMat.color.set("#f4f8ff");
  const on = !(id === "wide" && f < 62) , hl = id === "slotA" || id === "optA" ? "A" : id === "slotB" || id === "optB" || id === "easy" ? "B" : id === "works" || id === "comment" || id === "snatch" ? "AB" : "", sw = Math.round(Math.sin(f * 0.17) * 8) / 100, press = id === "optB" && f > 915 ? "" : "";
  W.front.set([on, hl, sw, (f >> 3) % 2, press].join(), (g, w, h) => drawFront(g, w, h, { on, hl, swing: sw, blink: (f >> 3) % 2, press }));
  const sea = ["ship", "leaving", "rescued"].includes(id); W.m.visible = !sea; W.m.position.x = id === "works" && ts < 10 ? Math.sin(f * 2.4) * 0.015 : id === "jams" ? 0 : 0;
  W.crate.visible = !["slotA", "slotB", "wait", "bones", "rescued", "ship", "leaving", "easy", "freeze", "sticker"].includes(id) && !back; const tug = ["cold", "coin", "loop", "snatch", "comment"].includes(id); W.crate.position.set(tug || id === "wide" ? 0.74 : 1.28, 0, tug ? 0.96 : 0.7); const wo = ["cold", "coin", "loop"].includes(id); W.crate.scale.setScalar(wo ? 0.8 : 1); if (wo) W.crate.position.x = 0.8;
  // palms / gull / far ship
  const ps = Math.sin(f * 0.05) * 0.015;
  if (!back) { palm({ x: -2.5, z: -2.6, h: 5.6, rz: ps, yaw: 0 }); palm({ x: 2.9, z: -3.2, h: 4.9, rz: -ps, yaw: 0, flip: true }); } else { palm({ x: 2.6, z: 2.6, h: 5.4, rz: ps, yaw: Math.PI }); palm({ x: -2.8, z: 3.0, h: 4.8, rz: -ps, yaw: Math.PI, flip: true }); }
  if (!["bones", "rescued", "ship", "leaving"].includes(id)) gull({ x: -0.42, y: 2.5, z: back ? -0.1 : 0.1, look: (f >> 4) % 2 ? 1 : -1, squawk: (f % 70) < 9, yaw: back ? Math.PI : 0, h: 0.46 });
  if (env === "day" && !back && !["ship", "leaving", "wait"].includes(id)) shipCard(f >= 867 && f < 1013 ? { x: 14 + (f - 867) * 0.01, y: -0.7, z: -68, h: 3.0 } : { x: 11.5 + (f % 900) * 0.003, y: -1.5, z: -68, h: 8.2 });

  // ---------- acting ----------
  const you = (o) => { const p = { x: -0.72, z: 1, h: 1.9, y: -0.06, yaw: back ? Math.PI : 0, blink: bl(3), back, ...o }; if (p.Lw) p.L = toYou(...p.Lw, p); if (p.Rw) p.R = toYou(...p.Rw, p); cast({ who: "you", ...p }); return p; };
  const cr = (o) => { const p = { x: 0.8, y: 0.49, z: 0.98, h: 0.82, yaw: back ? Math.PI : 0, ...o }; if (p.Lw) p.L = toCrab(...p.Lw, p); if (p.Rw) p.R = toCrab(...p.Rw, p); crab(p); return p; };
  /** hard yanks: pull = -1 (towards you) .. 1 (towards the crab); phase runs into frame 0 at the loop */
  const tugOfWar = () => { const g = id === "loop" ? f - STOT : f, a = g * 0.4 + 0.2, pull = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.6, cx = 0.04 + pull * 0.15, cy = 0.97 + Math.abs(pull) * 0.04;
    you({ x: -0.74 + pull * 0.12, expr: pull > 0 ? "shock" : "strain", look: [1, 0.5], L: [250 - pull * 30, 500 - pull * 60], Rw: [cx - 0.17, cy], rz: -pull * 0.11, sweat: f }); cr({ x: 0.78 + pull * 0.07, y: 0.38, h: 0.78, rz: -pull * 0.1, expr: pull > 0 ? "stern" : "shock", look: [-1, 0.2], Lw: [cx + 0.33, cy - 0.02], R: [790, 220], clawRot: [Math.PI, -0.9], open: 0.1 }); coinCard(E, cx, cy, 1.06, 0.205, -pull * 0.3); return [cx, cy]; };
  if (id === "cold" || id === "coin" || id === "loop") { const [cx, cy] = tugOfWar(); if (id === "coin" || f < 10) { const [x, y] = proj(E, cx, cy, 1.06); shineLines(O, f, x, y, 115, 175, 12, "rgba(255,255,255,.95)"); } }
  if (id === "wide") { you({ x: -1.25, z: 1.2, expr: "shock", pose: "up", look: [1, -0.3] }); cr({ x: 1.45, y: -0.03, z: 1.5, expr: "shock", look: [-1, -0.5] }); W.crate.position.set(3.0, 0, 1.4); }
  if (id === "works") { W.crate.visible = false; }
  if (id === "dry") { you({ x: -0.3, z: 1.3, expr: "dry", pose: ts < 26 ? "cheeks" : "shrug", sway: Math.sin(f * 0.22), rz: Math.sin(f * 0.09) * 0.07, sweat: f }); W.crate.position.set(0.72, 0, 0.75); cr({ x: 0.7, z: 0.8, h: 0.78, expr: (f % 34) < 20 ? "happy" : "smug", held: "coco", R: [640, 330], L: [200, 230], look: [-1, 0] }); }
  if (id === "ship") { shipCard({ x: 8.5 - ts * 0.03, y: -1.4, z: -62, h: 10.5 }); const j = Math.abs(Math.sin(f * 0.3)) * 0.32; you({ x: -0.12, z: -3.4, y: -0.06 + j, expr: "cheer", pose: (f >> 2) % 2 ? ["up", "up2"] : ["up2", "up"], legs: j > 0.12 ? "jump" : "stand" }); }
  if (id === "easy") { you({ x: -0.42, z: 1.0, expr: "smug", look: [1, 0.4], pose: ["hips", "ring"], Rw: [lerp(0.02, 0.2, smooth(ts / 20)), 1.02], held: "coin" });}
  if (id === "freeze" && f < 319) you({ x: -0.42, z: 1.0, expr: "shock", look: [1, 1], pose: ["hips", "ring"], Rw: [0.2, 1.02], held: "coin" });
  if (id === "tomorrow") { you({ x: -0.35, z: 1.1, y: -0.06 + Math.abs(Math.sin(f * 0.32)) * 0.14, expr: "cheer", pose: (f >> 2) % 2 ? "up" : "up2" }); cr({ x: 0.6, y: 0.49, z: 0.9, h: 0.72, expr: "happy", L: [190, 190 + 40 * Math.sin(f * 0.6)], R: [710, 190 - 40 * Math.sin(f * 0.6)] }); W.crate.position.set(0.62, 0, 0.85); }
  if (id === "wait") { // daydream: the refill guy rolls a full cart up the beach
    boatCard({ x: 3.4, y: -0.35 + Math.sin(f * 0.12) * 0.03, z: -6.6, h: 1.5, yaw: 0 }); you({ x: -0.55, z: 1.2, expr: "cheer", pose: ["hips", "up2"], held: "bottle", level: 1 - ts / 60, heldRot: -0.2 });
    const rx = lerp(1.5, 0.92, ease(ts / 30)); E.card({ key: "cart", cw: 500, ch: 800, scale: 1, h: 1.35, x: rx - 0.2, y: -0.03, z: 1.45, yaw: 0, draw: (g) => { g.strokeStyle = INK; g.lineJoin = "round"; g.lineWidth = 13; for (let i = 0; i < 3; i++) { g.fillStyle = ["#2f8bff", "#ffb41e", "#2f8bff"][i]; g.beginPath(); g.rect(80, 500 - i * 170, 300, 165); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.font = "bold 74px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(["WATER", "SNACKS", "WATER"][i], 230, 586 - i * 170, 260); } g.fillStyle = "#8a93a8"; g.beginPath(); g.rect(50, 668, 350, 28); g.fill(); g.stroke(); g.fillStyle = "#2b2b38"; for (const x of [110, 350]) { g.beginPath(); g.arc(x, 738, 50, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#c8d0de"; g.beginPath(); g.arc(x, 738, 18, 0, 7); g.fill(); g.fillStyle = "#2b2b38"; } } });
    cast({ who: "refill", x: rx + 0.28, z: 1.3, h: 1.9, expr: "cheer", pose: ["ring", "wave"], R: [670, 190 + Math.sin(f * 0.5) * 40], legs: ts < 30 ? "walk" : "stand", phase: f * 0.06, yaw: 0 }); }
  if (id === "back") { you({ x: 0.84, z: -1.1, expr: ts < 22 ? "think" : "shock", look: [1, -0.3], pose: ts < 22 ? ["hips", "chin"] : ["cheeks", "cheeks"] }); }
  if (back && (id !== "under" && id !== "stuck" || f < 622)) { const k = f < 611 ? 0 : (f - 611) / 11; leafCover(E, k); }
  if (id === "stop") you({ x: 0.76, z: -1.15, expr: "worry", look: [1, -0.4], L: undefined, pose: ["hips", "up2"], Rw: [0.2, 1.5] });
  if (id === "stuck") you({ x: 0.98, z: -1.15, expr: "shock", pose: "cheeks", look: [1, 0.3], shake: f * 0.5 });
  if (id === "rescued") { const bx = lerp(0.36, 0.66, ts / 27), by = -0.4 + Math.sin(f * 0.14) * 0.05, bz = -7.2 - ts * 0.03; cast({ who: "old", x: bx - 0.55, y: by + 0.28, z: bz - 0.1, h: 2.2, expr: "cheer", pose: ["up2", "up"], R: [640, 170 + Math.sin(f * 0.5) * 50], sway: Math.sin(f * 0.2), yaw: 0 }); cast({ who: "refill", x: bx + 0.75, y: by + 0.32, z: bz - 0.1, h: 2.1, expr: "neutral", pose: "ring", yaw: 0 }); boatCard({ x: bx, y: by, z: bz, h: 1.6 }); }
  if (id === "bones") { bonesCard({ x: 0.98, z: 1.0, h: 1.65, yaw: 0, jaw: Math.abs(Math.sin(f * 0.2)) * 0.4 }); cr({ x: 0.06, y: -0.04, z: 1.7, h: 0.5, expr: "shock", look: [1, 0], walk: undefined }); }
  if (id === "drops" && f >= 719) { you({ x: 0.5, z: 1.2, y: -0.06 + Math.abs(Math.sin(f * 0.3)) * 0.12, expr: "cheer", pose: ["up2", "up"], R: [610, 330], held: "flare", flame: f }); W.crate.visible = false; }
  if (id === "leaving") { const t = ts / 39; shipCard({ x: lerp(2, 11, t), y: -1.2, z: -62, h: lerp(8.5, 4.6, t) }); you({ x: -0.32, z: -3.2, expr: ts < 14 ? "shock" : "sad", pose: ts < 14 ? "cheeks" : "shrug", look: [0.5, 0], sweat: f }); cr({ x: 0.78, y: -0.04, z: -4.0, h: 0.54, expr: "smug", R: [760, 160 + Math.sin(f * 0.6) * 40] }); }
  if (id === "optA") { you({ x: -0.62, z: 1.05, expr: f < 846 ? "cheer" : "worry", look: [-1, 0], pose: ["hips", "chest"], R: [500, 560], held: "bottle" }); cr({ x: 1.28, z: 0.72, h: 0.64, expr: "smug" }); if (f > 838) W.crate.position.y = 0; }
  if (id === "optB") { you({ x: -0.5, z: 1.0, expr: ts < 34 ? "strain" : "worry", look: [0.8, 0.5], pose: ["cheeks", "ring"], Rw: [lerp(0.15, MX(800), smooth((f - 890) / 34)), lerp(0.95, MY(1262), smooth((f - 890) / 34))], shake: f * 0.5, sweat: f, held: undefined }); W.crate.visible = false; }
  if (id === "comment") { you({ x: -0.56, expr: "think", look: [(f >> 4) % 2 ? 0.8 : -0.8, -0.6], pose: ["shrug", "shrug"], R: [640, 470], held: "coin" }); cr({ x: 0.72, expr: "smug", look: [-1, -0.2], L: [200, 260] }); }
  if (id === "snatch") { const k = f - 975, got = k >= 0; you({ x: -0.56, expr: got ? "shock" : "think", look: [1, got ? 0.4 : -0.2], pose: got ? "cheeks" : "shrug", ...(got ? {} : { R: [640, 470], held: "coin" }) }); cr({ x: lerp(0.72, 0.68, ease(k / 8)), expr: got ? "happy" : "smug", look: [-1, 0], ...(got ? { L: [250, 150 + Math.sin(f * 0.45) * 22], clawRot: [-1.9, -0.8], held: "coinL", R: [730, 250] } : { Lw: [lerp(0.4, -0.05, ease(ts / 8)), lerp(0.95, 1.05, ease(ts / 8))], clawRot: [Math.PI, -0.8], R: [710, 260] }) }); }

  // ---------- overlays ----------
  if (id === "cold") pop(O, "1 COIN. WATER OR FLARE?", 540, 190, f + 6, "#ffd60a", INK, 60, -0.02);
  if (id === "coin") pop(O, "1 COIN. WATER OR FLARE?", 540, 190, f + 6, "#ffd60a", INK, 60, -0.02);
  if (id === "wide") { const [x, y] = proj(E, 0, 3.1, 0); if (f > 66) pop(O, "…WHAT?!", 540, Math.max(300, y - 150), f - 66, "#fff", "#e3243b", 96, -0.05); }
  if (id === "works") { pop(O, "DING!", 800, 330, ts - 2, "#ffd60a", INK, 92, 0.1); }
  if (id === "slotA") choice(O, "A", "WATER", 540, 125, "#2f8bff", ts);
  if (id === "slotB") choice(O, "B", "FLARE", 540, 125, "#ff7a1e", ts);
  if (id === "dry") { sun(O, f, 880, 210, 120); pop(O, "2 DAYS, NO WATER", 440, 420, ts - 6, "#e3243b", "#fff", 62, -0.03); }
  if (id === "ship") { const [x, y] = proj(E, 8.5 - ts * 0.03, 9.5, -62); tag(O, "A SHIP!", Math.min(800, Math.max(300, x)), y - 90, f, "#ffd60a", 84); }
  if (id === "easy") pop(O, "EASY.", 540, 260, ts - 2, "#b6e02c", INK, 110, -0.04);
  if (id === "freeze" && f >= 305 && f < 324) pop(O, "WAIT…", 540, 260, f - 305, "#e3243b", "#fff", 120, 0.04);
  if (id === "tomorrow") calendar(O, ts);
  if (id === "wait") { const v = O.createRadialGradient(540, 900, 520, 540, 900, 1050); v.addColorStop(0, "rgba(255,255,255,0)"); v.addColorStop(0.7, "rgba(255,255,255,.75)"); v.addColorStop(1, "#fff"); O.fillStyle = v; O.fillRect(0, 0, 1080, 1920); pop(O, "TOMORROW?", 540, 250, ts - 3, "#2f66e0", "#fff", 92, -0.03); }
  if (id === "back" && ts > 16) pop(O, "SOMEONE WAITED HERE", 540, 260, ts - 16, "#e3243b", "#fff", 66, -0.02);
  if (id === "tally") { const n = Math.min(52, Math.round(52 * ease((ts - 1) / 24))); pill(O, `${n} MONDAYS`, 540, 160, "#ffd60a", INK, 104, -0.02, n < 52 ? 1 : popS(ts - 22)); }
  if (id === "stop") pop(O, "…THEN NOTHING", 540, 250, ts - 6, "#1d1d2a", "#fff", 84, -0.02);
  if (id === "rescued") pop(O, "RESCUED?", 540, 260, ts - 3, "#2fae5a", "#fff", 112, -0.04);
  if (id === "bones") pop(O, "…OR NOT", 540, 280, ts - 3, "#e3243b", "#fff", 120, 0.04);
  if (id === "stuck") pop(O, "NOT THE FLARE!", 540, 250, ts - 2, "#e3243b", "#fff", 86, -0.03);
  if (id === "hang") { inside(O, f, { t: ts, expr: "shock", blink: 0, crab: "shock" }); pop(O, "HANGING BY A LOOP", 540, 120, ts - 6, "#ffd60a", INK, 62, -0.01); }
  if (id === "drops" && f < 719) { const t = f - 703, cx = 700, y = t < 0 ? 492 : 492 + t * t * 9; inside(O, f, { t: ts + 40, expr: f < 712 ? "shock" : "cheer", crab: "shock", look: [0.5, t < 6 ? -0.4 : 0.6], flares: [{ x: cx, y, rot: t < 0 ? 0 : t * 0.04 }] }); pop(O, "CLUNK!", 560, 1180, f - 713, "#ffd60a", INK, 130, -0.08); }
  if (id === "drops" && f >= 719) pop(O, "SAVED!", 540, 250, f - 720, "#2fae5a", "#fff", 120, -0.05);
  if (id === "jams") { const t = f - 735, k = ease(t / 14), sh = t > 16 ? Math.sin(f * 2.2) * 7 * Math.max(0.25, 1 - (t - 16) / 20) : 0; inside(O, f, { t: ts + 60, expr: t < 15 ? "worry" : "strain", shake: f * 0.6, crab: t < 17 ? "smug" : "happy", cx: 700 + sh, flares: [{ x: 700 + sh, y: 492, rot: lerp(0, 1.36, k) }] }); stamp(O, "JAMMED!", 540, 1240, t - 16, "#e3243b", 158, -0.08); burst(O, 110, 640, t - 14, 1.3); }
  if (id === "leaving") pop(O, "BYE BYE…", 540, 300, ts - 4, "#22336e", "#fff", 100, -0.04);
  if (id === "optA") { choice(O, "A", "TRUST MONDAY", 540, 215, "#2f8bff", ts); }
  if (id === "optB") { choice(O, "B", "TRUST THE MACHINE", 540, 215, "#ff7a1e", ts, 0.95); }
  if (id === "comment" || id === "snatch") { const t = id === "snatch" ? 60 : 30 + ts; choice(O, "A", "WATER", 285, 170, "#2f8bff", t, 0.86); choice(O, "B", "FLARE", 795, 170, "#ff7a1e", t + 9, 0.86); }
  if (id === "loop") pop(O, "1 COIN. WATER OR FLARE?", 540, 190, ts, "#ffd60a", INK, 60, -0.02);
  const tt = rf / 30, lastP = PH.phrases.filter((p) => p.start <= tt + 0.03).pop(), next = PH.phrases[PH.phrases.indexOf(lastP) + 1];
  const stale = lastP && tt > lastP.end && next && SH.some((q) => q.a === f || (f - q.a >= 0 && f - q.a < 3)) ; const cap = !lastP || stale ? null : captionsAt(ONE[PH.phrases.indexOf(lastP)], tt), subOn = f >= SUBF;
  if (cap) drawCaption(O, cap, subOn ? 1440 : 1645);
  if (subOn) subscribeBar(O, f - SUBF, CLICK - SUBF, 1650);
};
/** fan of palm fronds leaning on the back plate: hides the second message until it slides off */
const leafCover = (E, k) => E.card({ key: "leafD", cw: 1100, ch: 760, scale: 1, h: 1.5, x: 0.0 - k * 1.3, y: -0.06 - k * 0.5, z: -0.66, yaw: Math.PI, rz: k * 1.1, draw: (g) => { const N = [[-1.32, 500], [1.32, 500], [-0.98, 600], [0.98, 600], [-0.62, 640], [0.62, 640], [-0.28, 660], [0.28, 660], [0, 600]]; N.forEach(([a, L], i) => { g.save(); g.translate(550, 735); g.rotate(a); const w = 118, up = [], dn = []; for (let q = 0; q <= 14; q++) { const t = q / 14, hw = w * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.14)) ** 0.8; up.push([-hw, -L * t]); dn.push([hw, -L * t]); if (q < 14) { up.push([-hw * 0.72, -L * (t + 0.045)]); dn.push([hw * 0.72, -L * (t + 0.045)]); } } g.beginPath(); [...up, ...dn.reverse()].forEach(([x, y], n) => n ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = ["#2f9a48", "#2f9a48", "#3aa84e", "#3aa84e", "#46b854", "#46b854", "#55c65c", "#55c65c", "#6bd66a"][i]; g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); g.lineWidth = 7; g.strokeStyle = "#1f6a34"; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L * 0.94); g.stroke(); g.restore(); }); } });
const calendar = (g, t) => { const s = t < 5 ? 0.7 + 0.35 * ease(t / 5) : 1 + t * 0.001; g.save(); g.translate(540, 410); g.rotate(-0.03); g.scale(s, s); const page = (d, n, col) => { g.fillStyle = "#fffdf4"; g.strokeStyle = INK; g.lineWidth = 14; rrect(g, -270, -250, 540, 500, 26); g.fill(); g.stroke(); g.save(); rrect(g, -263, -243, 526, 486, 20); g.clip(); g.fillStyle = col; g.fillRect(-270, -250, 540, 170); g.restore(); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, d, 0, -158, 470, 108); g.fillStyle = INK; g.font = "bold 250px 'Archivo Black'"; g.fillText(n, 0, 90); };
  page("MONDAY", "14", "#e3243b"); const k = lin((t - 7) / 9); if (k < 1) { g.save(); g.translate(0, -250); g.transform(1, 0, -k * 0.5, Math.cos(k * 2.4), k * 120, 0); g.translate(0, 250); g.globalAlpha = k > 0.75 ? (1 - k) * 4 : 1; page("SUNDAY", "13", "#2f66e0"); g.restore(); } for (const x of [-150, 150]) { g.fillStyle = "#8a93a8"; g.strokeStyle = INK; g.lineWidth = 9; rrect(g, x - 16, -292, 32, 78, 14); g.fill(); g.stroke(); } g.restore(); };
