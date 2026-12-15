// Cartoon fish cards (side 3/4 view + front view). fish({who, view, expr, x,y,z,h, flip, phase, rz, held, wear, look, blink, fin})
import { card } from "./engine.js";
import { INK } from "./toon.js";
export const FISH = {
  boss: { body: "#f4503c", belly: "#ffb08a", fin: "#ffd23e", dark: "#c22f2a", pat: "none" },
  plum: { body: "#8a4fd6", belly: "#c9a2ff", fin: "#4fe0e0", dark: "#5f2fa6", pat: "dots" },
  lime: { body: "#8fd13a", belly: "#e2f7a8", fin: "#ff8ac0", dark: "#5f9a1e", pat: "spikes" },
  pearl: { body: "#fff3e6", belly: "#ffffff", fin: "#ff7a9a", dark: "#d9b9a8", pat: "patch" },
};
const P = (g, f, fill, lw = 13) => { g.beginPath(); f(g); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = g.lineCap = "round"; g.stroke(); } };
const eye = (g, x, y, r, expr, blink, look, side) => {
  const shut = blink > 0.6 || (expr === "wink" && side > 0);
  if (shut || expr === "laugh" || expr === "whistle") {
    if (expr === "whistle" && !shut) { P(g, (g) => g.arc(x, y, r, 0, 7), "#fff", 11); P(g, (g) => g.arc(x + look[0] * r * 0.45, y + look[1] * r * 0.45 - r * 0.2, r * 0.34, 0, 7), INK, 0); return; }
    P(g, (g) => g.arc(x, y + r * 0.35, r * 0.72, Math.PI * 1.1, Math.PI * 1.9), null, 14); return;
  }
  const big = expr === "shock" ? 1.2 : 1; r *= big;
  P(g, (g) => g.arc(x, y, r, 0, 7), "#ffffff", 11);
  const pr = expr === "shock" ? 0.26 : 0.44, px = x + look[0] * r * 0.42, py = y + look[1] * r * 0.42;
  P(g, (g) => g.arc(px, py, r * pr, 0, 7), INK, 0); P(g, (g) => g.arc(px - r * 0.13, py - r * 0.15, r * 0.13, 0, 7), "#fff", 0);
  if (expr === "smug" || expr === "bored") { g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.fillStyle = eye.lid; g.fillRect(x - r, y - r, 2 * r, r * 0.92); g.restore(); P(g, (g) => { g.moveTo(x - r, y - r * 0.08); g.lineTo(x + r, y - r * 0.08); }, null, 11); P(g, (g) => g.arc(x, y, r, 0, 7), null, 11); }
  if (expr === "shock") P(g, (g) => { g.moveTo(x - r * 0.6, y - r * 1.45); g.quadraticCurveTo(x, y - r * 1.8, x + r * 0.6, y - r * 1.45); }, null, 12);
  if (expr === "evil") P(g, (g) => { g.moveTo(x - side * r * 1.0, y - r * 0.5); g.lineTo(x + side * r * 1.1, y - r * 1.25); }, null, 17);
};
const mouth = (g, x, y, s, expr) => {
  if (expr === "shock") P(g, (g) => g.ellipse(x, y + 8 * s, 26 * s, 36 * s, 0, 0, 7), "#6a1430", 11);
  else if (expr === "grin" || expr === "laugh" || expr === "evil" || expr === "wink") { P(g, (g) => { g.moveTo(x - 60 * s, y - 14 * s); g.quadraticCurveTo(x, y + 8 * s, x + 60 * s, y - 14 * s); g.quadraticCurveTo(x + 40 * s, y + 62 * s, x, y + 62 * s); g.quadraticCurveTo(x - 40 * s, y + 62 * s, x - 60 * s, y - 14 * s); }, "#6a1430", 11); g.save(); g.clip(); P(g, (g) => g.ellipse(x, y + 62 * s, 32 * s, 24 * s, 0, 0, 7), "#ff8a9a", 0); g.restore(); }
  else if (expr === "whistle") P(g, (g) => g.ellipse(x, y + 6 * s, 15 * s, 17 * s, 0, 0, 7), "#6a1430", 11);
  else if (expr === "smug") P(g, (g) => { g.moveTo(x - 44 * s, y + 8 * s); g.quadraticCurveTo(x + 10 * s, y + 34 * s, x + 50 * s, y - 14 * s); }, null, 13);
  else P(g, (g) => { g.moveTo(x - 34 * s, y); g.quadraticCurveTo(x, y + 24 * s, x + 34 * s, y); }, null, 13);
};
const specs = (g, a, b, kind) => {
  const r = (a[2] + b[2]) / 2 + 12;
  if (kind === "shades") { for (const q of [a, b]) P(g, (g) => { g.moveTo(q[0] - r * 1.05, q[1] - r * 0.62); g.lineTo(q[0] + r * 1.05, q[1] - r * 0.62); g.quadraticCurveTo(q[0] + r, q[1] + r * 0.8, q[0], q[1] + r * 0.8); g.quadraticCurveTo(q[0] - r, q[1] + r * 0.8, q[0] - r * 1.05, q[1] - r * 0.62); }, "#17131f", 11); for (const q of [a, b]) P(g, (g) => { g.moveTo(q[0] - r * 0.5, q[1] - r * 0.35); g.lineTo(q[0] - r * 0.05, q[1] - r * 0.35); g.lineTo(q[0] - r * 0.45, q[1] + r * 0.3); g.closePath(); }, "rgba(255,255,255,.55)", 0); }
  else for (const q of [a, b]) { P(g, (g) => g.arc(q[0], q[1], r, 0, 7), "rgba(190,230,255,.28)", 0); P(g, (g) => g.arc(q[0], q[1], r, 0, 7), null, 24); g.save(); g.beginPath(); g.arc(q[0], q[1], r, 0, 7); g.lineWidth = 11; g.strokeStyle = "#f2c14e"; g.stroke(); g.restore(); }
  P(g, (g) => { g.moveTo(a[0] + r * 0.9, a[1]); g.lineTo(b[0] - r * 0.9, b[1]); }, null, 14);
};
export const creditCard = (g, x, y, w, rot, hide = false) => {
  const h = w * 0.63; g.save(); g.translate(x, y); g.rotate(rot);
  P(g, (g) => g.roundRect(-w / 2, -h / 2, w, h, w * 0.08), "#2c2f8f", w * 0.045); g.save(); g.clip(); g.fillStyle = "#4a56d8"; g.beginPath(); g.moveTo(-w / 2, h / 2); g.lineTo(w * 0.1, -h / 2); g.lineTo(w * 0.36, -h / 2); g.lineTo(-w * 0.2, h / 2); g.fill(); g.restore();
  P(g, (g) => g.roundRect(-w * 0.38, -h * 0.2, w * 0.19, h * 0.26, w * 0.025), "#ffd23e", w * 0.022);
  g.fillStyle = "#fff"; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(-w * 0.37 + i * w * 0.21 + j * w * 0.055, h * 0.24, w * 0.018, 0, 7); g.fill(); }
  g.font = `bold ${w * 0.125}px 'Archivo Black'`; g.textAlign = "right"; g.textBaseline = "middle"; g.fillText("CARD", w * 0.42, -h * 0.3); g.restore();
};
/** side view on a 900 x 640 canvas, nose to the right */
const drawSide = (g, s) => {
  const c = FISH[s.who], k = Math.sin(s.phase * Math.PI * 2), round = s.who === "lime" ? 1.14 : s.who === "pearl" ? 0.9 : 1; eye.lid = c.body;
  g.save(); g.translate(450, 330); g.scale(1, round); g.translate(-450, -330);
  // tail: two flowing lobes
  P(g, (g) => { g.moveTo(292, 318); g.bezierCurveTo(230, 250, 150, 130 + k * 40, 52, 150 + k * 60); g.bezierCurveTo(86, 230 + k * 40, 110, 270, 128, 326 + k * 30); g.bezierCurveTo(100, 390, 80, 440 + k * 40, 40, 520 + k * 50); g.bezierCurveTo(150, 530 + k * 40, 236, 420, 292, 346); g.closePath(); }, c.fin);
  for (const [x, y] of [[96, 190], [150, 250], [140, 408], [84, 478]]) P(g, (g) => { g.moveTo(262, y < 330 ? 306 : 356); g.lineTo(x + 20, y + k * 44); }, null, 6);
  // dorsal crest
  P(g, (g) => { g.moveTo(330, 214); for (let i = 0; i < 4; i++) { const x = 330 + i * 62; g.quadraticCurveTo(x + 2, 130 - (i === 1 || i === 2 ? 34 : 0), x - 18 + k * 12, 78 - (i === 1 || i === 2 ? 30 : 0) + i * 6); g.quadraticCurveTo(x + 50, 120, x + 62, 176); } g.closePath(); }, c.fin);
  // belly fins
  P(g, (g) => { g.moveTo(390, 468); g.quadraticCurveTo(350, 560 + k * 14, 300, 590 + k * 18); g.quadraticCurveTo(440, 600, 486, 486); g.closePath(); }, c.fin);
  if (c.pat === "spikes") for (let i = 0; i < 13; i++) { const a = -2.75 + i * 0.44, x = 486 + Math.cos(a) * 214, y = 328 + Math.sin(a) * 166; P(g, (g) => { g.moveTo(x - Math.sin(a) * 20, y + Math.cos(a) * 20); g.lineTo(x + Math.cos(a) * 46, y + Math.sin(a) * 46); g.lineTo(x + Math.sin(a) * 20, y - Math.cos(a) * 20); }, c.dark, 9); }
  // body
  const body = (g) => { g.moveTo(268, 330); g.bezierCurveTo(330, 200, 430, 160, 520, 162); g.bezierCurveTo(640, 166, 716, 240, 716, 336); g.bezierCurveTo(716, 440, 620, 500, 510, 498); g.bezierCurveTo(410, 494, 330, 440, 268, 330); g.closePath(); };
  P(g, body, c.body, 0); g.save(); g.beginPath(); body(g); g.clip();
  P(g, (g) => g.ellipse(540, 520, 260, 140, -0.05, 0, 7), c.belly, 0);
  if (c.pat === "dots") for (const [x, y, r] of [[360, 290, 20], [412, 236, 15], [420, 340, 24], [480, 206, 16], [350, 360, 13]]) P(g, (g) => g.arc(x, y, r, 0, 7), c.dark, 0);
  if (c.pat === "patch") { P(g, (g) => g.ellipse(400, 200, 90, 70, 0.3, 0, 7), "#2b2638", 0); P(g, (g) => g.ellipse(330, 400, 70, 54, 0.3, 0, 7), "#ff9a3a", 0); }
  if (c.pat === "none") { g.globalAlpha = 0.5; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) P(g, (g) => g.arc(330 + i * 52, 270 + j * 52 + (i % 2) * 24, 24, -1.2, 1.2), null, 7); g.globalAlpha = 1; }
  g.globalAlpha = 0.35; P(g, (g) => g.ellipse(520, 190, 120, 22, 0.1, 0, 7), "#fff", 0); g.globalAlpha = 1; g.restore(); P(g, body, null);
  // gill + cheek
  P(g, (g) => g.arc(430, 340, 70, -0.8, 0.8), null, 9);
  g.globalAlpha = 0.5; P(g, (g) => g.ellipse(548, 396, 34, 20, 0, 0, 7), "#ff8a9a", 0); g.globalAlpha = 1;
  const A = [560, 282, 58], B = [670, 276, 46]; eye(g, ...B, s.expr, s.blink, s.look, 1); eye(g, ...A, s.expr, s.blink, s.look, -1);
  if (s.wear) specs(g, A, B, s.wear);
  mouth(g, 632, 388, 0.86, s.expr);
  // arm fin
  if (s.held === "card") { creditCard(g, 744, 486 + k * 8, 270, -0.2 + k * 0.06); P(g, (g) => { g.moveTo(474, 390); g.bezierCurveTo(540, 400, 600, 430, 650, 470 + k * 8); g.bezierCurveTo(670, 520, 610, 540, 560, 520); g.bezierCurveTo(500, 490, 460, 440, 474, 390); }, c.fin, 12); }
  else { const w = (s.fin ?? 0) + k * 0.25; g.save(); g.translate(470, 396); g.rotate(w); P(g, (g) => { g.moveTo(10, -20); g.bezierCurveTo(-60, 0, -130, 60, -120, 100); g.bezierCurveTo(-70, 120, 10, 80, 26, 24); g.closePath(); }, c.fin, 12); P(g, (g) => { g.moveTo(-8, 10); g.lineTo(-84, 78); }, null, 6); g.restore(); }
  g.restore();
};
/** front view on a 640 x 640 canvas */
const drawFront = (g, s) => {
  const c = FISH[s.who], k = Math.sin(s.phase * Math.PI * 2); eye.lid = c.body;
  P(g, (g) => { g.moveTo(250, 170); g.quadraticCurveTo(250, 80, 232 + k * 8, 46); g.quadraticCurveTo(290, 70, 300, 96); g.quadraticCurveTo(310, 40, 326 + k * 8, 14); g.quadraticCurveTo(350, 60, 352, 96); g.quadraticCurveTo(370, 60, 412 + k * 8, 50); g.quadraticCurveTo(390, 100, 392, 170); g.closePath(); }, c.fin);
  for (const d of [-1, 1]) { g.save(); g.translate(320 + d * 176, 372); g.scale(d, 1); g.rotate(-0.1 + k * 0.28 * (s.flap ?? 1) + (s.fin ?? 0)); P(g, (g) => { g.moveTo(-10, -28); g.bezierCurveTo(60, -60, 120, -30, 128, 20); g.bezierCurveTo(110, 70, 40, 60, -10, 36); g.closePath(); }, c.fin, 12); P(g, (g) => { g.moveTo(14, 4); g.lineTo(92, 10); }, null, 6); g.restore(); }
  if (c.pat === "spikes") for (let i = 0; i < 16; i++) { const a = i * 0.3927 + 0.2, x = 320 + Math.cos(a) * 196, y = 340 + Math.sin(a) * 184; P(g, (g) => { g.moveTo(x - Math.sin(a) * 18, y + Math.cos(a) * 18); g.lineTo(x + Math.cos(a) * 42, y + Math.sin(a) * 42); g.lineTo(x + Math.sin(a) * 18, y - Math.cos(a) * 18); }, c.dark, 9); }
  const body = (g) => g.ellipse(320, 340, 198, 186, 0, 0, 7);
  P(g, body, c.body, 0); g.save(); g.beginPath(); body(g); g.clip(); P(g, (g) => g.ellipse(320, 520, 190, 130, 0, 0, 7), c.belly, 0);
  if (c.pat === "dots") for (const [x, y, r] of [[200, 210, 20], [320, 186, 16], [440, 214, 18]]) P(g, (g) => g.arc(x, y, r, 0, 7), c.dark, 0);
  if (c.pat === "patch") P(g, (g) => g.ellipse(420, 210, 100, 90, 0.3, 0, 7), "#2b2638", 0);
  g.globalAlpha = 0.35; P(g, (g) => g.ellipse(320, 186, 90, 20, 0, 0, 7), "#fff", 0); g.restore(); P(g, body, null);
  g.globalAlpha = 0.5; for (const d of [-1, 1]) P(g, (g) => g.ellipse(320 + d * 136, 402, 30, 18, 0, 0, 7), "#ff8a9a", 0); g.globalAlpha = 1;
  const A = [246, 300, 62], B = [394, 300, 62]; eye(g, ...A, s.expr, s.blink, s.look, -1); eye(g, ...B, s.expr, s.blink, s.look, 1); if (s.wear) specs(g, A, B, s.wear);
  mouth(g, 320, 418, 1, s.expr);
};
export const drawFish = (g, s) => { s = { who: "boss", expr: "neutral", blink: 0, look: [0.3, 0], phase: 0, ...s }; (s.view === "front" ? drawFront : drawSide)(g, s); };
export const fish = (s) => {
  const ph = Math.round((((s.phase ?? 0) % 1) + 1) * 12) / 12 % 1, lk = (s.look ?? [0.3, 0]).map((v) => Math.round(v * 4) / 4), bl = (s.blink ?? 0) > 0.6 ? 1 : 0;
  const S = { who: "boss", expr: "neutral", ...s, phase: ph, look: lk, blink: bl }, fr = s.view === "front";
  return card({ key: ["FISH", S.who, S.view, S.expr, ph, lk, bl, S.held, S.wear, S.fin].join("|"), cw: fr ? 640 : 900, ch: 640, scale: s.res ?? 1, h: s.h ?? 0.3, x: s.x + Math.sin(s.rz ?? 0) * (s.h ?? 0.3) / 2, y: s.y - Math.cos(s.rz ?? 0) * (s.h ?? 0.3) / 2, z: s.z, yaw: s.yaw ?? 0, rz: s.rz, flip: s.flip, shadow: false, tint: s.tint, opacity: s.opacity, draw: (g) => drawFish(g, S) });
};
