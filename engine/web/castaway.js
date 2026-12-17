// Desert-island cast: big-silhouette 2D characters on cards.
// cast({who: "you"|"old"|"refill", expr, pose | L/R hand px, legs, held, look:[x,y], blink, x,y,z,h,yaw...})  canvas 800 x 1000, soles at y = 965
// crab({expr, L, R (claw px), held, look, walk, x,y,z,h...})  canvas 900 x 640, ground at y = 600 ; bonesCard (beach skeleton) ; gull ; palm ; shipCard ; boatCard
import { INK, mix } from "./toon.js";
import { card } from "./engine.js";
import { limb, mkPen } from "./mascots.js";
const TAU = Math.PI * 2, q = (v, n) => Math.round((v ?? 0) * n) / n;
const path = (g, fn, fill, lw = 11, stroke = INK) => { g.beginPath(); fn(g); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.lineJoin = g.lineCap = "round"; g.stroke(); } };
const ell = (g, x, y, rx, ry, fill, lw = 11, rot = 0) => path(g, (g) => g.ellipse(x, y, rx, ry, rot, 0, TAU), fill, lw);
const line = (g, pts, lw, col = INK) => path(g, (g) => pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)), null, lw, col);

// ---------------- props drawn in 2D ----------------
export const drawCoin = (g, x, y, r, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); ell(g, 0, 0, r, r, "#f0a81c", r * 0.16); ell(g, 0, 0, r * 0.74, r * 0.74, "#ffd84a", r * 0.07); g.fillStyle = "#a8640a"; g.font = `bold ${r * 1.15}px 'Archivo Black'`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("1", 0, r * 0.07); path(g, (g) => g.arc(0, 0, r * 0.86, 3.5, 4.5), null, r * 0.1, "#fff3b8"); g.restore(); };
/** water bottle, centre at (x, y), k = 1 -> 300 px tall */
export const drawBottle = (g, x, y, k = 1, rot = 0, level = 1) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); const o = 11;
  const body = (g) => { g.moveTo(-30, -112); g.lineTo(30, -112); g.quadraticCurveTo(34, -78, 60, -56); g.lineTo(60, 128); g.quadraticCurveTo(60, 148, 40, 148); g.lineTo(-40, 148); g.quadraticCurveTo(-60, 148, -60, 128); g.lineTo(-60, -56); g.quadraticCurveTo(-34, -78, -30, -112); g.closePath(); };
  path(g, body, "#e2f8ff", 0); g.save(); g.beginPath(); body(g); g.clip(); if (level > 0) { const t = 148 - 235 * level; g.fillStyle = "#4cc3f5"; g.fillRect(-70, t, 140, 320); g.fillStyle = "#8fe0ff"; g.fillRect(-70, t, 140, 14); } g.restore(); path(g, body, null, o);
  g.fillStyle = "#1f6fe0"; g.fillRect(-60, -18, 120, 86); line(g, [[-60, -18], [60, -18]], 7); line(g, [[-60, 68], [60, 68]], 7); path(g, (g) => { g.moveTo(0, -6); g.quadraticCurveTo(26, 28, 0, 54); g.quadraticCurveTo(-26, 28, 0, -6); }, "#ffffff", 0);
  path(g, (g) => g.rect(-34, -148, 68, 36), "#1f6fe0", o); line(g, [[-42, -40], [-42, -26]], 9, "#ffffff"); line(g, [[-42, 84], [-42, 120]], 9, "#ffffff"); g.restore();
};
/** hand flare, top end (cord) at (x, y), hangs down 300 px * k ; lit = flame frame */
export const drawFlare = (g, x, y, k = 1, rot = 0, lit = -1, cord = true) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  if (cord) path(g, (g) => g.ellipse(0, 22, 17, 32, 0, 0, TAU), null, 15), path(g, (g) => g.ellipse(0, 22, 17, 32, 0, 0, TAU), null, 6, "#ffffff");
  path(g, (g) => g.rect(-36, 54, 72, 34), "#ffcf3a", 11); path(g, (g) => g.rect(-32, 88, 64, 190), "#f0302c", 11); g.fillStyle = "#ffffff"; g.fillRect(-27, 126, 54, 116); g.save(); g.translate(0, 184); g.rotate(-Math.PI / 2); g.fillStyle = "#c81e22"; g.font = "bold 38px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("FLARE", 0, 2, 106); g.restore();
  path(g, (g) => g.rect(-36, 278, 72, 26), "#2b2b38", 10); line(g, [[-20, 98], [-20, 116]], 8, "#ff9c8a");
  g.restore();
};
/** lit flare held upright: base at (x,y) */
export const drawFlareLit = (g, x, y, k, f) => {
  g.save(); g.translate(x, y); g.scale(k, k); path(g, (g) => g.rect(-28, -150, 56, 190), "#f0302c", 11); g.fillStyle = "#fff"; g.fillRect(-22, -110, 44, 90); path(g, (g) => g.rect(-32, 30, 64, 26), "#2b2b38", 9); path(g, (g) => g.rect(-32, -168, 64, 22), "#ffcf3a", 9);
  const gr = g.createRadialGradient(0, -220, 10, 0, -220, 190); gr.addColorStop(0, "rgba(255,230,160,.95)"); gr.addColorStop(0.35, "rgba(255,90,60,.6)"); gr.addColorStop(1, "rgba(255,60,60,0)"); g.fillStyle = gr; g.beginPath(); g.arc(0, -220, 190, 0, TAU); g.fill();
  for (const [R, c] of [[105, "#ff5a2e"], [70, "#ffd23e"], [36, "#fffbe0"]]) path(g, (g) => { for (let i = 0; i < 18; i++) { const r = R * (i % 2 ? 0.55 : 1 + 0.18 * Math.sin(f * 1.9 + i * 2.3)), a = i / 18 * TAU + f * 0.11; g.lineTo(Math.cos(a) * r, -215 + Math.sin(a) * r * 1.12); } g.closePath(); }, c, R === 105 ? 9 : 0); g.restore();
};
const coconut = (g, x, y, k = 1) => { g.save(); g.translate(x, y); g.scale(k, k); line(g, [[18, -30], [46, -120], [84, -132]], 22); line(g, [[18, -30], [46, -120], [84, -132]], 11, "#ff5a8a"); ell(g, 0, 10, 72, 62, "#7a4a26", 10); ell(g, 0, -28, 58, 20, "#fff6e0", 9); line(g, [[-40, 20], [-30, 40]], 7, "#a8703e"); line(g, [[10, 46], [30, 40]], 7, "#a8703e"); g.restore(); };

