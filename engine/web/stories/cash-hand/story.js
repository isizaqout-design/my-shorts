// "A Hand Came Out of the ATM" — creepy story (subject: money). Voice 2 (Kokoro am_michael x1.12). 30 fps.
// One street set: bank wall with the ATM (x=0), STAFF side door (x=1.95), night food market across the road (z>6). Hand card + notes drawn here.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt, OUTFITS } from "../../people.js";
import { tex, card, dynTex } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
const SK = "#d99a68", INK = "#241726";
OUTFITS.chefMe = { jacket: "#f6f1e6", pants: "#3f6f8f", boots: "#2b2b33", hat: "hair", hair: "#8a3f1c", skin: "#f1c39c", toque: true, kerchief: "#e5322d", build: "stout", buttons: "#2b2b33" };
OUTFITS.fixer = { jacket: "#f07a1e", pants: "#2f3a5a", boots: "#3a2a22", hat: "cap", cap: "#22b04a", skin: "#e6b48c", moustache: "#4a2a18", hivis: "#f4f7c8", noButtons: true };
OUTFITS.freed = { jacket: "#7d8fa6", pants: "#5a6a80", boots: "#3a3a44", hat: "hair", hair: "#5a3a22", skin: SK };
const SH = [
  ["cold", 0], ["cold2", 38], ["star", 97], ["note1", 148], ["knock", 205], ["inside", 229], ["fixer", 267], ["glitch", 312], ["behind", 371], ["note2", 449],
  ["cap", 493], ["call", 530], ["grab", 566], ["door", 603], ["out", 640], ["thank", 682], ["empty", 714], ["shake", 749], ["vanish", 785], ["hit", 834],
  ["nostar", 865], ["beep", 904], ["note3", 955], ["sub", 998], ["loop", TOTAL - 14],
].map(([id, a], i, A) => ({ id, a, b: i < A.length - 1 ? A[i + 1][1] : TOTAL }));
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const SUBF = 1000, CLICK = 1034;
const KICKS = [0, 14, 97, 148, 212, 219, 234, 242, 250, 449, 508, 568, 622, 626, 865, 906, 955];
const DX = 1.95; // side door
let W = {};
const lerp = (a, b, t) => a + (b - a) * t;
const L3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? A.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const txt = (g, t, x, y, size, col, font = "'Archivo Black'", al = "center") => { g.font = `bold ${size}px ${font}`; g.textAlign = al; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(t, x, y); };

