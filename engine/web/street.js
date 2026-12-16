// Suburban street kit: robot mower (3D, LED face), houses, cars, flying saucer, drone + 2D cast looks (me / kid / cop / old / curl) and the alien driver.
// folk({who: "mowMe"|"droneKid"|"cop"|"nightcap"|"curlers", ...}) = castaway's cast() with new LOOK entries ; alien({expr, L, R, ...})
import { THREE, mat, box, cyl, sphere, plane, group, tex, dynTex, card } from "./engine.js";
import { LOOK, cast } from "./castaway.js";
import { limb, mkPen } from "./mascots.js";
import { INK, mix } from "./toon.js";
import { rbox } from "./props.js";
const TAU = Math.PI * 2, HP = Math.PI / 2, q = (v, n) => Math.round((v ?? 0) * n) / n;
const path = (g, fn, fill, lw = 11, stroke = INK) => { g.beginPath(); fn(g); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.lineJoin = g.lineCap = "round"; g.stroke(); } };
const ell = (g, x, y, rx, ry, fill, lw = 11, rot = 0) => path(g, (g) => g.ellipse(x, y, rx, ry, rot, 0, TAU), fill, lw);
const line = (g, pts, lw, col = INK) => path(g, (g) => pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)), null, lw, col);
const pl = (g, pts, fill, lw = 11) => path(g, (g) => { pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); }, fill, lw);
const capHair = (g, col, y = -44) => path(g, (g) => { g.moveTo(246, 270 + y + 24); g.bezierCurveTo(236, 90, 564, 90, 554, 270 + y + 24); g.bezierCurveTo(520, 270 + y - 44, 470, 270 + y - 58, 400, 270 + y - 40); g.bezierCurveTo(330, 270 + y - 58, 280, 270 + y - 44, 246, 270 + y + 24); g.closePath(); }, col, 12);

// ---------------- held props ----------------
/** big battery, centre (x, y) */
export const drawBattery = (g, x, y, k = 1, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); path(g, (g) => g.rect(-26, -124, 52, 30), "#d8dce8", 11); path(g, (g) => g.roundRect(-72, -100, 144, 210, 18), "#2b2b38", 12); g.fillStyle = "#ffb41e"; g.fillRect(-66, -94, 132, 62); pl(g, [[14, -26], [-34, 40], [-6, 40], [-16, 94], [34, 22], [6, 22]], "#ffe14a", 7); line(g, [[-50, -80], [-50, -48]], 8, "#fff3b8"); g.restore(); };
const controller = (g, x, y) => { line(g, [[x + 50, y - 20], [x + 74, y - 110]], 14); ell(g, x + 75, y - 114, 12, 12, "#e5322d", 8); path(g, (g) => g.roundRect(x - 92, y - 40, 184, 84, 30), "#f4f6fc", 11); for (const sd of [-1, 1]) { ell(g, x + sd * 48, y, 24, 24, "#2b2b38", 7); ell(g, x + sd * 48 + 5, y - 8, 12, 12, "#8a93a8", 0); } ell(g, x, y - 16, 8, 8, "#2fd06a", 0); };
/** ticket paper (w 620 x h 800 design) with its top-left at (0,0) */
export const drawTicket = (g, big = true) => {
  pl(g, [[0, 0], [620, 0], [620, 770], ...Array.from({ length: 20 }, (_, i) => [620 - (i + 0.5) * 31, i % 2 ? 770 : 806]), [0, 770]], "#fff6d8", 14);
  g.fillStyle = "#7a35d8"; g.fillRect(7, 7, 606, 150); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 84px 'Archivo Black'"; g.fillText("TICKET", 350, 86, 400);
  g.save(); g.translate(92, 82); ell(g, 0, 8, 62, 20, "#c8f04a", 8); path(g, (g) => g.arc(0, 0, 30, Math.PI, 0), "#8fe8ff", 8); g.restore();
  if (!big) { g.fillStyle = INK; for (let i = 0; i < 4; i++) g.fillRect(70, 250 + i * 110, i % 2 ? 360 : 480, 46); return; }
  g.fillStyle = INK; g.font = "bold 92px 'Archivo Black'"; g.fillText("YOU'RE IN", 310, 250, 540); g.fillStyle = "#e3243b"; g.font = "bold 128px 'Archivo Black'"; g.fillText("MY SPOT", 310, 360, 560);
  line(g, [[60, 440], [560, 440]], 8, "#b8a890");
  g.fillStyle = INK; g.font = "bold 66px 'Archivo Black'"; g.fillText("MOVE YOUR HOUSE", 310, 506, 540); g.fillText("BY", 310, 582, 540); g.fillStyle = "#e3243b"; g.font = "bold 136px 'Archivo Black'"; g.fillText("3:12 AM", 310, 686, 540);
};