// ---------------- people ----------------
/** looks; other modules add entries with hooks: hairBack(g), hairFn(g), over(g,s), cloth(g), skirt(g), shoe(g,x,y,sd), brow, longSleeve, stacheCol (see street.js) */
export const LOOK = {
  you: { skin: "#f59a72", pale: "#ffd9b8", nose: "#ee5f4a", shirt: "#12b5a6", flower: "#ffe24a", shorts: "#ff7a3c", hair: "#f2c85a", foot: "#f59a72" },
  old: { skin: "#d98e5e", nose: "#cf6f4a", shirt: "#8a6a4a", shorts: "#4a6a9a", hair: "#e6e2ec", beard: "#f4f0f8", foot: "#d98e5e", rag: true },
  refill: { skin: "#8a5636", nose: "#7a4428", shirt: "#2f66e0", shorts: "#22336e", hair: "#1d1a26", cap: "#ffcf3a", stache: "#1d1a26", foot: "#2b2b38", boots: true, badge: true },
};
const POSE = { hang: [[178, 590], [196, 700]], ring: [[200, 560], [208, 650]], up: [[216, 420], [214, 150]], up2: [[226, 450], [250, 210]], cheeks: [[220, 560], [132, 372]], shrug: [[215, 610], [275, 440]], wave: [[230, 400], [270, 190]], chest: [[190, 620], [70, 560]], chin: [[190, 620], [70, 420]], hips: [[235, 560], [110, 690]], press: [[200, 500], [150, 420]] };
export const face = (g, C, s) => {
  const e = s.expr ?? "neutral", [lx, ly] = s.look ?? [0, 0], cx = 400, cy = 270;
  C.hairBack?.(g, s);
  // ears, head
  for (const sd of [-1, 1]) ell(g, cx + sd * 150, cy + 8, 26, 34, C.skin, 11);
  ell(g, cx, cy, 152, 144, C.skin, 13);
  g.save(); g.beginPath(); g.ellipse(cx, cy, 146, 138, 0, 0, TAU); g.clip(); g.fillStyle = "rgba(120,20,60,.13)"; g.beginPath(); g.ellipse(cx + 36, cy + 60, 190, 170, 0, 0, TAU); g.ellipse(cx - 26, cy - 34, 175, 165, 0, 0, TAU, true); g.fill("evenodd");
  if (C.pale) { g.fillStyle = C.pale; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(cx + sd * 58, cy - 12, 66, 60, 0, 0, TAU); g.fill(); } g.fillRect(cx - 160, cy - 26, 320, 20); }
  g.restore();
  if (C.beard) { const sw = (s.sway ?? 0) * 14; path(g, (g) => { g.moveTo(cx - 148, cy + 6); g.quadraticCurveTo(cx - 170, cy + 170, cx - 96 + sw, cy + 330); g.lineTo(cx - 50 + sw, cy + 300); g.lineTo(cx - 8 + sw, cy + 390); g.lineTo(cx + 40 + sw, cy + 306); g.lineTo(cx + 96 + sw, cy + 336); g.quadraticCurveTo(cx + 172, cy + 170, cx + 148, cy + 6); g.quadraticCurveTo(cx + 104, cy + 74, cx + 60, cy + 46); g.quadraticCurveTo(cx, cy + 30, cx - 60, cy + 46); g.quadraticCurveTo(cx - 104, cy + 74, cx - 148, cy + 6); g.closePath(); }, C.beard, 12); for (const k of [-70, -20, 34, 80]) line(g, [[cx + k, cy + 150], [cx + k * 0.8 + sw * 0.6, cy + 245]], 6, "#bdb6cc"); }
  // hair
  if (C.hairFn) C.hairFn(g, s);
  else if (C.cap) { path(g, (g) => { g.moveTo(cx - 150, cy - 46); g.bezierCurveTo(cx - 150, cy - 190, cx + 150, cy - 190, cx + 150, cy - 46); g.closePath(); }, C.cap, 12); path(g, (g) => { g.moveTo(cx - 160, cy - 50); g.quadraticCurveTo(cx, cy - 92, cx + 160, cy - 50); g.quadraticCurveTo(cx + 170, cy - 24, cx + 120, cy - 30); g.quadraticCurveTo(cx, cy - 56, cx - 120, cy - 30); g.quadraticCurveTo(cx - 170, cy - 24, cx - 160, cy - 50); }, mix(C.cap, "#c86a10", 0.45), 11); g.fillStyle = INK; g.font = "bold 46px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("MON", cx, cy - 106); }
  else path(g, (g) => { g.moveTo(cx - 154, cy - 22); for (const [x, y] of [[-172, -96], [-128, -84], [-136, -170], [-78, -134], [-62, -204], [-14, -150], [28, -214], [52, -146], [112, -186], [110, -112], [172, -118], [154, -22], [118, -82], [70, -62], [34, -94], [-12, -66], [-56, -96], [-92, -60], [-124, -80]]) g.lineTo(cx + x, cy + y); g.closePath(); }, C.hair, 12);
  // eyes
  const er = e === "shock" ? 54 : 46, ey = cy - 10;
  for (const sd of [-1, 1]) {
    const x = cx + sd * 57;
    if (e === "cheer" || (s.blink ?? 0) > 0.6) { path(g, (g) => g.arc(x, ey + (e === "cheer" ? 18 : 2), 32, Math.PI * (e === "cheer" ? 1.1 : 0.1), Math.PI * (e === "cheer" ? 1.9 : 0.9)), null, 13); continue; }
    if (e === "strain") { line(g, [[x - sd * 6 + sd * 30, ey - 24], [x - sd * 24, ey], [x + sd * 24, ey + 24]], 13); continue; }
    ell(g, x, ey, er, er * 1.04, "#ffffff", 11);
    const pr = e === "shock" ? 13 : 20, dx = e === "dry" ? sd * 10 : lx * 20 - sd * 5, dy = e === "dry" ? 14 : ly * 18; ell(g, x + dx, ey + dy, pr, pr, INK, 0); ell(g, x + dx - 6, ey + dy - 7, pr * 0.32, pr * 0.32, "#fff", 0);
    const lid = { smug: 0.46, dead: 0.42, dry: 0.5, sad: 0.26, think: 0.22 }[e] ?? 0; if (lid) { g.save(); g.beginPath(); g.arc(x, ey, er, 0, TAU); g.clip(); g.fillStyle = C.pale ?? C.skin; g.save(); g.translate(x, ey - er + 2 * er * lid); g.rotate(e === "sad" ? sd * 0.35 : 0); g.fillRect(-er * 1.5, -er * 2.4, er * 3, er * 2.4); line(g, [[-er * 1.4, 0], [er * 1.4, 0]], 10); g.restore(); g.restore(); ell(g, x, ey, er, er * 1.04, null, 11); }
  }
  // brows
  const bw = { shock: [-84, -84, 0], sad: [-58, -78, 1], worry: [-60, -84, 1], strain: [-40, -70, -1], smug: [-58, -60, -1], stern: [-42, -66, -1], cheer: [-64, -64, 0], dry: [-56, -66, 1], dead: [-56, -56, 0], think: [-60, -82, 0], neutral: [-66, -66, 0] }[e] ?? [-66, -66, 0];
  const bc = C.brow ? C.brow : C.cap ? C.hair : C.beard ? "#bdb6cc" : "#b8802a"; for (const sd of [-1, 1]) { const inn = bw[2] === 1 ? bw[1] : bw[0], out = bw[2] === 1 ? bw[0] : bw[1]; const up = e === "think" && sd > 0 ? -22 : 0; line(g, [[cx + sd * 26, cy + inn + up], [cx + sd * 92, cy + out + up]], 24); line(g, [[cx + sd * 26, cy + inn + up], [cx + sd * 92, cy + out + up]], 12, bc); }
  ell(g, cx, cy + 34, 27, 22, C.nose, 10); ell(g, cx - 8, cy + 27, 7, 5, "rgba(255,255,255,.7)", 0);
  // mouth
  const my = cy + 88, D = "#5a1428", T = "#ff7a86";
  if (e === "shock") { ell(g, cx, my + 4, 34, 44, D, 10); ell(g, cx, my + 28, 20, 14, T, 0); }
  else if (e === "cheer") { path(g, (g) => { g.moveTo(cx - 66, my - 24); g.quadraticCurveTo(cx, my - 8, cx + 66, my - 24); g.bezierCurveTo(cx + 56, my + 58, cx - 56, my + 58, cx - 66, my - 24); }, D, 10); g.save(); g.beginPath(); g.ellipse(cx, my + 30, 34, 18, 0, 0, TAU); g.fillStyle = T; g.fill(); g.restore(); path(g, (g) => { g.moveTo(cx - 52, my - 18); g.quadraticCurveTo(cx, my - 4, cx + 52, my - 18); g.lineTo(cx + 46, my - 2); g.quadraticCurveTo(cx, my + 10, cx - 46, my - 2); g.closePath(); }, "#fff", 0); }
  else if (e === "dry") { path(g, (g) => { g.moveTo(cx - 44, my + 2); g.quadraticCurveTo(cx, my - 26, cx + 44, my + 2); g.closePath(); }, D, 10); const w = (s.sway ?? 0) * 10; path(g, (g) => { g.moveTo(cx - 20, my - 4); g.lineTo(cx - 24 + w, my + 62); g.quadraticCurveTo(cx + w, my + 92, cx + 24 + w, my + 62); g.lineTo(cx + 20, my - 4); g.closePath(); }, T, 9); line(g, [[cx, my + 4], [cx + w * 0.8, my + 52]], 5, "#c84a5a"); }
  else if (e === "strain") { path(g, (g) => g.roundRect(cx - 48, my - 20, 96, 42, 16), "#fff", 10); for (const k of [-24, 0, 24]) line(g, [[cx + k, my - 20], [cx + k, my + 22]], 6); line(g, [[cx - 46, my + 1], [cx + 46, my + 1]], 6); }
  else if (e === "smug") path(g, (g) => { g.moveTo(cx - 34, my + 4); g.quadraticCurveTo(cx + 20, my + 26, cx + 60, my - 22); }, null, 12);
  else if (e === "sad") path(g, (g) => { g.moveTo(cx - 42, my + 20); g.quadraticCurveTo(cx, my - 24, cx + 42, my + 20); }, null, 12);
  else if (e === "worry") path(g, (g) => { g.moveTo(cx - 48, my + 8); g.quadraticCurveTo(cx - 34, my - 16, cx - 18, my + 4); g.quadraticCurveTo(cx, my + 22, cx + 16, my + 2); g.quadraticCurveTo(cx + 32, my - 16, cx + 48, my + 8); }, null, 11);
  else if (e === "dead") line(g, [[cx - 36, my + 4], [cx + 36, my + 4]], 12);
  else if (e === "think") path(g, (g) => { g.moveTo(cx - 10, my + 6); g.quadraticCurveTo(cx + 24, my - 4, cx + 46, my + 10); }, null, 12);
  else path(g, (g) => { g.moveTo(cx - 40, my); g.quadraticCurveTo(cx, my + 18, cx + 40, my); }, null, 12);
  if (C.stache) path(g, (g) => { g.moveTo(cx, cy + 54); g.bezierCurveTo(cx - 40, cy + 40, cx - 86, cy + 62, cx - 92, cy + 88); g.quadraticCurveTo(cx - 40, cy + 92, cx, cy + 74); g.quadraticCurveTo(cx + 40, cy + 92, cx + 92, cy + 88); g.bezierCurveTo(cx + 86, cy + 62, cx + 40, cy + 40, cx, cy + 54); }, C.stache, 8);
  if (s.sweat) for (const [x, y, r] of [[-176, -50, 15], [180, -70, 17], [188, 26, 13]]) { const d = ((s.sweat * 5 + x) % 30 + 30) % 30; path(g, (g) => { g.moveTo(cx + x, cy + y + d - r * 1.7); g.quadraticCurveTo(cx + x + r * 1.3, cy + y + d + r * 0.6, cx + x, cy + y + d + r); g.quadraticCurveTo(cx + x - r * 1.3, cy + y + d + r * 0.6, cx + x, cy + y + d - r * 1.7); }, "#8fe0ff", 6); }
  C.over?.(g, s);
};
const hand = (g, C, x, y) => { if (C.glove) { ell(g, x, y, 44, 42, C.glove, 11); line(g, [[x - 12, y + 2], [x - 10, y + 26]], 6); line(g, [[x + 12, y + 2], [x + 12, y + 24]], 6); return; } ell(g, x, y, 34, 32, C.skin, 10); line(g, [[x - 8, y + 4], [x - 6, y + 20]], 5); line(g, [[x + 8, y + 4], [x + 8, y + 19]], 5); };
export const drawCast = (g, s) => {
  const C = LOOK[s.who ?? "you"], p = mkPen(g), ph = (s.phase ?? 0) * TAU, run = s.legs === "run" || s.legs === "walk";
  const ring = (s.who ?? "you") === "you" && !s.noRing, j = s.shake ? [Math.sin(s.shake * 7) * 6, Math.cos(s.shake * 9) * 6] : [0, 0];
  // ring back
  const RY = 672; if (ring) { ell(g, 400, RY, 238, 84, "#ffc81e", 12); ell(g, 400, RY - 8, 160, 40, "#b8780a", 9); }
  // legs
  for (const sd of [-1, 1]) { const l = run ? Math.max(0, Math.sin(ph + (sd > 0 ? Math.PI : 0))) * (s.legs === "run" ? 110 : 45) : s.legs === "jump" ? 46 : 0; const AF = s.legs === "air" ? (sd < 0 ? s.FL ?? [270, 850] : s.FR ?? [540, 900]) : null, fx = AF ? AF[0] : 400 + sd * (s.legs === "jump" ? 104 : 72), fy = AF ? AF[1] : 940 - l; p.poly(limb([400 + sd * 50, 700], AF ? [(400 + sd * 50 + fx) / 2 + sd * 46, (700 + fy) / 2 - 20] : [400 + sd * (s.legs === "jump" ? 120 : 62), 820 - l * 0.4], [fx, fy - 8], 58, 44), C.boots || C.longLegs ? C.shorts : C.skin, 11); if (!C.noFoot) ell(g, fx + sd * 10, fy + 6, 50, 22, C.foot, 11); if (C.shoe) C.shoe(g, fx, fy, sd, s); else if (!C.boots) line(g, [[fx + sd * 32, fy - 4], [fx + sd * 34, fy + 12]], 5); }
  path(g, (g) => { g.moveTo(292, 660); g.lineTo(508, 660); g.lineTo(516, 800); g.lineTo(412, 800); g.lineTo(400, 750); g.lineTo(388, 800); g.lineTo(284, 800); g.closePath(); }, C.shorts, 12); C.skirt?.(g, s);
  const P = typeof s.pose === "object" ? s.pose : [s.pose ?? (ring ? "ring" : "hang"), s.pose ?? (ring ? "ring" : "hang")];
  const armOf = (sd, name, px) => { let el, h; if (px) { h = px; const sx = 400 + sd * 92, dx = h[0] - sx, dy = h[1] - 480; el = [sx + dx * 0.5 + sd * 20, 480 + dy * 0.5 + 60]; } else { const [a, b] = POSE[name]; el = [400 + sd * a[0], a[1]]; h = [400 + sd * b[0] + j[0] * sd, b[1] + j[1]]; } return { el, h }; };
  const A = [armOf(-1, P[0], s.L), armOf(1, P[1], s.R)];
  const drawArm = (sd, { el, h }) => { p.poly(limb([400 + sd * 84, 478], el, h, C.longSleeve ? 78 : 58, C.longSleeve ? 62 : 40), C.longSleeve ? C.shirt : C.skin, 11); if (C.longSleeve) { ell(g, h[0] + (el[0] - h[0]) * 0.1, h[1] + (el[1] - h[1]) * 0.1, 40, 34, C.cuff ?? C.shirt, 10); return; } p.poly(limb([400 + sd * 76, 470], [400 + sd * 76 + (el[0] - 400 - sd * 76) * 0.35, 470 + (el[1] - 470) * 0.35], [400 + sd * 84 + (el[0] - 400 - sd * 84) * 0.62, 478 + (el[1] - 478) * 0.62], 78, 76), C.shirt, 11); };
  const front = (i) => A[i].h[1] < 640 || s.held; // raised arms go over the body
  [0, 1].forEach((i) => { if (!front(i)) { drawArm(i ? 1 : -1, A[i]); hand(g, C, ...A[i].h); } });
  // torso
  const tor = (g) => { g.moveTo(318, 430); g.quadraticCurveTo(280, 540, 284, 690); g.quadraticCurveTo(400, 724, 516, 690); g.quadraticCurveTo(520, 540, 482, 430); g.closePath(); };
  path(g, tor, C.shirt, 12); g.save(); g.beginPath(); tor(g); g.clip();
  if (C.flower) for (const [x, y, r] of [[322, 500, 24], [470, 540, 26], [350, 612, 24], [452, 648, 22], [300, 680, 20]]) { for (let i = 0; i < 5; i++) ell(g, x + Math.cos(i * 1.257) * r * 0.62, y + Math.sin(i * 1.257) * r * 0.62, r * 0.46, r * 0.46, C.flower, 0); ell(g, x, y, r * 0.34, r * 0.34, "#ff5a8a", 0); }
  C.cloth?.(g, s);
  if (C.rag) { g.fillStyle = C.skin; g.beginPath(); g.moveTo(370, 420); g.lineTo(440, 420); g.lineTo(420, 720); g.lineTo(380, 720); g.fill(); for (const [x, y] of [[320, 560], [480, 600]]) { path(g, (g) => g.rect(x - 18, y - 18, 36, 36), "#c9a070", 6); } }
  g.fillStyle = "rgba(40,10,70,.16)"; g.beginPath(); g.ellipse(520, 620, 110, 260, 0.1, 0, TAU); g.fill(); g.restore();
  if (C.flower) path(g, (g) => { g.moveTo(352, 424); g.lineTo(400, 500); g.lineTo(448, 424); g.closePath(); }, C.pale, 9);
  if (C.badge) { path(g, (g) => g.roundRect(312, 520, 78, 44, 8), "#fff", 7); line(g, [[326, 543], [374, 543]], 7, "#2f66e0"); line(g, [[400, 440], [400, 700]], 6); }
  path(g, tor, null, 12);
  // ring front + duck head
  if (ring) {
    path(g, (g) => { g.ellipse(400, RY, 238, 84, 0, 0, Math.PI); g.lineTo(240, RY - 8); g.ellipse(400, RY - 8, 160, 40, 0, Math.PI, 0, true); g.closePath(); }, "#ffd62e", 12); path(g, (g) => g.ellipse(400, RY + 4, 204, 60, 0, 0.5, 1.3), null, 9, "#fff3a8");
    const dx = 400 + (s.duckSide ?? -1) * 176, dy = RY - 18, sd = s.duckSide ?? -1; path(g, (g) => g.ellipse(dx, dy, 62, 60, 0, 0, TAU), "#ffd62e", 11); path(g, (g) => { g.moveTo(dx + sd * 42, dy - 6); g.quadraticCurveTo(dx + sd * 108, dy - 4, dx + sd * 100, dy + 16); g.quadraticCurveTo(dx + sd * 70, dy + 34, dx + sd * 38, dy + 26); g.closePath(); }, "#ff7a1e", 9); ell(g, dx + sd * 14, dy - 16, 15, 17, "#fff", 7); ell(g, dx + sd * 17, dy - 14, 7, 8, INK, 0);
  }
  face(g, C, s);
  const heldAt = A[1].h; [0, 1].forEach((i) => { if (front(i)) drawArm(i ? 1 : -1, A[i]); });
  if (s.held === "coin") drawCoin(g, heldAt[0], heldAt[1] - 44, 48);
  if (s.held === "bottle" || s.held === "bottle0") drawBottle(g, heldAt[0], heldAt[1] - 46, 0.66, s.heldRot ?? 0, s.held === "bottle0" ? 0 : s.level ?? 1);
  C.heldFn?.(g, s, A.map((a) => a.h));
  if (s.held === "flare") drawFlareLit(g, heldAt[0], heldAt[1], 0.95, s.flame ?? 0);
  [0, 1].forEach((i) => { if (front(i)) hand(g, C, ...A[i].h); });
};
/** s.head = extra canvas px above the head (tall helmets, things held overhead) */
export const cast = (s) => card({ key: ["CS", s.head ?? 0, s.who, s.expr, JSON.stringify(s.pose ?? 0), (s.L ?? []).map((v) => q(v / 6, 1)), (s.R ?? []).map((v) => q(v / 6, 1)), s.legs, q(s.phase, 16), (s.look ?? []).map((v) => q(v, 4)), q(s.blink, 2), s.held, q(s.heldRot, 10), q(s.level, 12), (s.flame ?? 0) % 24, q(s.shake, 2), q(s.sweat, 1), q(s.sway, 6), s.duckSide, s.noRing, s.hk].join("|"), cw: 800, ch: 1000 + (s.head ?? 0), scale: 1.4, draw: (g) => { g.translate(0, s.head ?? 0); drawCast(g, s); }, h: (s.h ?? 1.9) * (1 + (s.head ?? 0) / 1000), x: s.x, y: s.y ?? -0.06, z: s.z, yaw: s.yaw, flip: s.flip, rz: s.rz, rx: s.rx, opacity: s.opacity, shadow: s.shadow });

