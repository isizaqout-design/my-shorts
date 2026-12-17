// Thumb-keeper kit: a goalkeeper who is secretly a thumb (pad with a fingerprint in front, nail on the back), a football with a face, finger people, a hand holding a phone.
// thumb({expr, look, L, R (hand px), legs: "air", FL, FR, cap: 0|1, capY, back, stone, squash, x,y,z,H,rz,...}) design space 800 x 1000, soles at y = 965 ; flyT() = centred on the chest for dives ; drawThumb(g, s) = same in 2D
// hand mode: s.hand = true -> no legs (the jersey hem sits on the rest of the hand, drawn by the scene)
import { card } from "./engine.js";
import { limb, mkPen } from "./mascots.js";
import { INK, mix } from "./toon.js";
const TAU = Math.PI * 2, q = (v, n) => Math.round((v ?? 0) * n) / n;
export const path = (g, fn, fill, lw = 11, stroke = INK) => { g.beginPath(); fn(g); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.lineJoin = g.lineCap = "round"; g.stroke(); } };
export const ell = (g, x, y, rx, ry, fill, lw = 11, rot = 0) => path(g, (g) => g.ellipse(x, y, rx, ry, rot, 0, TAU), fill, lw);
export const line = (g, pts, lw, col = INK) => path(g, (g) => pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)), null, lw, col);
export const txt = (g, t, x, y, size, col = INK, max) => { g.fillStyle = col; g.font = `bold ${size}px 'Archivo Black'`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, x, y, max); };
export const SKIN = "#f2ab7c", SKIN2 = "#d98256";
const GREY = { skin: "#b9bccb", skin2: "#8f93a8", shirt: "#a4a8ba", shirt2: "#c6c9d6", glove: "#d3d6e0", shorts: "#8f93a8", sock: "#a4a8ba", boot: "#7d8196", cap: "#9a9eb2", cap2: "#c6c9d6", tongue: "#7d8196", dark: "#5d6176" };
export const KIT = { skin: SKIN, skin2: SKIN2, shirt: "#7b3ff2", shirt2: "#ffe02e", glove: "#ffe02e", shorts: "#2a1f6e", sock: "#7b3ff2", boot: "#ff4f86", cap: "#ff5a2e", cap2: "#ffffff", tongue: "#ff7a86", dark: "#5a1428" };
/** a face in the house style around (cx, cy); k = scale */
export const mug = (g, cx, cy, k, s, C = KIT) => {
  const e = s.expr ?? "neutral", [lx, ly] = s.look ?? [0, 0]; g.save(); g.translate(cx, cy); g.scale(k, k);
  const big = e === "shock" || e === "scream", er = big ? 56 : 48;
  for (const sd of [-1, 1]) { const x = sd * 58;
    if (e === "cheer" || (s.blink ?? 0) > 0.6) { path(g, (g) => g.arc(x, e === "cheer" ? 16 : 2, 34, Math.PI * (e === "cheer" ? 1.1 : 0.1), Math.PI * (e === "cheer" ? 1.9 : 0.9)), null, 14); continue; }
    if (e === "strain") { line(g, [[x + sd * 28, -24], [x - sd * 24, 0], [x + sd * 28, 24]], 14); continue; }
    ell(g, x, 0, er, er * 1.06, "#ffffff", 11); const pr = big ? 14 : 21, px = x + lx * 22 - sd * 4, py = ly * 20; ell(g, px, py, pr, pr, s.stone ? "#5d6176" : INK, 0); if (!s.stone) ell(g, px - 6, py - 7, pr * 0.33, pr * 0.33, "#fff", 0);
    const lid = { smug: 0.46, dead: 0.44, sad: 0.28, stern: 0.26 }[e] ?? 0; if (lid) { g.save(); g.beginPath(); g.ellipse(x, 0, er, er * 1.06, 0, 0, TAU); g.clip(); g.fillStyle = C.skin; g.translate(x, -er + 2 * er * lid); g.rotate(e === "sad" ? sd * 0.35 : e === "stern" ? -sd * 0.3 : 0); g.fillRect(-er * 1.5, -er * 2.4, er * 3, er * 2.4); line(g, [[-er * 1.4, 0], [er * 1.4, 0]], 11); g.restore(); ell(g, x, 0, er, er * 1.06, null, 11); } }
  const bw = { shock: [-82, -82], scream: [-84, -78], sad: [-80, -60], worry: [-86, -62], strain: [-38, -66], smug: [-58, -62], stern: [-40, -68], cheer: [-64, -64], dead: [-58, -58], neutral: [-68, -68] }[e] ?? [-68, -68];
  for (const sd of [-1, 1]) { line(g, [[sd * 24, bw[0]], [sd * 90, bw[1]]], 27); line(g, [[sd * 24, bw[0]], [sd * 90, bw[1]]], 13, s.stone ? C.skin2 : "#8a3a22"); }
  ell(g, 0, 46, 28, 23, mix(C.skin, "#e0483a", s.stone ? 0 : 0.45), 10); ell(g, -8, 39, 8, 5, "rgba(255,255,255,.7)", 0);
  const my = 104, D = C.dark, T = C.tongue, w = s.mo ?? 0;
  if (e === "scream") { path(g, (g) => { g.moveTo(-50, my - 18); g.quadraticCurveTo(0, my - 42, 50, my - 18); g.bezierCurveTo(66, my + 86, -66, my + 86, -50, my - 18); }, D, 11); ell(g, 0, my + 42, 30, 18, T, 0); path(g, (g) => { g.moveTo(-40, my - 18); g.quadraticCurveTo(0, my - 34, 40, my - 18); g.lineTo(36, my - 4); g.quadraticCurveTo(0, my - 14, -36, my - 4); g.closePath(); }, "#fff", 0); }
  else if (e === "shock") { ell(g, 0, my + 8, 32, 42, D, 11); ell(g, 0, my + 30, 19, 14, T, 0); }
  else if (e === "cheer") { path(g, (g) => { g.moveTo(-70, my - 18); g.quadraticCurveTo(0, my - 2, 70, my - 18); g.bezierCurveTo(58, my + 66, -58, my + 66, -70, my - 18); }, D, 11); ell(g, 0, my + 34, 34, 15, T, 0); path(g, (g) => { g.moveTo(-56, my - 12); g.quadraticCurveTo(0, my + 2, 56, my - 12); g.lineTo(50, my + 3); g.quadraticCurveTo(0, my + 16, -50, my + 3); g.closePath(); }, "#fff", 0); }
  else if (e === "strain") { path(g, (g) => g.roundRect(-54, my - 18, 108, 46, 17), "#fff", 11); for (const x of [-27, 0, 27]) line(g, [[x, my - 18], [x, my + 28]], 6); line(g, [[-52, my + 5], [52, my + 5]], 6); }
  else if (e === "smug") path(g, (g) => { g.moveTo(-36, my + 4); g.quadraticCurveTo(22, my + 28, 64, my - 20); }, null, 13);
  else if (e === "sad") path(g, (g) => { g.moveTo(-44, my + 22); g.quadraticCurveTo(0, my - 22, 44, my + 22); }, null, 13);
  else if (e === "worry") path(g, (g) => { g.moveTo(-52, my + 8 + w); g.quadraticCurveTo(-34, my - 18, -18, my + 4); g.quadraticCurveTo(0, my + 24, 18, my + 2); g.quadraticCurveTo(34, my - 18, 52, my + 8 - w); }, null, 12);
  else if (e === "dead" || e === "stern") line(g, [[-38, my + 4], [38, my + 4]], 13);
  else path(g, (g) => { g.moveTo(-42, my); g.quadraticCurveTo(0, my + 22, 42, my); }, null, 13);
  g.restore();
};
/** whorl of a fingerprint */
export const whorl = (g, x, y, k, col, a = 1) => { g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(k, k); for (let i = 0; i < 5; i++) path(g, (g) => g.ellipse(0, 6 + i * 2, 12 + i * 20, 9 + i * 14, 0, Math.PI * 1.0 - i * 0.05, Math.PI * 2 + (i < 2 ? 1.6 : 0.05 * i)), null, 7.5, col); g.restore(); };
const pad = (g) => { g.moveTo(272, 560); g.bezierCurveTo(286, 480, 292, 450, 276, 400); g.bezierCurveTo(226, 210, 262, 46, 400, 46); g.bezierCurveTo(538, 46, 574, 210, 524, 400); g.bezierCurveTo(508, 450, 514, 480, 528, 560); g.closePath(); };
export const drawCap = (g, x, y, r = 0, C = KIT) => { g.save(); g.translate(x, y); g.rotate(r); path(g, (g) => { g.moveTo(-150, 62); g.bezierCurveTo(-160, -108, 160, -108, 150, 62); g.quadraticCurveTo(0, 20, -150, 62); g.closePath(); }, C.cap, 13); ell(g, 0, -66, 20, 13, C.cap2, 9); for (const sd of [-1, 1]) path(g, (g) => { g.moveTo(sd * 10, -62); g.quadraticCurveTo(sd * 82, -30, sd * 92, 34); }, null, 7, mix(C.cap, "#7a1020", 0.45)); path(g, (g) => { g.moveTo(-158, 62); g.quadraticCurveTo(0, 8, 158, 62); g.quadraticCurveTo(168, 96, 120, 96); g.quadraticCurveTo(0, 56, -120, 96); g.quadraticCurveTo(-168, 96, -158, 62); g.closePath(); }, mix(C.cap, "#b01a1a", 0.3), 12); ell(g, 0, -12, 38, 34, C.cap2, 9); txt(g, "1", 0, -8, 52, C === KIT ? "#ff5a2e" : C.dark); g.restore(); };
export const glove = (g, x, y, r, C, k = 1) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); path(g, (g) => g.roundRect(-40, 26, 80, 40, 12), C.shirt === KIT.shirt ? "#ffffff" : C.shirt2, 10); for (const [a, l] of [[-0.62, 66], [-0.2, 82], [0.2, 82], [0.6, 66]]) { const X = Math.sin(a) * l, Y = -Math.cos(a) * l; line(g, [[Math.sin(a) * 20, -Math.cos(a) * 20], [X, Y]], 42); } for (const [a, l] of [[-0.62, 66], [-0.2, 82], [0.2, 82], [0.6, 66]]) line(g, [[0, 0], [Math.sin(a) * l, -Math.cos(a) * l]], 23, C.glove); ell(g, 0, 8, 54, 48, C.glove, 10); g.fillStyle = C.glove; for (const a of [-0.45, 0, 0.45]) { g.beginPath(); g.arc(Math.sin(a) * 34, -Math.cos(a) * 34, 15, 0, TAU); g.fill(); } ell(g, 0, 10, 26, 24, mix(C.glove, "#ff8a1e", C.shirt === KIT.shirt ? 0.5 : 0), 0); g.restore(); };
export const drawThumb = (g, s = {}) => {
  const C = s.stone ? GREY : KIT, p = mkPen(g), hL = s.L ?? [214, 742], hR = s.R ?? [586, 742];
  if (!s.hand) {
    for (const sd of [-1, 1]) { const F = sd < 0 ? s.FL ?? [326, 930] : s.FR ?? [474, 930], hip = [400 + sd * 58, 780], dx = F[0] - hip[0], dy = F[1] - hip[1], k = s.legs === "air" ? 34 : 0, kn = [(hip[0] + F[0]) / 2 + sd * k, (hip[1] + F[1]) / 2 - k * 0.3]; p.poly(limb(hip, kn, F, 66, 50), C.sock, 11); const a = Math.atan2(F[1] - kn[1], F[0] - kn[0]) - Math.PI / 2; g.save(); g.translate(F[0], F[1]); g.rotate(s.legs === "air" ? a * 0.8 : 0); line(g, [[-22, -50], [22, -50]], 15, C.shirt2); path(g, (g) => { g.moveTo(-32, -28); g.lineTo(30, -28); g.quadraticCurveTo(44 * (sd > 0 ? 1 : 0.8), -8, 34 + sd * 30, 30); g.lineTo(-34 + sd * 30, 30); g.quadraticCurveTo(-44, -8, -32, -28); g.closePath(); }, C.boot, 11); line(g, [[-14 + sd * 8, -6], [14 + sd * 8, -6]], 7, "#fff"); g.restore(); }
    path(g, (g) => { g.moveTo(268, 728); g.lineTo(532, 728); g.lineTo(544, 846); g.lineTo(414, 848); g.lineTo(400, 806); g.lineTo(386, 848); g.lineTo(256, 846); g.closePath(); }, C.shorts, 12);
  }
  const arm = (sd, h) => { const a = [400 + sd * 116, 548], len = Math.hypot(h[0] - a[0], h[1] - a[1]), el = [(a[0] + h[0]) / 2 + sd * (Math.max(0, 70 - len * 0.12) + (sd < 0 ? s.elbL ?? 0 : 0)), (a[1] + h[1]) / 2 + (h[1] < 500 ? 0 : 20)]; p.poly(limb(a, el, h, 84, 62), C.shirt, 11); const r = Math.atan2(h[1] - el[1], h[0] - el[0]) + Math.PI / 2; glove(g, h[0], h[1], r, C); };
  const front = (h) => h[1] < 640 || s.armsFront; if (!front(hL)) arm(-1, hL); if (!front(hR)) arm(1, hR);
  // the thumb itself
  path(g, pad, C.skin, 14); g.save(); g.beginPath(); pad(g); g.clip();
  g.fillStyle = s.stone ? "rgba(60,64,90,.2)" : "rgba(190,60,60,.20)"; g.beginPath(); g.ellipse(440, 330, 260, 330, 0, 0, TAU); g.ellipse(372, 286, 186, 290, 0, 0, TAU, true); g.fill("evenodd"); if (!s.back) { g.fillStyle = "rgba(255,255,255,.28)"; g.beginPath(); g.ellipse(316, 120, 22, 46, 0.6, 0, TAU); g.fill(); }
  g.restore();
  for (const sd of [-1, 1]) path(g, (g) => { g.moveTo(400 + sd * 118, 432); g.quadraticCurveTo(400 + sd * 92, 446, 400 + sd * 60, 440); }, null, 8, C.skin2);
  if (s.back) { path(g, (g) => { g.moveTo(290, 300); g.bezierCurveTo(282, 180, 290, 66, 400, 62); g.bezierCurveTo(510, 66, 518, 180, 510, 300); g.bezierCurveTo(490, 350, 310, 350, 290, 300); g.closePath(); }, "#ffd9d2", 12); path(g, (g) => { g.moveTo(304, 306); g.quadraticCurveTo(400, 236, 496, 306); g.quadraticCurveTo(400, 356, 304, 306); g.closePath(); }, "#fff4f0", 0); path(g, (g) => { g.moveTo(330, 190); g.quadraticCurveTo(334, 120, 372, 100); }, null, 16, "#ffffff"); for (const y of [392, 414, 436]) path(g, (g) => { g.moveTo(318, y); g.quadraticCurveTo(400, y - 18, 482, y); }, null, 8, C.skin2); }
  else { whorl(g, 400, 126, 0.84, C.skin2, s.cap ? 0 : 1); mug(g, 400, 262, 1, s, C); }
  // jersey
  const shirt = (g) => { g.moveTo(266, 500); g.quadraticCurveTo(400, 552, 534, 500); g.quadraticCurveTo(560, 640, 546, 756); g.quadraticCurveTo(400, 790, 254, 756); g.quadraticCurveTo(240, 640, 266, 500); g.closePath(); };
  path(g, shirt, C.shirt, 13); g.save(); g.beginPath(); shirt(g); g.clip(); for (const sd of [-1, 1]) line(g, [[400 + sd * 112, 500], [400 + sd * 122, 780]], 22, C.shirt2); g.fillStyle = "rgba(30,0,70,.18)"; g.beginPath(); g.ellipse(560, 680, 120, 260, 0.1, 0, TAU); g.fill(); g.restore(); path(g, shirt, null, 13);
  path(g, (g) => { g.moveTo(260, 494); g.quadraticCurveTo(400, 546, 540, 494); g.lineTo(544, 530); g.quadraticCurveTo(400, 584, 256, 530); g.closePath(); }, C.shirt2, 11); txt(g, "1", 400, 674, 132, C.shirt2);
  if (s.stone) for (const P of [[[300, 120], [330, 160], [318, 200]], [[500, 600], [470, 640], [496, 690], [476, 720]], [[300, 640], [326, 668]]]) line(g, P, 8, C.dark);
  if (s.cap && !s.back) drawCap(g, 400, 118 - (s.capY ?? 0), s.capR ?? 0, C);
  if (s.sweat) for (const [x, y, r] of [[236, 190, 20], [566, 160, 22], [580, 290, 17], [222, 330, 16]]) { const d = ((s.sweat * 5 + x) % 46); path(g, (g) => { g.moveTo(x, y + d - r * 1.8); g.quadraticCurveTo(x + r * 1.4, y + d + r * 0.6, x, y + d + r); g.quadraticCurveTo(x - r * 1.4, y + d + r * 0.6, x, y + d - r * 1.8); }, "#8fe0ff", 7); }
  if (front(hL)) arm(-1, hL); if (front(hR)) arm(1, hR);
};
const OX = 300, OY = 260;
const tkey = (s) => ["TK", s.expr, [...(s.L ?? []), ...(s.R ?? []), ...(s.FL ?? []), ...(s.FR ?? [])].map((v) => q(v / 5, 1)), s.legs, (s.look ?? []).map((v) => q(v, 4)), q(s.blink, 2), s.cap, q(s.capY, 0.2), q(s.capR, 10), s.back, s.stone, q(s.sweat, 1), q(s.mo, 1), s.res].join("|");
export const thumb = (s) => { const H = s.H ?? 1.9, full = 1000 + OY + 40; return card({ key: tkey(s), cw: 800 + OX * 2, ch: full, scale: s.res ?? 1.1, draw: (g) => { g.translate(OX, OY); drawThumb(g, s); }, h: H * full / 1000, x: s.x, y: (s.y ?? 0) - 0.075 * H * 1 , z: s.z, yaw: s.yaw ?? 0, rz: s.rz, rx: s.rx, flip: s.flip, shadow: s.shadow, opacity: s.opacity, tint: s.tint }); };
/** chest (row 560) at (cx, cy) whatever the roll */
export const flyT = (s) => { const H = s.H ?? 1.9, r = 0.48 * H, z = s.rz ?? 0; return thumb({ legs: "air", shadow: false, ...s, x: s.cx + Math.sin(z) * r, y: s.cy - Math.cos(z) * r + 0.075 * H }); };