// ---------------- cast looks ----------------
const bunny = (g, x, y, sd) => { for (const k of [-1, 1]) ell(g, x + sd * 10 + k * 15, y - 34, 11, 32, "#ffd23e", 9, k * 0.25); ell(g, x + sd * 10, y + 4, 54, 28, "#ffd23e", 11); ell(g, x + sd * 10 - 14, y - 2, 5, 6, INK, 0); ell(g, x + sd * 10 + 14, y - 2, 5, 6, INK, 0); ell(g, x + sd * 10, y + 8, 7, 5, "#ff7a9a", 0); };
Object.assign(LOOK, {
  mowMe: { skin: "#c07f4e", nose: "#a8623a", shirt: "#d81e6a", cuff: "#ffd23e", shorts: "#39c6d8", foot: "#ffd23e", brow: "#17131f", longSleeve: true, longLegs: true, shoe: bunny,
    hairBack: (g, s) => { const w = s.wind ?? 0; ell(g, 400 + w * 46, 62 - w * 4, 62, 56, "#262033", 12); path(g, (g) => g.arc(400 + w * 46, 62, 34, 3.6, 5.2), null, 8, "#5a4c7a"); },
    hairFn: (g) => { capHair(g, "#262033", -50); path(g, (g) => g.arc(400, 250, 118, 3.9, 4.6), null, 9, "#5a4c7a"); },
    over: (g, s) => { path(g, (g) => { g.moveTo(372, 408); g.quadraticCurveTo(400, 396, 428, 408); g.lineTo(416, 448); g.quadraticCurveTo(400, 456, 384, 448); g.closePath(); }, "#262033", 7); // goatee + sleep mask pushed up
      line(g, [[252, 218], [290, 176]], 26); line(g, [[548, 218], [510, 176]], 26); line(g, [[252, 218], [290, 176]], 12, "#12a89a"); line(g, [[548, 218], [510, 176]], 12, "#12a89a");
      path(g, (g) => { g.moveTo(276, 168); g.quadraticCurveTo(290, 104, 400, 112); g.quadraticCurveTo(510, 104, 524, 168); g.quadraticCurveTo(500, 218, 440, 204); g.quadraticCurveTo(400, 186, 360, 204); g.quadraticCurveTo(300, 218, 276, 168); }, "#1fd0be", 11); for (const x of [340, 460]) { path(g, (g) => g.arc(x, 146, 26, 0.25, Math.PI - 0.25), null, 8); for (const k of [-16, 0, 16]) line(g, [[x + k, 168 - Math.abs(k) * 0.3], [x + k * 1.35, 184 - Math.abs(k) * 0.4]], 6); } },
    skirt: (g) => { path(g, (g) => { g.moveTo(286, 660); g.lineTo(514, 660); g.quadraticCurveTo(528, 790, 552, 868); g.lineTo(424, 872); g.lineTo(400, 700); g.lineTo(376, 872); g.lineTo(248, 868); g.quadraticCurveTo(272, 790, 286, 660); g.closePath(); }, "#d81e6a", 12); for (const sd of [-1, 1]) line(g, [[400 + sd * 8, 700], [400 + sd * 32, 866]], 16, "#ffd23e"); line(g, [[256, 856], [372, 860]], 12, "#ffd23e"); line(g, [[544, 856], [428, 860]], 12, "#ffd23e"); },
    cloth: (g) => { pl(g, [[348, 420], [452, 420], [404, 640], [396, 640]], "#39c6d8", 9); for (const [x, y] of [[380, 470], [412, 500], [398, 560]]) ell(g, x, y, 8, 8, "#fff", 0); for (const sd of [-1, 1]) line(g, [[400 + sd * 58, 420], [400 + sd * 4, 650]], 22, "#ffd23e"); g.fillStyle = "#ffd23e"; g.fillRect(270, 628, 270, 34); line(g, [[270, 628], [540, 628]], 8); line(g, [[270, 662], [540, 662]], 8); } },
  droneKid: { skin: "#8a5230", nose: "#74401f", shirt: "#ffd23e", shorts: "#ff7a1e", foot: "#e8402e", boots: true, brow: "#1d1522",
    hairBack: (g) => { for (const sd of [-1, 1]) { ell(g, 400 + sd * 142, 128, 84, 80, "#2a1c30", 12); for (const [x, y] of [[-30, -20], [20, -34], [30, 14]]) path(g, (g) => g.arc(400 + sd * 142 + x, 128 + y, 14, 3.4, 5.4), null, 7, "#5a4460"); } },
    hairFn: (g) => { capHair(g, "#2a1c30", -56); line(g, [[400, 122], [400, 168]], 6, "#8a5230"); for (const sd of [-1, 1]) ell(g, 400 + sd * 100, 152, 22, 20, "#22c4e0", 9); },
    over: (g) => { for (const sd of [-1, 1]) { ell(g, 400 + sd * 57, 260, 66, 64, null, 22); ell(g, 400 + sd * 57, 260, 66, 64, null, 10, 0, 0); path(g, (g) => g.ellipse(400 + sd * 57, 260, 66, 64, 0, 0, TAU), null, 11, "#22c4e0"); } line(g, [[386, 254], [414, 254]], 14); },
    cloth: (g) => { g.fillStyle = "#ffffff"; for (let y = 440; y < 720; y += 52) g.fillRect(270, y, 270, 20); pl(g, [[326, 520], [474, 520], [520, 720], [280, 720]], "#ff7a1e", 10); line(g, [[330, 526], [340, 420]], 30); line(g, [[470, 526], [460, 420]], 30); line(g, [[330, 526], [340, 420]], 18, "#ff7a1e"); line(g, [[470, 526], [460, 420]], 18, "#ff7a1e"); for (const x of [332, 468]) ell(g, x, 532, 13, 13, "#ffe9a8", 6); path(g, (g) => g.roundRect(358, 566, 84, 62, 10), "#ffa04e", 7); },
    heldFn: (g, s, [L, R]) => { if (s.held === "ctrl") controller(g, (L[0] + R[0]) / 2, (L[1] + R[1]) / 2 - 8); } },
  cop: { skin: "#f2b89a", nose: "#e0806a", shirt: "#2f4fb8", cuff: "#22387e", shorts: "#22387e", foot: "#1d1a26", boots: true, brow: "#8a4a1e", longSleeve: true, stache: "#8a4a1e",
    hairFn: (g) => { for (const sd of [-1, 1]) ell(g, 400 + sd * 142, 226, 18, 34, "#8a4a1e", 9); path(g, (g) => { g.moveTo(262, 196); g.bezierCurveTo(196, 110, 290, 44, 400, 44); g.bezierCurveTo(510, 44, 604, 110, 538, 196); g.closePath(); }, "#2f4fb8", 12); path(g, (g) => { g.moveTo(258, 176); g.quadraticCurveTo(400, 138, 542, 176); g.lineTo(542, 210); g.quadraticCurveTo(400, 172, 258, 210); g.closePath(); }, "#1d1a26", 10); path(g, (g) => { g.moveTo(276, 206); g.quadraticCurveTo(400, 168, 524, 206); g.quadraticCurveTo(470, 244, 400, 240); g.quadraticCurveTo(330, 244, 276, 206); }, "#1d1a26", 10); ell(g, 400, 108, 30, 32, "#ffd23e", 9); },
    cloth: (g) => { line(g, [[400, 430], [400, 720]], 6); pl(g, [[386, 430], [414, 430], [420, 560], [400, 590], [380, 560]], "#1d1a26", 6); path(g, (g) => { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - HP, r = i % 2 ? 15 : 34; g.lineTo(464 + Math.cos(a) * r, 520 + Math.sin(a) * r); } g.closePath(); }, "#ffd23e", 7); g.fillStyle = "#1d1a26"; g.fillRect(270, 654, 270, 34); path(g, (g) => g.rect(376, 650, 48, 42), "#ffd23e", 7); },
    heldFn: (g, s, [L, R]) => { if (s.held === "pad") { g.save(); g.translate(L[0], L[1] - 30); g.rotate(-0.12); path(g, (g) => g.roundRect(-64, -84, 128, 160, 10), "#fffdf2", 10); g.fillStyle = "#2f4fb8"; g.fillRect(-58, -78, 116, 30); for (let i = 0; i < 3; i++) line(g, [[-40, -18 + i * 30], [40, -18 + i * 30]], 7, "#9aa4b8"); g.restore(); line(g, [[R[0] - 40, R[1] - 70], [R[0] + 14, R[1] + 20]], 20); line(g, [[R[0] - 40, R[1] - 70], [R[0] + 14, R[1] + 20]], 10, "#ffd23e"); } } },
  nightcap: { skin: "#ffd0b4", nose: "#ff8a7a", shirt: "#8fd4f4", cuff: "#8fd4f4", shorts: "#8fd4f4", foot: "#b88a5a", brow: "#ffffff", longSleeve: true, beard0: true, stache: "#ffffff",
    hairFn: (g, s) => { for (const sd of [-1, 1]) ell(g, 400 + sd * 146, 240, 24, 34, "#fff", 9); path(g, (g) => { g.moveTo(254, 186); g.bezierCurveTo(280, 60, 420, 20, 560, 70); g.quadraticCurveTo(640, 100, 636, 220); g.quadraticCurveTo(590, 140, 546, 186); g.closePath(); }, "#4a7ae0", 12); for (const [a, b] of [[330, 88], [430, 60], [520, 76]]) line(g, [[a, b], [a + 14, b + 78]], 12, "#fff"); path(g, (g) => g.roundRect(244, 168, 312, 44, 22), "#fff", 11); ell(g, 638, 234, 32, 32, "#fff", 10); },
    skirt: (g) => path(g, (g) => { g.moveTo(286, 650); g.lineTo(514, 650); g.lineTo(556, 880); g.lineTo(244, 880); g.closePath(); }, "#8fd4f4", 12) },
  curlers: { skin: "#e8b088", nose: "#d88a6a", shirt: "#4ad0a0", cuff: "#4ad0a0", shorts: "#4ad0a0", foot: "#ff8ab8", brow: "#a8482a", longSleeve: true, longLegs: true,
    hairFn: (g) => { capHair(g, "#d8602e", -50); for (const [x, y] of [[280, 150], [340, 108], [400, 94], [460, 108], [520, 150]]) { path(g, (g) => g.roundRect(x - 36, y - 24, 72, 48, 20), "#ff8ab8", 9); line(g, [[x - 14, y - 16], [x - 14, y + 16]], 6, "#d8508a"); line(g, [[x + 14, y - 16], [x + 14, y + 16]], 6, "#d8508a"); } },
    skirt: (g) => path(g, (g) => { g.moveTo(286, 650); g.lineTo(514, 650); g.lineTo(548, 860); g.lineTo(252, 860); g.closePath(); }, "#4ad0a0", 12), cloth: (g) => { line(g, [[400, 430], [400, 720]], 6); for (const y of [490, 560, 630]) ell(g, 416, y, 9, 9, "#fff", 5); } },
});
LOOK.mowMe.heldFn = (g, s, [L, R]) => { if (s.held === "battery") drawBattery(g, R[0], R[1] - 96, 1.15, 0.12); if (s.held === "light") { g.save(); g.translate(R[0], R[1]); g.rotate(s.heldRot ?? 0); path(g, (g) => g.rect(-20, -70, 40, 110), "#2b2b38", 9); path(g, (g) => { g.moveTo(-20, -70); g.lineTo(-40, -112); g.lineTo(40, -112); g.lineTo(20, -70); g.closePath(); }, "#ffd23e", 9); g.restore(); } if (s.held === "ticket") { g.save(); g.translate((L[0] + R[0]) / 2 - 124, Math.min(L[1], R[1]) - 205); g.scale(0.4, 0.4); drawTicket(g, false); g.restore(); } };
/** person card; s.hk = extra cache key, must change when wind changes */
export const folk = (s) => cast({ noRing: true, ...s, hk: [s.hk, q(s.wind, 6)].join("~") });