// ---------------- crab ----------------
export const drawCrab = (g, s = {}) => {
  const p = mkPen(g), B = "#9a55ea", D = "#6f35bd", L = "#d9b5ff", e = s.expr ?? "smug", ph = (s.walk ?? 0) * TAU, bob = s.walk !== undefined ? Math.abs(Math.sin(ph)) * 12 : 0;
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const l = s.walk !== undefined ? Math.max(0, Math.sin(ph + i * 2.1 + (sd > 0 ? 1.5 : 0))) * 34 : 0, x0 = 450 + sd * (110 + i * 22), fx = 450 + sd * (185 + i * 62); p.poly(limb([x0, 430 - i * 8], [450 + sd * (200 + i * 60), 380 - i * 12 - l], [fx, 596 - l], 34, 16), D, 10); }
  g.save(); g.translate(0, -bob);
  const claw = (sd, h) => { const a0 = [450 + sd * 150, 350], el = [(a0[0] + h[0]) / 2 + sd * 50, (a0[1] + h[1]) / 2 + 46]; p.poly(limb(a0, el, h, 46, 40), D, 11); const an = s.clawRot?.[sd < 0 ? 0 : 1] ?? Math.atan2(h[1] - el[1], h[0] - el[0]); g.save(); g.translate(h[0], h[1]); g.rotate(an); const op = s.open ?? 0.25;
    path(g, (g) => { g.moveTo(-24, -10); g.bezierCurveTo(0, -78, 76, -84 - op * 40, 118, -22 - op * 60); g.quadraticCurveTo(78, -30, 44, -2); g.closePath(); }, B, 11); path(g, (g) => { g.moveTo(-24, 6); g.bezierCurveTo(6, 62, 70, 62 + op * 30, 108, 14 + op * 50); g.quadraticCurveTo(70, 22, 40, -2); g.closePath(); }, B, 11); ell(g, -8, 0, 36, 34, B, 11); ell(g, 22, -44, 14, 8, L, 0, -0.5); g.restore(); };
  const Lh = s.L ?? [190, 300], Rh = s.R ?? [710, 300];
  for (const sd of [-1, 1]) { const ex = 450 + sd * 62; line(g, [[450 + sd * 46, 300], [ex, 170]], 34); line(g, [[450 + sd * 46, 300], [ex, 170]], 16, D); }
  path(g, (g) => { g.moveTo(236, 372); g.bezierCurveTo(240, 220, 660, 220, 664, 372); g.bezierCurveTo(660, 500, 240, 500, 236, 372); }, B, 13);
  g.save(); g.beginPath(); g.ellipse(450, 366, 206, 108, 0, 0, TAU); g.clip(); ell(g, 450, 476, 170, 66, L, 0); for (const [x, y, r] of [[300, 320, 15], [336, 290, 10], [590, 310, 16], [560, 282, 9]]) ell(g, x, y, r, r * 0.8, L, 0); g.restore();
  for (const sd of [-1, 1]) { const ex = 450 + sd * 62, ey = 150, r = e === "shock" ? 60 : 52; if (e === "happy") { ell(g, ex, ey, r, r, B, 11); path(g, (g) => g.arc(ex, ey + 14, 28, Math.PI * 1.1, Math.PI * 1.9), null, 12); continue; } ell(g, ex, ey, r, r, "#fff", 11); const [lx, ly] = s.look ?? [0, 0], pr = e === "shock" ? 14 : 22; ell(g, ex + lx * 22, ey + ly * 20, pr, pr, INK, 0); ell(g, ex + lx * 22 - 7, ey + ly * 20 - 8, pr * 0.32, pr * 0.32, "#fff", 0); if (e === "smug" || e === "stern") { g.save(); g.beginPath(); g.arc(ex, ey, r, 0, TAU); g.clip(); g.translate(ex, ey - 8); g.rotate(e === "stern" ? sd * 0.32 : 0); g.fillStyle = B; g.fillRect(-90, -120, 180, 120); line(g, [[-90, 0], [90, 0]], 11); g.restore(); ell(g, ex, ey, r, r, null, 11); } }
  const my = 372; if (e === "shock") ell(g, 450, my + 6, 24, 30, "#4a1440", 10); else if (e === "stern") { path(g, (g) => g.roundRect(404, my - 14, 92, 36, 14), "#fff", 9); for (const k of [-22, 0, 22]) line(g, [[450 + k, my - 14], [450 + k, my + 22]], 5); } else if (e === "happy") path(g, (g) => { g.moveTo(390, my - 12); g.quadraticCurveTo(450, my + 4, 510, my - 12); g.bezierCurveTo(500, my + 60, 400, my + 60, 390, my - 12); }, "#4a1440", 10); else path(g, (g) => { g.moveTo(406, my + 6); g.quadraticCurveTo(464, my + 30, 504, my - 14); }, null, 12);
  if (s.held === "coco") coconut(g, Rh[0] + 10, Rh[1] - 50, 1);
  claw(-1, Lh); claw(1, Rh);
  if (s.held === "coin") drawCoin(g, Rh[0] + 44, Rh[1] - 70, 50);
  if (s.held === "coinL") drawCoin(g, Lh[0] - 40, Lh[1] - 70, 50);
  g.restore();
};
export const crab = (s) => card({ key: ["CR", s.expr, (s.L ?? []).map((v) => q(v / 6, 1)), (s.R ?? []).map((v) => q(v / 6, 1)), (s.clawRot ?? []).map((v) => q(v, 8)), q(s.open, 5), s.walk === undefined ? "n" : q(s.walk % 1, 12), (s.look ?? []).map((v) => q(v, 4)), s.held].join("|"), cw: 900, ch: 640, scale: 1.2, draw: (g) => drawCrab(g, s), h: s.h ?? 0.75, x: s.x, y: s.y ?? -0.04, z: s.z, yaw: s.yaw, flip: s.flip, rz: s.rz, shadow: s.shadow });

