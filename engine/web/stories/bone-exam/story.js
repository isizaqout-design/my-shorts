// "A Skeleton Took My Math Exam" — funny twist story (subject: school). Voice 2 (Kokoro am_michael x1.12). 30 fps.
// Sets (all face +z): classroom x=0, science lab x=30, hallway x=60, stage x=90, street x=120, living room x=150, exam-sheet insert x=200.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt, OUTFITS, SEAT } from "../../people.js";
import { skeleton, drawSkeleton, boneHand, pencil } from "../../skeleton.js";
import { mkPen, limb } from "../../mascots.js";
import { tex, dynTex } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH0 from "./phrases.js";
const PH = { ...PH0, phrases: PH0.phrases.map((p) => ({ ...p, text: p.text.replace("nine AM", "9AM") })) };

export const TOTAL = Math.ceil(PH.duration * 30);
const INK = "#241726";
const X = { cls: 0, lab: 30, hall: 60, stage: 90, street: 120, home: 150, sheet: 200 };
const K = (o) => ({ boots: "#2b2b33", noButtons: true, ...o });
Object.assign(OUTFITS, {
  teachB: { bun: "#d8d3de", jacket: "#1f9e8c", pants: "#2c3e5c", dress: "#1f9e8c", boots: "#2b2b33", hat: "hair", hair: "#d8d3de", skin: "#f0c8a8", glasses: "#b0203a", buttons: "#fff3dc" },
  sciT: { jacket: "#f4f6fa", pants: "#3a4a6a", boots: "#2b2b33", hat: "hair", hair: "#2a1a14", skin: "#8a5a3c", moustache: "#2a1a14", buttons: "#3a4a6a", build: "stout" },
  dadB: { jacket: "#3d8f5a", pants: "#5a4030", boots: "#3a2a22", hat: "hair", hair: "#8c1f3a", skin: "#e0a878", curls: "#8c1f3a", beard: "#8c1f3a", buttons: "#fff3dc", build: "stout" },
  k1: K({ jacket: "#e8476a", pants: "#3b3f52", hat: "hair", hair: "#f0b93a", skin: "#f3cdb0", longHair: true }), k2: K({ jacket: "#2f7de1", pants: "#3b3f52", hat: "hair", hair: "#1a1412", skin: "#6a4028" }),
  k3: K({ jacket: "#8a4fd6", pants: "#2c3e5c", hat: "cap", cap: "#22b8a0", skin: "#d9a47a" }), k4: K({ jacket: "#f4f1ea", pants: "#7a4a2a", hat: "hair", hair: "#5a2a1a", skin: "#c99067", glasses: "#2a2230" }),
  k5: K({ jacket: "#22b8a0", pants: "#3b3f52", hat: "hair", hair: "#1a1412", skin: "#8a5a3c", longHair: true }), k6: K({ jacket: "#e5322d", pants: "#2c3e5c", hat: "hair", hair: "#c96a2a", skin: "#f6d8c0" }),
  k7: K({ jacket: "#3a4a8a", pants: "#3b3f52", hat: "cap", cap: "#e8476a", skin: "#8a5a3c" }), k8: K({ jacket: "#ef8fb4", pants: "#3b3f52", hat: "hair", hair: "#2a1a14", skin: "#e0b48f" }),
});
const SH = [
  ["cold", 0], ["cold2", 46], ["panic", 92], ["dress", 122], ["closet", 163], ["look", 203], ["posture", 250], ["fan", 291], ["shake", 328], ["ticks", 357], ["s31", 405], ["s94", 465],
  ["month", 510], ["pres", 558], ["run", 600], ["yell", 632], ["nice", 671], ["quiet", 709], ["dad", 748], ["couch", 794], ["face", 846], ["stand", 866], ["ribs", 927], ["sub", 985],
].map(([id, a], i, A) => ({ id, a, b: i < A.length - 1 ? A[i + 1][1] : TOTAL }));
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const SUBF = 988, CLICK = 1018;
const TICKS = [357, 373, 389];
const KICKS = [0, 46, 92, 163, 331, ...TICKS, 443, 484, 510, 558, 604, 632, 671, 867, 930, CLICK];
const W = {};
const lerp = (a, b, t) => a + (b - a) * t, L3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 44, B.fov ?? A.fov ?? 44, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const txt = (g, t, x, y, size, col, al = "center", font = "'Archivo Black'") => { g.font = `bold ${size}px ${font}`; g.textAlign = al; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(t, x, y); };
/** overlay colours come out darker: pre-lift them */
const up = (hex) => { if (hex[0] !== "#" || hex.length < 7) return hex; const n = parseInt(hex.slice(1), 16), c = (v) => { v /= 255; return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)); }; return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`; };

// ---------------- painted art ----------------
const clockArt = (g, x, y, r, three = 0) => { g.fillStyle = "#fff"; g.strokeStyle = INK; g.lineWidth = r * 0.14; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.arc(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, r * (i % 3 ? 0.04 : 0.075), 0, 7); g.fill(); } g.lineCap = "round"; g.lineWidth = r * 0.12; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r * (three ? 0.5 : -0.5), y); g.stroke(); g.strokeStyle = "#e5263a"; g.lineWidth = r * 0.08; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - r * 0.68); g.stroke(); };
const sign = (key, w, h, lines, bg, fg, rim = INK) => tex(key, w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = rim; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16); lines.forEach(([t, y, sz, c]) => { g.font = `bold ${sz}px 'Archivo Black'`; const k = Math.min(1, (w - 70) / g.measureText(t).width); txt(g, t, w / 2, y, sz * k, c ?? fg); }); });

export const build = (E) => {
  const { THREE } = E, M = E.mat, sc = E.scene, basic = (map, o = {}) => new THREE.MeshBasicMaterial({ map, ...o });
  const pic = (w, h, t, x, y, z, ry = 0) => { const m = E.plane(w, h, basic(t), x, y, z, ry); m.userData.noink = true; return m; };
  // ================= CLASSROOM =================
  const wp = tex("bxWall", 512, 512, (g, r, w, h) => { g.fillStyle = "#a9bcff"; g.fillRect(0, 0, w, h); g.fillStyle = "#9db1fa"; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.beginPath(); g.arc(32 + i * 64 + (j % 2) * 32, 32 + j * 64, 9, 0, 7); g.fill(); } }, 4, 2);
  S.room({ x: 0, z: 0, w: 7.4, d: 8, h: 4.4, floor: P.tiles("#fff0dc", "#f3c9b0", 8, 3, 3), wall: wp, ceil: "#fff6ea", walls: ["n", "e", "w"], skirt: "#4a5ac0" });
  pic(1.7, 0.49, sign("bxExam", 1316, 378, [["MATH EXAM", 200, 210]], "#fff8e8", "#e5263a"), -0.14, 2.5, -3.9);
  W.exam = sc.children[sc.children.length - 1]; W.hist = pic(1.7, 0.49, sign("bxHist", 1316, 378, [["HISTORY", 200, 210]], "#fff8e8", "#2f7de1"), -0.36, 2.5, -3.9);
  const ck = tex("bxClock", 300, 300, (g) => clockArt(g, 150, 150, 130)); const cp = E.plane(0.56, 0.56, basic(ck, { transparent: true }), 1.08, 2.5, -3.9); cp.userData.skipND = true; W.clockCls = cp; const c3 = tex("bxClock3", 300, 300, (g) => clockArt(g, 150, 150, 130, 1)); W.clock3 = E.plane(0.56, 0.56, basic(c3, { transparent: true }), 1.08, 2.5, -3.9); W.clock3.userData.skipND = true;
  for (const [t, c, x] of [["π", "#ffcf3a", -1.75], ["√", "#ff8fa8", -2.5]]) pic(0.58, 0.72, sign("bxp" + t, 300, 372, [[t, 190, 220]], c, INK), x, 2.3, -3.9);
  // cabinets with books and a globe along the back wall
  for (let i = 0; i < 4; i++) { E.box(1.2, 0.85, 0.42, M(i % 2 ? "#ffb04a" : "#ffa23a"), -2.6 + i * 1.3, 0, -3.74); E.sphere(0.03, M(INK), -2.3 + i * 1.3, 0.5, -3.51); }
  for (const [x, n, sd] of [[-2.2, 9, 2], [1.9, 8, 5]]) S.shelf(sc, x, 0.86, -3.75, 0, 1.1, n, sd);
  E.cyl(0.08, 0.12, 0.05, M("#7a4a2a"), -0.75, 0.85, -3.7); E.sphere(0.17, M("#3fa3e0"), -0.75, 1.1, -3.7); E.sphere(0.1, M("#5ab04e"), -0.7, 1.14, -3.6, 1, 0.8, 0.8); S.plant(sc, 0.75, 0.85, -3.7, 1.1, "#e8476a");
  for (const z of [-2.2, 0.2]) { S.window_(sc, -3.68, 1.1, z, Math.PI / 2, 1.4, 1.5, false); }
  W.door = S.door(sc, 2.85, -3.94, 0, 0, "#e8476a", "#ffe9b0");
  // desks (front desk is the hero's)
  const desk = (x, z) => { const m = M(P.wood("#f0c078")), l = M("#5a6a9a"); E.box(0.84, 0.045, 0.5, m, x, 0.72, z + 0.5); for (const a of [-1, 1]) for (const b of [-1, 1]) E.box(0.035, 0.72, 0.035, l, x + a * 0.37, 0, z + 0.5 + b * 0.2); const me0 = x === 0, pp = E.plane(0.24, 0.32, basic(W.mini), x + (me0 ? 0.05 : 0), 0.768, z + (me0 ? 0.45 : 0.5), 0, -Math.PI / 2); pp.userData.noink = true; S.chair(sc, x, z, 0, "#3f78d8"); };
  W.mini = tex("bxMini", 240, 320, (g) => { g.fillStyle = "#fffef8"; g.fillRect(0, 0, 240, 320); g.strokeStyle = "#8a93b8"; g.lineWidth = 5; for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(60 + i * 42, 45 + j * 39, 12, 0, 7); if ((i + j * 3) % 4 === 1 && j < 5) { g.fillStyle = INK; g.fill(); } g.stroke(); } });
  W.kids = [["k1", -1.45, -0.35, 61], ["k2", -2.75, -1.7, 62], ["k3", -0.55, -1.7, 63], ["k4", 0.55, -1.7, 64], ["k5", -1.75, -1.7, 65], ["k6", 1.75, -1.7, 66]];
  desk(0, 0); for (const [, x, z] of W.kids) desk(x, z);
  // pedestal fan
  W.fan = E.group(-0.62, 0, 0.35); { const w = M("#fff8ea"), b = M("#ff7a4a"); E.cyl(0.2, 0.22, 0.05, b, 0, 0, 0, 24, W.fan); E.cyl(0.025, 0.025, 1.15, w, 0, 0.05, 0, 10, W.fan); const hd = E.group(0, 1.35, 0.03, W.fan); hd.rotation.y = 0.45; E.sphere(0.1, b, 0, 0, -0.08, 1, 1, 1.3, hd); W.blades = E.group(0, 0, 0.04, hd); for (let i = 0; i < 4; i++) { const q = new THREE.Mesh(new THREE.CircleGeometry(0.12, 20), M("#4fb0e8", { side: THREE.DoubleSide })); q.scale.set(0.72, 1.05, 1); const G = E.group(0, 0, 0, W.blades); G.rotation.z = i * Math.PI / 2; q.position.set(0, 0.14, 0); q.rotation.y = 0.35; G.add(q); } E.sphere(0.05, b, 0, 0, 0.03, 1, 1, 0.7, W.blades); for (const r of [0.29, 0.2, 0.11]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, r > 0.25 ? 0.018 : 0.006, 8, 40), r > 0.25 ? b : w); t.position.z = 0.1; hd.add(t); } for (let i = 0; i < 10; i++) { const t = E.box(0.008, 0.28, 0.008, w, 0, 0, 0.11, 0, hd); t.rotation.z = i * Math.PI / 5; } }

  // ================= SCIENCE LAB =================
  const lx = X.lab, lw = tex("bxLab", 512, 512, (g, r, w, h) => { g.fillStyle = "#8fe0c8"; g.fillRect(0, 0, w, h); g.fillStyle = "#7fd4ba"; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * 128, j * 128, 128, 128); }, 3, 1.4);
  S.room({ x: lx, z: 0, w: 7.4, d: 8, h: 4.4, floor: P.tiles("#f4efe4", "#b9d8d0", 8, 3, 3), wall: lw, ceil: "#fff6ea", walls: ["n", "e", "w"], skirt: "#1f7a6a" });
  W.elem = pic(1.7, 0.95, tex("bxElem", 1020, 570, (g, r, w, h) => { g.fillStyle = "#fffaf0"; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); const C = ["#ff8fa8", "#ffcf3a", "#4fb0e8", "#8ad06a", "#b08af0"]; for (let j = 0; j < 5; j++) for (let i = 0; i < 12; i++) { if (j < 2 && i > j + 1 && i < 9 - j) continue; g.fillStyle = C[(i + j * 2) % 5]; g.fillRect(44 + i * 78, 150 + j * 78, 70, 70); } txt(g, "SCIENCE LAB", w / 2 - 10, 84, 78, INK); }), lx - 0.85, 2.95, -3.9);
  const cpl = E.plane(0.56, 0.56, basic(ck, { transparent: true }), lx + 0.5, 2.95, -3.9); cpl.userData.skipND = true; W.clockLab = cpl;
  E.box(3.3, 0.9, 0.6, M("#2f8f9e"), lx - 1.75, 0, -3.6); E.box(3.4, 0.06, 0.66, M("#fff3e0"), lx - 1.75, 0.9, -3.6); for (let i = 0; i < 4; i++) E.box(0.72, 0.66, 0.03, M("#3aa6b6"), lx - 2.95 + i * 0.8, 0.12, -3.28);
  for (const [x, c, h] of [[-2.9, "#ff7a9a", 0.3], [-2.55, "#8ad06a", 0.22], [-2.2, "#ffcf3a", 0.34], [-1.0, "#b08af0", 0.26], [-0.6, "#ff9a4a", 0.32]]) { E.cyl(0.09, 0.1, h, M(c), lx + x, 0.96, -3.6); E.cyl(0.05, 0.05, 0.06, M("#fffaf0"), lx + x, 0.96 + h, -3.6); }
  // his closet
  W.closet = E.group(lx + 1.15, 0, -3.35); { const o = M("#ff9a4a"), d = M("#8a4a24"); E.box(1.2, 2.2, 0.04, d, 0, 0, -0.5, 0, W.closet); for (const s of [-1, 1]) E.box(0.06, 2.2, 1.0, o, s * 0.63, 0, 0, 0, W.closet); E.box(1.34, 0.08, 1.04, o, 0, 2.2, 0, 0, W.closet); E.box(1.2, 0.06, 1.0, o, 0, 0, 0, 0, W.closet);
    W.cl = [-1, 1].map((s) => { const p = E.group(s * 0.62, 0.06, 0.52, W.closet); E.box(0.6, 2.12, 0.05, o, -s * 0.3, 0, 0, 0, p); E.box(0.42, 1.6, 0.02, M("#ffb06a"), -s * 0.3, 0.26, 0.03, 0, p); E.sphere(0.035, M(INK), -s * 0.52, 1.0, 0.06, 1, 1, 1, p); return p; });
    const sg = W.sg = E.plane(1.1, 0.3, basic(sign("bxSk", 900, 246, [["SKELETON", 130, 150]], "#fffaf0", INK)), 0, 2.47, 0.5, 0, 0, W.closet); sg.userData.noink = true; }
  // rolling stand with a hook
  W.stand = E.group(lx, 0, 0); { const m = M("#8a93a8"), b = M("#e5263a"); E.box(0.62, 0.06, 0.1, b, 0, 0.06, -0.16, 0, W.stand); E.box(0.1, 0.06, 0.5, b, 0, 0.06, -0.16, 0, W.stand); for (const s of [-1, 1]) E.sphere(0.05, M(INK), s * 0.28, 0.05, -0.16, 1, 1, 1, W.stand); E.cyl(0.022, 0.022, 1.64, m, 0, 0.1, -0.16, 10, W.stand); E.box(0.035, 0.035, 0.2, m, 0, 1.72, -0.08, 0, W.stand); E.cyl(0.012, 0.012, 0.16, m, 0, 1.6, 0.01, 8, W.stand); }
  // lab benches (low) used in the last scene
  W.bench = E.group(lx, 0, 0); for (const s of [-1, 1]) { }

  // ================= HALLWAY =================
  const hx = X.hall; S.room({ x: hx, z: 0, w: 7, d: 7, h: 4.4, floor: P.tiles("#fff0dc", "#ffcf8a", 8, 3, 3), wall: P.wallpaper("#ff9f8f", "#ff9282", 5, 1), ceil: "#fff6ea", walls: ["n"], skirt: "#b8405a" });
  const lk = tex("bxLock", 256, 640, (g, r, w, h) => { g.fillStyle = "#3f9fd8"; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = "#246a9a"; for (let i = 0; i < 4; i++) g.fillRect(70, 50 + i * 26, 116, 10); g.fillStyle = "#fff3dc"; g.fillRect(196, 300, 22, 70); });
  for (let i = 0; i < 12; i++) if (i < 4 || i > 7) E.box(0.52, 1.85, 0.4, M(lk), hx - 3.0 + i * 0.545, 0, -3.28);
  W.portrait = tex("bxPor", 720, 900, (g, r, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, "#5ac8f0"); k.addColorStop(1, "#bff0ff"); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,.35)"; for (let i = 0; i < 12; i++) { const a = i * 0.5236; g.beginPath(); g.moveTo(360, 430); g.lineTo(360 + 900 * Math.cos(a), 430 + 900 * Math.sin(a)); g.lineTo(360 + 900 * Math.cos(a + 0.2), 430 + 900 * Math.sin(a + 0.2)); g.fill(); } g.save(); g.translate(360 - 400 * 1.5, 30); g.scale(1.5, 1.5); g.translate(0, -120); drawSkeleton(g, { hoodie: 1, beanie: 1, pose: ["hip", "up"], tilt: -5 }); g.restore(); });
  E.box(1.72, 2.1, 0.08, M("#ffc933", { emissive: "#ffb81a", ei: 0.35 }), hx, 0.92, -3.44); pic(1.5, 1.88, W.portrait, hx, 1.97, -3.38);
  pic(2.1, 0.353, sign("bxMon", 1500, 252, [["STUDENT OF THE MONTH", 136, 130]], "#e5263a", "#ffffff"), hx, 3.22 - 0.0, -3.36); 
  // ================= STAGE =================
  const gx = X.stage; E.box(9, 0.1, 8, M(P.planks("#d98a4a", 4, 3)), gx, -0.1, 0);
  const cur = tex("bxCur", 512, 256, (g, r, w, h) => { for (let i = 0; i < 16; i++) { const k = g.createLinearGradient(i * 32, 0, i * 32 + 32, 0); k.addColorStop(0, "#4a2a9a"); k.addColorStop(0.5, "#7a4ad8"); k.addColorStop(1, "#4a2a9a"); g.fillStyle = k; g.fillRect(i * 32, 0, 32, h); } }, 3, 1); pic(10, 5.4, cur, gx, 2.6, -2.9);
  pic(2.5, 0.72, sign("bxVote", 1500, 432, [["PRESIDENT DANNY", 226, 190]], "#ffcf3a", INK), gx, 2.95, -2.6);
  for (let j = 0; j < 2; j++) E.box(5, 0.36 + j * 0.36, 0.7, M("#5a3ab0"), gx, 0, -1.2 - j * 0.7);
  { const m = M("#e5263a"); E.box(0.78, 0.8, 0.42, m, gx, 0, 0.42); E.box(0.9, 0.06, 0.52, M("#ffcf3a"), gx, 0.8, 0.42); E.box(1.0, 0.36, 0.5, M("#8a5ae0"), gx, 0, -0.1); const st = tex("bxStar", 256, 256, (g) => { g.fillStyle = "#e5263a"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#ffcf3a"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 48 : 112; g.lineTo(128 + Math.cos(a) * q, 128 + Math.sin(a) * q); } g.fill(); }); pic(0.6, 0.6, st, gx, 0.4, 0.634); }
  // ================= STREET =================
  const rx = X.street; E.box(16, 0.1, 5, M(P.concrete(5, 2)), rx, -0.1, 0); E.box(16, 0.06, 4, M("#8ad06a"), rx, -0.12, -3.5);
  pic(13, 6.5, tex("bxStreet", 2048, 1024, (g, r, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, "#ff9f6a"); k.addColorStop(0.65, "#ffe0a0"); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = "#fff3c0"; g.beginPath(); g.arc(1180, 330, 110, 0, 7); g.fill(); const C = ["#7ac0e8", "#f08aa8", "#8ad0b0", "#ffc86a", "#b09af0"]; g.lineWidth = 9; g.strokeStyle = INK; for (let i = 0; i < 5; i++) { const x = 20 + i * 410, y = 470 + (i % 2) * 50; g.fillStyle = C[i]; g.fillRect(x, y, 340, h - y); g.strokeRect(x, y, 340, h - y); g.fillStyle = ["#c9455a", "#4a5ac0"][i % 2]; g.beginPath(); g.moveTo(x - 24, y); g.lineTo(x + 170, y - 170); g.lineTo(x + 364, y); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#fff0b0"; for (const d of [44, 206]) { g.fillRect(x + d, y + 60, 90, 110); g.strokeRect(x + d, y + 60, 90, 110); } g.fillStyle = "#7a4a2a"; g.fillRect(x + 125, y + 250, 90, h); g.strokeRect(x + 125, y + 250, 90, h); } g.fillStyle = "#6cb84e"; g.fillRect(0, 930, w, 100); }), rx, 2.4, -3.2);
  for (const s of [-2.3, 2.2]) { E.cyl(0.09, 0.12, 1.3, M("#8a5a35"), rx + s, 0, -1.9); E.sphere(0.62, M("#4fa850"), rx + s, 1.75, -1.9); E.sphere(0.4, M("#6cc060"), rx + s + 0.3, 2.15, -1.8); }
  // ================= LIVING ROOM =================
  const ox = X.home, hw = tex("bxHome", 512, 512, (g, r, w, h) => { g.fillStyle = "#ffb3a0"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffa58f"; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.save(); g.translate(64 + i * 128, 64 + j * 128); g.rotate(Math.PI / 4); g.fillRect(-20, -20, 40, 40); g.restore(); } }, 2, 1);
  E.box(7, 0.1, 6, M(P.planks("#b8734a", 3, 3)), ox, -0.1, 0); E.box(7, 0.1, 6, M("#fff6ea"), ox, 3.0, 0);
  const wl = (w, h, x, y) => { const m = E.box(w, h, 0.12, M(hw), ox + x, y, -2.2); m.castShadow = false; }; wl(7, 1.3, 0, 0); wl(7, 0.55, 0, 2.5); wl(2.85, 1.2, -2.08, 1.3); wl(2.35, 1.2, 2.33, 1.3);
  const wf = M("#fffaf0"); E.box(1.96, 0.1, 0.2, wf, ox + 0.25, 1.24, -2.14); E.box(1.96, 0.08, 0.16, wf, ox + 0.25, 2.46, -2.14); for (const s of [-0.65, 1.15]) E.box(0.08, 1.2, 0.16, wf, ox + s, 1.3, -2.14);
  pic(6, 4, tex("bxDusk", 512, 384, (g, r, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, "#26307a"); k.addColorStop(1, "#7a5ab0"); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; for (let i = 0; i < 40; i++) g.fillRect(r() * w, r() * h * 0.6, 3, 3); g.fillStyle = "#fff3c0"; g.beginPath(); g.arc(196, 110, 26, 0, 7); g.fill(); }), ox, 1.9, -4.2);
  { const c = M("#2f9e8c"), c2 = M("#3ab8a2"); S.rbox(sc, 2.2, 0.34, 0.85, c, ox, 0.29, -0.6, 0, 0, 0, 0.08); S.rbox(sc, 2.2, 0.8, 0.26, c, ox, 0.7, -1.06, 0, 0, 0, 0.1); for (const s of [-1, 1]) { S.rbox(sc, 0.26, 0.62, 0.9, c, ox + s * 1.16, 0.38, -0.58, 0, 0, 0, 0.1); S.rbox(sc, 0.98, 0.14, 0.72, c2, ox + s * 0.5, 0.47, -0.55, 0, 0, 0, 0.05); } }
  S.rbox(sc, 1.75, 0.4, 0.5, M("#ffcf3a"), ox, 0.23, 0.42, 0, 0, 0, 0.07); E.cyl(0.17, 0.11, 0.13, M("#e8476a"), ox, 0.43, 0.42); for (let i = 0; i < 14; i++) E.sphere(0.045, M("#fff6d0"), ox + Math.cos(i * 2.4) * 0.028 * (i % 5), 0.57 + (i % 3) * 0.02, 0.42 + Math.sin(i * 2.4) * 0.028 * (i % 5)); S.mug(sc, ox - 0.5, 0.43, 0.5, "#4fb0e8");
  S.rug(sc, ox, 0.6, 2.6, 1.5, "#e8476a"); S.plant(sc, ox - 1.85, 0, -1.5, 1.9, "#ffcf3a"); E.cyl(0.02, 0.02, 1.5, M(INK), ox + 1.75, 0, -1.4); E.cyl(0.14, 0.24, 0.32, M("#ffe9a0", { emissive: "#ffd870", ei: 0.9 }), ox + 1.75, 1.5, -1.4);
  // ================= EXAM SHEET INSERT =================
  W.sheet = dynTex(1080, 1920); pic(1.08, 1.92, W.sheet.tex, X.sheet, 0, 0);
  W.V = new THREE.Vector3();
};

// ---------------- lights ----------------
const L0 = { bg: "#ffe9d0", sky: "#ffffff", ground: "#d8b8b0", hemi: 1.75, amb: 0.85, ambCol: "#ffffff", tint: "#ffffff" };
const day = (x, o = {}) => ({ ...L0, sun: { color: "#fff0d0", i: 0.95, dir: [-0.55, 1.2, 1.1], at: [x, 0.8, -0.8], size: 5.5 }, points: [], ...o });
const LT = { cls: day(0), lab: day(X.lab), hall: day(X.hall), stage: day(X.stage, { hemi: 1.4, points: [{ color: "#fff0b0", i: 3.2, pos: [X.stage, 3.2, 2.2], dist: 7 }] }), street: day(X.street, { ambCol: "#ffd9b0", tint: "#fff0dc" }), home: day(X.home, { hemi: 1.4, points: [{ color: "#ffe0a0", i: 1.6, pos: [X.home + 1.6, 1.9, -0.6], dist: 5 }] }), sheet: day(X.sheet) };

// ---------------- camera ----------------
const at = (x, A) => ({ ...A, pos: [A.pos[0] + x, A.pos[1], A.pos[2]], look: [A.look[0] + x, A.look[1], A.look[2]] });
const CA = { pos: [0.02, 1.5, 2.3], look: [0.02, 1.22, 0], fov: 44 };
export const frame = (E, f) => {
  const s = shotAt(f), id = s.id; let cam, light = LT.cls, dof = { cInf: 0 }, flash = 0;
  const c = (x, A, B, e) => (cam = mv(f, s, at(x, A), at(x, B), e));
  const blur = (n, d = 2.6) => (dof = { cInf: n, focus: d });
  if (id === "cold") { c(0, CA, { pos: [0.02, 1.42, 1.85], look: [0.02, 1.2, 0], fov: 44 }, ease); blur(4, 2.1); }
  else if (id === "cold2") { c(0, { pos: [0.28, 1.3, 1.85], look: [0.16, 1.25, 0], fov: 42 }, { pos: [0.22, 1.3, 1.6], look: [0.12, 1.25, 0], fov: 42 }); blur(6, 1.7); }
  else if (id === "panic") { light = LT.lab; c(X.lab, { pos: [-0.04, 1.45, 2.4], look: [-0.04, 1.32, 0], fov: 46 }, { pos: [-0.06, 1.45, 2.1], look: [-0.06, 1.34, 0], fov: 46 }); blur(4, 2.1); }
  else if (id === "dress") { light = LT.lab; c(X.lab, { pos: [0, 1.5, 3.3], look: [0, 1.2, 0], fov: 46 }, { pos: [0.05, 1.5, 2.95], look: [0.05, 1.24, 0], fov: 46 }); blur(3, 3.1); }
  else if (id === "closet") { light = LT.lab; c(X.lab, { pos: [1.12, 1.5, 0.75], look: [1.15, 1.46, -3.3], fov: 48 }, { pos: [1.14, 1.45, -0.75], look: [1.15, 1.3, -3.3], fov: 48 }); }
  else if (id === "look") { c(0, { pos: [0.12, 1.55, 2.95], look: [0.12, 1.36, 0], fov: 44 }, { pos: [0.16, 1.48, 2.45], look: [0.16, 1.36, 0], fov: 44 }); blur(4, 2.7); }
  else if (id === "posture") { c(0, { pos: [0.1, 1.7, 3.5], look: [0.1, 1.32, -0.4], fov: 47 }, { pos: [0.1, 1.66, 3.2], look: [0.1, 1.32, -0.4], fov: 47 }); blur(2, 3.3); }
  else if (id === "fan") { c(0, { pos: [-0.34, 1.5, 2.85], look: [-0.3, 1.3, 0], fov: 46 }, { pos: [-0.28, 1.48, 2.55], look: [-0.24, 1.3, 0], fov: 46 }); blur(3, 2.4); }
  else if (id === "shake") { c(0, { pos: [0.18, 1.18, 1.75], look: [0.14, 1.06, 0.1], fov: 42 }, { pos: [0.2, 1.12, 1.5], look: [0.15, 1.04, 0.1], fov: 42 }); blur(5, 1.5); }
  else if (id === "ticks") { light = LT.sheet; const k = TICKS.filter((t) => f >= t).length - 1, t = ease((f - TICKS[k]) / 16); cam = { pos: [X.sheet + 0.02 * (k - 1), -0.03 * k, 2.16 - 0.07 * k - 0.07 * t], look: [X.sheet + 0.02 * (k - 1), -0.03 * k, 0], fov: 46, roll: 0.02 * (k - 1) }; }
  else if (id === "s31") { light = LT.hall; f < 443 ? (cam = mv(f, { a: 405, b: 443 }, at(X.hall, { pos: [-1.7, 1.4, 0.5], look: [-1.7, 1.12, -2.2], fov: 46 }), at(X.hall, { pos: [-1.7, 1.38, 0.1], look: [-1.7, 1.08, -2.2], fov: 46 }))) : (cam = mv(f, { a: 443, b: 465 }, at(X.hall, { pos: [-1.7, 1.12, -0.2], look: [-1.7, 1.0, -2.2], fov: 46 }), at(X.hall, { pos: [-1.7, 1.1, -0.4], look: [-1.7, 0.98, -2.2], fov: 46 }))); }
  else if (id === "s94") { f < 484 ? (cam = mv(f, { a: 465, b: 484 }, { pos: [0.02, 1.48, 2.3], look: [0.02, 1.28, 0], fov: 44 }, { pos: [0.02, 1.46, 2.0], look: [0.02, 1.26, 0], fov: 44 })) : (cam = mv(f, { a: 484, b: 510 }, { pos: [0.36, 1.45, 2.55], look: [0.36, 1.24, 0], fov: 46 }, { pos: [0.33, 1.48, 2.95], look: [0.33, 1.26, 0], fov: 46 })); blur(3, 2.6); }
  else if (id === "month") { light = LT.hall; c(X.hall, { pos: [0, 1.72, 2.1], look: [0, 1.78, -3.3], fov: 46 }, { pos: [0, 1.78, 1.95], look: [0, 1.74, -3.3], fov: 46 }); }
  else if (id === "pres") { light = LT.stage; c(X.stage, { pos: [0, 1.6, 4.1], look: [0, 1.66, 0], fov: 46 }, { pos: [0, 1.6, 3.3], look: [0, 1.6, 0], fov: 46 }); }
  else if (id === "run") { c(0, { pos: [2.75, 1.55, 1.3], look: [2.72, 1.36, -3], fov: 48 }, { pos: [2.72, 1.5, 0.9], look: [2.66, 1.32, -3], fov: 48 }); }
  else if (id === "yell") { c(0, { pos: [0.95, 1.5, 2.5], look: [0.95, 1.36, 0.2], fov: 46 }, { pos: [0.95, 1.48, 2.2], look: [0.95, 1.38, 0.2], fov: 46 }); blur(4, 2.1); }
  else if (id === "nice") { c(0, { pos: [1.08, 1.55, 3.0], look: [1.08, 1.34, 0.1], fov: 46 }, { pos: [1.06, 1.52, 2.85], look: [1.06, 1.36, 0.1], fov: 46 }); blur(3, 3.0); }
  else if (id === "quiet") { c(0, { pos: [0.24, 1.5, 2.95], look: [0.24, 1.32, 0], fov: 46 }, { pos: [0.2, 1.44, 2.5], look: [0.2, 1.3, 0], fov: 46 }); blur(4, 2.3); }
  else if (id === "dad") { light = LT.street; c(X.street, { pos: [0.4, 1.45, 4.1], look: [0.4, 1.28, 0], fov: 46 }, { pos: [-0.2, 1.45, 3.9], look: [-0.2, 1.28, 0], fov: 46 }, (t) => t); }
  else if (id === "couch") { light = LT.home; c(X.home, { pos: [0.02, 1.62, 2.75], look: [0.02, 1.66, -0.3], fov: 46 }, { pos: [0.02, 1.62, 2.55], look: [0.02, 1.64, -0.3], fov: 46 }); }
  else if (id === "face") { light = LT.lab; c(X.lab, { pos: [0, 1.52, 1.5], look: [0, 1.5, 0], fov: 42 }, { pos: [0, 1.52, 1.62], look: [0, 1.48, 0], fov: 42 }); blur(6, 1.5); }
  else if (id === "stand") { light = LT.lab; c(X.lab, { pos: [0, 1.5, 2.3], look: [0, 1.3, 0], fov: 46 }, { pos: [0, 1.55, 4.0], look: [0, 1.2, 0], fov: 46 }, ease); }
  else if (id === "ribs") { light = LT.lab; f < 958 ? (cam = mv(f, { a: 927, b: 958 }, at(X.lab, { pos: [0.1, 1.2, 2.1], look: [0.1, 1.16, 0], fov: 46 }), at(X.lab, { pos: [0.1, 1.2, 1.85], look: [0.1, 1.18, 0], fov: 46 }))) : (cam = mv(f, { a: 958, b: 985 }, at(X.lab, { pos: [0, 1.4, 4.4], look: [0, 1.14, 0.3], fov: 46 }), at(X.lab, { pos: [0, 1.36, 4.0], look: [0, 1.14, 0.3], fov: 46 }))); }
  else { const B = { pos: [0.02, 1.48, 2.62], look: [0.02, 1.16, 0], fov: 44 }; c(0, B, f > TOTAL - 12 ? CA : { ...B, pos: [0.02, 1.48, 2.5] }); if (f > TOTAL - 14) { const t = smooth((f - TOTAL + 14) / 13); cam = { pos: L3([0.02, 1.48, 2.5], CA.pos, t), look: L3(B.look, CA.look, t), fov: 44, roll: 0 }; } blur(4, 2.6); }
  if (["dress", "month", "pres", "s31", "dad", "face"].includes(id)) flash = f - s.a < 5 ? 0.55 * (1 - (f - s.a) / 5) : 0;
  const kk = kick(f, KICKS); if (kk) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; const a = id === "ticks" ? 0.008 : 0.014; cam.pos[1] += kk * a; cam.look[1] += kk * a; cam.roll = (cam.roll ?? 0) + kk * 0.01; }
  return { cam, light, dof, flash, shot: id, grade: { vig: 0.16, sat: 1.1 } };
};

// ---------------- overlay bits ----------------
const pill = (g, t, x, y, bg, fg, size = 60, rot = 0, k = 1, tail) => { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.font = `bold ${size}px 'Archivo Black'`; const w = g.measureText(t).width + size * 1.1, h = size * 1.62; g.lineWidth = 9; g.strokeStyle = "#17131f"; g.fillStyle = up(bg); const [tx, ty] = tail ? (tail.length > 1 ? tail : [tail[0] * 90, h / 2 + 58]) : [0, 0], bx = tail ? Math.max(-w / 2 + 70, Math.min(w / 2 - 70, tx * 0.75)) : 0; if (tail) { g.beginPath(); g.moveTo(bx - 34, h / 2 - 8); g.lineTo(bx + 34, h / 2 - 8); g.lineTo(tx, ty); g.closePath(); g.stroke(); g.fill(); } rrect(g, -w / 2, -h / 2, w, h, 26); g.stroke(); g.fill(); if (tail) g.fillRect(bx - 28, h / 2 - 14, 56, 14); txt(g, t, 0, 4, size, up(fg)); g.restore(); };
const bam = (g, t, x, y, a, rot, col, size = 120) => { if (a < 0) return; const k = a < 5 ? 1.7 - 0.7 * ease(a / 5) : 1 + 0.03 * Math.sin(a * 0.5); g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.font = `bold ${size}px 'Archivo Black'`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = size * 0.26; g.strokeStyle = "#17131f"; g.strokeText(t, 0, 0); g.fillStyle = up(col); g.fillText(t, 0, 0); g.restore(); };
const confetti = (g, a, n = 46, gap = null) => { const C = ["#ff4a6a", "#ffcf3a", "#4fb0e8", "#8ad06a", "#b08af0"]; for (let i = 0; i < n; i++) { const x = (i * 137.5) % 1080, y = -60 + ((a * (11 + (i % 5) * 3) + i * 97) % 1500); if (gap && y > gap[0] && y < gap[1]) continue; g.save(); g.translate(x + 24 * Math.sin(a * 0.2 + i), y); g.rotate(a * 0.2 + i); g.fillStyle = up(C[i % 5]); g.fillRect(-15, -9 * Math.abs(Math.cos(a * 0.25 + i)) - 2, 30, 18 * Math.abs(Math.cos(a * 0.25 + i)) + 4); g.restore(); } };
/** bubble sheet with the taped-pencil hand: each tick fills a burst of answers */
const drawSheet = (g, f) => {
  const w = 1080, h = 1920; g.fillStyle = "#f0c078"; g.fillRect(0, 0, w, h); g.strokeStyle = "#dca860"; g.lineWidth = 10; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, 110 + i * 230); g.bezierCurveTo(360, 60 + i * 230, 700, 170 + i * 230, 1080, 100 + i * 230); g.stroke(); }
  g.save(); g.translate(540, 880); g.rotate(-0.035); g.fillStyle = "rgba(90,50,30,.35)"; g.fillRect(-425, -705, 880, 1460); g.fillStyle = "#fffef8"; g.strokeStyle = INK; g.lineWidth = 12; g.fillRect(-440, -720, 880, 1460); g.strokeRect(-440, -720, 880, 1460);
  txt(g, "MATH EXAM", -390, -628, 84, INK, "left"); txt(g, "NAME: DANNY", -390, -530, 56, "#3f5ad0", "left"); g.fillStyle = INK; g.fillRect(-390, -482, 780, 8);
  const A = [1, 3, 0, 2, 3, 1, 0], n = TICKS.filter((t) => f >= t), k = n.length, since = f - n[k - 1], done = Math.min(7, [0, 2, 4, 7][k - 1] + Math.min([2, 2, 3][k - 1], Math.floor(since / 3.4)));
  const col = (i) => -230 + i * 152, row = (j) => -385 + j * 148;
  for (let j = 0; j < 7; j++) { txt(g, j + 1 + ".", -370, row(j), 70, INK, "left"); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(col(i), row(j), 53, 0, 7); g.lineWidth = 9; g.strokeStyle = INK; g.fillStyle = "#ffffff"; g.fill(); g.stroke(); if (j < done && i === A[j]) { g.fillStyle = INK; g.beginPath(); g.arc(col(i), row(j), 44, 0, 7); g.fill(); } else txt(g, "ABCD"[i], col(i), row(j) + 3, 56, "#8a93b8"); } if (j < done) { g.strokeStyle = "#17a34a"; g.lineWidth = 20; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(318, row(j)); g.lineTo(340, row(j) + 28); g.lineTo(390, row(j) - 38); g.stroke(); } }
  const j = Math.min(6, done), sx = Math.sin(f * 2.3) * 22, sy = Math.cos(f * 2.9) * 18, hx = col(A[j]) + sx, hy = row(j) + sy; // pencil tip
  const p = mkPen(g); g.save(); g.translate(hx, hy); for (const q of [-1, 1]) { g.strokeStyle = "rgba(36,23,38,.35)"; g.lineWidth = 8; g.beginPath(); g.arc(60, 40, 190 + q * 22, 2.5, 3.2); g.stroke(); }
  pencil(g, 112, 150, Math.atan2(-150, -112), 2.6); p.poly(limb([220, 300], [420, 520], [760, 860], 66, 74), "#fffaea", 13); p.poly(limb([390, 480], [560, 660], [900, 1000], 220, 260), "#ffc81e", 15); p.ell(400, 492, 112, 60, "#e09a0c", 13, 0, 360, -45);
  boneHand(p, 205, 285, Math.atan2(-120, -86), 3.0, true); g.save(); g.translate(138, 205); g.rotate(Math.atan2(-150, -112)); g.fillStyle = "#c7d2de"; g.strokeStyle = INK; g.lineWidth = 11; g.beginPath(); g.rect(-30, -74, 60, 148); g.fill(); g.stroke(); g.restore(); g.restore(); g.restore();
};

// ---------------- place ----------------
export const place = (E, f, st) => {
  const id = st.shot, O = E.overlay, sh = shotAt(f), t = f - sh.a, bl = (s) => blinkAt(f, s);
  const Pn = (o) => person({ blink: bl(o.seed ?? 3), ...o });
  const ME = (o) => Pn({ outfit: "boneTee", seed: 12, h: 1.74, ...o }), BONES = (o) => skeleton({ hoodie: 1, beanie: 1, h: 1.78, ...o });
  const V = (x, y, z) => { E.camera.updateMatrixWorld(); const v = W.V.set(x, y, z).project(E.camera); return [(v.x + 1) * 540, (1 - v.y) * 960]; };
  const inCls = ["cold", "cold2", "look", "posture", "fan", "shake", "s94", "run", "yell", "nice", "quiet", "sub"].includes(id);
  { const h = ["run", "yell", "nice", "quiet"].includes(id); W.hist.visible = h && id !== "run"; const sd = id !== "quiet"; W.hist.position.x = sd ? 0.8 : -0.14; W.clock3.position.x = h && sd ? 2.1 : 1.08; W.clock3.visible = h || id === "s94"; W.clockCls.visible = !W.clock3.visible; W.exam.visible = !h; }
  W.clockLab.visible = id !== "closet"; W.sg.visible = id === "closet"; W.elem.visible = !["face", "closet"].includes(id) && !(id === "ribs" && f < 958);
  W.fan.visible = id === "fan" || id === "shake"; W.blades.rotation.z = id === "fan" ? (f < 304 ? 0.4 : (f - 304) ** 1.25 * 0.16) : f * 0.9;
  W.door.children.forEach((c) => c.isGroup && (c.rotation.y = ["run", "yell", "nice"].includes(id) ? -2.2 * (id === "run" ? ease((t - 1) / 5) : 1) : 0));
  W.stand.visible = ["dress", "face", "stand", "ribs", "panic"].includes(id); W.stand.position.x = X.lab + (id === "panic" ? 0.42 : id === "dress" ? 0.42 : 0); W.stand.position.z = id === "panic" ? -0.7 : 0;
  // --- classmates ---
  const sway = 2.2 * Math.sin(f * 0.14);
  if (inCls) {
    const party = id === "s94" && f >= 484, gasp = id === "cold" || id === "cold2" || id === "sub", turn = ["run", "yell", "nice"].includes(id), windy = id === "fan" && f >= 306 || id === "shake";
    W.kids.forEach(([o, x, z, sd], i) => {
      if (id === "run" && i === 5) return; // would be cut by the frame edge
      let expr = "neutral", pose = "mouth", look = 0, ht = 3 * Math.sin(f * 0.07 + i), shake = 0, hold;
      if (gasp) { expr = i === 3 ? (id === "sub" ? "dazed" : "shock") : i % 2 ? "nervous" : "shock"; pose = i === 2 ? "cheeks" : i === 3 ? (id === "cold" && f < 21 ? "mouth" : "cheeks") : "hang"; look = x < 0 ? 1 : -1; shake = i === 2 ? f * 0.5 : 0; }
      if (id === "look") { expr = i < 2 ? "nervous" : "neutral"; look = x < 0 ? 1 : -1; pose = i < 2 ? "mouth" : "hang"; }
      if (id === "posture") { expr = i === 0 ? "dazed" : i === 1 ? "stern" : "neutral"; pose = i % 2 ? "cheeks" : "mouth"; look = x < 0 ? 1 : -1; ht = i % 2 ? -12 : 12; }
      if (windy) { expr = i % 2 ? "shock" : "nervous"; pose = "headGrab"; ht = 6; shake = f * 0.6; }
      if (id === "fan" && f < 306 && i === 0) { expr = "relief"; pose = "hang"; }
      if (id === "s94") { expr = party ? (i % 2 ? "laugh" : "grin") : "shock"; pose = party ? (f % 10 < 5 ? "wave" : "wave2") : "cheeks"; look = x < 0 ? 1 : -1; shake = party ? f * 0.3 : 0; }
      if (turn) { expr = i % 2 ? "shock" : "dazed"; pose = i === 0 ? "cheeks" : "hang"; look = 1; }
      if (id === "quiet") { expr = i % 2 ? "grin" : "neutral"; pose = "hang"; look = x < 0 ? 1 : -1; }
     
      Pn({ outfit: o, seed: sd, expr, pose, look, headTilt: ht * 0.02, shake, held: hold, x, z, h: 1.64, mode: "sit", seat: SEAT.chair });
    });
    // --- the skeleton at my desk ---
    let sk = { pose: ["desk", "write"], held: "pencil", jaw: 0, tilt: sway };
    if (id === "cold") sk = { ...sk, shake: f * 0.9, jaw: f < 20 ? (f % 8 < 4 ? 0.9 : 0.2) : 1, tilt: f < 20 ? 6 * Math.sin(f * 0.5) : lerp(0, -18, ease((f - 20) / 4)) + 2 * Math.sin(f * 0.8) };
    if (id === "cold2") sk = { ...sk, tilt: f < 62 ? -4 : lerp(-4, 14, ease((f - 62) / 5)) + 2 * Math.sin(f * 0.6), jaw: f >= 62 ? 1 : 0.1 };
    if (id === "fan" && f >= 306 || id === "shake") sk = { ...sk, shake: f * 1.1, jaw: f % 6 < 3 ? 0.6 : 0, tilt: 9 * Math.sin(f * 0.9) };
    if (id === "s94") sk = { pose: ["desk", "write"], held: "pencil", tilt: sway + (f >= 484 ? 5 * Math.sin(f * 0.5) : 0), jaw: 0 };
    if (id === "run" || id === "yell" || id === "nice" || id === "quiet") sk = { pose: ["lap", "desk"], sash: 1, tilt: id === "quiet" && f >= 730 ? lerp(0, 16, ease((f - 730) / 6)) : sway, jaw: id === "quiet" && f >= 730 ? 0.8 : 0 };
    if (id === "sub") sk = { ...sk, tilt: 5 * Math.sin(f * 0.2), jaw: f >= CLICK && f < CLICK + 20 ? (f % 8 < 4 ? 1 : 0.2) : f > TOTAL - 13 ? 0.9 : 0.1, glint: f >= CLICK && f < TOTAL - 13, wink: f >= CLICK + 2 && f < CLICK + 14, shake: f > TOTAL - 13 ? f : 0 };
    BONES({ x: 0, z: 0, mode: "sit", seat: SEAT.chair, deskCam: sk.held === "pencil" ? E.camera : undefined, deskZ: 0.54, res: id === "cold2" || id === "shake" ? 1.8 : 1.4, ...sk });
  }
  const TCH = (o) => Pn({ outfit: "teachB", seed: 41, h: 1.72, ...o });
  if (id === "look") TCH({ x: lerp(1.0, 0.56, ease(t / 14)), z: 0.12, expr: "stern", pose: "self", look: -1, headTilt: 0.02, rz: lerp(0, 0.1, ease((t - 12) / 8)) });
  if (id === "posture") TCH({ x: 0.58, z: 0.08, expr: t < 8 ? "smile" : "laugh", pose: t % 12 < 6 ? "self" : "shrug", look: -1 });
  if (id === "s94" && f >= 484) TCH({ x: lerp(0.95, 0.7, ease((f - 484) / 6)), z: 0.2, expr: f < 484 ? "nervous" : "shock", pose: f < 484 ? "hang" : "paperUp", held: f < 484 ? undefined : "score94", look: -1, shake: f >= 484 ? f * 0.5 : 0 });
  if (id === "run") { const k = ease((t - 2) / 22); ME({ x: lerp(2.85, 2.62, k), z: lerp(-3.75, -1.15, k), expr: "shock", pose: f % 8 < 4 ? "wave" : "wave2", mode: "march", phase: f * 0.06, lift: 90 }); }
  if (id === "yell") ME({ x: 0.95, z: 0.25, blink: 0, expr: "shock", pose: "self", shake: f * 0.9, headTilt: 0.04 * Math.sin(f * 0.8) });
  if (id === "nice") { TCH({ x: 0.66, z: 0.16, expr: "stern", pose: f % 14 < 9 ? "point" : "raise", look: 1, headTilt: 0.04 * Math.sin(f * 0.5) }); ME({ x: 1.34, z: 0.2, expr: f < 690 ? "shock" : "nervous", pose: "shrug", look: -1, shake: f * 0.4 }); }
  if (id === "quiet") TCH({ x: 0.58, z: 0.06, expr: "smile", pose: "self", look: -1, headTilt: 0.05 * Math.sin(f * 0.2) });

  // --- lab ---
  if (id === "panic") { ME({ outfit: "boneMe", x: X.lab - 0.28, z: 0, expr: "shock", pose: "cheeks", shake: f * 0.8, look: f % 12 < 6 ? 1 : -1 }); skeleton({ x: X.lab + 0.42, z: -0.7, h: 1.78, y: 0.1, pose: "hang", tilt: f >= 108 ? lerp(0, -10, ease((f - 108) / 5)) : 0 }); }
  if (id === "dress") { const d = ease(t / 9) * (1 - ease((t - 30) / 8)); ME({ x: X.lab - 0.42 + 0.05 * d, z: 0.06, expr: t < 22 ? "nervous" : "grin", pose: t < 24 ? (f % 8 < 4 ? "knock" : "knock2") : "hi", look: 1 }); BONES({ x: X.lab + 0.42, z: 0, y: 0.08, pose: "hang", behind: false, beanie: t >= 10 ? 1 : 0, tilt: t >= 10 && t < 20 ? 10 * Math.sin(t) : sway, jaw: t >= 10 && t < 16 ? 0.7 : 0 }); }
  W.cl.forEach((p, i) => { const s = i ? 1 : -1, o = id === "closet" ? lerp(1.75, 0.0, smooth((t - 13) / 15)) : 0; p.rotation.y = s * o; });
  if (id === "closet") ME({ x: X.lab + 1.15, z: -3.4, y: 0.06, h: 1.74, expr: t < 10 ? "grin" : "nervous", pose: "mouth", look: f % 16 < 8 ? 1 : -1 });
  if (id === "face" || id === "stand" || id === "ribs") {
    const wide = id === "ribs" && f >= 958, tick = id === "ribs", e = id === "face" ? "nervous" : id === "stand" ? (f < 890 ? "nervous" : "pained") : wide ? "laugh" : f % 14 < 8 ? "pained" : "nervous";
    Pn({ outfit: "boneSuit", seed: 12, h: 1.74, x: X.lab, z: 0.02, y: 0.1, expr: e, pose: "stiff", look: id === "face" ? (f % 12 < 6 ? 1 : -1) : tick ? -1 : f % 20 < 10 ? 1 : -1, shake: tick ? f * 0.9 : 0, rz: tick ? 0.05 * Math.sin(f * 0.9) : 0.012 * Math.sin(f * 0.2) });
    if (id === "stand") { Pn({ outfit: "sciT", seed: 44, x: X.lab - 0.64, z: 0.12, h: 1.78, expr: "smile", pose: "point", held: "pointer", look: 1 }); Pn({ outfit: "k6", seed: 66, x: X.lab + 0.64, z: 0.3, h: 1.5, expr: "grin", pose: "phone", held: "clip", look: -1 }); Pn({ outfit: "k3", seed: 63, x: X.lab + 1.25, z: -0.5, h: 1.55, expr: "dazed", pose: "phone", held: "clip", look: -1 }); Pn({ outfit: "k4", seed: 64, x: X.lab - 1.35, z: -0.6, h: 1.55, expr: "neutral", pose: "phone", held: "clip", look: 1 }); }
    if (tick && !wide) { Pn({ outfit: "sciT", seed: 44, x: X.lab - 0.62, z: 0.05, h: 1.78, expr: "smile", pose: "hang", look: 1 }); const [px, py] = [X.lab + 0.02 + 0.03 * Math.sin(f * 0.8), 1.0 + 0.1 * (Math.floor((f - 927) / 8) % 4) - 0.14]; W.poke = [px, py]; Pn({ outfit: "k6", seed: 66, x: X.lab + 0.62, z: 0.1, h: 1.5, expr: "grin", pose: "hang", look: -1 }); }
    if (wide) { Pn({ outfit: "sciT", seed: 44, x: X.lab + 0.7, z: 0.0, h: 1.78, expr: "laugh", pose: "armOut", held: "pointer", look: -1 }); BONES({ x: X.lab - 0.64, z: 0.4, h: 1.7, pose: ["lap", "up"], sash: 1, tilt: 8 + 3 * Math.sin(f * 0.4), jaw: f % 10 < 5 ? 1 : 0.2, glint: 1, look: [1, 0], wink: f >= 968 && f < 980 }); Pn({ outfit: "k6", seed: 66, x: X.lab + 1.25, z: -0.4, h: 1.5, expr: "laugh", pose: "phone", held: "clip", look: -1 }); Pn({ outfit: "k3", seed: 63, x: X.lab - 1.3, z: -0.6, h: 1.55, expr: "grin", pose: "phone", held: "clip", look: 1 }); }
  }
  // --- sheet ---
  if (id === "ticks") W.sheet.set(f, (g) => drawSheet(g, f));
  // --- hallway ---
  if (id === "s31") ME({ x: X.hall - 1.7, z: -2.2, expr: f < 443 ? "grin" : "laugh", pose: "paperUp", held: "score31", headTilt: 0.04 * Math.sin(f * 0.4) });
  if (id === "month") { const hx = X.hall; Pn({ outfit: "k1", seed: 61, x: hx - 0.72, z: -1.35, h: 1.5, expr: "grin", pose: "phoneHigh", held: "phone", glow: true, look: 1 }); Pn({ outfit: "k2", seed: 62, x: hx + 0.72, z: -1.5, h: 1.55, expr: "laugh", pose: f % 12 < 6 ? "hi" : "hi2", look: -1 }); ME({ x: hx + 0.02, z: -1.15, h: 1.5, expr: "shock", pose: "headGrab", shake: f * 0.7 }); }
  if (id === "pres") { const gx = X.stage; [["k1", -1.35, 0], ["k2", -0.78, 0], ["k6", 0.78, 0], ["k5", 1.35, 0], ["k3", -1.05, 1], ["k4", -0.42, 1], ["k7", 0.42, 1], ["k8", 1.05, 1]].forEach(([o, x, r], i) => Pn({ outfit: o, seed: 61 + i, x: gx + x, z: -0.95 - r * 0.75, y: 0.36 + r * 0.36 + 0.06 * Math.abs(Math.sin(f * 0.3 + i)), h: 1.5, expr: i % 2 ? "laugh" : "grin", pose: (f + i * 3) % 12 < 6 ? "wave" : "wave2", look: x < 0 ? 1 : -1 })); BONES({ x: gx, z: 0.0, y: 0.36, sash: 1, h: 1.86, res: 1.6, pose: ["hip", f % 10 < 5 ? "up" : "up2"], jaw: f % 8 < 4 ? 1 : 0.3, tilt: 7 * Math.sin(f * 0.35) }); }
  // --- street ---
  if (id === "dad") { const k = t / 46, x = X.street + lerp(0.35, -0.35, k); Pn({ outfit: "dadB", seed: 51, x: x - 0.5, z: 0.1, h: 1.82, expr: "laugh", pose: "hi", mode: "stroll", phase: f * 0.05, look: 1 }); BONES({ x: x + 0.16, z: 0.06, h: 1.74, y: 0.02 * Math.abs(Math.sin(f * 0.32)), walk: f * 0.05, pose: ["hang", "hang"], behind: false, tilt: 9 * Math.sin(f * 0.32), jaw: f % 10 < 5 ? 0.6 : 0, sash: 1 }); ME({ x: x + 0.86, z: -0.7, h: 1.7, expr: "shock", pose: f % 8 < 4 ? "wave" : "wave2", mode: "march", phase: f * 0.07, look: -1 }); }
  // --- living room ---
  if (id === "couch") { const ox = X.home; Pn({ outfit: "dadB", seed: 51, x: ox - 0.42, z: -0.28, h: 1.8, mode: "sit", seat: 0.55, legsZ: 0.13, legsUp: 0.07, expr: t < 26 ? "laugh" : "relief", noStub: true, pose: t < 30 ? (f % 14 < 7 ? "shrug" : "self") : "self", look: 1 }); BONES({ x: ox + 0.42, z: -0.28, h: 1.78, mode: "sit", seat: 0.55, legsZ: 0.13, legsUp: 0.07, pose: ["lap", "hold"], held: "mug", sash: 1, tilt: t > 20 && t < 40 ? 10 * Math.sin((t - 20) * 0.5) : 2, jaw: 0 }); ME({ x: ox + 0.04, z: -2.5, y: 0.28, h: 2.1, expr: f % 16 < 10 ? "shock" : "pained", pose: f % 8 < 4 ? "wave" : "wave2", tint: "#c9c8ff" }); }

  // ---------------- overlays ----------------
  if (id === "cold") { if (f < 21) bam(O, "RATTLE!", 790, 620, f - 3, 0.08, "#ffe14a", 92); bam(O, "CLACK!", 250, 700, f - 21, -0.1, "#ff8a4a", 92); }
  if (id === "cold2") { pill(O, "HE'S A SKELETON!", 690, 610, "#ffffff", "#17131f", 62, 0.03, ease((t - 2) / 5), [150, 130]); }
  if (id === "panic") pill(O, "THE EXAM IS TODAY?!", 540, 640, "#ffffff", "#17131f", 72, -0.03, ease((t - 2) / 5), [-1]);
  if (id === "dress") { if (t < 22) bam(O, "POP!", 520, 640, t - 10, 0.08, "#ffe14a", 100); else pill(O, "PERFECT.", 330, 650, "#ffffff", "#17131f", 78, -0.04, ease((t - 22) / 5), [-0.5]); }
  if (id === "closet") { bam(O, "SLAM!", 540, 560, t - 27, -0.06, "#ffe14a", 140); if (t < 24) pill(O, "SHHH…", 540, 480, "#ffffff", "#17131f", 78, -0.04, ease((t - 2) / 5)); }
  if (id === "look") pill(O, "HMMM…", 800, 640, "#ffffff", "#17131f", 84, 0.04, ease((t - 14) / 5), [0]);
  if (id === "posture") pill(O, "SIT LIKE DANNY!", 560, 650, "#ffffff", "#17131f", 72, -0.02, ease(t / 5), [270, 135]);
  if (id === "fan" || id === "shake") { if (id === "fan") bam(O, "CLICK!", 720, 730, f - 302, -0.06, "#ffe14a", 88); if (f >= 306) { O.save(); O.strokeStyle = "rgba(255,255,255,.9)"; O.lineWidth = 10; O.lineCap = "round"; for (let i = 0; i < 9; i++) { const x = ((f * 62 + i * 271) % 1500) - 300, y = 380 + i * 118 + 14 * Math.sin(f * 0.3 + i); O.beginPath(); O.moveTo(x, y); O.bezierCurveTo(x + 70, y - 22, x + 130, y + 22, x + 210, y); O.stroke(); } for (let i = 0; i < (id === "shake" ? 2 : 4); i++) { const x = ((f * 48 + i * 420) % 1600) - 250, y = id === "shake" ? 450 + i * 55 + 30 * Math.sin(f * 0.2 + i * 2) : 250 + i * 125 + 40 * Math.sin(f * 0.2 + i * 2); O.save(); O.translate(x, y); O.rotate(f * 0.13 + i); O.fillStyle = "#fff"; O.strokeStyle = "#17131f"; O.lineWidth = 7; O.beginPath(); O.rect(-46, -60, 92, 120); O.fill(); O.stroke(); O.fillStyle = up("#8a93b8"); for (let j = 0; j < 4; j++) O.fillRect(-30, -40 + j * 24, 60, 8); O.restore(); } O.restore(); } }
  if (id === "shake") bam(O, "RATTLE!", 770, 610, f - 331, 0.06, "#ffe14a", 100);
  if (id === "ticks") { const n = TICKS.filter((q) => f >= q).length - 1; bam(O, "TICK!", [320, 720, 750][n], [1490, 1480, 1400][n], f - TICKS[n], [-0.1, 0.08, -0.06][n], ["#ffe14a", "#ff8a4a", "#4fe07a"][n], 140); }
  if (id === "s31") pill(O, "NEW RECORD!", 540, 300, "#ffcf3a", "#17131f", 84, -0.04, ease((t - 3) / 5));
  if (id === "s94" && f >= 484) { confetti(O, f - 484 + 60); bam(O, "94?!", 560, 660, f - 484, -0.05, "#4fe07a", 190); }
  if (id === "pres") { confetti(O, t + 70, 60, [290, 640]); }
  if (id === "run") { bam(O, "BANG!", 400, 800, f - 603, 0.08, "#ffe14a", 140); }
  if (id === "yell") pill(O, "I'M THE REAL DANNY!", 540, 700, "#e5263a", "#ffffff", 78, -0.03 + 0.01 * Math.sin(f), ease((t - 2) / 4));
  if (id === "nice") pill(O, "NICE TRY.", 350, 720, "#ffffff", "#17131f", 88, -0.03, ease(t / 5), [-0.5]);
  if (id === "quiet" && f >= 722) pill(O, "…", 330, 740, "#ffffff", "#17131f", 110, 0.03, ease((f - 722) / 5), [0.4]);
  if (id === "dad") { pill(O, "DAD! WAIT!", 830, 700, "#ffffff", "#17131f", 62, 0.05, ease((t - 8) / 5), [0.6]); }
  if (id === "couch") { if (t > 8) pill(O, "THAT'S NOT ME!", 600, 380, "#e5263a", "#ffffff", 58, 0.03 + 0.01 * Math.sin(f), ease((t - 8) / 5)); }
  if (id === "face") pill(O, "DON'T MOVE.", 540, 660, "#ffffff", "#17131f", 80, -0.03, ease(t / 4), [-30, 120]);
  if (id === "ribs") { if (f < 958) { const n = Math.min(3, Math.floor((f - 927) / 8)); bam(O, ["ONE!", "TWO!", "THREE!", "FOUR!"][n], 540, 450, (f - 927) % 8 + (n === 3 && f >= 959 ? 8 : 0), [-0.08, 0.06, -0.05, 0.08][n], ["#ffe14a", "#ff8a4a", "#4fe07a", "#ff6a9a"][n], 150);
      const py = [1.02, 0.965, 0.91, 0.855][n], [x, y] = V(X.lab + 0.07, py, 0.1), j = 16 * Math.sin(f * 1.6), [a, b] = V(X.lab + 0.5, 0.9, 0.2); O.save(); O.lineCap = "round"; O.strokeStyle = "#17131f"; O.lineWidth = 34; O.beginPath(); O.moveTo(a + 60, b + 60); O.lineTo(x + 18 + j, y + 6); O.stroke(); O.strokeStyle = up("#c9925a"); O.lineWidth = 18; O.stroke(); O.fillStyle = up("#e5263a"); O.strokeStyle = "#17131f"; O.lineWidth = 9; O.beginPath(); O.arc(x + 14 + j, y + 4, 20, 0, 7); O.fill(); O.stroke(); O.restore(); }
    else pill(O, "SO REALISTIC!", 560, 600, "#ffffff", "#17131f", 66, -0.02, ease((f - 958) / 5), [350, 175]); }
  const cap = captionsAt(PH, f / 30), subOn = f >= SUBF;
  if (cap) drawCaption(O, cap, subOn ? 1490 : 1640);
  if (subOn && f < TOTAL) {
    subscribeBar(O, f - SUBF, CLICK - SUBF, 1645, false);
    // a bony finger presses the button
    const a = ease((f - SUBF - 8) / (CLICK - SUBF - 8)), b = smooth((f - CLICK - 14) / 12), hit = Math.max(0, 1 - Math.abs(f - CLICK) / 4);
    O.save(); O.translate(lerp(1250, 720, a) + 600 * b, lerp(2050, 1800, a) + 260 * b - hit * 26); O.rotate(-2.2); const p = mkPen(O), fs = O.fillStyle; p.poly(limb([-420, 0], [-250, 0], [-60, 0], 150, 130), up("#ffc81e"), 13); p.poly(limb([-60, 0], [-30, 0], [0, 0], 54, 50), "#fffaea", 11); boneHand(p, 0, 0, 0, 2.2); O.restore();
  }
};