// ---------------- alien commuter: teal blob, three eyes, tie, steering wheel ----------------
export const drawAlien = (g, s = {}) => { // 900 x 800, ground y 790
  const p = mkPen(g), B = "#8a4ae8", D = "#6a30c0", L = "#c9a0ff", e = s.expr ?? "angry", hL = s.L ?? [250, 620], hR = s.R ?? [640, 620], sh = (s.shake ?? 0) * 6;
  for (const sd of [-1, 1]) { line(g, [[450 + sd * 70, 190], [450 + sd * 120 + sh, 60]], 30); line(g, [[450 + sd * 70, 190], [450 + sd * 120 + sh, 60]], 13, D); ell(g, 450 + sd * 122 + sh, 52, 30, 30, "#ffd23e", 11); }
  path(g, (g) => { g.moveTo(230, 800); g.bezierCurveTo(230, 640, 330, 620, 330, 560); g.lineTo(570, 560); g.bezierCurveTo(570, 620, 670, 640, 670, 800); g.closePath(); }, "#fffdf6", 13); pl(g, [[426, 600], [474, 600], [492, 740], [450, 790], [408, 740]], "#e3243b", 10); line(g, [[424, 660], [480, 690]], 10, "#ffd23e");
  path(g, (g) => { g.moveTo(190, 380); g.bezierCurveTo(190, 120, 710, 120, 710, 380); g.bezierCurveTo(710, 600, 190, 600, 190, 380); }, B, 14); g.save(); g.beginPath(); g.ellipse(450, 372, 250, 180, 0, 0, TAU); g.clip(); g.fillStyle = "rgba(40,0,90,.2)"; g.beginPath(); g.ellipse(490, 470, 300, 230, 0, 0, TAU); g.ellipse(420, 320, 270, 220, 0, 0, TAU, true); g.fill("evenodd"); for (const [x, y, r] of [[250, 300, 18], [286, 250, 11], [640, 290, 17]]) ell(g, x, y, r, r, L, 0); g.restore();
  for (const [x, y, r] of [[300, 350, 62], [450, 320, 74], [600, 350, 62]]) { const bl = s.blink > 0.6; if (bl) { path(g, (g) => g.arc(x, y - 6, r * 0.7, 0.2, Math.PI - 0.2), null, 13); continue; } ell(g, x, y, r, r, "#fff", 12); const [lx, ly] = s.look ?? [0, 0.5]; ell(g, x + lx * 22, y + ly * 22, r * 0.36, r * 0.36, INK, 0); ell(g, x + lx * 22 - 8, y + ly * 22 - 9, 7, 7, "#fff", 0);
    if (e === "angry") { const sd = Math.sign(x - 450); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.translate(x, y - 14); g.rotate(sd * -0.34); g.fillStyle = B; g.fillRect(-100, -130, 200, 130); line(g, [[-100, 0], [100, 0]], 13); g.restore(); ell(g, x, y, r, r, null, 12); } }
  if (e === "angry") { path(g, (g) => g.roundRect(360, 450, 180, 66 + (s.shout ?? 0) * 34, 26), "#4a0a3a", 11); g.fillStyle = "#fff"; for (let i = 0; i < 5; i++) pl(g, [[374 + i * 32, 454], [400 + i * 32, 454], [387 + i * 32, 476]], "#fff", 4); } else path(g, (g) => { g.moveTo(370, 460); g.quadraticCurveTo(450, 500, 530, 460); }, null, 13);
  // dashboard + wheel
  path(g, (g) => g.roundRect(120, 716, 660, 76, 34), "#2b3a66", 13); for (const [x, c] of [[190, "#ff5a5a"], [250, "#2fd06a"], [660, "#ffd23e"], [720, "#22c4e0"]]) ell(g, x, 754, 17, 17, c, 7);
  ell(g, 450, 700, 124, 74, null, 40); ell(g, 450, 700, 124, 74, null, 0); path(g, (g) => g.ellipse(450, 700, 124, 74, 0, 0, TAU), null, 20, "#ffd23e"); ell(g, 450, 700, 48, 34, s.press ? "#ff9a9a" : "#e3243b", 11);
  for (const [sd, h] of [[-1, hL], [1, hR]]) { const a0 = [450 + sd * 170, 640]; p.poly(limb(a0, [(a0[0] + h[0]) / 2 + sd * 60, (a0[1] + h[1]) / 2 + 20], h, 60, 46), "#fffdf6", 11); ell(g, h[0], h[1], 42, 38, B, 11); for (const k of [-1, 0, 1]) ell(g, h[0] + k * 24, h[1] + 30, 14, 18, B, 8); }
};
export const alien = (s) => card({ key: ["AL", s.expr, (s.L ?? []).map((v) => q(v / 6, 1)), (s.R ?? []).map((v) => q(v / 6, 1)), q(s.shake, 4), q(s.blink, 2), s.press ? 1 : 0, q(s.shout, 4), (s.look ?? []).map((v) => q(v, 4))].join("|"), cw: 900, ch: 800, scale: 1.3, draw: (g) => drawAlien(g, s), h: s.h ?? 3, x: s.x, y: s.y, z: s.z, yaw: s.yaw, rz: s.rz, shadow: false });

