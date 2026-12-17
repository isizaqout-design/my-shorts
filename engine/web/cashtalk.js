// Talking-money kit: banknotes with engraved portraits that act, coins with arms and legs, a wallet, an X-ray sausage dog, candy-shop cast.
// bill({k: one|five|ten|twenty, expr, L, R (hand px), look, sx (stretch), legs, ph, tears, tone (1 engraved .. 0 full colour), back, drip, x,y,z,h,rz}) canvas 900 x 760, soles at 735
// money({expr, L, R, goo, fur, ph, look, x,y,z,h,rz}) = coin with limbs, canvas 500 x 560, soles at 540 ; wallet({part: back|front}) ; xdog({u, n, wag, step})
import { card } from "./engine.js";
import { LOOK, face } from "./castaway.js";
import { addLook, HAIR } from "./dreamlab.js";
import { itemFace } from "./lostfound.js";
import { limb, mkPen } from "./mascots.js";
import { INK, mix } from "./toon.js";
const TAU = Math.PI * 2, q = (v, n) => Math.round((v ?? 0) * n) / n;
const path = (g, fn, fill, lw = 11, stroke = INK) => { g.beginPath(); fn(g); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.lineJoin = g.lineCap = "round"; g.stroke(); } };
const ell = (g, x, y, rx, ry, fill, lw = 11, rot = 0) => path(g, (g) => g.ellipse(x, y, rx, ry, rot, 0, TAU), fill, lw);
const line = (g, pts, lw, col = INK) => path(g, (g) => pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)), null, lw, col);
const pl = (g, pts, fill, lw = 11) => path(g, (g) => { pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); }, fill, lw);
const txt = (g, t, x, y, s, c, mw) => { g.fillStyle = c; g.font = `bold ${s}px 'Archivo Black'`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, x, y, mw); };

// ---------------- cast ----------------
const COAT = "#6fcf3a", COAT2 = "#4fae22";
addLook("ctMe", { skin: "#b9774a", shirt: COAT, cuff: "#ffd23e", shorts: "#2f4a9a", foot: "#ffd23e", boots: true, brow: "#1d1420",
  cloth: (g) => { line(g, [[400, 430], [400, 720]], 9, COAT2); for (const y of [500, 575, 650]) { ell(g, 400, y, 17, 17, "#ffd23e", 7); } for (const sd of [-1, 1]) path(g, (g) => g.roundRect(400 + sd * 66 - 32, 590, 64, 60, 12), "#8ce458", 8); } },
  { hairBack: (g) => { ell(g, 400, 262, 196, 190, COAT2, 13); for (const sd of [-1, 1]) ell(g, 400 + sd * 92, 82, 58, 56, COAT, 12); },
    hairFn: (g) => { for (const [x, y, r] of [[300, 172, 34], [346, 150, 38], [400, 142, 40], [454, 150, 38], [500, 172, 34]]) ell(g, x, y, r, r * 0.9, "#1d1420", 9); for (const [x, y, r] of [[300, 172, 27], [346, 150, 32], [400, 142, 34], [454, 150, 32], [500, 172, 27]]) ell(g, x, y, r, r * 0.9, "#2b1f30", 0);
      g.beginPath(); g.ellipse(400, 262, 196, 190, 0, 0, TAU); g.moveTo(400 + 148, 278); g.ellipse(400, 278, 148, 146, 0, 0, TAU); g.fillStyle = COAT; g.fill("evenodd"); ell(g, 400, 262, 196, 190, null, 13); ell(g, 400, 278, 148, 146, null, 10);
      for (const sd of [-1, 1]) { const x = 400 + sd * 92; ell(g, x, 82, 58, 56, COAT, 0); path(g, (g) => g.arc(x, 82, 57, Math.PI * 0.86, Math.PI * 2.14), null, 12); ell(g, x, 78, 38, 38, "#fff", 9); ell(g, x - sd * 6, 80, 17, 19, INK, 0); ell(g, x - sd * 6 - 6, 72, 6, 6, "#fff", 0); } for (const sd of [-1, 1]) ell(g, 400 + sd * 24, 112, 5, 5, COAT2, 0); } });