// ---------------- scenery cards ----------------
/** cartoon skeleton with a very long beard, sitting on the sand against something on its left (900 x 800, ground y = 770) */
export const bonesCard = (s) => card({ key: "bones" + q(s.jaw, 3), cw: 900, ch: 800, scale: 1.3, h: s.h ?? 1.45, x: s.x, y: s.y ?? -0.05, z: s.z, yaw: s.yaw, rz: s.rz, draw: (g) => {
  const W = "#fff8e8", B = (pts, w = 30) => { line(g, pts, w + 20); line(g, pts, w, W); };
  B([[330, 640], [560, 560], [760, 720]], 32); B([[310, 660], [520, 690], [740, 742]], 32); ell(g, 792, 716, 46, 28, W, 11, -0.5); ell(g, 772, 748, 46, 24, W, 11);
  B([[300, 400], [300, 640]], 30); ell(g, 306, 650, 74, 44, W, 12); for (let i = 0; i < 4; i++) path(g, (g) => g.ellipse(304, 440 + i * 44, 92 - i * 9, 26, 0, 0.1, Math.PI - 0.1), null, 34), path(g, (g) => g.ellipse(304, 440 + i * 44, 92 - i * 9, 26, 0, 0.1, Math.PI - 0.1), null, 15, W);
  B([[230, 420], [170, 560], [230, 690]], 24); B([[380, 420], [470, 540], [560, 500]], 24); drawCoin(g, 590, 446, 56, 0.2); ell(g, 566, 500, 30, 26, W, 10); ell(g, 236, 700, 30, 24, W, 10);
  path(g, (g) => { g.moveTo(226, 296); g.quadraticCurveTo(232, 420, 262, 500); g.lineTo(284, 474); g.lineTo(308, 560); g.lineTo(336, 474); g.lineTo(358, 504); g.quadraticCurveTo(388, 410, 394, 296); g.closePath(); }, "#e8e2f2", 12); for (const k of [278, 310, 342]) line(g, [[k, 360], [308 + (k - 310) * 0.6, 450]], 6, "#b3abc6");
  ell(g, 310, 196, 142, 130, W, 13); path(g, (g) => g.roundRect(240, 270, 140, 66 + (s.jaw ?? 0) * 20, 24), W, 12); for (const k of [270, 296, 322, 350]) line(g, [[k, 276], [k, 318]], 7); for (const sd of [-1, 1]) ell(g, 310 + sd * 56, 196, 38, 42, INK, 0); ell(g, 262, 188, 9, 9, "#fff", 0); ell(g, 374, 188, 9, 9, "#fff", 0); path(g, (g) => { g.moveTo(310, 226); g.lineTo(294, 254); g.lineTo(326, 254); g.closePath(); }, INK, 0);
  path(g, (g) => { g.ellipse(310, 106, 186, 34, -0.06, 0, TAU); }, "#e8b84a", 12); path(g, (g) => { g.moveTo(212, 104); g.bezierCurveTo(220, -20, 400, -24, 410, 92); g.closePath(); }, "#e8b84a", 12); line(g, [[214, 88], [408, 76]], 20, "#d0402e");
} });
export const gull = (s) => card({ key: "gull" + s.look + (s.squawk ? 1 : 0), cw: 400, ch: 400, scale: 1, h: s.h ?? 0.42, x: s.x, y: s.y, z: s.z, yaw: s.yaw, flip: s.flip, rz: s.rz, draw: (g) => {
  for (const x of [180, 220]) line(g, [[x, 300], [x, 384], [x + 22, 388]], 9, "#f09a1e"); path(g, (g) => { g.moveTo(80, 270); g.quadraticCurveTo(30, 250, 20, 226); g.quadraticCurveTo(110, 190, 190, 190); g.bezierCurveTo(310, 190, 320, 330, 200, 330); g.quadraticCurveTo(120, 330, 80, 270); }, "#fff", 11); path(g, (g) => { g.moveTo(90, 250); g.quadraticCurveTo(170, 200, 250, 250); g.quadraticCurveTo(190, 310, 90, 250); }, "#9fb0c8", 10); ell(g, 256, 130, 66, 62, "#fff", 11); ell(g, 274, 118, 22, 24, "#fff", 8); ell(g, 280 + s.look * 6, 120, 9, 10, INK, 0);
  if (s.squawk) { path(g, (g) => { g.moveTo(312, 118); g.lineTo(392, 96); g.lineTo(316, 140); g.closePath(); }, "#ffae1e", 9); path(g, (g) => { g.moveTo(312, 142); g.lineTo(380, 178); g.lineTo(300, 164); g.closePath(); }, "#ffae1e", 9); } else path(g, (g) => { g.moveTo(312, 120); g.quadraticCurveTo(380, 124, 388, 152); g.quadraticCurveTo(340, 152, 306, 158); g.closePath(); }, "#ffae1e", 9);
} });
export const palm = (s) => card({ key: "palm" + (s.v ?? 0), cw: 1100, ch: 1300, scale: 1, h: s.h ?? 5, x: s.x, y: s.y ?? -0.1, z: s.z, yaw: s.yaw, flip: s.flip, rz: s.rz, draw: (g) => {
  const T = []; for (let i = 0; i <= 12; i++) { const t = i / 12; T.push([420 + 190 * t * t + 40 * Math.sin(t * 2.5), 1290 - 860 * t, 62 - 26 * t]); }
  path(g, (g) => { T.forEach(([x, y, w], i) => i ? g.lineTo(x - w, y) : g.moveTo(x - w, y)); [...T].reverse().forEach(([x, y, w]) => g.lineTo(x + w, y)); g.closePath(); }, "#b9793f", 13); T.slice(0, -1).forEach(([x, y, w], i) => path(g, (g) => { g.moveTo(x - w + 4, y - 34); g.quadraticCurveTo(x, y - 8, x + w - 4, y - 34); }, null, 8, "#7a4a26"));
  const [cx, cy] = T[12]; const leaf = (a, L, droop, col) => { const ex = cx + Math.cos(a) * L, ey = cy + Math.sin(a) * L * 0.72 + droop, mx = cx + Math.cos(a) * L * 0.5, my = cy + Math.sin(a) * L * 0.62 - 110, N = 9, up = [], dn = []; for (let i = 0; i <= N; i++) { const t = i / N, u = 1 - t, x = u * u * cx + 2 * u * t * mx + t * t * ex, y = u * u * cy + 2 * u * t * my + t * t * ey, dx = 2 * u * (mx - cx) + 2 * t * (ex - mx), dy = 2 * u * (my - cy) + 2 * t * (ey - my), d = Math.hypot(dx, dy) || 1, w = 66 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.12)); up.push([x + dy / d * w * 0.55, y - dx / d * w * 0.55]); if (i < N) up.push([x + dx / d * 12 + dy / d * w * 0.2, y + dy / d * 12 - dx / d * w * 0.2]); dn.push([x - dy / d * w, y + dx / d * w]); if (i < N) dn.push([x + dx / d * 16 - dy / d * w * 0.4, y + dy / d * 16 + dx / d * w * 0.4]); } path(g, (g) => { [...up, ...dn.reverse()].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); }, col, 11); path(g, (g) => { g.moveTo(cx, cy); g.quadraticCurveTo(mx, my, ex, ey); }, null, 7, "#1f6a34"); };
  leaf(-2.5, 380, 60, "#2f9a48"); leaf(-0.6, 380, 60, "#2f9a48"); leaf(-1.57, 330, 20, "#2f9a48"); leaf(Math.PI + 0.15, 480, 170, "#46b854"); leaf(-0.15, 440, 180, "#46b854"); leaf(-2.1, 420, 30, "#5fcf62"); leaf(-1.05, 420, 30, "#5fcf62"); leaf(2.4, 360, 130, "#3aa84e"); leaf(0.8, 340, 130, "#3aa84e");
  for (const [dx, dy] of [[-44, 26], [40, 30], [0, 54]]) { ell(g, cx + dx, cy + dy, 40, 40, "#7a4a26", 10); ell(g, cx + dx - 12, cy + dy - 12, 8, 8, "#b9793f", 0); }
} });
export const drawShip = (g) => {
  path(g, (g) => { g.moveTo(40, 300); g.lineTo(1160, 300); g.quadraticCurveTo(1130, 420, 1060, 460); g.lineTo(140, 460); g.quadraticCurveTo(70, 420, 40, 300); }, "#22336e", 14); g.fillStyle = "#e5322d"; g.fillRect(112, 418, 970, 34); line(g, [[90, 340], [1130, 340]], 12, "#fff");
  path(g, (g) => g.rect(170, 220, 860, 80), "#fff", 13); path(g, (g) => g.rect(230, 146, 700, 74), "#fff", 13); path(g, (g) => g.rect(820, 84, 130, 62), "#fff", 12); for (const [x, c] of [[360, "#ff7a1e"], [560, "#ff7a1e"]]) { path(g, (g) => { g.moveTo(x, 146); g.lineTo(x + 14, 44); g.lineTo(x + 104, 44); g.lineTo(x + 96, 146); g.closePath(); }, c, 12); g.fillStyle = "#22336e"; g.fillRect(x + 14, 50, 88, 20); }
  for (let i = 0; i < 13; i++) ell(g, 210 + i * 65, 260, 17, 17, "#49b8e8", 7); for (let i = 0; i < 10; i++) path(g, (g) => g.rect(258 + i * 66, 166, 40, 34), "#49b8e8", 7);
};
export const shipCard = (s) => card({ key: "ship", cw: 1200, ch: 480, scale: 1, h: s.h, x: s.x, y: s.y, z: s.z, yaw: s.yaw ?? 0, flip: s.flip, rz: s.rz, shadow: false, draw: drawShip });
export const boatCard = (s) => card({ key: "boat", cw: 1000, ch: 420, scale: 1, h: s.h ?? 1.2, x: s.x, y: s.y, z: s.z, yaw: s.yaw, flip: s.flip, rz: s.rz, shadow: false, draw: (g) => { path(g, (g) => g.rect(30, 130, 90, 150), "#3a3f52", 12); path(g, (g) => g.rect(50, 90, 60, 50), "#e5322d", 11); path(g, (g) => { g.moveTo(100, 180); g.lineTo(960, 130); g.quadraticCurveTo(900, 330, 780, 390); g.lineTo(170, 390); g.quadraticCurveTo(110, 320, 100, 180); }, "#ffffff", 14); path(g, (g) => { g.moveTo(112, 250); g.lineTo(930, 220); g.quadraticCurveTo(910, 262, 894, 284); g.lineTo(122, 300); g.closePath(); }, "#2f66e0", 9); g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(20, 420); for (let i = 0; i <= 24; i++) g.lineTo(20 + i * 40, 352 + (i % 2 ? 20 : 0) - Math.sin(i / 24 * Math.PI) * 10); g.lineTo(980, 420); g.fill(); g.strokeStyle = "#8fd8e8"; g.lineWidth = 8; g.stroke(); } });