// ---------------- 3D: mower ----------------
const basicMat = (map, o = {}) => { const m = new THREE.MeshBasicMaterial({ map, ...o }); m.userData.noink = true; return m; };
const faceArt = (g, w, h, e) => { g.fillStyle = "#14121e"; g.fillRect(0, 0, w, h); const c = { on: "#5cf2ff", red: "#ff4a4a", off: "#34324a", happy: "#8dff6a", love: "#5cf2ff" }[e.split("-")[0]] ?? "#5cf2ff", k = e.split("-")[1]; g.fillStyle = g.strokeStyle = c; g.lineWidth = 22; g.lineCap = "round"; for (const x of [w * 0.28, w * 0.72]) { if (e === "off") { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x - 30, h / 2 - s * 30); g.lineTo(x + 30, h / 2 + s * 30); g.stroke(); } } else if (k === "blink") { g.beginPath(); g.moveTo(x - 36, h / 2); g.lineTo(x + 36, h / 2); g.stroke(); } else if (e === "happy") { g.beginPath(); g.arc(x, h / 2 + 22, 38, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } else { g.beginPath(); g.roundRect(x - 34, h / 2 - 44, 68, 88, 30); g.fill(); g.fillStyle = "#14121e"; g.beginPath(); g.rect(x - 50, h / 2 - 62, 100, 34); g.fill(); g.fillStyle = c; } } };
/** robot mower, ~0.9 m wide, front = +z. returns {g, set({x,z,ry,eyes,y,f,scale})} */
export const makeMower = (col = "#ff8a1e", parent) => {
  const g = group(0, 0, 0, parent), T = (c) => mat(c), in_ = group(0, 0, 0, g);
  rbox(in_, 0.92, 0.2, 1.06, T("#2b2b38"), 0, 0.2, 0, 0, 0, 0, 0.09);
  const shell = sphere(0.5, T(col), 0, 0.26, -0.04, 0.92, 0.62, 1.02, in_); shell.geometry = new THREE.SphereGeometry(0.5, 28, 12, 0, TAU, 0, HP); sphere(0.2, T(mix(col, "#ffffff", 0.55)), 0, 0.5, -0.08, 1, 0.5, 1, in_);
  rbox(in_, 0.66, 0.26, 0.12, T("#f4f1ea"), 0, 0.36, 0.45, -0.12, 0, 0, 0.06);
  const face = dynTex(360, 150), fm = basicMat(face.tex); const fp = plane(0.56, 0.2, fm, 0, 0.37, 0.515, 0, -0.12, in_); fp.castShadow = false;
  const wheels = []; for (const sx of [-1, 1]) { const w = cyl(0.22, 0.22, 0.14, T("#1d1a26"), sx * 0.5, 0.22, -0.26, 20, in_); w.geometry = w.geometry.clone().translate(0, -0.07, 0); w.rotation.z = HP; const h = cyl(0.1, 0.1, 0.17, T("#ffd23e"), sx * 0.5, 0.22, -0.26, 12, in_); h.geometry = h.geometry.clone().translate(0, -0.085, 0); h.rotation.z = HP; wheels.push(w, h); }
  cyl(0.012, 0.012, 0.34, T("#2b2b38"), 0.22, 0.5, -0.28, 8, in_); sphere(0.05, T("#e3243b"), 0.22, 0.86, -0.28, 1, 1, 1, in_);
  return { g, in_, set: ({ x = 0, y = 0, z = 0, ry = 0, eyes = "on", f = 0, scale = 1, run = true, tilt = 0 }) => { g.visible = true; g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(scale); in_.position.y = run ? Math.abs(Math.sin(f * 1.7)) * 0.018 : 0; in_.rotation.z = run ? Math.sin(f * 1.3) * 0.02 : 0; in_.rotation.x = tilt; face.set(eyes, (c, w, h) => faceArt(c, w, h, eyes)); } };
};