const VIO = "#8a3fd8";
export const popStache = (g, sw = 0) => { const S = (g) => { g.moveTo(400, 322); g.bezierCurveTo(350, 300, 300, 330, 262, 346 + sw); g.bezierCurveTo(226, 356 + sw, 206, 330 + sw, 222, 306 + sw); g.bezierCurveTo(232, 292 + sw, 256, 296 + sw, 254, 314 + sw); g.bezierCurveTo(230, 306 + sw, 236, 336 + sw, 258, 330 + sw); g.bezierCurveTo(262, 400 + sw, 360, 392, 400, 350); g.bezierCurveTo(440, 392, 538, 400 + sw, 542, 330 + sw); g.bezierCurveTo(564, 336 + sw, 570, 306 + sw, 546, 314 + sw); g.bezierCurveTo(544, 296 + sw, 568, 292 + sw, 578, 306 + sw); g.bezierCurveTo(594, 330 + sw, 574, 356 + sw, 538, 346 + sw); g.bezierCurveTo(500, 330, 450, 300, 400, 322); g.closePath(); }; path(g, S, VIO, 10); line(g, [[318, 352], [360, 346]], 7, "#b884f0"); line(g, [[440, 346], [482, 352]], 7, "#b884f0"); };
addLook("ctPop", { skin: "#f7c6a2", nose: "#f08a7a", shirt: "#ffffff", cuff: "#ff5a96", shorts: "#4a3a7a", foot: "#e3243b", brow: VIO,
  cloth: (g) => { g.fillStyle = "#ff8ab8"; for (let x = 286; x < 530; x += 48) g.fillRect(x, 410, 24, 320); path(g, (g) => g.roundRect(312, 500, 176, 260, 20), "#ff8a2e", 10); ell(g, 400, 590, 40, 40, "#fff", 8); path(g, (g) => { for (let a = 0; a < 13; a += 0.3) g.lineTo(400 + Math.cos(a) * a * 2.7, 590 + Math.sin(a) * a * 2.7); }, null, 9, "#e3243b"); for (const sd of [-1, 1]) pl(g, [[400, 448], [400 + sd * 64, 414], [400 + sd * 64, 486]], "#22b8c8", 9); ell(g, 400, 449, 17, 19, "#22b8c8", 8); },
  extra: (g, s) => { popStache(g, s.expr === "cheer" ? -12 : s.expr === "worry" || s.expr === "sad" ? 10 : 0); for (const sd of [-1, 1]) { path(g, (g) => g.arc(400 + sd * 59, 258, 63, 0, TAU), null, 22); path(g, (g) => g.arc(400 + sd * 59, 258, 63, 0, TAU), null, 11, "#ffc928"); } } },
  { hairBack: (g) => { for (const sd of [-1, 1]) for (const [dx, dy, r] of [[150, -36, 46], [178, 4, 50], [160, 46, 40]]) ell(g, 400 + sd * dx, 246 + dy, r, r, VIO, 12); for (const sd of [-1, 1]) for (const [dx, dy, r] of [[150, -36, 38], [178, 4, 42], [160, 46, 32]]) ell(g, 400 + sd * dx, 246 + dy, r, r, VIO, 0); }, hairFn: (g) => { path(g, (g) => g.arc(352, 190, 40, 3.5, 4.6), null, 12, "#fff2e4"); path(g, (g) => { g.moveTo(392, 130); g.quadraticCurveTo(380, 84, 420, 76); g.quadraticCurveTo(404, 100, 414, 130); }, VIO, 9); } });