// ---------------- the tattooed hand (design 500 x 700, arm rises from the bottom edge) ----------------
let OVL = false; // overlay colours come out darker: pre-lift them so the drawn hand matches the 3D card
const C_ = (hex) => { if (!OVL) return hex; const n = parseInt(hex.slice(1), 16), c = (v) => { v /= 255; return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)); }; return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`; };
const starPath = (g, x, y, R, rot = 0) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? R * 0.45 : R; g.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } g.closePath(); };
const tattoo = (g, x, y, R, rot = 0) => { starPath(g, x, y, R, rot); g.fillStyle = C_("#2638b8"); g.fill(); g.lineWidth = R * 0.14; g.lineJoin = "round"; g.strokeStyle = C_("#121a5c"); g.stroke(); starPath(g, x, y, R * 0.42, rot); g.fillStyle = C_("#6f8bff"); g.fill(); };
const segs = (g, list, col, ol = 15) => {
  g.lineCap = "round"; g.lineJoin = "round";
  for (const [add, c] of [[ol, INK], [0, C_(col)]]) for (const [pts, w] of list) { g.strokeStyle = c; g.lineWidth = w + add; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
};
const shadeArm = (g, x0, y0, x1, y1, w) => { g.save(); g.globalAlpha = 0.2; g.strokeStyle = "#7a2a3a"; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.restore(); };
/** pose: open | fist | point | note ; w = wiggle -1..1 ; star */
const drawHand = (g, pose, w = 0, star = true, noteText = "") => {
  const arm = [[[250, 760], [250, 430]], 118];
  if (pose === "open") {
    segs(g, [arm, [[[250, 400], [250, 300]], 150], [[[215, 330], [196, 280]], 60], [[[180, 290], [112 - w * 10, 130]], 50], [[[226, 260], [208 - w * 6, 66]], 54], [[[282, 260], [306 + w * 6, 72]], 54], [[[322, 300], [392 + w * 10, 148]], 48], [[[190, 380], [90 - w * 8, 318]], 54]], SK);
    shadeArm(g, 296, 740, 296, 440, 26);
    g.strokeStyle = "rgba(120,50,40,.55)"; g.lineWidth = 7; g.beginPath(); g.moveTo(200, 356); g.quadraticCurveTo(250, 326, 300, 350); g.stroke(); g.beginPath(); g.moveTo(206, 392); g.quadraticCurveTo(240, 372, 262, 400); g.stroke();
  } else if (pose === "note") {
    // paper first, then the fist pinching its lower edge
    g.save(); g.translate(250, 290); g.rotate(-0.06 + w * 0.03); g.fillStyle = "#fffdf2"; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(-150, -270); for (let i = 0; i <= 10; i++) g.lineTo(-150 + i * 30, -270 - (i % 2) * 14); g.lineTo(150, 40); g.lineTo(-150, 40); g.closePath(); g.fill(); g.stroke();
    const L = noteText.split("\n"); L.forEach((t, i) => { g.font = "bold 104px 'Comic Relief'"; txt(g, t, 0, -150, 104 * Math.min(1, 236 / g.measureText(t).width), "#c0202a", "'Comic Relief'"); }); g.restore();
    segs(g, [arm, [[[250, 400], [250, 350]], 138], [[[200, 350], [204, 310]], 50], [[[240, 345], [242, 300]], 50], [[[282, 350], [282, 306]], 50], [[[316, 366], [318, 326]], 44]], SK);
    g.strokeStyle = INK; g.lineWidth = 8; for (const x of [222, 262, 300]) { g.beginPath(); g.moveTo(x, 312); g.lineTo(x, 366); g.stroke(); }
    segs(g, [[[[186, 410], [262, 386]], 50]], SK, 14); shadeArm(g, 296, 740, 296, 450, 26);
  } else if (pose === "point") {
    // index finger curling: "come here"
    const c = w > 0 ? [[200, 320], [190, 210], [226, 168]] : [[200, 320], [182, 200], [176, 90]];
    segs(g, [arm, [[[250, 400], [250, 340]], 146], [c, 54]], SK);
    segs(g, [[[[252, 300], [252, 352]], 48], [[[296, 310], [296, 360]], 48], [[[330, 336], [328, 376]], 40], [[[188, 400], [270, 396]], 50]], SK, 14); shadeArm(g, 296, 740, 296, 450, 26);
  } else {
    segs(g, [arm, [[[250, 400], [250, 340]], 150], [[[194, 350], [196, 292]], 54], [[[236, 340], [238, 278]], 54], [[[280, 344], [280, 284]], 54], [[[318, 360], [320, 306]], 48]], SK);
    g.strokeStyle = INK; g.lineWidth = 8; for (const x of [217, 259, 301]) { g.beginPath(); g.moveTo(x, 296); g.lineTo(x, 362); g.stroke(); }
    segs(g, [[[[184, 414], [270, 392]], 52]], SK, 14); shadeArm(g, 296, 740, 296, 450, 26);
  }
  if (star) tattoo(g, 246, 560, 50, 0.1);
};
const handCard = ({ pose, w = 0, x = 0, y = 0.97, z = 0.2, h = 0.6, rz = 0, note = "", up = 1 }) => {
  const q = Math.round(w * 4) / 4;
  // up < 1: the arm is still sliding out of the tray (only the top part is above the lip)
  const u = Math.max(0.05, Math.round(up * 20) / 20);
  return card({ key: ["HAND", pose, q, note, u].join("|"), cw: 500, ch: 700, scale: 1.6, h, x, y, z, rz, yaw: 0, shadow: false, draw: (g) => { g.beginPath(); g.rect(0, 0, 500, 700); g.clip(); g.translate(0, 700 * (1 - u)); drawHand(g, pose, q, true, note); } });
};

export const build = (E) => {
  const { THREE } = E, M = E.mat;
  // ---------- bank wall ----------
  const wallT = tex("coralWall", 512, 512, (g, r, w, h) => { g.fillStyle = "#c9574a"; g.fillRect(0, 0, w, h); for (let j = 0; j < 12; j++) for (let i = -1; i < 7; i++) { g.fillStyle = ["#d4645a", "#c4524a", "#cf5d50", "#bb4a45"][(r() * 4) | 0]; g.fillRect(i * 84 + (j % 2) * 42 + 3, j * 42.7 + 3, 78, 37); } }, 4, 1.8);
  E.box(14, 6, 0.3, M(wallT), 0, 0, -0.15);
  E.box(14, 0.5, 0.36, M("#3a2a4a"), 0, 0, -0.14); // plinth
  E.box(14, 0.14, 0.44, M("#f2d9a8"), 0, 2.62, -0.1); // ledge
  // pavement, kerb, road
  const pave = tex("pave", 512, 512, (g, r, w, h) => { g.fillStyle = "#8f86a0"; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = ["#a79db6", "#9d93ae", "#b0a6bd"][(r() * 3) | 0]; g.fillRect(i * 128 + 4, j * 128 + 4, 120, 120); } }, 7, 2);
  E.box(14, 0.12, 3.4, M(pave), 0, -0.12, 1.7);
  E.box(14, 0.14, 0.2, M("#d9d0e0"), 0, -0.14, 3.5);
  E.box(14, 0.1, 3.4, M(P.asphalt(4, 1)), 0, -0.24, 5.3);
  for (let i = -3; i < 4; i++) E.box(0.9, 0.01, 0.12, M("#f2e6c8"), i * 1.9, -0.139, 5.3);
  E.box(14, 0.12, 4, M(pave), 0, -0.12, 9);
  // ---------- ATM ----------
  const teal = M("#19b5b0"), dteal = M("#0e7f86"), dark = M("#0a0a12");
  S.rbox(E.scene, 1.0, 2.1, 0.16, teal, 0, 1.12, 0.06, 0, 0, 0, 0.05);
  // flat panels: ink-free plane + a slightly larger dark plane behind it (thin boxes leave dashed ink specks)
  const ink = M("#0a090c"), panel = (w, h, m, x, yc, z, o = 0.008) => { for (const [k, mm, dz] of [[o, ink, 0], [0, m, 0.003]]) { const a = E.plane(w + 2 * k, h + 2 * k, mm, x, yc, z + dz); a.userData.noInk = true; a.castShadow = false; } };
  panel(0.8, 0.5, dteal, 0, 1.72, 0.145);
  W.screen = dynTex(640, 380);
  const sp = E.plane(0.68, 0.4, new THREE.MeshBasicMaterial({ map: W.screen.tex, toneMapped: false }), 0, 1.725, 0.158); sp.userData.noink = true;
  panel(0.75, 0.46, M("#14303a"), 0, 1.725, 0.15, 0);
  // cash tray: dark mouth with a chunky lip in front (the arm card stands between them)
  panel(0.7, 0.36, M("#f2c14e"), 0, 1.18, 0.15);
  const mouth = E.plane(0.6, 0.28, new THREE.MeshBasicMaterial({ color: "#07060d" }), 0, 1.18, 0.163); mouth.userData.noink = true;
  E.box(0.74, 0.1, 0.2, M("#f2c14e"), 0, 0.95, 0.24);
  const trayT = tex("trayTxt", 640, 90, (g, r, w, h) => { g.fillStyle = "#f2c14e"; g.fillRect(0, 0, w, h); txt(g, "CASH", w / 2, h / 2 + 4, 76, "#241726"); });
  E.plane(0.7, 0.095, M(trayT), 0, 1.0, 0.345).userData.noink = true;
  // keypad + card slot
  panel(0.42, 0.36, M("#d8e2e6"), -0.12, 0.72, 0.146);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) panel(0.088, 0.058, M(r === 3 && c === 0 ? "#e5322d" : r === 3 && c === 2 ? "#22b04a" : "#5a6472"), -0.24 + c * 0.12, 0.6 + (3 - r) * 0.08, 0.151, 0.005);
  panel(0.2, 0.14, dteal, 0.3, 0.75, 0.146); panel(0.15, 0.022, dark, 0.3, 0.755, 0.151, 0.004);
  // sign
  W.sign = dynTex(900, 240);
  E.box(1.14, 0.34, 0.12, M("#1a1038"), 0, 2.2, 0.06); E.plane(1.1, 0.3, new THREE.MeshBasicMaterial({ map: W.sign.tex, toneMapped: false }), 0, 2.37, 0.125).userData.noink = true;
  // eyes inside the mouth
  W.eyes = E.group(0, 1.2, 0.175); const ew = new THREE.MeshBasicMaterial({ color: "#f4f6ff" }), ek = new THREE.MeshBasicMaterial({ color: "#15101c" });
  for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.CircleGeometry(0.055, 28), ew); a.position.set(s * 0.085, 0, 0); a.userData.noink = true; W.eyes.add(a); const b = new THREE.Mesh(new THREE.CircleGeometry(0.022, 20), ek); b.position.set(s * 0.085, 0, 0.004); b.userData.noink = true; W.eyes.add(b); (W.pup ??= []).push(b); }
  // ---------- bank window (left) + posters ----------
  E.box(1.5, 1.6, 0.1, M("#f2d9a8"), -1.75, 0.75, 0.02);
  const winT = tex("bankWin", 512, 512, (g, r, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, "#ffe9a8"); k.addColorStop(1, "#f6b860"); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = "#7a4a6a"; g.fillRect(0, 380, w, 132); g.fillStyle = "#4f9b6a"; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(90 + i * 16, 330 - (i % 2) * 30, 20, 56, (i - 2) * 0.3, 0, 7); g.fill(); } g.fillStyle = "#c8693e"; g.fillRect(90, 340, 70, 60); g.fillStyle = "rgba(255,255,255,.4)"; g.beginPath(); g.moveTo(300, 0); g.lineTo(380, 0); g.lineTo(180, 512); g.lineTo(100, 512); g.fill(); });
  E.plane(1.34, 1.44, M(winT, { emissive: "#ffffff", emap: winT, ei: 0.45 }), -1.75, 1.55, 0.08).userData.noink = true;
  const mk = tex("mkPoster", 400, 560, (g, r, w, h) => { g.fillStyle = "#3a1f6a"; g.fillRect(0, 0, w, h); g.fillStyle = "#ff9a3a"; g.beginPath(); g.arc(w / 2, 190, 96, 0, 7); g.fill(); g.fillStyle = "#ffd36a"; for (let i = -1; i < 2; i++) g.fillRect(w / 2 + i * 50 - 6, 110, 12, 160); txt(g, "NIGHT", w / 2, 360, 92, "#fff"); txt(g, "MARKET", w / 2, 450, 78, "#ffe14a"); g.strokeStyle = "#ffe14a"; g.lineWidth = 12; g.strokeRect(12, 12, w - 24, h - 24); });
  E.plane(0.62, 0.87, M(mk, { emissive: "#ffffff", emap: mk, ei: 0.2 }), 1.0, 1.75, 0.012);
  // ---------- side door ----------
  W.door = S.door(E.scene, DX, 0.06, 0, 0, "#5a6a9a", "#0b0a14"); W.leaf = W.door.children.find((c) => c.type === "Group"); W.leaf.scale.x = 0.97; W.leaf.position.x += 0.012;
  E.plane(0.9, 0.12, new THREE.MeshBasicMaterial({ color: "#0b0a14" }), DX, 2.04, 0.085).userData.noink = true;
  const st = tex("staff", 400, 130, (g, r, w, h) => { g.fillStyle = "#ffe14a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12); txt(g, "STAFF", w / 2, h / 2 + 5, 88, "#241726"); });
  E.plane(0.5, 0.163, M(st), DX, 2.32, 0.012);
  E.box(0.16, 0.26, 0.12, M("#f2d9a8", { emissive: "#ffd98a", ei: 0.9 }), DX + 0.8, 1.9, 0.06);
  S.plant(E.scene, 2.95, 0, 0.35, 1.5, "#3f6f8f"); S.plant(E.scene, -0.82, 0, 0.3, 1.1, "#3f6f8f");
  // ---------- lantern strings ----------
  const LC = ["#ff5a3a", "#ffb03a", "#ffe14a", "#ff7ab0"];
  const lantern = (x, y, z, i, s = 1) => { const c = LC[i % 4]; const o = E.sphere(0.12 * s, M(c, { emissive: c, ei: 0.75 }), x, y, z, 1, 1.15, 1); o.castShadow = false; E.cyl(0.05 * s, 0.05 * s, 0.03 * s, M("#3a2418"), x, y + 0.13 * s, z, 10).castShadow = false; return o; };
  W.lan = []; for (let i = 0; i < 12; i++) W.lan.push(lantern(-4.4 + i * 0.8, 2.82 - 0.1 * Math.abs(Math.sin(i * 1.57)), 0.75, i));
  // ---------- night market across the road ----------
  const sky = tex("mkSky", 1024, 768, (g, r, w, h) => {
    const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, "#2a1f66"); k.addColorStop(0.7, "#7a3f8f"); k.addColorStop(1, "#e0705a"); g.fillStyle = k; g.fillRect(0, 0, w, h);
    g.fillStyle = "#fff"; for (let i = 0; i < 60; i++) g.fillRect(r() * w, r() * h * 0.35, 3, 3);
    let x = 0; while (x < w) { const bw = 90 + r() * 90, bh = 260 + r() * 260; g.fillStyle = ["#33265e", "#3d2a68", "#2b2254"][(r() * 3) | 0]; g.fillRect(x, h - bh, bw, bh); for (let yy = h - bh + 18; yy < h - 20; yy += 38) for (let xx = x + 12; xx < x + bw - 22; xx += 30) { g.fillStyle = r() < 0.5 ? "#ffcf6a" : "#4a3a78"; g.fillRect(xx, yy, 16, 22); } x += bw + 3; }
  });
  const bk = E.plane(26, 14, new THREE.MeshBasicMaterial({ map: sky }), 0, 5.5, 15, Math.PI); bk.userData.noink = true;
  const stall = (x, c1, c2, word) => {
    const aw = tex("aw" + c1, 256, 128, (g, r, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? c1 : "#fff6e6"; g.fillRect(i * 32, 0, 32, h); } });
    for (const s of [-1, 1]) E.box(0.07, 2.3, 0.07, M("#6b4426"), x + s * 1.05, 0, 7.6);
    const a = E.box(2.4, 0.06, 1.1, M(aw, { emissive: "#ffffff", emap: aw, ei: 0.25 }), x, 2.2, 7.5); a.rotation.x = -0.25;
    E.box(2.2, 0.95, 0.6, M(c2), x, 0, 7.7); E.box(2.3, 0.06, 0.7, M(P.wood("#b9814f")), x, 0.95, 7.7);
    const sg = tex("sg" + word, 512, 130, (g, r, w, h) => { g.fillStyle = "#241033"; g.fillRect(0, 0, w, h); txt(g, word, w / 2, h / 2 + 4, 84, "#ffe14a"); });
    E.plane(1.5, 0.38, M(sg, { emissive: "#ffffff", emap: sg, ei: 0.6 }), x, 0.55, 7.38, Math.PI).userData.noink = true;
    for (let i = 0; i < 4; i++) E.cyl(0.1, 0.08, 0.14, M(["#e5322d", "#f4f1ea", "#22b04a", "#f2c14e"][i]), x - 0.7 + i * 0.45, 1.01, 7.65, 12);
  };
  stall(-2.7, "#e5322d", "#8a3a5a", "NOODLES"); stall(0.1, "#19b5b0", "#2f5a7a", "DUMPLINGS"); stall(2.9, "#f2a03a", "#6a4a8a", "SKEWERS");
  for (let i = 0; i < 11; i++) W.lan.push(lantern(-4.5 + i * 0.9, 2.75 - 0.22 * Math.sin((i / 10) * Math.PI), 6.6, i + 1, 1.3));
  // police car parked at the kerb (seen in the street shots)
  W.car = E.group(-1.55, -0.14, 4.4); const cw = M("#f4f6fa"), cb = M("#22345a");
  S.rbox(W.car, 2.6, 0.55, 1.1, cw, 0, 0.55, 0, 0, 0, 0, 0.14); S.rbox(W.car, 1.4, 0.5, 1.0, M("#20283a"), 0.05, 1.0, 0, 0, 0, 0, 0.14); E.box(2.62, 0.16, 1.12, cb, 0, 0.5, 0, 0, W.car); E.box(1.3, 0.05, 0.96, cw, 0.05, 1.22, 0, 0, W.car);
  for (const x of [-0.8, 0.8]) for (const z of [-0.5, 0.5]) { const t = E.cyl(0.26, 0.26, 0.16, M("#1d1d24"), x, 0.26, z, 20, W.car); t.geometry = t.geometry.clone().translate(0, -0.08, 0); t.rotation.x = Math.PI / 2; }
  W.red = E.box(0.3, 0.12, 0.3, new THREE.MeshBasicMaterial({ color: "#ff2a2a" }), -0.15, 1.27, 0, 0, W.car); W.blue = E.box(0.3, 0.12, 0.3, new THREE.MeshBasicMaterial({ color: "#2a6aff" }), 0.25, 1.27, 0, 0, W.car);
  const pt = tex("police", 512, 110, (g, r, w, h) => { g.fillStyle = "#22345a"; g.fillRect(0, 0, w, h); txt(g, "POLICE", w / 2, h / 2 + 4, 88, "#fff"); }); E.plane(1.1, 0.2, M(pt), 0, 0.6, -0.575, Math.PI, 0, W.car).userData.noink = true;
  // flying banknotes
  W.bills = []; const bt = tex("bill", 200, 100, (g, r, w, h) => { g.fillStyle = "#7fce8a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2f7a42"; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#2f7a42"; g.beginPath(); g.arc(w / 2, h / 2, 26, 0, 7); g.fill(); });
  for (let i = 0; i < 10; i++) { const b = E.plane(0.2, 0.1, new THREE.MeshBasicMaterial({ map: bt, side: THREE.DoubleSide }), 0, 0, 0); b.userData.noink = true; W.bills.push(b); }
};

// ---------------- overlay pieces ----------------
const pill = (g, text, x, y, bg = "#ffe14a", fg = "#111", size = 58, rot = 0, s = 1) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.font = `bold ${size}px 'Archivo Black'`; const tw = g.measureText(text).width; g.fillStyle = bg; g.strokeStyle = "#111"; g.lineWidth = 6; rrect(g, -tw / 2 - 34, -size * 0.85, tw + 68, size * 1.7, 24); g.fill(); g.stroke(); txt(g, text, 0, 4, size, fg); g.restore();
};
/** full-screen handwritten receipt, held up by the tattooed hand */
const noteUI = (g, lines, t, red = [], withHand = true, time = "12:00 AM") => {
  const k = ease(t / 7), j = Math.sin(t * 0.9) * 0.004;
  g.save(); g.fillStyle = "rgba(14,6,34,.5)"; g.fillRect(0, 0, 1080, 1920);
  g.translate(540, 1500); const z = (0.82 + 0.18 * k) * (1 + t * 0.0016); g.scale(z, z); g.rotate(-0.035 + j + (1 - k) * 0.12); g.translate(0, (1 - k) * 500);
  g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 40; g.fillStyle = "#fffdf2"; g.beginPath(); g.moveTo(-390, -1190); for (let i = 0; i <= 26; i++) g.lineTo(-390 + i * 30, -1190 - (i % 2) * 22); g.lineTo(390, -330); g.lineTo(-390, -330); g.closePath(); g.fill(); g.shadowColor = "transparent"; g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  txt(g, "ATM RECEIPT", 0, -1120, 46, "#9a92a4"); txt(g, time, 0, -1066, 40, "#9a92a4"); g.strokeStyle = "#c9c2d0"; g.lineWidth = 5; g.setLineDash([16, 12]); g.beginPath(); g.moveTo(-340, -1028); g.lineTo(340, -1028); g.stroke(); g.setLineDash([]);
  // marker handwriting: every letter jittered
  const n = lines.length, lh = Math.min(165, 560 / n), y0 = -700 - ((n - 1) * lh) / 2 - 10;
  lines.forEach((L, li) => {
    let size = 148; g.font = `bold ${size}px 'Comic Relief'`; const tw = g.measureText(L).width + L.length * 4; if (tw > 690) size *= 690 / tw; size = Math.min(size, lh * 0.95); g.font = `bold ${size}px 'Comic Relief'`;
    const ws = [...L].map((c) => g.measureText(c).width + 4); let x = -ws.reduce((a, b) => a + b, 0) / 2; const shown = t - 3 - li * 4; if (shown < 0) return;
    [...L].forEach((c, i) => { const r = Math.sin((li * 17 + i) * 12.9) ; g.save(); g.translate(x + ws[i] / 2, y0 + li * lh + r * 5); g.rotate(r * 0.07); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = red.includes(li) ? "#d0202a" : "#1d1638"; g.strokeStyle = g.fillStyle; g.lineWidth = 5; g.lineJoin = "round"; g.strokeText(c, 0, 0); g.fillText(c, 0, 0); g.restore(); x += ws[i]; });
  });
  if (withHand) { OVL = true; g.save(); g.translate(-250 * 1.15, -700); g.scale(1.15, 1.15); g.beginPath(); g.rect(-200, 270, 900, 1500); g.clip();
    segs(g, [[[[250, 1500], [250, 430]], 118], [[[250, 400], [250, 350]], 138], [[[200, 350], [204, 310]], 50], [[[240, 345], [242, 300]], 50], [[[282, 350], [282, 306]], 50], [[[316, 366], [318, 326]], 44]], SK);
    g.strokeStyle = INK; g.lineWidth = 8; for (const x of [222, 262, 300]) { g.beginPath(); g.moveTo(x, 312); g.lineTo(x, 366); g.stroke(); } segs(g, [[[[186, 410], [262, 386]], 50]], SK, 14); tattoo(g, 246, 490, 54, 0.1); g.restore(); OVL = false; }
  g.restore();
};
/** two forearms shaking hands; ours in a white chef sleeve from the left, his bare arm from the right */
const shakeArt = (g, cx, cy, k, star) => {
  OVL = true; g.save(); g.translate(cx, cy); g.scale(k, k);
  segs(g, [[[[620, 130], [190, 20]], 150]], SK, 20); shadeArm(g, 600, 176, 230, 82, 26);
  segs(g, [[[[700, 150], [560, 114]], 186]], "#7d8fa6", 20); segs(g, [[[[560, 40], [534, 190]], 34]], "#5a6a80", 16);
  if (star) tattoo(g, 400, 74, 56, 0.3);
  segs(g, [[[[-620, 130], [-200, 24]], 150]], "#f1c39c", 20); segs(g, [[[[-720, 156], [-420, 80]], 200]], "#f6f1e6", 20); segs(g, [[[[-420, -10], [-394, 176]], 36]], "#e4dccb", 16);
  // clasp: his palm behind, our fingers over it, his thumb on top
  segs(g, [[[[150, 10], [-30, -10]], 170]], SK, 20); segs(g, [[[[-150, 10], [0, -10]], 160]], "#f1c39c", 20);
  segs(g, [[[[-10, -70], [88, -62]], 48], [[[0, -24], [110, -16]], 48], [[[0, 22], [106, 30]], 48], [[[-10, 64], [86, 72]], 44]], "#f1c39c", 18);
  segs(g, [[[[128, -80], [-20, -112]], 56]], SK, 18);
  g.restore(); OVL = false;
};
const rings = (g, x, y, t, col = "#ffe14a") => { for (let i = 0; i < 3; i++) { const r = (t - i * 3) * 16; if (r <= 0 || r > 230) continue; g.save(); g.globalAlpha = 1 - r / 230; g.strokeStyle = col; g.lineWidth = 12; g.beginPath(); g.arc(x, y, r + 30, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(x, y, r + 30, Math.PI - 0.9, Math.PI + 0.9); g.stroke(); g.restore(); } };
const knockTxt = (g, w, x, y, t, rot) => { if (t < 0 || t > 15) return; const s = t < 3 ? 1.5 - t * 0.16 : 1; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.font = "bold 92px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 20; g.lineJoin = "round"; g.strokeStyle = "#241033"; g.strokeText(w, 0, 0); g.fillStyle = "#ff9a3a"; g.fillText(w, 0, 0); g.restore(); };

// ---------------- light ----------------
const NIGHT = { bg: "#2a1f5a", sky: "#c8c4ff", ground: "#8a5a6a", hemi: 0.95, amb: 0.42, ambCol: "#ffe2cc", sun: { color: "#ffd9a8", i: 0.5, dir: [0.5, 1.2, 1], at: [0.6, 0.8, 0.5], size: 5 },
  points: [{ color: "#ffb46a", i: 2.2, pos: [1.0, 2.4, 1.4], dist: 6 }, { color: "#7af0e8", i: 1.1, pos: [0, 1.7, 0.9], dist: 2.6 }], tint: "#fff3ec" };
const COPS = (f) => { const r = f % 12 < 6; return { ...NIGHT, points: [NIGHT.points[0], { color: r ? "#ff3030" : "#3060ff", i: 5, pos: [r ? -1.2 : 2.8, 2.0, 1.8], dist: 7 }], tint: r ? "#ffe0dc" : "#dfe6ff" }; };
const STREET = (f, cops) => ({ ...NIGHT, sun: { ...NIGHT.sun, dir: [0.3, 1.2, -1], at: [0, 0.8, 5] }, points: [{ color: "#ffb46a", i: 3, pos: [0.3, 2.3, 6.2], dist: 7 }, { color: "#ffd0a0", i: 1.5, pos: [0, 2.2, 2.6], dist: 6 }, ...(cops ? [{ color: f % 12 < 6 ? "#ff3030" : "#3060ff", i: 4, pos: [-1.4, 1.8, 3.6], dist: 5 }] : [])] });

// ---------------- camera ----------------
const WIDE = { pos: [0.27, 1.42, 3.4], look: [0.25, 1.36, 0], fov: 46 };
export const frame = (E, f) => {
  const s = shotAt(f), id = s.id; let cam, light = NIGHT, dof = { cInf: 0 }, flash = 0;
  if (id === "cold") cam = mv(f, s, WIDE, { pos: [0.3, 1.42, 3.12], look: [0.28, 1.37, 0], fov: 46 });
  else if (id === "cold2") cam = mv(f, s, { pos: [0.1, 1.3, 1.75], look: [0.06, 1.22, 0.1], fov: 46 }, { pos: [0.04, 1.32, 1.5], look: [0.03, 1.2, 0.1], fov: 46 });
  else if (id === "star") cam = f < 122 ? mv(f, { a: s.a, b: 122 }, { pos: [0.12, 1.2, 1.3], look: [0.02, 1.12, 0.2], fov: 40 }, { pos: [0.02, 1.16, 0.95], look: [0.0, 1.08, 0.2], fov: 40 }) : mv(f, { a: 122, b: s.b }, { pos: [0.08, 1.36, 1.95], look: [0.05, 1.22, 0.2], fov: 42 }, { pos: [0.06, 1.36, 1.75], look: [0.04, 1.22, 0.2], fov: 42 });
  else if (id === "note1" || id === "note2" || id === "note3") { cam = mv(f, s, { pos: [0.4, 1.4, 2.6], look: [0.36, 1.3, 0], fov: 46 }, { pos: [0.4, 1.4, 2.4], look: [0.36, 1.3, 0], fov: 46 }); dof = { cInf: 12, focus: 0.5 }; }
  else if (id === "knock") cam = mv(f, s, { pos: [0.62, 1.45, 2.7], look: [0.55, 1.36, 0.2], fov: 44 }, { pos: [0.62, 1.45, 2.45], look: [0.55, 1.38, 0.2], fov: 44 });
  else if (id === "inside") { cam = mv(f, s, { pos: [0.05, 1.3, 0.45], look: [0.05, 1.0, 2.6], fov: 50 }, { pos: [0.05, 1.3, 0.55], look: [0.05, 1.0, 2.6], fov: 49 }); light = STREET(f); dof = { cInf: 4, focus: 1.8 }; }
  else if (id === "fixer") cam = mv(f, s, { pos: [0.62, 1.4, 3.75], look: [0.62, 1.18, 0.2], fov: 46 }, { pos: [0.62, 1.42, 3.3], look: [0.62, 1.22, 0.2], fov: 46 });
  else if (id === "glitch") { const c = f >= 346; cam = c ? mv(f, { a: 346, b: s.b }, { pos: [0.3, 1.4, 2.6], look: [0.3, 1.32, 0.5], fov: 42 }, { pos: [0.3, 1.4, 2.4], look: [0.3, 1.33, 0.5], fov: 42 }) : mv(f, { a: s.a, b: 346 }, { pos: [0.6, 1.42, 3.0], look: [0.62, 1.3, 0.3], fov: 46 }, { pos: [0.58, 1.42, 2.8], look: [0.6, 1.32, 0.3], fov: 46 }); }
  else if (id === "behind") { const c = f >= 412; cam = c ? mv(f, { a: 412, b: s.b }, { pos: [0.1, 1.36, 2.2], look: [0.14, 1.28, 0.1], fov: 44 }, { pos: [0.1, 1.34, 1.85], look: [0.1, 1.28, 0.1], fov: 44 }) : mv(f, { a: s.a, b: 412 }, { pos: [0.42, 1.42, 3.5], look: [0.42, 1.25, 0.1], fov: 46 }, { pos: [0.42, 1.42, 3.2], look: [0.42, 1.27, 0.1], fov: 46 }); }
  else if (id === "cap") { const t = ease((f - 507) / 5), u = (f - s.a) / 36; cam = { pos: [0.3, lerp(1.36, 1.44, t), lerp(2.45, 2.2, t) - u * 0.14], look: [0.3, lerp(1.3, 1.34, t), 0.5], fov: lerp(42, 37, t) }; dof = { cInf: 3, focus: 1.7 }; }
  else if (id === "call") { cam = mv(f, s, { pos: [0.74, 1.45, 3.2], look: [0.72, 1.36, 0.8], fov: 42 }, { pos: [0.74, 1.45, 2.95], look: [0.74, 1.37, 0.8], fov: 42 }); dof = { cInf: 4, focus: 1.8 }; }
  else if (id === "grab") { cam = mv(f, s, { pos: [0.5, 1.4, 3.6], look: [0.5, 1.2, 0.5], fov: 46 }, { pos: [0.5, 1.42, 3.25], look: [0.5, 1.22, 0.5], fov: 46 }); light = COPS(f); }
  else if (id === "door") { cam = mv(f, s, { pos: [DX + 0.15, 1.35, 3.5], look: [DX + 0.15, 1.15, 0.2], fov: 46 }, { pos: [DX + 0.15, 1.35, 3.15], look: [DX + 0.15, 1.15, 0.2], fov: 46 }); light = COPS(f); }
  else if (id === "out") { cam = mv(f, s, { pos: [DX + 0.06, 1.38, 3.8], look: [DX + 0.04, 1.12, 0.2], fov: 50 }, { pos: [DX + 0.04, 1.38, 3.6], look: [DX + 0.02, 1.15, 0.4], fov: 50 }); light = COPS(f); }
  else if (id === "thank") { cam = mv(f, s, { pos: [1.47, 1.45, 4.25], look: [1.47, 1.25, 1.1], fov: 46 }, { pos: [1.47, 1.45, 4.05], look: [1.47, 1.27, 1.1], fov: 46 }); light = COPS(f); }
  else if (id === "empty") { cam = mv(f, s, { pos: [1.74, 1.38, 3.6], look: [1.76, 1.24, 1.1], fov: 44 }, { pos: [1.74, 1.38, 3.25], look: [1.76, 1.26, 1.1], fov: 44 }); light = COPS(f); dof = { cInf: 3, focus: 1.8 }; }
  else if (id === "shake" || id === "nostar") { cam = mv(f, s, { pos: [1.2, 1.4, 2.6], look: [1.0, 1.05, 0.2], fov: 46 }, { pos: [1.2, 1.4, 2.6], look: [1.0, 1.05, 0.2], fov: 46 }); light = COPS(f); dof = { cInf: 14, focus: 0.4 }; }
  else if (id === "vanish") { cam = mv(f, s, { pos: [0.35, 1.55, 0.5], look: [0.35, 1.2, 5], fov: 48 }, { pos: [0.45, 1.5, 1.0], look: [0.5, 1.2, 5], fov: 46 }); light = STREET(f, true); }
  else if (id === "hit") { cam = mv(f, s, { pos: [0.95, 1.45, 2.85], look: [0.92, 1.34, 0.8], fov: 44 }, { pos: [0.95, 1.45, 2.5], look: [0.92, 1.33, 0.8], fov: 44 }); light = COPS(f); dof = { cInf: 3, focus: 1.9 }; }
  else if (id === "beep") cam = mv(f, s, { pos: [0.42, 1.45, 3.1], look: [0.42, 1.33, 0.2], fov: 46 }, { pos: [0.4, 1.42, 2.8], look: [0.38, 1.33, 0.2], fov: 46 });
  else if (id === "sub") cam = mv(f, s, { pos: [0.4, 1.35, 3.1], look: [0.38, 1.15, 0], fov: 46 }, { pos: [0.4, 1.38, 3.0], look: [0.37, 1.18, 0], fov: 46 });
  else cam = mv(f, s, { pos: [0.3, 1.4, 3.3], look: [0.28, 1.3, 0], fov: 46 }, WIDE);
  if (["knock", "grab", "vanish", "beep"].includes(id)) flash = f - s.a < 4 ? 0.35 * (1 - (f - s.a) / 4) : 0;
  if (f >= 626 && f < 631) flash = 0.5 * (1 - (f - 626) / 5);
  const kk = kick(f, KICKS); if (kk) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look], roll: (cam.roll ?? 0) + kk * 0.014 }; cam.pos[1] += kk * 0.016; cam.look[1] += kk * 0.016; }
  return { cam, light, dof, flash, shot: id, grade: { sat: 1.14, vig: 0.24 } };
};

// ---------------- place ----------------
const me = { outfit: "chefMe", seed: 21, h: 1.8 }, fx = { outfit: "fixer", seed: 22, h: 1.86 }, fr = { outfit: "freed", seed: 23, h: 1.78 };
export const place = (E, f, st) => {
  const id = st.shot, O = E.overlay, bl = (s) => blinkAt(f, s), sh = shotAt(f), t = f - sh.a;
  const alarm = ["beep", "note3", "sub"].includes(id);
  W.screen.set(alarm ? "al" + (f % 14 < 8 ? 1 : 0) + (f < 913 ? "a" : "b") : ["cold", "cold2", "star", "loop"].includes(id) ? "wt" + (f % 10 < 5 ? 1 : 0) + (id === "cold" || id === "loop" ? "n" : "c") : "idle", (g, w, h) => {
    if (alarm) { g.fillStyle = f % 14 < 8 ? "#e5322d" : "#7a1020"; g.fillRect(0, 0, w, h); if (id === "beep" && f < 913) { txt(g, "DON'T", w / 2, 125, 120, "#fff"); txt(g, "GO", w / 2, 260, 150, "#ffe14a"); } }
    else if (id === "cold" || id === "cold2" || id === "star" || id === "loop") { g.fillStyle = f % 10 < 5 ? "#123a7a" : "#1a4c9c"; g.fillRect(0, 0, w, h); }
    else { g.fillStyle = "#123a7a"; g.fillRect(0, 0, w, h); txt(g, "INSERT", w / 2, 130, 110, "#bfe6ff"); txt(g, "CARD", w / 2, 255, 110, "#bfe6ff"); }
  });
  const clk = f >= 566 && id !== "loop" ? "12:19" : "12:00";
  W.sign.set(clk, (g, w, h) => { g.fillStyle = "#1a1038"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ffe14a"; g.lineWidth = 14; rrect(g, 20, 20, w - 40, h - 40, 34); g.stroke(); txt(g, "ATM", 200, h / 2 + 6, 116, "#fff"); txt(g, clk, 615, h / 2 + 6, 150, "#ffe14a"); });
  W.eyes.visible = ["fixer", "glitch", "behind", "beep", "sub"].includes(id) || false; if (["fixer", "glitch"].includes(id)) { W.eyes.scale.y = f % 50 < 4 ? 0.1 : 1; } else W.eyes.visible = false;
  for (const p of W.pup) p.position.x = Math.sign(p.position.x) * 0.085 + 0.018;
  W.leaf.rotation.y = f >= 626 && f < 834 ? -1.75 * ease((f - 626) / 6) : 0; if (id === "door" && f < 626 && f >= 612) W.leaf.rotation.y = -0.05 * Math.abs(Math.sin(f * 1.6));
  const shut = W.leaf.rotation.y > -0.2; W.leaf.traverse((o) => { if (o.isMesh) o.userData.noInk = shut; });
  const cop = f >= 566 && f < 904; W.car.visible = false; W.red.material.color.set(f % 12 < 6 ? "#ff4040" : "#5a1010"); W.blue.material.color.set(f % 12 < 6 ? "#10205a" : "#4a8aff");
  W.lan.forEach((l, i) => { l.position.y += 0; l.rotation.z = 0.12 * Math.sin(f * 0.08 + i); });
  const P_ = (o) => person({ blink: bl(o.seed), ...o });

  // ---- the hand ----
  const wig = Math.sin(f * 0.85);
  const lunge = id === "cold" ? Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - 9) / 15)) * Math.PI)) : 0; // snatches at my hat
  if (id === "cold" || id === "loop") handCard({ pose: "open", w: wig, h: 1.14 + 0.2 * lunge, x: -0.02, rz: 0.12 * Math.sin(f * 0.45) * (1 - lunge) - 0.4 * lunge, y: 0.98, z: 0.2 + 0.002 });
  if (id === "cold2") handCard({ pose: "open", w: wig, h: 0.72, rz: 0.1 * Math.sin(f * 0.5), y: 0.98 });
  if (id === "star") handCard({ pose: f < 122 ? "fist" : "note", w: Math.sin(f * 0.4), h: 0.66, y: 0.99, rz: 0.03 * Math.sin(f * 0.5), note: "HELP!" });
  
  if (id === "fixer") { const up = 1 - ease((f - 266) / 5); if (up > 0.06) handCard({ pose: "open", up, h: 0.7, y: 0.98 }); }
  if (id === "behind") handCard({ pose: "note", w: wig, up: Math.max(0.1, ease((t - 4) / 9)), h: 0.72, y: 0.98, rz: 0.07 * Math.sin(f * 0.6), note: "PSST!" });
  if (id === "beep") { const up = ease((t - 8) / 10); if (up > 0.06) handCard({ pose: "note", w: wig, up, h: 0.8, y: 0.98, rz: 0.05 * Math.sin(f * 0.5), note: " " }); }
  if (id === "sub") handCard({ pose: "point", w: Math.sin(f * 0.42), h: 0.96, y: 0.98, rz: 0.04 * Math.sin(f * 0.3) });

  // ---- bystanders along the wall ----
  if (!["inside", "vanish", "door", "out"].includes(id)) {
    P_({ outfit: "commuterA", seed: 31, x: -1.25, z: 0.5, h: 1.72, pose: "phone", held: "phone", glow: true, expr: "neutral" });
    if (!["grab", "thank", "empty", "hit", "shake", "nostar"].includes(id)) P_({ outfit: "commuterE", seed: 32, x: 1.95, z: 0.3, h: 1.78, pose: "mugHold", held: "mug", expr: id === "cold" ? "shock" : "neutral", look: -1 });
  }
  // ---- me ----
  const ME = (o) => P_({ ...me, ...o });
  if (id === "cold" || id === "loop") { const j = id === "cold" ? ease(f / 8) : 0; ME({ x: 0.71 - 0.02 * lunge, z: 0.38, expr: "shock", pose: f % 8 < 4 || f > 30 ? "shrug" : "wave", shake: f * 0.9, blink: 0, tilt: 3 + j * 2 + 3 * lunge, look: -1 }); }
  if (id === "star" || id === "cold2") ME({ x: 0.86, z: 0.35, expr: "nervous", pose: "cheeks", look: -1 });
  if (id === "note1") ME({ x: 0.78, z: 0.4, expr: "nervous", look: -1 });
  if (id === "knock") { const k = (f >= 210 && f < 214) || (f >= 218 && f < 222); ME({ x: 0.76, z: 0.45, expr: "stern", pose: k ? "knock" : "knock2", flip: true, look: 1 }); }
  if (id === "inside") ME({ x: 0.05, y: -0.05, z: 2.15, expr: f < 236 ? "dazed" : "shock", pose: f < 236 ? "hang" : "cheeks", shake: f < 236 ? 0 : f * 0.9 });
  if (id === "fixer") ME({ x: 1.05, z: 0.35, expr: f < 285 ? "shock" : "dazed", pose: f < 285 ? "shrug" : "hang", look: -1 });
  if (id === "glitch" && f < 346) ME({ x: 1.1, z: 0.35, expr: "nervous", look: -1 });
  if (id === "behind" || id === "note2") ME({ x: 0.9, z: 0.25, expr: f < 412 ? "nervous" : "shock", pose: f < 385 ? "hang" : "mouth", look: -1 });
  if (id === "call") ME({ x: 0.82, z: 0.95, expr: "nervous", pose: "ear", held: "phone", glow: true, look: f % 24 < 12 ? -1 : 0, shake: f * 0.5 });
  // ---- repairman ----
  if (id === "fixer") { const k = ease((f - 270) / 20); P_({ ...fx, x: lerp(-0.85, 0.48, k), z: 0.75, expr: "grin", mode: k < 0.97 ? "stroll" : "stand", phase: (f / 30) * 2.2 % 1, pose: "raise", held: "toolbox" }); }
  if (id === "glitch") P_({ ...fx, x: f < 346 ? 0.42 : 0.5, z: 0.6, expr: f < 330 ? "laugh" : "grin", pose: f < 346 ? "shrug" : "point", look: f < 346 ? 1 : 0, shake: f < 330 ? f * 0.5 : 0, headTilt: 3 * Math.sin(f * 0.2) });
  if (id === "behind" && f < 412) P_({ ...fx, x: 0.42, z: 0.95, h: 1.7, expr: "whistle", pose: "hang", look: 1, headTilt: 4 * Math.sin(f * 0.25) });
  if (id === "cap") P_({ ...fx, x: 0.3, z: 0.6, expr: f < 507 ? "grin" : "stern", look: 0, headTilt: f < 507 ? 0 : 3 });
  if (false) P_({ ...fx, x: 0.2, z: 0.6, expr: "stern", look: 1 });
  if (id === "grab") {
    const k = ease(t / 9);
    P_({ ...fx, x: 0.5, z: 0.55, expr: f < 590 ? "shock" : "nervous", look: f < 590 ? 0 : 1, pose: f < 590 ? "wave2" : "hang", blink: 0, shake: f < 590 ? f * 0.9 : 0, tilt: 4 * Math.sin(f * 0.9) });
    P_({ outfit: "cop", seed: 33, x: lerp(-0.7, 0.03, k), z: 0.75, h: 1.82, expr: "stern", pose: "grab", look: 1 }); P_({ outfit: "cop2", seed: 34, x: lerp(1.8, 0.98, k), z: 0.75, h: 1.84, expr: "stern", pose: "grab", look: -1 });
  }
  // ---- side door ----
  if (id === "door" || id === "out") {
    const heave = id === "door" && f < 626 ? Math.abs(Math.sin(f * 0.4)) : 0;
    P_({ outfit: "cop2", seed: 34, x: DX + (id === "door" ? 0.62 - heave * 0.08 : 0.6), z: 0.55, h: 1.84, expr: f < 626 ? "stern" : "shock", pose: id === "door" ? "armOut" : "hang", held: id === "door" ? "crowbar" : undefined, flip: true, look: 1, tilt: heave * 5 });
    if (f >= 628) { const k = ease((f - 634) / 26); P_({ ...fr, x: DX - 0.02 + 0.05 * Math.sin(f * 0.5) * (1 - k * 0.5), z: lerp(0.34, 0.78, k), expr: "nervous", pose: "carry", held: "duffel", flip: true, mode: "stroll", phase: (f / 30) * 1.7 % 1, shake: f * 0.9, tilt: 7 * Math.sin(f * 0.33) }); }
  }
  if (id === "thank") { ME({ x: 1.0, z: 1.1, expr: "smile", look: 1 }); P_({ ...fr, x: 1.6, z: 1.12, expr: "relief_open", pose: "carry", held: "duffel", look: -1, shake: f * 0.7 }); }
  if (id === "empty") P_({ ...fr, x: 1.6, z: 1.1, expr: f < 734 ? "smile_closed" : "grin", pose: "carry", held: "duffelOpen", look: f < 730 ? -1 : 0, headTilt: 3 });
  W.bills.forEach((b) => (b.visible = false));
  if (id === "vanish") {
    const k = (f - 785) / 49, gone = f >= 815;
    P_({ outfit: "diner1", seed: 41, x: -1.1, z: 6.6, h: 1.75, expr: "smile" }); P_({ outfit: "commuterC", seed: 42, x: 1.9, z: 6.4, h: 1.78, expr: "laugh", pose: "mugHold", held: "mug" }); P_({ outfit: "zoeGreen", seed: 43, x: 1.0, z: 6.9, h: 1.7, expr: "neutral" }); P_({ outfit: "diner2", seed: 44, x: -0.45, z: 7.0, h: 1.75, expr: "smile" });
    if (!gone) P_({ ...fr, x: lerp(0.05, 0.75, ease(k * 1.5)), z: lerp(2.9, 4.6, smooth(k * 1.6)), expr: "grin", pose: "carry", held: "duffelOpen", mode: "stroll", phase: (f / 30) * 2 % 1 });
    const wk = (o, x0, v, z, sd, ex) => P_({ outfit: o, seed: sd, x: x0 + v * t, z, h: 1.78, mode: "stroll", phase: ((f / 30) * 1.5 + sd * 0.3) % 1, expr: ex, look: Math.sign(v) });
    wk("commuterB", -1.1, 0.06, 3.9, 45, "neutral"); wk("winA", 2.5, -0.058, 3.75, 46, "smile"); wk("commuterD", -1.9, 0.055, 4.1, 47, "laugh"); wk("party1", 3.2, -0.055, 4.2, 48, "neutral");
    W.bills.forEach((b, i) => { const a = t - 6 - i * 3.2; b.visible = a > 0 && i < 7; const bx = lerp(0.05, 0.75, ease(Math.min(1, (6 + i * 3.2) / 49 * 1.5))) + 0.35; b.position.set(bx + 0.14 * Math.sin(a * 0.2 + i * 2), Math.max(0.02, 1.15 - a * 0.026), lerp(2.8, 4.2, smooth((6 + i * 3.2) / 49 * 1.6))); b.rotation.set(Math.max(0.02, 1.15 - a * 0.026) < 0.03 ? -1.5 : Math.sin(a * 0.3 + i), Math.PI + Math.sin(a * 0.22 + i * 2) * 0.6, a * 0.08 + i); });
  }
  if (id === "hit") { ME({ x: 0.95, z: 0.8, expr: id === "shake" ? "smile" : f < 848 ? "dazed" : "shock", pose: f < 848 ? "hang" : "headGrab" }); if (id === "hit") P_({ outfit: "cop", seed: 33, x: 1.75, z: 0.4, h: 1.82, expr: "neutral", look: 1 }); }
  if (id === "beep") ME({ x: 0.76, z: 0.6, expr: f < 924 ? "nervous" : "shock", pose: f < 924 ? "hang" : "cheeks", look: f < 924 ? 0 : -1, shake: f < 924 ? 0 : f * 0.6 });
  if (id === "sub") ME({ x: 0.76, z: 0.35, expr: f < 1030 ? "shock" : "nervous", pose: "shrug", look: -1, shake: f * 0.5 });

  // ---------- overlays ----------
  if (id === "knock") { knockTxt(O, "KNOCK", 330, 560, f - 210, -0.15); knockTxt(O, "KNOCK", 420, 420, f - 218, 0.1); }
  if (id === "inside") {
    // we are INSIDE the machine looking out through the cash slot
    O.save(); const pg = O.createRadialGradient(540, 870, 300, 540, 870, 1150); pg.addColorStop(0, "#4a3578"); pg.addColorStop(1, "#120b28"); O.fillStyle = pg; O.beginPath(); O.rect(0, 0, 1080, 1920); rrectHole(O, 110, 420, 860, 900, 60); O.fill("evenodd");
    O.strokeStyle = "rgba(10,6,26,.75)"; O.lineWidth = 8; for (const y of [60, 1480, 1790]) { O.beginPath(); O.moveTo(0, y); O.lineTo(1080, y); O.stroke(); }
    O.lineWidth = 34; O.strokeStyle = "#3a2c5e"; rrect(O, 110, 420, 860, 900, 60); O.stroke(); O.lineWidth = 8; O.strokeStyle = "#6a58a0"; rrect(O, 128, 438, 824, 864, 48); O.stroke();
    O.fillStyle = "#2a2048"; for (const [x, y] of [[70, 380], [1010, 380], [70, 1370], [1010, 1370]]) { O.beginPath(); O.arc(x, y, 24, 0, 7); O.fill(); }
    const hit = [234, 242, 250].some((k) => f >= k && f < k + 3), y = hit ? 940 : 1030; O.translate(120, y); O.scale(1.35, 1.35); OVL = true; drawHand(O, "fist", 0, true); OVL = false; O.restore();
    if (hit) { O.strokeStyle = "#ffe14a"; O.lineWidth = 14; O.lineCap = "round"; for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.42; O.beginPath(); O.moveTo(465 + Math.cos(a) * 130, 1330 + Math.sin(a) * 110); O.lineTo(465 + Math.cos(a) * 215, 1330 + Math.sin(a) * 180); O.stroke(); } }
    [234, 242, 250].forEach((k, i) => { knockTxt(O, "KNOCK", [800, 290, 800][i], [1180, 560, 560][i], f - k, [0.12, -0.14, 0.08][i]); });
  }
  if (id === "note1") noteUI(O, ["HELP.", "I'M TRAPPED", "IN THE WALL"], t, [0]);
  if (id === "note2") noteUI(O, ["DON'T TRUST", "THE GREEN", "CAP"], t, [1, 2]);
  if (id === "note3") noteUI(O, ["YOU LET THE", "WRONG ONE", "OUT"], t, [1], true, "12:19 AM");
  if (id === "glitch" && f < 346) pill(O, "“JUST A GLITCH.”", 540, 330, "#ffffff", "#111", 60, -0.03, ease(t / 5));
  if (id === "shake") { O.fillStyle = "rgba(20,8,44,.35)"; O.fillRect(0, 0, 1080, 1920); shakeArt(O, 540, 1130 + 34 * Math.sin(t * 0.75), 0.94 + t * 0.002, false); }
  if (id === "nostar") {
    const k = ease(t / 6), Y = 880; O.fillStyle = "#19a5a8"; O.fillRect(0, 0, 1080, Y); O.fillStyle = "#e2556a"; O.fillRect(0, Y, 1080, 1920 - Y);
    O.save(); O.globalAlpha = 0.16; O.fillStyle = "#fff"; for (let i = 0; i < 14; i++) { O.beginPath(); O.moveTo(540, i % 2 ? 560 : 1230); const a0 = i * 0.45 + t * 0.006; O.lineTo(540 + Math.cos(a0) * 1500, (i % 2 ? 560 : 1230) + Math.sin(a0) * 1500); O.lineTo(540 + Math.cos(a0 + 0.12) * 1500, (i % 2 ? 560 : 1230) + Math.sin(a0 + 0.12) * 1500); O.fill(); } O.restore();
    O.save(); O.beginPath(); O.rect(0, 0, 1080, Y); O.clip(); O.translate(290, 70 + (1 - k) * 300 - t * 0.6); O.scale(1.24, 1.24); OVL = true; drawHand(O, "open", Math.sin(f * 0.4)); OVL = false; O.restore();
    O.save(); O.beginPath(); O.rect(0, Y, 1080, 1920 - Y); O.clip(); shakeArt(O, 430 - (1 - k) * 200 - t * 0.6, 1215, 1.02, false); O.restore();
    O.fillStyle = "#fff"; O.fillRect(0, Y - 10, 1080, 20);
    pill(O, "THE HAND", 230, 290, "#fff", "#111", 56, -0.05); pill(O, "THE MAN", 230, 985, "#fff", "#111", 56, -0.05);
    const c = (x, y, at) => { if (t < at) return; const p = Math.min(1, (t - at) / 6); O.strokeStyle = "#ffe14a"; O.lineWidth = 18; O.lineCap = "round"; O.beginPath(); O.ellipse(x, y, 104, 94, -0.2, -1.2, -1.2 + p * 6.4); O.stroke(); };
    c(595, 764 - t * 0.6, 3); c(838 - t * 0.6, 1291, 11); if (t >= 14) { const q = ease((t - 14) / 4), x = 838 - t * 0.6, L = 58 * q; for (const [w, cc] of [[46, "#fff"], [28, "#d0102a"]]) { O.strokeStyle = cc; O.lineWidth = w; O.beginPath(); O.moveTo(x - L, 1291 - L); O.lineTo(x + L, 1291 + L); O.moveTo(x + L, 1291 - L); O.lineTo(x - L, 1291 + L); O.stroke(); } }
  }
  if (id === "hit") pill(O, "WAIT…", 540, 330, "#ffe14a", "#111", 76, -0.04, ease((t - 6) / 5));
  if (id === "beep") [906, 921, 936].forEach((k, i) => knockTxt(O, "BEEP", [300, 420, 260][i], [400, 300, 480][i], f - k, [-0.1, 0.08, -0.14][i]));
  const cap = captionsAt(PH, f / 30), subOn = f >= SUBF && id !== "loop";
  if (cap) drawCaption(O, cap, subOn ? 1400 : id === "inside" ? 330 : id === "star" || id === "cold2" ? 1620 : 1530);
  if (subOn) subscribeBar(O, f - SUBF, CLICK - SUBF, 1640);
};
const rrectHole = (g, x, y, w, h, r) => { g.moveTo(x + r, y); g.arcTo(x, y, x, y + h, r); g.arcTo(x, y + h, x + w, y + h, r); g.arcTo(x + w, y + h, x + w, y, r); g.arcTo(x + w, y, x, y, r); g.closePath(); };