// ---------------- football with a face (500 x 500) ----------------
export const drawBallF = (g, s = {}) => { const e = s.expr ?? "smug", sq = s.sq ?? 0; g.save(); g.translate(250, 250); g.scale(1 + sq * 0.5, 1 - sq); ell(g, 0, 0, 206, 206, "#ffffff", 16); g.save(); g.beginPath(); g.arc(0, 0, 200, 0, TAU); g.clip(); g.rotate(s.rot ?? 0);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.save(); g.rotate(a); path(g, (g) => { for (let k = 0; k < 5; k++) { const b = k / 5 * TAU - Math.PI / 2; g.lineTo(Math.cos(b) * 62, -186 + Math.sin(b) * 52); } g.closePath(); }, "#2b2560", 11); line(g, [[0, -136], [0, -104]], 9); g.restore(); } g.restore();
  g.save(); g.beginPath(); g.arc(0, 0, 200, 0, TAU); g.arc(-30, -34, 196, 0, TAU, true); g.fillStyle = "rgba(60,40,140,.22)"; g.fill("evenodd"); g.restore();
  ell(g, 0, 8, 124, 116, "#ffffff", 0); const [lx, ly] = s.look ?? [0, 0];
  for (const sd of [-1, 1]) { const x = sd * 48; if (e === "laugh") { path(g, (g) => g.arc(x, 0, 30, Math.PI * 1.1, Math.PI * 1.9), null, 14); continue; } ell(g, x, -16, e === "shock" ? 46 : 40, e === "shock" ? 50 : 42, "#fff", 11); ell(g, x + lx * 16, -14 + ly * 16, e === "shock" ? 12 : 18, e === "shock" ? 12 : 18, INK, 0); if (e === "smug") { g.save(); g.beginPath(); g.ellipse(x, -16, 40, 42, 0, 0, TAU); g.clip(); g.fillStyle = "#ffd257"; g.fillRect(x - 60, -90, 120, 70); line(g, [[x - 50, -20], [x + 50, -20]], 11); g.restore(); ell(g, x, -16, 40, 42, null, 11); } }
  if (e === "laugh") { path(g, (g) => { g.moveTo(-66, 34); g.quadraticCurveTo(0, 48, 66, 34); g.bezierCurveTo(54, 120, -54, 120, -66, 34); }, "#5a1428", 12); ell(g, 8, 86, 32, 18, "#ff7a86", 0); } else if (e === "shock") ell(g, 0, 72, 24, 32, "#5a1428", 11); else path(g, (g) => { g.moveTo(-38, 56); g.quadraticCurveTo(24, 84, 62, 36); }, null, 13);
  g.restore(); };