const stripes = (c, n = 56) => (g) => { g.fillStyle = c; for (let y = 452; y < 720; y += n) g.fillRect(260, y, 290, n * 0.45); };
const dots = (c) => (g) => { for (const [x, y] of [[320, 490], [372, 560], [440, 500], [486, 580], [330, 640], [420, 650], [480, 680]]) ell(g, x, y, 13, 13, c, 0); };
const freck = (g) => { for (const [x, y] of [[-96, 34], [-78, 46], [-104, 54], [96, 34], [78, 46], [104, 54]]) ell(g, 400 + x, 270 + y, 6, 5, "#d8804a", 0); };
addLook("ctNose", { skin: "#ffd9bc", nose: "#f59a84", shirt: "#ffb52e", cuff: "#ffffff", shorts: "#3a5ad0", foot: "#e3243b", brow: "#d8642a", cloth: stripes("#ffffff"), extra: freck }, { hairFn: (g) => path(g, (g) => { g.moveTo(246, 246); for (const [x, y] of [[226, 160], [272, 176], [262, 84], [326, 128], [340, 44], [396, 112], [440, 40], [470, 126], [540, 84], [530, 176], [576, 164], [554, 246], [520, 196], [470, 210], [430, 186], [380, 212], [330, 188], [284, 208]]) g.lineTo(x, y); g.closePath(); }, "#f5813a", 12) });
addLook("ctGirl", { skin: "#8a5434", shirt: "#ff5a96", cuff: "#ffd23e", shorts: "#5a3a9a", foot: "#ffffff", brow: "#1a1020", cloth: dots("#ffd23e") }, HAIR.tails("#2a1830", "#22c8f0"));
addLook("ctLady", { skin: "#f0bd94", shirt: "#8a5cf0", cuff: "#ffd0f0", shorts: "#4a3a8a", foot: "#ff5a96", brow: "#b02a4a", cloth: dots("#e0ccff") }, HAIR.bob("#d83a5a"));
addLook("ctMan", { skin: "#6e4128", shirt: "#ff7a3c", cuff: "#fff", shorts: "#2f5a6a", foot: "#fff", brow: "#17101a", cloth: stripes("#ffc27a") }, HAIR.beanie("#22b8c8", "#241a26"));
// ---------------- portraits on the notes ----------------
addLook("bOne", { skin: "#f0c8a0", shirt: "#8d3fb4", brow: "#b9b2cc" }, HAIR.perm("#f4f0fb", "#ff5aa0"));
addLook("bFive", { skin: "#e8b48a", shirt: "#444", brow: "#8a8496", extra: (g) => path(g, (g) => { g.moveTo(256, 310); g.quadraticCurveTo(270, 470, 400, 500); g.quadraticCurveTo(530, 470, 544, 310); g.quadraticCurveTo(500, 388, 452, 384); g.quadraticCurveTo(400, 412, 348, 384); g.quadraticCurveTo(300, 388, 256, 310); }, "#8a6a4a", 11) }, HAIR.cap("#8a6a4a"));
addLook("bTen", { skin: "#8a5434", shirt: "#444", brow: "#140d14" }, HAIR.afro("#2a1a22"));
export const BILL = { one: { c: "#a6e06c", d: "#4f9a24", n: "1", who: "bOne" }, five: { c: "#ffbe5c", d: "#c86a10", n: "5", who: "bFive" }, ten: { c: "#ff9ec0", d: "#c8326e", n: "10", who: "bTen" }, twenty: { c: "#7cc4ff", d: "#1f62c0", n: "20", who: "ctPop" } };
const off = document.createElement("canvas"); off.width = 660; off.height = 740; const og = off.getContext("2d");
const portrait = (g, B, s, x, y, rx, ry) => {
  og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = "source-over"; og.globalAlpha = 1; og.fillStyle = mix(B.c, "#ffffff", 0.62); og.fillRect(0, 0, 660, 740);
  og.setTransform(2, 0, 0, 2, 0, 0); og.strokeStyle = mix(B.c, "#ffffff", 0.25); og.lineWidth = 3; for (let i = 0; i < 26; i++) { og.beginPath(); og.moveTo(0, i * 15); og.lineTo(330, i * 15); og.stroke(); }
  og.save(); og.translate(165, 194); og.scale(0.84, 0.84); og.translate(-400, -272); og.beginPath(); og.moveTo(250, 520); og.quadraticCurveTo(260, 420, 400, 420); og.quadraticCurveTo(540, 420, 550, 520); og.closePath(); og.fillStyle = LOOK[B.who].shirt; og.fill(); face(og, LOOK[B.who], { who: B.who, expr: s.expr, look: s.look, blink: s.blink, sweat: 0 }); og.restore();
  const tone = s.tone ?? 1; if (tone > 0) { og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = "color"; og.globalAlpha = tone; og.fillStyle = B.d; og.fillRect(0, 0, 660, 740); og.globalCompositeOperation = "source-over"; og.globalAlpha = 1; }
  g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.clip(); g.drawImage(off, x - 165, y - 185, 330, 370); g.restore(); ell(g, x, y, rx, ry, null, 11);
};
export const drawBill = (g, s = {}) => {
  const B = BILL[s.k ?? "one"], p = mkPen(g), sx = s.sx ?? 1, W = 900 * sx + (s.pad ?? 0) * 2, cx = W / 2, hw = 386 * sx, y0 = 84, y1 = 478, L = s.L ?? [cx - hw - 20, 470], R = s.R ?? [cx + hw + 20, 470], sw = (s.sway ?? 0) * 16;
  const body = (g) => { g.moveTo(cx - hw, y0 + sw); g.bezierCurveTo(cx - hw * 0.4, y0 - 26 - sw, cx + hw * 0.4, y0 + 26 + sw, cx + hw, y0 - sw); g.lineTo(cx + hw, y1 - sw); g.bezierCurveTo(cx + hw * 0.4, y1 + 26 + sw, cx - hw * 0.4, y1 - 26 - sw, cx - hw, y1 + sw); g.closePath(); };
  if (s.legs !== "none") for (const sd of [-1, 1]) { const up = s.ph === undefined ? 0 : Math.max(0, Math.sin(s.ph * TAU + (sd > 0 ? Math.PI : 0))) * 60, x = cx + sd * 130 * sx; p.poly(limb([x, y1 - 10], [x + sd * 16, 590 - up * 0.4], [x + sd * 4, 700 - up], 34, 28), B.d, 10); ell(g, x + sd * 20, 712 - up, 54, 24, s.k === "twenty" ? "#fff" : "#e3243b", 10); }
  const arm = (sd, h) => { const a = [cx + sd * (hw - 14), 290]; p.poly(limb(a, [(a[0] + h[0]) / 2 + sd * 16, (a[1] + h[1]) / 2 + 34], h, 34, 28), B.d, 10); ell(g, h[0], h[1], 32, 30, "#fff", 9); for (const k of [-8, 8]) line(g, [[h[0] + k, h[1] + 4], [h[0] + k, h[1] + 18]], 5); };
  const inL = L[0] > cx - hw + 30, inR = R[0] < cx + hw - 30; if (!inL) arm(-1, L); if (!inR) arm(1, R);
  path(g, body, B.c, 14); g.save(); g.beginPath(); body(g); g.clip();
  g.save(); g.translate(cx, 0); g.scale(sx, 1); path(g, (g) => g.roundRect(-360, y0 + 26, 720, y1 - y0 - 52, 18), mix(B.c, "#ffffff", 0.45), 8, B.d);
  g.strokeStyle = mix(B.c, B.d, 0.35); g.lineWidth = 4; for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 262, 281, 14 + i * 12, 20 + i * 15, 0, 0, TAU); g.stroke(); }
  if (s.back) { path(g, (g) => g.roundRect(-190, 150, 380, 262, 130), B.c, 11, B.d); txt(g, B.n, 0, 290, 220, B.d); } 
  for (const sd of [-1, 1]) for (const y of [156, 408]) { ell(g, sd * 284, y, 58, 46, B.d, 0); txt(g, B.n, sd * 284, y + 4, 66, "#fff", 96); }
  if (s.drip) { const D = s.drip; for (const [x, w, l] of [[-300, 18, 90], [-236, 12, 140], [-190, 14, 60], [196, 14, 120], [252, 18, 70], [320, 12, 130]]) { path(g, (g) => g.roundRect(x - w / 2, 170, w, 40 + l * D, w / 2), B.d, 0); ell(g, x, 210 + l * D, w * 0.8, w, B.d, 0); } }
  g.restore(); g.fillStyle = "rgba(30,10,70,.12)"; g.beginPath(); g.moveTo(cx + hw * 0.2, y1 + 40); g.lineTo(cx + hw + 20, y0 + 60); g.lineTo(cx + hw + 20, y1 + 40); g.fill(); g.restore(); path(g, body, null, 14);
  if (!s.back) { g.save(); g.translate(cx, 281); g.scale(1 + (sx - 1) * 0.55, 1); portrait(g, B, s, 0, 0, 152, 176); g.restore(); }
  if (s.tears) for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const u = ((s.tears * 0.09 + i / 3 + (sd > 0 ? 0.16 : 0)) % 1), x = cx + sd * (70 + u * 190), y = 250 - Math.sin(u * 2.6) * 60 + u * u * 220; g.save(); g.globalAlpha = Math.min(1, (1 - u) * 4); path(g, (g) => { g.moveTo(x, y - 24); g.quadraticCurveTo(x + 20, y + 6, x, y + 14); g.quadraticCurveTo(x - 20, y + 6, x, y - 24); }, "#5ad0ff", 7); g.restore(); }
  if (inL) arm(-1, L); if (inR) arm(1, R);
};
const pts = (v) => (v ?? []).map((a) => q(a / 6, 1));
export const bill = (s) => card({ key: ["BL", s.k, s.expr, pts(s.L), pts(s.R), (s.look ?? []).map((v) => q(v, 4)), q(s.blink, 1), q(s.sx ?? 1, 20), s.legs, s.ph === undefined ? "n" : q(s.ph % 1, 8), s.tears ? Math.round(s.tears) : 0, q(s.tone ?? 1, 10), s.back ? 1 : 0, q(s.drip, 12), q(s.sway, 4), s.pad].join("|"), cw: 900 * (s.sx ?? 1) + (s.pad ?? 0) * 2 + 120, ch: 830, scale: s.res ?? 1.2, draw: (g) => { g.translate(60, 50); drawBill(g, s); }, h: (s.h ?? 0.5) * 830 / 760, x: s.x, y: (s.y ?? -0.02) - (s.h ?? 0.5) * 20 / 760, z: s.z, yaw: s.yaw ?? 0, rz: s.rz, flip: s.flip, shadow: s.shadow ?? true });