// ---------------- 3D: house ----------------
export const sidingT = (col) => tex("sid2" + col, 512, 512, (g, r, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(60,20,60,.2)"; g.fillRect(0, i * 64 + 58, w, 6); } });
const roofT = (col) => tex("roof2" + col, 512, 512, (g, r, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(50,0,40,.35)"; g.lineWidth = 6; for (let j = 0; j < 8; j++) { const y = j * 64; g.beginPath(); for (let i = 0; i < 8; i++) { const x = i * 64 + (j % 2 ? 32 : 0); g.moveTo(x, y); g.quadraticCurveTo(x + 32, y + 34, x + 64, y); } g.stroke(); } }, 2, 1);
/** house 7 w x 6 d, front +z. lights: house.win.color */
export const makeHouse = (x, z, { wall = "#ffd98a", roof = "#e0483a", door = "#12a89a", chimney = true } = {}) => {
  const g = group(x, 0, z), W = mat(sidingT(wall)), R = mat(roofT(roof)), T = mat("#fff8ec"), H = 3;
  box(7.3, 0.22, 6.3, mat("#b8aeb8"), 0, 0, 0, 0, g); box(7, H, 6, W, 0, 0.1, 0, 0, g);
  const sh = new THREE.Shape(); sh.moveTo(-3, 0); sh.lineTo(3, 0); sh.lineTo(0, 2.1); sh.closePath(); const gab = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 6.98, bevelEnabled: false }), mat(wall)); gab.rotation.y = HP; gab.position.set(-3.49, H + 0.1, 0); gab.castShadow = gab.receiveShadow = true; g.add(gab);
  for (const sd of [-1, 1]) { const sl = Math.hypot(3.4, 2.38), r = box(7.8, 0.2, sl, R, 0, 0, 0, 0, g); r.position.set(0, H + 2.2 - 1.12, sd * 1.67); r.rotation.x = sd * Math.atan2(2.38, 3.4); } box(7.85, 0.16, 0.34, mat(mix(roof, "#2a0a2a", 0.3)), 0, H + 2.18, 0, 0, g);
  if (chimney) { box(1.05, 2.6, 0.95, mat("#b85a42"), 2.1, H + 0.9, 0.4, 0, g); box(1.25, 0.2, 1.15, mat("#8a3a2e"), 2.1, H + 3.45, 0.4, 0, g); }
  const win = new THREE.MeshBasicMaterial({ color: "#ffe28a" }); win.userData.noink = true;
  const wnd = (px, py, w, h) => { plane(w, h, win, px, py, 3.03, 0, 0, g); box(w + 0.2, 0.1, 0.1, T, px, py + h / 2, 3.02, 0, g); box(w + 0.3, 0.12, 0.2, T, px, py - h / 2 - 0.1, 3.02, 0, g); for (const k of [-1, 0, 1]) box(0.09, h, 0.09, T, px + k * w / 2, py - h / 2, 3.02, 0, g); box(w, 0.07, 0.08, T, px, py, 3.02, 0, g); };
  wnd(-2.1, 1.75, 1.4, 1.35); wnd(2.1, 1.75, 1.4, 1.35);
  box(1.25, 2.25, 0.1, T, 0, 0.22, 3.0, 0, g); box(1.0, 2.1, 0.12, mat(door), 0, 0.22, 3.02, 0, g); for (const py of [0.45, 1.35]) box(0.64, 0.66, 0.05, mat(mix(door, "#ffffff", 0.2)), 0, py, 3.08, 0, g); sphere(0.06, mat("#ffd23e"), 0.36, 1.2, 3.12, 1, 1, 1, g); box(2.2, 0.22, 1.2, mat("#cfc6cc"), 0, 0, 3.6, 0, g); box(1.9, 0.12, 1.3, mat(roof), 0, 2.62, 3.55, 0, g); for (const k of [-0.85, 0.85]) box(0.1, 2.4, 0.1, T, k, 0.22, 4.08, 0, g);
  return { g, win, trims: g.children.filter((m) => m.isMesh && m.geometry.parameters && (m.geometry.parameters.depth <= 0.12 || m.geometry.parameters.width <= 0.12 || m.geometry.parameters.height <= 0.22)) };
};
export const makeCar = (x, z, ry, col) => { const g = group(x, 0, z); g.rotation.y = ry; rbox(g, 1.8, 0.62, 4, mat(col), 0, 0.62, 0, 0, 0, 0, 0.2); rbox(g, 1.55, 0.62, 2.1, mat("#9fdcf4"), 0, 1.15, -0.2, 0, 0, 0, 0.24); rbox(g, 1.5, 0.14, 1.8, mat(col), 0, 1.45, -0.2, 0, 0, 0, 0.06); for (const a of [-0.85, 0.85]) for (const b of [-1.25, 1.25]) { const w = cyl(0.36, 0.36, 0.24, mat("#1d1a26"), a, 0.36, b, 18, g); w.geometry = w.geometry.clone().translate(0, -0.12, 0); w.rotation.z = HP; } return g; };
export const makeTree = (x, z, s = 1, col = "#3aa04e") => { const g = group(x, 0, z); cyl(0.2 * s, 0.28 * s, 1.5 * s, mat("#8a5a3a"), 0, 0, 0, 10, g); for (const [a, b, c, r] of [[0, 2.5, 0, 1.2], [-0.8, 2.0, 0.2, 0.85], [0.85, 2.1, 0.1, 0.8]]) sphere(r * s, mat(col), a * s, b * s, c * s, 1, 0.95, 1, g); return g; };

// ---------------- 3D: saucer ----------------
/** belly = canvas texture for the underside; R = 8.5 m. returns {g, lamps, head, beam} */
export const makeSaucer = (bellyTex) => {
  const g = group(0, 20, 0), prof = [[0.01, -1.0], [4.4, -1.0], [7.2, -0.55], [8.5, 0], [8.2, 0.4], [5.4, 1.15], [3.2, 1.6], [0.01, 1.7]].map(([x, y]) => new THREE.Vector2(x, y));
  const hull = new THREE.Mesh(new THREE.LatheGeometry(prof, 56), mat("#a9b4d8", { side: THREE.DoubleSide })); hull.castShadow = false; g.add(hull);
  const band = new THREE.Mesh(new THREE.TorusGeometry(8.42, 0.2, 10, 64), mat("#5a4ab0")); band.rotation.x = HP; band.position.y = 0.18; g.add(band);
  const belly = plane(8.6, 8.6, basicMat(bellyTex, { transparent: true }), 0, -1.03, 0, 0, HP, g);
  const lamps = []; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, m = new THREE.MeshBasicMaterial({ color: "#ffe14a" }); m.userData.noink = false; const s = sphere(0.36, m, Math.cos(a) * 7.0, -0.62, Math.sin(a) * 7.0, 1, 0.8, 1, g); s.castShadow = false; lamps.push(m); }
  const head = new THREE.MeshBasicMaterial({ color: "#fff8d0" }); for (const k of [-1, 1]) { const b = cyl(0.62, 0.62, 0.34, mat("#5a4ab0"), k * 2.5, 0.02, 8.0, 20, g); b.rotation.x = HP; const l = cyl(0.5, 0.5, 0.06, head, k * 2.5, 0.02, 8.34, 20, g); l.rotation.x = HP; }
  const pt = tex("ufoplate", 512, 200, (g, r, w, h) => { g.fillStyle = "#ffd23e"; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 14; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = INK; g.font = "bold 128px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ZORP-1", w / 2, h / 2 + 6, 440); }); plane(2.0, 0.78, basicMat(pt), 0, 0.06, 8.75, 0, 0, g);
  const dm = new THREE.MeshBasicMaterial({ color: "#a8ecff", transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide }); dm.userData.noink = true; const dome = new THREE.Mesh(new THREE.SphereGeometry(3.1, 32, 16, 0, TAU, 0, HP), dm); dome.position.y = 1.55; g.add(dome); const rim = new THREE.Mesh(new THREE.TorusGeometry(3.12, 0.16, 8, 40), mat("#5a4ab0")); rim.rotation.x = HP; rim.position.y = 1.6; g.add(rim);
  const bm = new THREE.MeshBasicMaterial({ color: "#c8ffb0", transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, fog: false }); bm.userData.noink = true; const beam = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 5.4, 1, 40, 1, true).translate(0, -0.5, 0), bm); beam.position.y = -1; g.add(beam);
  return { g, lamps, head, beam, bm, belly };
};
export const makeDrone = () => { const g = group(0, 0, 0), B = mat("#f4f6fc"), D = mat("#2b2b38"); rbox(g, 0.34, 0.16, 0.42, B, 0, 0, 0, 0, 0, 0, 0.07); sphere(0.075, mat("#22c4e0"), 0, -0.02, 0.22, 1, 1, 0.6, g); const rot = []; for (const a of [-1, 1]) for (const b of [-1, 1]) { const arm = box(0.05, 0.04, 0.36, D, a * 0.2, 0, b * 0.2, a * b * 0.8, g); cyl(0.035, 0.035, 0.1, D, a * 0.34, 0.0, b * 0.32, 8, g); const r = box(0.44, 0.015, 0.05, mat("#ff5a8a"), a * 0.34, 0.1, b * 0.32, 0, g); rot.push(r); } return { g, spin: (f) => rot.forEach((r, i) => { r.rotation.y = f * 1.9 * (i % 2 ? 1 : -1); }) }; };