export const ballF = (s) => card({ key: ["BF", s.expr, q(s.rot, 10), q(s.sq, 10), (s.look ?? []).map((v) => q(v, 4)), s.res].join("|"), cw: 500, ch: 500, scale: s.res ?? 1, h: s.h ?? 0.4, x: s.x, y: s.y, z: s.z, yaw: 0, rz: s.rz, shadow: s.shadow ?? true, opacity: s.opacity, draw: (g) => drawBallF(g, s) });
/** one finger with a face, pointing left->right tip at (0,0) ; used wrapped around a phone's left edge */
export const finger = (g, x, y, r, k, s) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); path(g, (g) => { g.moveTo(-420, -96); g.lineTo(0, -100); g.bezierCurveTo(130, -100, 130, 100, 0, 100); g.lineTo(-420, 96); }, SKIN, 14); g.fillStyle = "rgba(190,60,60,.18)"; g.beginPath(); g.moveTo(-420, 40); g.lineTo(0, 46); g.quadraticCurveTo(70, 40, 92, 10); g.quadraticCurveTo(90, 92, 0, 93); g.lineTo(-420, 90); g.fill(); for (const d of [0, 20]) path(g, (g) => { g.moveTo(-150 - d, -60); g.quadraticCurveTo(-138 - d, 0, -150 - d, 60); }, null, 7, SKIN2); g.save(); g.rotate(-r); mug(g, 4, -18, 0.62, s); g.restore(); g.restore(); };