// ---------------- coin ----------------
export const drawMoney = (g, s = {}) => {
  const p = mkPen(g), e = s.expr ?? "happy", c = s.silver ? ["#b8c4d8", "#e4ecf8", "#8090b0"] : ["#f0a81c", "#ffd84a", "#b8700a"], L = s.L ?? [56, 380], R = s.R ?? [444, 380];
  for (const sd of [-1, 1]) { const up = s.ph === undefined ? 0 : Math.max(0, Math.sin(s.ph * TAU + (sd > 0 ? Math.PI : 0))) * 44, x = 250 + sd * 62; line(g, [[x, 390], [x + sd * 8, 516 - up]], 28); line(g, [[x, 390], [x + sd * 8, 516 - up]], 12, c[2]); ell(g, x + sd * 18, 522 - up, 40, 18, "#e3243b", 9); }
  const arm = (sd, h) => { const a = [250 + sd * 150, 270]; p.poly(limb(a, [(a[0] + h[0]) / 2 + sd * 22, (a[1] + h[1]) / 2 + 24], h, 26, 22), c[2], 9); ell(g, h[0], h[1], 26, 25, "#fff", 9); }, front = (h) => Math.abs(h[0] - 250) < 130;
  if (!front(L)) arm(-1, L); if (!front(R)) arm(1, R);
  ell(g, 250, 240, 172, 172, c[0], 14); ell(g, 250, 240, 136, 136, c[1], 8); path(g, (g) => g.arc(250, 240, 154, 3.5, 4.5), null, 14, "#fff8d0"); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; line(g, [[250 + Math.cos(a) * 160, 240 + Math.sin(a) * 160], [250 + Math.cos(a) * 168, 240 + Math.sin(a) * 168]], 5, c[2]); }
  if (e === "scream") { for (const sd of [-1, 1]) { line(g, [[250 + sd * 62, 170], [250 + sd * 22, 192], [250 + sd * 62, 214]], 14); } ell(g, 250, 290, 54, 56, "#5a1428", 10); ell(g, 250, 320, 32, 18, "#ff7a86", 0); }
  else if (e === "gross") { itemFace(g, 250, 205, 40, "stare", s.lx ?? 0); g.fillStyle = c[1]; g.fillRect(196, 258, 108, 40); path(g, (g) => { g.moveTo(206, 290); g.quadraticCurveTo(250, 256, 294, 290); g.closePath(); }, "#5a1428", 9); path(g, (g) => g.roundRect(228, 278, 44, 54, 20), "#ff7a86", 8); }
  else itemFace(g, 250, 208, 40, e, s.lx ?? 0);
  if (e === "cry" || s.tears) for (const sd of [-1, 1]) { const d = ((s.tears ?? 0) * 9) % 40; line(g, [[250 + sd * 44, 246], [250 + sd * 50, 340]], 22, "#5ad0ff"); line(g, [[250 + sd * 47, 262 + d], [250 + sd * 49, 286 + d]], 9, "#d8f6ff"); }
  if (s.goo) { path(g, (g) => { g.moveTo(96, 170); g.quadraticCurveTo(120, 50, 250, 52); g.quadraticCurveTo(380, 50, 402, 170); g.quadraticCurveTo(396, 250, 372, 240); g.quadraticCurveTo(356, 226, 352, 164); g.quadraticCurveTo(330, 130, 300, 138); g.quadraticCurveTo(282, 146, 250, 132); g.quadraticCurveTo(200, 130, 186, 146); g.quadraticCurveTo(170, 160, 168, 204); g.quadraticCurveTo(160, 236, 142, 214); g.quadraticCurveTo(136, 180, 116, 190); g.quadraticCurveTo(98, 196, 96, 170); }, "#a8e03a", 10); path(g, (g) => g.arc(190, 92, 26, 3.6, 5.0), null, 9, "#e8ffb0"); }
  if (s.fur) for (const [x, y, a] of [[130, 120, -0.6], [170, 88, -0.2], [330, 92, 0.5], [372, 130, 0.9], [110, 330, -1.0], [386, 340, 1.1], [250, 70, 0.1]]) { g.save(); g.translate(x, y); g.rotate(a); for (const k of [-10, 0, 10]) line(g, [[k * 0.4, 0], [k * 1.6, -44 + Math.abs(k)]], 8, "#8a4a26"); g.restore(); }
  if (front(L)) arm(-1, L); if (front(R)) arm(1, R);
};
export const money = (s) => card({ key: ["MY", s.expr, pts(s.L), pts(s.R), q(s.lx, 2), s.goo ? 1 : 0, s.fur ? 1 : 0, s.silver ? 1 : 0, s.ph === undefined ? "n" : q(s.ph % 1, 8), s.tears ? Math.round(s.tears) % 40 : 0].join("|"), cw: 500, ch: 560, scale: s.res ?? 1.2, draw: (g) => drawMoney(g, s), h: s.h ?? 0.3, x: s.x, y: s.y ?? -0.01, z: s.z, yaw: s.yaw ?? 0, rz: s.rz, flip: s.flip, shadow: s.shadow ?? true });

