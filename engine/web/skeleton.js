// Classroom skeleton card (canvas 800 x 1000, soles at y = 975, same proportions as people.js so use the same h).
// skeleton({ mode: "stand"|"sit", seat, pose: name | [left, right], hoodie, beanie, sash, jaw 0..1, tilt (deg), shake, look: [x,y], glint, held: "pencil"|"paper94"|"mic"|"mug", x,y,z,h,... })
import { INK } from "./toon.js";
import { card } from "./engine.js";
import { limb, mkPen, shade } from "./mascots.js";
import { seatOffset } from "./people.js";
const B = "#fffaea", B2 = "#e3d6bd", HOLE = "#2b1830", Y = "#ffc81e", Y2 = "#e09a0c", O = "#ff6a2b";
// [elbow, hand] for the screen-right side relative to [400, chin]; mirrored for the left
const ARMS = {
  hang: [[128, 130], [134, 250]], desk: [[178, 116], [128, 112]], write: [[186, 88], [122, 94]], up: [[170, 20], [150, -150]], up2: [[180, 40], [206, -120]], hip: [[190, 130], [92, 190]],
  chest: [[150, 120], [40, 120]], out: [[160, 90], [262, 60]], hold: [[160, 130], [66, 120]], lap: [[132, 120], [70, 214]], drag: [[120, 100], [190, 20]],
};
const bone = (p, a, c, w = 17, ol = 8) => { p.poly(limb(a, [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], c, w, w), B, ol); for (const q of [a, c]) p.ell(q[0], q[1], w * 0.78, w * 0.78, B, ol * 0.8); p.poly(limb(a, [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], c, w * 0.8, w * 0.8), B, 0); };
/** bony hand at h, pointing along angle a; grip = fist round something */
export const boneHand = (p, x, y, a, s = 1, grip = false) => {
  const g = p.g; g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  for (const [k, l] of grip ? [[-1.5, 20], [-0.5, 24], [0.5, 24], [1.5, 20]] : [[-1.5, 40], [-0.5, 50], [0.5, 48], [1.5, 38]]) { const x1 = l * 0.6 + 14, yy = k * 12; p.poly(limb([10, yy * 0.8], [x1 * 0.6, yy], [x1, yy * 1.15], 11, 10), B, 6); p.poly(limb([x1 + 2, yy * 1.15], [x1 + l * 0.2, yy * 1.2], [x1 + l * 0.42, yy * 1.2 + (grip ? 6 : 0)], 10, 8), B, 6); }
  p.poly(limb([0, 14], [10, 32], [26, 36], 11, 9), B, 6);
  p.ell(2, 0, 23, 25, B, 7); g.restore();
};
export const pencil = (g, x, y, a, s = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.lineJoin = "round"; g.lineWidth = 6; g.strokeStyle = INK; const r = (c, X, w) => { g.fillStyle = c; g.beginPath(); g.rect(X, -9, w, 18); g.fill(); g.stroke(); }; r("#ff8fa8", -78, 14); r("#c8ced8", -64, 10); r("#22b8a0", -54, 100); g.fillStyle = "#f6d9a8"; g.beginPath(); g.moveTo(46, -9); g.lineTo(72, 0); g.lineTo(46, 9); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(70, 0, 4, 0, 7); g.fill(); g.restore(); };
export const drawSkull = (p, x, y, s = {}, sc = 1) => {
  const g = p.g; g.save(); g.translate(x, y); g.scale(sc, sc); g.rotate(((s.tilt ?? 0) * Math.PI) / 180);
  const jaw = (s.jaw ?? 0) * 34;
  // lower jaw
  p.poly([[-64, 56], [-58, 96 + jaw], [-34, 122 + jaw], [34, 122 + jaw], [58, 96 + jaw], [64, 56]], B2, 11);
  if (jaw > 6) p.poly([[-46, 76], [-42, 92 + jaw * 0.8], [42, 92 + jaw * 0.8], [46, 76]], HOLE, 0);
  p.poly([[-42, 84 + jaw], [42, 84 + jaw], [38, 106 + jaw], [-38, 106 + jaw]], B, 6); for (const k of [-21, 0, 21]) p.stroke([[k, 85 + jaw], [k, 104 + jaw]], 5);
  // cranium
  const c = []; for (let i = 0; i <= 40; i++) { const a = Math.PI * 0.86 + (i / 40) * Math.PI * 1.28; c.push([Math.cos(a) * 124, -22 + Math.sin(a) * 104]); }
  const sk = [...c, [96, 52], [62, 62], [52, 86], [-52, 86], [-62, 62], [-96, 52]]; p.poly(sk, B, 12); shadeLocal(g, p, sk);
  // sockets, nose, teeth
  for (const sd of [-1, 1]) { p.ell(sd * 50, -6, 35, 40, HOLE, 8); if (s.glint) { const [lx, ly] = s.look ?? [0, 0]; p.ell(sd * 50 + lx * 14, -6 + ly * 16, 12, 12, "#ffffff", 0); } if (s.wink && sd > 0) { p.ell(50, -6, 37, 42, B, 8); p.stroke([[22, -4], [50, 10], [78, -4]], 10); } }
  p.poly([[0, 28], [-14, 52], [14, 52]], HOLE, 5);
  p.poly([[-50, 64], [50, 64], [47, 88], [-47, 88]], B, 7); for (const k of [-30, -10, 10, 30]) p.stroke([[k, 65], [k, 87]], 5);
  p.stroke([[70, -86], [58, -66], [72, -54]], 5, "#b9a98c");
  if (s.beanie) {
    const b = []; for (let i = 0; i <= 24; i++) { const a = Math.PI + (i / 24) * Math.PI; b.push([Math.cos(a) * 130, -62 + Math.sin(a) * 92]); } p.poly(b, O, 12); for (const k of [-0.6, -0.2, 0.2, 0.6]) p.stroke([[k * 120, -64], [k * 84, -140]], 5, "#c9451a");
    p.poly([[-138, -78], [-60, -90], [60, -90], [138, -78], [140, -42], [60, -54], [-60, -54], [-140, -42]], "#fff3dc", 11); p.ell(0, -162, 28, 28, "#fff3dc", 10);
  }
  g.restore();
};
const shadeLocal = (g, p, pts) => { g.save(); p.path(pts, true); g.clip(); const k = g.createLinearGradient(-110, -110, 120, 100); k.addColorStop(0.45, "rgba(120,80,60,0)"); k.addColorStop(1, "rgba(120,80,60,.32)"); g.fillStyle = k; g.fillRect(-140, -150, 280, 280); g.restore(); };
export const drawSkeleton = (g, s) => {
  const p = mkPen(g), sit = s.mode === "sit", bot = sit ? 931 : 664, chin = bot - 244, X = 400;
  const shk = s.shake ? [Math.sin(s.shake * 7.1) * 9, Math.cos(s.shake * 9.3) * 9] : [0, 0];
  if (!sit && !s.only) for (const sd of [-1, 1]) { const ph = s.walk === undefined ? 0 : Math.max(0, Math.sin(s.walk * Math.PI * 2 + (sd > 0 ? Math.PI : 0))) * 44; bone(p, [X + sd * 36, bot - 10], [X + sd * 46, bot + 145 - ph * 0.5], 22, 9); bone(p, [X + sd * 46, bot + 150 - ph * 0.5], [X + sd * 44, 945 - ph], 18, 9); p.ell(X + sd * 56, 958 - ph, 34, 15, B, 9); }
  const A = typeof s.pose === "string" || !s.pose ? [ARMS[s.pose ?? "hang"], ARMS[s.pose ?? "hang"]] : s.pose.map((k) => ARMS[k]);
  const arm = (i) => {
    const sd = i ? 1 : -1, [e, h] = A[i], j = i || s.shakeBoth ? shk : [0, 0], S = [X + sd * 76, chin + 52], El = [X + sd * e[0], chin + e[1]], Hd = [X + sd * h[0] + j[0], chin + h[1] + j[1]], a = Math.atan2(Hd[1] - El[1], Hd[0] - El[0]);
    if (i && s.held === "pencil") pencil(g, Hd[0] + 16, Hd[1] + 12, 2.05 - (shk[0] / 9) * 0.15, 1.25);
    bone(p, El, [Hd[0] - Math.cos(a) * 16, Hd[1] - Math.sin(a) * 16], 17, 8);
    if (s.hoodie) { const w = [El[0] + (Hd[0] - El[0]) * 0.5, El[1] + (Hd[1] - El[1]) * 0.5]; p.poly(limb(S, [El[0] * 1.25 - (S[0] + w[0]) * 0.125, El[1] * 1.25 - (S[1] + w[1]) * 0.125], w, 62, 52), Y, 11); p.ell(w[0], w[1], 27, 27, Y2, 8); } else bone(p, S, El, 19, 8);
    boneHand(p, Hd[0], Hd[1], a, 1, i && !!s.held);
    if (i && s.held === "pencil") { g.save(); g.translate(Hd[0] + 8, Hd[1] + 2); g.rotate(a + 0.3); g.fillStyle = "#c7d2de"; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.rect(-13, -33, 26, 66); g.fill(); g.stroke(); g.restore(); }
    if (i && s.held === "mic") { p.poly(limb([Hd[0], Hd[1] + 46], [Hd[0], Hd[1]], [Hd[0], Hd[1] - 50], 20, 22), "#3a3550", 8); p.ell(Hd[0], Hd[1] - 62, 25, 27, "#aab2c4", 8); boneHand(p, Hd[0], Hd[1], a, 1, true); }
    if (i && s.held === "mug") { p.poly([[Hd[0] - 34, Hd[1] - 62], [Hd[0] + 34, Hd[1] - 62], [Hd[0] + 30, Hd[1] + 14], [Hd[0] - 30, Hd[1] + 14]], "#4fb0e8", 9); boneHand(p, Hd[0], Hd[1], a, 1, true); }
  };
  if (s.only === "arm") return arm(1); // writing arm on its own, drawn in front of the desk edge
  const back = s.behind ?? !s.pose;
  if (back) { arm(0); arm(1); }
  // spine + neck
  for (let i = 0; i < 4; i++) p.ell(X, chin - 14 + i * 22, 19, 13, B, 8);
  if (s.hoodie) {
    p.ell(X, chin + 46, 92, 34, Y2, 11); p.ell(X, chin + 40, 50, 18, HOLE, 7); for (let i = 0; i < 2; i++) p.ell(X, chin + 2 + i * 20, 18, 12, B, 7);
    const t = []; const R = [[chin + 46, 66], [chin + 62, 92], [chin + 130, 98], [bot - 26, 112], [bot - 4, 100]]; R.forEach(([y, w]) => t.push([X + w, y])); [...R].reverse().forEach(([y, w]) => t.push([X - w, y]));
    p.poly(t, Y, 12); shade(p, t, 0.14); p.poly([[X - 104, bot - 26], [X + 104, bot - 26], [X + 98, bot], [X - 98, bot]], Y2, 10);
    p.poly([[X - 58, bot - 42], [X - 42, bot - 96], [X + 42, bot - 96], [X + 58, bot - 42]], "#f2b010", 8);
    for (const sd of [-1, 1]) { p.stroke([[X + sd * 24, chin + 54], [X + sd * 28, chin + 112]], 13); p.stroke([[X + sd * 24, chin + 54], [X + sd * 28, chin + 110]], 6, "#fffaea"); }
  } else {
    for (let i = 0; i < 8; i++) p.ell(X, chin + 50 + i * 23, 19, 13, B, 8);
    bone(p, [X - 78, chin + 44], [X + 78, chin + 44], 14, 8);
    for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) { const y = chin + 72 + i * 30, w = [84, 92, 86, 66][i], m = []; for (let k = 0; k <= 12; k++) { const a = (k / 12) * Math.PI * 0.86; m.push([X + sd * (14 + Math.sin(a) * (w - 14)), y - 8 + (1 - Math.cos(a)) * 17]); } p.stroke(m, 25); p.stroke(m, 12, B); }
    p.poly([[X, chin + 60], [X + 12, chin + 70], [X + 10, chin + 158], [X, chin + 168], [X - 10, chin + 158], [X - 12, chin + 70]], B, 7);
    p.poly([[X - 74, bot - 44], [X - 40, bot - 28], [X, bot - 40], [X + 40, bot - 28], [X + 74, bot - 44], [X + 60, bot + 6], [X + 24, bot + 18], [X, bot - 2], [X - 24, bot + 18], [X - 60, bot + 6]], B, 10); for (const sd of [-1, 1]) p.ell(X + sd * 28, bot - 6, 13, 10, HOLE, 5);
  }
  if (s.sash) { const q = [[X - 92, chin + 64], [X - 52, chin + 48], [X + 108, bot - 62], [X + 106, bot - 14]]; p.poly(q, "#e5263a", 10); g.save(); g.translate(X + 12, (chin + bot) / 2 + 6); g.rotate(Math.atan2(bot - 62 - chin - 48, 160)); g.fillStyle = "#fff"; g.font = "bold 25px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("PRESIDENT", 6, 3); g.restore(); }
  if (s.held === "paper94") { const px = X, py = chin + 128, j = shk[0]; g.save(); g.translate(px + j, py); g.rotate(-0.04); g.fillStyle = "#fff"; g.strokeStyle = INK; g.lineWidth = 11; g.beginPath(); g.rect(-100, -86, 200, 190); g.fill(); g.stroke(); g.fillStyle = "#17a34a"; g.font = "bold 122px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("94", 0, -4); g.fillStyle = "#e5263a"; g.font = "bold 44px 'Archivo Black'"; g.fillText("A+", 0, 74); g.restore(); boneHand(p, X - 108, chin + 130, 0, 1, true); boneHand(p, X + 108, chin + 130, Math.PI, 1, true); }
  else if (!back) { arm(0); arm(1); }
  drawSkull(p, X, chin - 92, s, 1);
};
const q = (v, n) => Math.round((v ?? 0) * n) / n;
export const skeleton = (s) => {
  const h = s.h ?? 1.78;
  if (s.mode === "sit" && s.seat !== undefined) {
    s = { ...s, y: s.seat - seatOffset({}, h, 3) + 0.02 };
    const lh = s.seat - (s.floor ?? 0) + 0.02 + (s.legsUp ?? 0);
    if (s.legs !== false) card({ key: "bonelegs" + Math.round(lh * 100), cw: 320, ch: 600, h: lh, x: s.x, y: s.floor ?? 0, z: s.z + (s.legsZ ?? 0.24), shadow: false, tint: s.tint, draw: (g) => { const p = mkPen(g); for (const sd of [-1, 1]) { bone(p, [160 + sd * 62, 20], [160 + sd * 62, 540], 40, 16); p.ell(160 + sd * 74, 560, 56, 24, B, 14); } } });
  }
  // deskCam: repeat the writing arm nearer to the camera (same pixels on screen) so hand + pencil rest ON the desk instead of hiding behind its edge
  if (s.deskCam) { const c = s.deskCam.position, k = (c.z - s.deskZ) / (c.z - s.z); skeleton({ ...s, mode: "sit", seat: undefined, legs: false, deskCam: undefined, only: "arm", shadow: false, x: c.x + (s.x - c.x) * k, y: c.y + (s.y - c.y) * k, z: s.deskZ, h: h * k, yaw: Math.atan2(c.x - s.x, c.z - s.z) }); }
  return card({ key: ["SK", s.mode ?? "", s.only ?? "", s.pose, s.hoodie ? 1 : 0, s.beanie ? 1 : 0, s.sash ? 1 : 0, q(s.jaw, 6), q(s.tilt, 1), q(s.shake, 3), s.glint ? q(s.look?.[0], 4) + "," + q(s.look?.[1], 4) : "", s.wink ? 1 : 0, s.held ?? "", s.walk === undefined ? "" : q(s.walk % 1, 16)].join("|"), cw: 800, ch: 1000, scale: s.res ?? 1.3,
    draw: (g) => drawSkeleton(g, s), h, x: s.x, y: s.y ?? 0, z: s.z, yaw: s.yaw, rz: s.rz, rx: s.rx, tint: s.tint, opacity: s.opacity, shadow: s.shadow });
};