// ---------------- wallet (1200 x 760, base at 745) ----------------
export const wallet = (s) => card({ key: "WL" + s.part, cw: 1200, ch: 760, scale: 1.2, h: s.h ?? 0.5, x: s.x, y: s.y, z: s.z, yaw: s.yaw ?? 0, rz: s.rz, draw: (g) => {
  const A = "#f0562e", D = "#b83214";
  if (s.part === "back") { path(g, (g) => { g.moveTo(90, 170); g.quadraticCurveTo(600, 110, 1110, 170); g.lineTo(1130, 720); g.lineTo(70, 720); g.closePath(); }, D, 15); path(g, (g) => { g.moveTo(130, 210); g.quadraticCurveTo(600, 156, 1070, 210); }, null, 9, "#ffd0a0"); return; }
  const F = (g) => { g.moveTo(40, 360); g.quadraticCurveTo(600, 470, 1160, 360); g.quadraticCurveTo(1190, 560, 1140, 700); g.quadraticCurveTo(1120, 742, 1070, 742); g.lineTo(130, 742); g.quadraticCurveTo(80, 742, 60, 700); g.quadraticCurveTo(10, 560, 40, 360); g.closePath(); };
  path(g, F, A, 16); g.save(); g.beginPath(); F(g); g.clip(); g.fillStyle = "rgba(90,10,20,.22)"; g.fillRect(0, 660, 1200, 100); g.setLineDash([30, 22]); path(g, (g) => { g.moveTo(84, 420); g.quadraticCurveTo(600, 520, 1116, 420); g.moveTo(96, 690); g.lineTo(1104, 690); }, null, 9, "#ffd0a0"); g.setLineDash([]); g.restore(); path(g, (g) => g.roundRect(520, 486, 160, 130, 28), "#ffc928", 13); ell(g, 600, 550, 28, 28, D, 10);
} });

// ---------------- sausage dog with an X-ray belly (1500 x 760, ground 735) ; u = 0..1 coin travel, n = trips ----------------
export const xdog = (s) => card({ key: ["XD", q(s.u, 40), q(s.wag, 4), q(s.step, 6), s.happy ? 1 : 0, s.ce].join("|"), cw: 1500, ch: 760, scale: 1.1, h: s.h ?? 1.2, x: s.x, y: s.y ?? -0.015, z: s.z, yaw: 0, rz: s.rz, draw: (g) => {
  const B = "#b8622e", D = "#8a4420", T = "#f0a868", w = (s.wag ?? 0) * 50, st = (s.step ?? 0) * TAU;
  path(g, (g) => { g.moveTo(150, 360); g.quadraticCurveTo(60, 300, 60 + w, 150); g.quadraticCurveTo(110 + w * 0.6, 260, 210, 320); g.closePath(); }, B, 13);
  for (const [x, o] of [[250, 0], [360, 3.1], [960, 3.1], [1070, 0]]) { const u = Math.max(0, Math.sin(st + o)) * 36; path(g, (g) => g.roundRect(x - 42, 520 - u, 84, 190, 36), o ? D : B, 12); ell(g, x + 14, 708 - u, 62, 27, T, 11); }
  path(g, (g) => g.roundRect(130, 290, 1060, 300, 150), B, 15); path(g, (g) => { g.moveTo(240, 560); g.quadraticCurveTo(660, 610, 1080, 560); }, null, 22, T);
  // X-ray panel
  g.save(); path(g, (g) => g.roundRect(270, 258, 720, 360, 40), "#e8eef8", 15); g.beginPath(); g.roundRect(302, 290, 656, 296, 24); g.fillStyle = "#14215e"; g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(); g.clip(); g.strokeStyle = "rgba(120,190,255,.25)"; g.lineWidth = 4; for (let x = 320; x < 960; x += 46) { g.beginPath(); g.moveTo(x, 290); g.lineTo(x, 590); g.stroke(); } const bn = "#9fe0ff"; line(g, [[280, 350], [980, 350]], 20, bn); for (let i = 0; i < 13; i++) { const x = 316 + i * 52; ell(g, x, 350, 17, 24, bn, 0); path(g, (g) => { g.moveTo(x, 366); g.quadraticCurveTo(x - 34, 470, x + 6, 560); }, null, 10, "rgba(140,210,255,.55)"); }
  const cxx = 1040 - (s.u ?? 0) * 820; g.save(); g.translate(cxx, 470 + Math.sin((s.u ?? 0) * 14) * 16); g.rotate(-(s.u ?? 0) * 1.2 + 0.4); g.scale(0.52, 0.52); g.translate(-250, -260); drawMoney(g, { expr: s.ce ?? "scream", L: [40, 120], R: [460, 120] }); g.restore(); g.restore();
  for (const [x, y] of [[292, 280], [968, 280], [292, 596], [968, 596]]) ell(g, x, y, 9, 9, "#8a98b8", 5);
  // head
  path(g, (g) => { g.moveTo(1100, 350); g.quadraticCurveTo(1110, 200, 1200, 150); g.lineTo(1290, 330); g.lineTo(1190, 470); g.closePath(); }, B, 13); path(g, (g) => { g.moveTo(1160, 210); g.bezierCurveTo(1150, 90, 1300, 70, 1340, 160); g.quadraticCurveTo(1420, 200, 1476, 218); g.quadraticCurveTo(1500, 270, 1440, 296); g.quadraticCurveTo(1330, 330, 1250, 320); g.quadraticCurveTo(1170, 300, 1160, 210); }, B, 14); ell(g, 1466, 226, 32, 26, INK, 0); ell(g, 1456, 216, 8, 6, "#fff", 0);
  if (s.happy) { path(g, (g) => { g.moveTo(1300, 300); g.quadraticCurveTo(1370, 310, 1424, 290); g.quadraticCurveTo(1410, 360, 1350, 356); g.quadraticCurveTo(1310, 350, 1300, 300); }, "#5a1428", 10); path(g, (g) => g.roundRect(1344, 322, 46, 74, 22), "#ff7a86", 9); path(g, (g) => g.arc(1322, 186, 26, Math.PI * 1.1, Math.PI * 1.9), null, 13); } else { path(g, (g) => { g.moveTo(1300, 296); g.quadraticCurveTo(1370, 314, 1440, 292); }, null, 11); ell(g, 1322, 176, 34, 36, "#fff", 10); ell(g, 1330, 182, 15, 16, INK, 0); ell(g, 1325, 176, 5, 5, "#fff", 0); }
  path(g, (g) => { g.moveTo(1200, 150); g.bezierCurveTo(1110, 170, 1090, 350, 1150, 420); g.quadraticCurveTo(1220, 400, 1236, 250); g.quadraticCurveTo(1236, 180, 1200, 150); }, D, 13); path(g, (g) => { g.moveTo(1112, 376); g.quadraticCurveTo(1150, 450, 1214, 470); }, null, 44); path(g, (g) => { g.moveTo(1112, 376); g.quadraticCurveTo(1150, 450, 1214, 470); }, null, 24, "#e3243b"); ell(g, 1196, 496, 26, 26, "#ffc928", 9);
} });
