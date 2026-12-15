// "His Pet Fish Used His Credit Card" — crazy true story (subject: gaming). Voice 2 (Kokoro am_michael x1.12). 30 fps.
// Room set at z>0 (TV on the wall above a fish tank with button signs inside); bus stop at z=40; support office at z=-40.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt, OUTFITS, SEAT } from "../../people.js";
import { tex, dynTex } from "../../engine.js";
import { fish, drawFish, creditCard } from "../../fish.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
const INK = "#241726";
OUTFITS.fishMe = { jacket: "#ef6aa0", pants: "#3d3a5c", boots: "#f4f1ea", hat: "hair", hair: "#1f5fa8", skin: "#e3b088", headset: "#fff3e6", noButtons: true };
OUTFITS.fishMeOut = { ...OUTFITS.fishMe, headset: undefined };
OUTFITS.agentF = { jacket: "#2f9e8f", pants: "#2c3e5c", boots: "#2b2b33", hat: "hair", hair: "#5a2a1a", skin: "#8a5a3c", headset: "#f2c14e", mic: true, buttons: "#fff" };
OUTFITS.agentB = { jacket: "#2f9e8f", pants: "#2c3e5c", boots: "#2b2b33", hat: "hair", hair: "#e0b33a", skin: "#f0c8a8", headset: "#f2c14e", mic: true, buttons: "#fff" };
OUTFITS.agentC = { jacket: "#2f9e8f", pants: "#2c3e5c", boots: "#2b2b33", hat: "cap", cap: "#f2c14e", skin: "#c99067", headset: "#e5322d", mic: true, buttons: "#fff", build: "stout" };
OUTFITS.busA = { jacket: "#f2a03a", pants: "#3b3f52", boots: "#2b2b33", hat: "cap", cap: "#2f7de1", skin: "#c99067", noButtons: true };
OUTFITS.busB = { jacket: "#4f9b6a", pants: "#2c3e5c", boots: "#f4f1ea", hat: "hair", hair: "#141012", skin: "#f0c8a8", glasses: "#2a2230" };
OUTFITS.busC = { jacket: "#7a5ac9", pants: "#2f3542", boots: "#e9e4d8", hat: "hair", hair: "#8a3f1c", dress: "#7a5ac9", skin: "#7a4a30" };

const SH = [
  ["cold", 0], ["cold2", 40], ["live", 77], ["bus1", 118], ["play", 159], ["button", 206], ["button2", 244], ["left", 279], ["crash", 312], ["swim", 343], ["store", 381],
  ["terms", 418], ["read", 450], ["human", 477], ["card", 514], ["bus2", 545], ["flip", 575], ["yen", 661], ["gone", 695], ["name", 712], ["name2", 770], ["tell", 803], ["agent", 836], ["refund", 870], ["andfish", 905],
  ["sleep", 930], ["innocent", 976], ["sub", 1013],
].map(([id, a], i, A) => ({ id, a, b: i < A.length - 1 ? A[i + 1][1] : TOTAL }));
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const SUBF = 1015, CLICK = 1046, SLEEPF = 950;
const KICKS = [0, 12, 222, 258, 317, 396, 411, 514, 634, 661, 799, SLEEPF, CLICK, 1064];
const W = {};
const lerp = (a, b, t) => a + (b - a) * t, L3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 46, B.fov ?? A.fov ?? 46, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const txt = (g, t, x, y, size, col, al = "center", font = "'Archivo Black'") => { g.font = `bold ${size}px ${font}`; g.textAlign = al; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(t, x, y); };
const fit = (g, t, x, y, size, max, col, al) => { g.font = `bold ${size}px 'Archivo Black'`; const w = g.measureText(t).width; txt(g, t, x, y, size * Math.min(1, max / w), col, al); };
/** overlay colours come out darker: pre-lift them */
const up = (hex) => { const n = parseInt(hex.slice(1), 16), c = (v) => { v /= 255; return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)); }; return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`; };

// ---------------- button signs inside the tank ----------------
const BT = { L: [-0.52, 1.52], U: [0, 1.52], R: [0.52, 1.52], B: [-0.52, 1.15], D: [0, 1.15], A: [0.52, 1.15] };
const PRESS = [[92, "R"], [108, "A"], [168, "U"], [186, "R"], [222, "R"], [258, "A"], [324, "D"], [335, "L"], [392, "U"], [396, "R"], [411, "A"], [430, "D"], [444, "D"], [634, "A"], [718, "R"], [726, "D"], [734, "A"], [742, "L"], [750, "U"], [757, "R"], [764, "B"], [772, "A"], [779, "L"], [786, "D"], [793, "U"], [799, "A"], [938, "D"], [SLEEPF - 3, "A"]];
const lit = (f, k) => PRESS.some(([p, b]) => b === k && f >= p && f < p + 9);
const drawBtn = (k, on) => (g, r, w, h) => {
  g.fillStyle = on ? "#ffe14a" : "#fffdf4"; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18);
  const c = { A: "#e5322d", B: "#22a05a" }[k] ?? "#2f5ac8"; g.fillStyle = c; g.beginPath(); g.arc(w / 2, h / 2, 104, 0, 7); g.fill(); g.lineWidth = 12; g.stroke();
  if (k === "A" || k === "B") txt(g, k, w / 2, h / 2 + 6, 150, "#fff");
  else { g.save(); g.translate(w / 2, h / 2); g.rotate({ R: 0, D: 1, L: 2, U: 3 }[k] * Math.PI / 2); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(68, 0); g.lineTo(-6, -66); g.lineTo(-6, -26); g.lineTo(-62, -26); g.lineTo(-62, 26); g.lineTo(-6, 26); g.lineTo(-6, 66); g.closePath(); g.fill(); g.restore(); }
};

export const build = (E) => {
  const { THREE } = E, M = E.mat, basic = (o) => new THREE.MeshBasicMaterial(o);
  // ================= living room =================
  const wp = tex("fishWall", 512, 512, (g, r, w, h) => { g.fillStyle = "#ffe08a"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd470"; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.save(); g.translate(64 + i * 128 + (j % 2) * 64, 64 + j * 128); g.beginPath(); g.arc(0, 0, 40, Math.PI, 0); g.lineTo(40, 34); g.lineTo(-40, 34); g.fill(); g.restore(); } }, 4, 2.2);
  S.room({ x: 0.6, z: 2.6, w: 6.4, d: 5.2, h: 3.25, floor: P.planks("#b87a52", 3, 3), wall: wp, ceil: "#fff1da", walls: ["n", "s", "e", "w"], skirt: "#fff6e6" });
  // TV
  W.tv = dynTex(1280, 720);
  S.rbox(E.scene, 1.84, 1.08, 0.08, M("#1b1b26"), 0, 2.36, 0.07, 0, 0, 0, 0.03);
  W.tvp = E.plane(1.74, 0.98, basic({ map: W.tv.tex, toneMapped: false }), 0, 2.36, 0.115); W.tvp.userData.noink = true;
  // cabinet
  E.box(2.0, 0.8, 0.56, M("#fff3e0"), 0, 0.06, 0.32); E.box(1.9, 0.06, 0.5, M("#2b2b33"), 0, 0, 0.3);
  E.box(2.08, 0.05, 0.62, M(P.wood("#a8623a")), 0, 0.86, 0.33);
  for (const s of [-1, 0, 1]) { E.box(0.6, 0.62, 0.03, M(s ? "#3a5aa8" : "#4668b8"), s * 0.645, 0.15, 0.61); E.sphere(0.028, M("#f2c14e"), s * 0.645 + 0.2, 0.66, 0.64); }
  // tank
  const water = tex("water", 1024, 512, (g, r, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, "#7fe9ea"); k.addColorStop(0.5, "#33c2d2"); k.addColorStop(1, "#1a8fb0"); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,.18)"; for (let i = 0; i < 6; i++) { const x = r() * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 70, 0); g.lineTo(x - 40, h); g.lineTo(x - 130, h); g.fill(); } });
  W.water = E.plane(1.74, 0.82, basic({ map: water }), 0, 1.33, 0.12); W.water.userData.noink = true;
  const fr = M("#23233a");
  E.box(1.84, 0.06, 0.5, fr, 0, 0.91, 0.32); for (const z of [0.1, 0.55]) E.box(1.84, 0.05, 0.04, fr, 0, 1.74, z); for (const s of [-1, 1]) { E.box(0.04, 0.83, 0.04, fr, s * 0.9, 0.94, 0.55); E.box(0.04, 0.05, 0.46, fr, s * 0.9, 1.74, 0.32); E.box(0.03, 0.8, 0.44, M("#2aa9bd"), s * 0.885, 0.95, 0.32); }
  const grav = tex("gravel", 512, 64, (g, r, w, h) => { g.fillStyle = "#e0b070"; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = ["#f4d49a", "#c98f54", "#ff9ab0", "#fff1cf"][(r() * 4) | 0]; g.beginPath(); g.arc(r() * w, r() * h, 4 + r() * 5, 0, 7); g.fill(); } });
  E.box(1.74, 0.07, 0.4, M(grav), 0, 0.965, 0.32);
  W.weeds = []; for (const [x, h, c] of [[-0.79, 0.5, "#3fae5a"], [-0.7, 0.34, "#5fc96a"], [0.8, 0.56, "#3fae5a"], [0.72, 0.3, "#5fc96a"], [-0.27, 0.2, "#5fc96a"], [0.25, 0.24, "#3fae5a"]]) { const g = E.group(x, 1.02, 0.2); for (let i = 0; i < 4; i++) { const b = E.sphere(0.035, M(c), Math.sin(i * 2) * 0.02, h * (i + 0.5) / 4, 0, 0.8, h * 4.2, 0.5, g); b.castShadow = false; } W.weeds.push(g); }
  W.btn = {}; for (const k in BT) { const on = tex("btnOn" + k, 420, 300, drawBtn(k, true)), off = tex("btn" + k, 420, 300, drawBtn(k, false)); const m = basic({ map: off }); const p = E.plane(0.42, 0.3, m, BT[k][0], BT[k][1], 0.15); p.userData.noink = true; W.btn[k] = { p, m, on, off }; }
  const gl = tex("glassShine", 512, 256, (g, r, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,.28)"; g.beginPath(); g.moveTo(30, 0); g.lineTo(100, 0); g.lineTo(20, h); g.lineTo(-50, h); g.fill(); g.beginPath(); g.moveTo(120, 0); g.lineTo(138, 0); g.lineTo(58, h); g.lineTo(40, h); g.fill(); });
  const gp = E.plane(1.74, 0.78, basic({ map: gl, transparent: true, depthWrite: false }), 0, 1.35, 0.545); gp.userData.skipND = true; gp.renderOrder = 3; gp.receiveShadow = false;
  W.bub = []; for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.012 + (i % 3) * 0.006, 16), basic({ color: "#e8ffff", transparent: true, opacity: 0.8 })); b.userData.skipND = true; E.scene.add(b); W.bub.push(b); }
  // console + camera that films the tank
  E.box(0.34, 0.05, 0.2, M("#f4f1ea"), -0.72, 0.89, 0.48);
  // trophies
  E.box(1.0, 0.05, 0.24, M(P.wood("#a8623a")), 1.55, 2.28, 0.13);
  for (let i = 0; i < 6; i++) { const x = 1.14 + i * 0.163, g = E.group(x, 2.33, 0.13), y = M("#ffc933", { emissive: "#ffb81a", ei: 0.55 }); E.box(0.09, 0.04, 0.09, M("#6b3a22"), 0, 0, 0, 0, g); E.cyl(0.014, 0.03, 0.07, y, 0, 0.04, 0, 12, g); E.cyl(0.058, 0.022, 0.1, y, 0, 0.1, 0, 18, g); for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 8, 14), y); h.position.set(s * 0.058, 0.155, 0); g.add(h); } }
  // door, window, plant, beanbag, poster, rug
  W.door = S.door(E.scene, 2.75, 0.06, 0, 0, "#2f9e8f", "#cfe8f5"); const dv = tex("doorView", 450, 1025, (g, r, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, "#7cc4f0"); k.addColorStop(0.7, "#e6f6ff"); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = "#ffe14a"; g.beginPath(); g.arc(340, 130, 50, 0, 7); g.fill(); g.fillStyle = "#fff"; for (const [x, y, q] of [[110, 190, 1], [300, 300, 0.7]]) { for (const [dx, dy, rr] of [[0, 0, 38], [44, 8, 30], [-44, 8, 28]]) { g.beginPath(); g.arc(x + dx * q, y + dy * q, rr * q, 0, 7); g.fill(); } } g.fillStyle = "#6cbf5a"; g.fillRect(0, 690, w, 340); for (const [x, c, rf] of [[30, "#f2a98a", "#b0473f"], [250, "#fff1cf", "#3a5aa8"]]) { g.fillStyle = c; g.fillRect(x, 500, 170, 200); g.fillStyle = rf; g.beginPath(); g.moveTo(x - 16, 504); g.lineTo(x + 85, 410); g.lineTo(x + 186, 504); g.fill(); g.fillStyle = "#4a6a8a"; g.fillRect(x + 24, 550, 44, 50); g.fillRect(x + 102, 550, 44, 50); } g.fillStyle = "#d9cdb4"; g.beginPath(); g.moveTo(190, 700); g.lineTo(260, 700); g.lineTo(400, h); g.lineTo(50, h); g.fill(); }); E.plane(0.9, 2.05, basic({ map: dv }), 2.75, 1.025, 0.09).userData.noink = true; W.leaf = W.door.children.find((c) => c.type === "Group");
  S.window_(E.scene, -1.75, 1.25, 0.02, 0, 1.0, 1.4, false); S.curtains(E.scene, -1.75, 1.15, 0.1, 0, 1.3, 1.7, "#e8563f");
  S.plant(E.scene, -1.45, 0, 0.45, 1.7, "#e8563f"); S.plant(E.scene, 1.95, 0, 0.35, 1.3, "#3a5aa8");
  S.rug(E.scene, 0.2, 2.5, 2.6, 1.7, "#3a8a9a");
  // south side (seen past the fish): sofa, shelf, posters, window
  const so = M("#3f78d8"); S.rbox(E.scene, 1.9, 0.42, 0.8, so, 0.1, 0.3, 4.3, 0, 0, 0, 0.1); S.rbox(E.scene, 1.9, 0.75, 0.26, so, 0.1, 0.72, 4.72, 0, 0, 0, 0.1); for (const s of [-1, 1]) S.rbox(E.scene, 0.24, 0.62, 0.84, so, 0.1 + s * 0.98, 0.42, 4.3, 0, 0, 0, 0.1);
  S.window_(E.scene, 0.75, 1.35, 5.14, Math.PI, 1.1, 1.3, false); S.posterOn(E.scene, -0.55, 1.9, 5.13, Math.PI, "game", 1, 0.62); S.posterOn(E.scene, -1.35, 1.75, 5.13, Math.PI, "planet", 2, 0.6);
  // ================= bus stop (z = 40) =================
  const Z = 40, side = tex("busPave", 512, 512, (g, r, w, h) => { g.fillStyle = "#b9b2a6"; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = ["#cfc8ba", "#c7c0b1", "#d6cfc1"][(r() * 3) | 0]; g.fillRect(i * 128 + 4, j * 128 + 4, 120, 120); } }, 6, 2);
  E.box(14, 0.1, 5, M(side), 0, -0.1, Z + 0.4);
  const shop = tex("shops", 2048, 1024, (g, r, w, h) => {
    g.fillStyle = "#9fd8f0"; g.fillRect(0, 0, w, h); const C = ["#e88a5a", "#6ab0a8", "#f2c96a", "#c97aa8"], N = ["BAKERY", "BOOKS", "FLOWERS", "TOYS"];
    for (let i = 0; i < 4; i++) { const x = i * 512; g.fillStyle = C[i]; g.fillRect(x, 60 + (i % 2) * 60, 506, h); g.fillStyle = "#fff6e0"; for (let j = 0; j < 3; j++) g.fillRect(x + 50 + j * 150, 180 + (i % 2) * 30, 100, 150); g.fillStyle = "#4a6a8a"; for (let j = 0; j < 3; j++) g.fillRect(x + 60 + j * 150, 190 + (i % 2) * 30, 80, 130);
      for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? "#fff6e0" : "#e5322d"; g.fillRect(x + 20 + k * 58.25, 420, 58.25, 100); } g.fillStyle = "#3a4a5a"; g.fillRect(x + 40, 570, 280, 330); g.fillStyle = "#ffe9b0"; g.fillRect(x + 54, 584, 252, 302); for (let k = 0; k < 6; k++) { g.fillStyle = ["#e5322d", "#2f7de1", "#4f9b6a"][k % 3]; g.fillRect(x + 70 + (k % 3) * 78, 640 + ((k / 3) | 0) * 120, 56, 70); } g.fillStyle = "#7a4a2a"; g.fillRect(x + 350, 580, 120, 440); }
  });
  E.plane(9, 4.5, basic({ map: shop }), 0.4, 2.2, Z - 1.7).userData.noink = true;
  const pol = M("#3a5aa8"); for (const s of [-1, 1]) E.box(0.07, 2.5, 0.07, pol, s * 1.1, 0, Z - 0.75); E.box(2.6, 0.1, 1.1, pol, 0, 2.45, Z - 0.5);
  // ================= support office (z = -40) =================
  const Q = -40;
  const ow = tex("offWall", 512, 512, (g, r, w, h) => { g.fillStyle = "#f2a98a"; g.fillRect(0, 0, w, h); g.fillStyle = "#e99a7a"; for (let i = 0; i < 4; i++) g.fillRect(i * 128, 0, 10, h); }, 3, 1);
  S.room({ x: 0, z: Q, w: 7, d: 7, h: 3.2, floor: P.carpet("#4a6a9a"), wall: ow, ceil: "#fff1da", walls: ["n"], skirt: "#fff6e6" });
  const hp = tex("helpSign", 900, 220, (g, r, w, h) => { g.fillStyle = "#2f9e8f"; g.fillRect(0, 0, w, h); g.strokeStyle = "#fff"; g.lineWidth = 12; g.strokeRect(14, 14, w - 28, h - 28); txt(g, "HELP DESK", w / 2, h / 2 + 6, 130, "#fff"); }); E.plane(1.9, 0.465, basic({ map: hp }), 0, 2.5, Q - 3.42).userData.noink = true;
  const desk = (x, z, w = 1.5) => { E.box(w, 0.74, 0.06, M("#8a5a8a"), x, 0, z + 0.3); E.box(w + 0.1, 0.05, 0.7, M(P.wood("#e0b070")), x, 0.74, z); };
  desk(0, Q + 0.9, 1.9); desk(-1.15, Q - 1.5); desk(1.15, Q - 1.5);
  W.mon = dynTex(640, 420); const mon = E.group(0.36, 0.79, Q + 0.86); mon.rotation.y = -0.12; E.box(0.5, 0.35, 0.04, M("#23233a"), 0, 0.1, 0, 0, mon); E.box(0.06, 0.12, 0.05, M("#23233a"), 0, 0, 0, 0, mon); E.box(0.22, 0.02, 0.14, M("#23233a"), 0, 0, 0, 0, mon); const mp = E.plane(0.46, 0.31, basic({ map: W.mon.tex, toneMapped: false }), 0, 0.275, 0.022, 0, 0, mon); mp.userData.noink = true;
  S.mug(E.scene, -0.62, 0.79, Q + 1.0, "#e5322d"); S.plant(E.scene, 2.3, 0, Q - 2.8, 2, "#f4f1ea"); S.plant(E.scene, -2.3, 0, Q - 2.8, 2, "#f4f1ea");
  W.V = new THREE.Vector3();
  W.tint = E.plane(6, 5, basic({ color: "#38c6dc", transparent: true, opacity: 0.5, depthWrite: false }), 0, 1.3, 2.75, Math.PI); W.tint.userData.skipND = true; W.tint.receiveShadow = false; 
};

// ---------------- TV screen contents (1280 x 720) ----------------
const hero = (g, x, y, s, hop = 0) => { g.save(); g.translate(x, y - hop); g.scale(s, s); const b = (c, X, Y, w, h) => { g.fillStyle = c; g.fillRect(X, Y, w, h); }; b(INK, -44, -150, 88, 154); b("#f2c14e", -36, -142, 72, 34); b("#f6c9a0", -36, -108, 72, 40); b(INK, 4, -98, 12, 16); b("#2f7de1", -36, -68, 72, 40); b("#7a3fb0", -36, -28, 30, 28); b("#7a3fb0", 6, -28, 30, 28); g.restore(); };
const blob = (g, x, y, s, c, hurt) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 12; g.strokeStyle = INK; g.fillStyle = hurt ? "#ffffff" : c; g.beginPath(); g.moveTo(-100, 0); g.bezierCurveTo(-120, -150, 120, -150, 100, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; for (const k of [-34, 34]) { g.beginPath(); g.arc(k, -62, 12, 0, 7); g.fill(); } g.beginPath(); g.arc(0, -26, 20, 0, Math.PI); g.fill(); g.restore(); };
const tvGame = (g, o) => {
  g.fillStyle = "#8fdcf2"; g.fillRect(0, 0, 1280, 720); g.fillStyle = "#fff"; for (const [x, y] of [[180, 120], [700, 90], [1080, 160]]) { g.beginPath(); g.arc(x, y, 44, 0, 7); g.arc(x + 54, y + 8, 34, 0, 7); g.arc(x - 50, y + 10, 30, 0, 7); g.fill(); }
  g.fillStyle = "#5ab04e"; g.beginPath(); g.moveTo(0, 380); g.quadraticCurveTo(320, 240, 640, 360); g.quadraticCurveTo(960, 250, 1280, 370); g.lineTo(1280, 720); g.lineTo(0, 720); g.fill(); g.fillStyle = "#7fd05e"; g.fillRect(0, 470, 1280, 250); g.fillStyle = "#e8c98a"; g.fillRect(0, 545, 1280, 90);
  for (let i = 0; i < 9; i++) { g.fillStyle = "#4a9a3e"; g.fillRect(60 + i * 150, 490, 14, 26); g.fillRect(80 + i * 150, 480, 14, 36); }
  blob(g, 930, 600, 1.5, "#b06ae0", o.hit); hero(g, o.x, 610, 1.6, o.hop ?? 0);
  if (o.slash) { g.strokeStyle = "#fff"; g.lineWidth = 34; g.lineCap = "round"; g.beginPath(); g.arc(860, 500, 170, -1.2, 1.0); g.stroke(); g.strokeStyle = "#ffe14a"; g.lineWidth = 14; g.stroke(); txt(g, "-99", 1010, 330, 120, "#e5322d"); }
  g.fillStyle = INK; rrect(g, 760, 40, 470, 100, 20); g.fill(); g.fillStyle = "#4a3a5a"; g.fillRect(785, 76, 420, 34); g.fillStyle = o.hp < 0.4 ? "#e5322d" : "#4fe07a"; g.fillRect(785, 76, 420 * o.hp, 34);
};
const tvHome = (g, i, f) => {
  g.fillStyle = "#e6e9f2"; g.fillRect(0, 0, 1280, 720); txt(g, "HOME", 90, 84, 76, "#3a3f52", "left"); txt(g, "6:41", 1190, 84, 70, "#3a3f52", "right");
  const C = ["#5ab04e", "#ff7a2a", "#7a8298", "#3fa3e0"], N = ["GAME", "SHOP", "SETUP", "PICS"];
  for (let k = 0; k < 4; k++) { const x = 50 + k * 300, sel = k === i, e = sel ? 14 + 4 * Math.sin(f * 0.6) : 0; if (sel) { g.fillStyle = "#14c8e8"; rrect(g, x - 16 - e / 2, 200 - 16 - e / 2, 280 + 32 + e, 280 + 32 + e, 40); g.fill(); } g.fillStyle = C[k]; rrect(g, x, 200, 280, 280, 28); g.fill(); g.save(); g.translate(x + 140, 340); g.strokeStyle = g.fillStyle = "#fff"; g.lineWidth = 18; g.lineJoin = "round";
    if (k === 0) blob(g, 0, 60, 0.9, "#b06ae0"); else if (k === 1) { g.fillRect(-70, -30, 140, 110); g.beginPath(); g.arc(0, -30, 40, Math.PI, 0); g.stroke(); } else if (k === 2) { g.beginPath(); g.arc(0, 10, 50, 0, 7); g.stroke(); for (let q = 0; q < 8; q++) { g.save(); g.translate(0, 10); g.rotate(q * 0.785); g.fillRect(-12, -84, 24, 30); g.restore(); } } else { g.strokeRect(-76, -50, 152, 120); g.beginPath(); g.moveTo(-60, 60); g.lineTo(-10, -5); g.lineTo(25, 35); g.lineTo(50, 10); g.lineTo(66, 60); g.fill(); } g.restore();
    txt(g, N[k], x + 140, 560, 66, sel ? "#0a8aa8" : "#3a3f52"); }
};
const tvShop = (g, f) => {
  g.fillStyle = "#fff3e6"; g.fillRect(0, 0, 1280, 720); g.fillStyle = "#ff7a2a"; g.fillRect(0, 0, 1280, 170); txt(g, "GAME SHOP", 640, 92, 128, "#fff");
  const C = ["#8a4fd6", "#2f9e8f", "#e5322d", "#2f5ac8", "#f2c14e", "#4f9b6a"]; for (let i = 0; i < 4; i++) { const x = 50 + i * 300; g.fillStyle = C[i]; rrect(g, x, 220, 280, 340, 22); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); if (i % 2) blob(g, x + 140, 470, 1.0, C[(i + 3) % 6]); else hero(g, x + 140, 490, 1.4); txt(g, ["¥900", "¥500", "¥700", "¥300"][i], x + 140, 630, 74, INK); }
};
const tvTerms = (g, t, agree) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 1280, 720); g.save(); g.beginPath(); g.rect(0, 170, 1280, 420); g.clip(); const off = t * 22; for (let i = 0; i < 60; i++) { const y = 210 + i * 46 - (off % (46 * 40)); if (y < 140 || y > 620) continue; g.fillStyle = i % 7 === 0 ? "#3a3f52" : "#a9adbb"; g.fillRect(130, y, i % 7 === 0 ? 460 : 600 + ((i * 137) % 340), i % 7 === 0 ? 26 : 18); } g.restore();
  g.fillStyle = "#3a3f52"; g.fillRect(0, 0, 1280, 160); fit(g, "TERMS & CONDITIONS", 640, 86, 110, 1010, "#fff"); g.fillStyle = "#d9dce6"; g.fillRect(1130, 180, 26, 400); g.fillStyle = "#3a3f52"; g.fillRect(1130, 180 + Math.min(320, t * 3.6), 26, 80);
  g.fillStyle = "#e6e9f2"; g.fillRect(0, 590, 1280, 130); txt(g, "PAGE " + Math.min(47, 1 + Math.floor(t * 0.52)), 130, 658, 80, "#3a3f52", "left"); g.fillStyle = agree ? "#22b04a" : "#b9bdca"; rrect(g, 740, 604, 410, 102, 30); g.fill(); txt(g, "AGREE", 945, 660, 82, "#fff");
};
const tvCard = (g, f, t) => { g.fillStyle = "#ffcf3a"; g.fillRect(0, 0, 1280, 720); g.fillStyle = "#ffbe1a"; for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(640, 360); const a = i * 0.628 + f * 0.01; g.lineTo(640 + 900 * Math.cos(a), 360 + 900 * Math.sin(a)); g.lineTo(640 + 900 * Math.cos(a + 0.3), 360 + 900 * Math.sin(a + 0.3)); g.fill(); } txt(g, "SAVED CARD", 640, 84, 116, INK); creditCard(g, 640, 420, 760 * (0.8 + 0.2 * ease(t / 6)), -0.03 + 0.02 * Math.sin(f * 0.2)); };
const tvBuy = (g, f, sel) => { g.fillStyle = "#ff7a2a"; g.fillRect(0, 0, 1280, 720); g.fillStyle = "#fff"; rrect(g, 110, 60, 1060, 600, 50); g.fill(); txt(g, "ADD ¥500?", 640, 220, 170, INK); for (const [x, t, c, s] of [[330, "NO", "#b9bdca", 0], [850, "CONFIRM", "#22b04a", 1]]) { if (s && sel) { g.fillStyle = "#14c8e8"; const e = 14 + 6 * Math.sin(f * 0.6); rrect(g, x - 270 - e, 400 - e, 540 + 2 * e, 170 + 2 * e, 50); g.fill(); } g.fillStyle = c; rrect(g, x - (s ? 270 : 150), 400, s ? 540 : 300, 170, 40); g.fill(); txt(g, t, x, 490, 96, "#fff"); } };
const tvPaid = (g, f, t) => { g.fillStyle = "#22b04a"; g.fillRect(0, 0, 1280, 720); g.fillStyle = "#1a9a3e"; for (let i = 0; i < 10; i++) { const a = i * 0.628 + f * 0.015; g.beginPath(); g.moveTo(640, 360); g.lineTo(640 + 900 * Math.cos(a), 360 + 900 * Math.sin(a)); g.lineTo(640 + 900 * Math.cos(a + 0.3), 360 + 900 * Math.sin(a + 0.3)); g.fill(); } const k = 0.7 + 0.3 * ease(t / 5); g.save(); g.translate(640, 360); g.scale(k, k); txt(g, "¥500", 0, -90, 230, "#ffe14a"); txt(g, "PAID", -90, 150, 220, "#fff"); g.strokeStyle = "#fff"; g.lineWidth = 44; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(240, 150); g.lineTo(295, 215); g.lineTo(395, 85); g.stroke(); g.restore(); };
const tvName = (g, f, n) => { g.fillStyle = "#3a5aa8"; g.fillRect(0, 0, 1280, 720); txt(g, "NEW USERNAME", 640, 100, 112, "#fff"); g.fillStyle = "#fff"; rrect(g, 120, 190, 1040, 210, 30); g.fill(); const s = "ROWAWAWAWA¥".slice(0, n); g.font = "bold 132px 'Archivo Black'"; const full = g.measureText("ROWAWAWAWA¥").width, z = 132 * Math.min(1, 960 / full); txt(g, s, 155, 300, z, "#e5322d", "left"); const w = g.measureText(s).width; if (f % 10 < 6) { g.fillStyle = INK; g.fillRect(163 + w, 236, 12, 120); } const K = "QWERTYUIOPASDFGHJKLZ"; for (let i = 0; i < 20; i++) { const x = 122 + (i % 10) * 104, y = 440 + ((i / 10) | 0) * 130, on = s.length && s[s.length - 1] === K[i]; g.fillStyle = on ? "#ffe14a" : "#7f9ad8"; rrect(g, x, y, 95, 114, 18); g.fill(); txt(g, K[i], x + 47, y + 60, 66, on ? INK : "#fff"); } };
const drawTV = (g, f, id) => {
  if (id === "cold" || id === "cold2" || id === "yen" || id === "gone" || id === "sub") return tvPaid(g, f, id === "yen" ? f - 661 : 20);
  if (id === "live") return tvGame(g, { x: 250 + 160 * ease((f - 92) / 12), hp: 1, hop: f >= 92 && f < 104 ? 60 * Math.sin((f - 92) / 12 * Math.PI) : 0, slash: f >= 108, hit: f >= 108 && f < 112 });
  if (id === "play" || id === "left" || id === "bus1") return tvGame(g, { x: 260 + 120 * Math.sin(f * 0.09), hp: 0.8 });
  if (id === "button") return tvGame(g, { x: 220 + 360 * ease((f - 222) / 14), hp: 0.9, hop: f >= 222 && f < 236 ? 80 * Math.sin((f - 222) / 14 * Math.PI) : 0 });
  if (id === "button2") return tvGame(g, { x: 580 + (f >= 258 ? 60 : 0), hp: f >= 258 ? 0.12 : 0.9, slash: f >= 258 && f < 272, hit: f >= 258 && f % 4 < 2 });
  if (id === "crash") { if (f < 317) return tvGame(g, { x: 380, hp: 0.5 }); g.fillStyle = "#10131f"; g.fillRect(0, 0, 1280, 720); for (let i = 0; i < 14; i++) { g.fillStyle = ["#e5322d", "#22c8e8", "#ffe14a", "#8a4fd6"][(i + f) % 4]; g.fillRect((i * 331 + f * 97) % 1280, (i * 173 + f * 41) % 720, 260, 12); } txt(g, "OOPS!", 640, 260, 210, "#fff"); fit(g, "GAME CRASHED", 640, 470, 130, 960, "#ff5a4a"); return; }
  if (id === "swim") return tvHome(g, 0, f);
  if (id === "store") { if (f < 411) return tvHome(g, f < 396 ? 0 : 1, f); return tvShop(g, f); }
  if (id === "terms" || id === "read" || id === "human") return tvTerms(g, f - 418, f >= 486);
  if (id === "card" || id === "bus2") return tvCard(g, f, f - 514);
  if (id === "flip") return f < 643 ? tvBuy(g, f, true) : tvPaid(g, f, f - 643);
  if (id === "name" || id === "name2") return tvName(g, f, PRESS.filter(([p]) => p >= 718 && p <= 799 && f >= p).length);
  if (id === "andfish" || id === "tell") return tvHome(g, 2, f);
  if (id === "sleep" && f < SLEEPF + 3) { if (f < SLEEPF) { g.fillStyle = "#2a2f52"; g.fillRect(0, 0, 1280, 720); g.fillStyle = "#ffe9a0"; g.beginPath(); g.arc(640, 170, 92, 0, 7); g.fill(); g.fillStyle = "#2a2f52"; g.beginPath(); g.arc(686, 146, 80, 0, 7); g.fill(); txt(g, "SLEEP MODE?", 640, 370, 140, "#fff"); g.fillStyle = "#14c8e8"; rrect(g, 420, 480, 440, 160, 40); g.fill(); txt(g, "YES", 640, 565, 116, INK); } else { g.fillStyle = "#0a0a12"; g.fillRect(0, 0, 1280, 720); g.fillStyle = "#fff"; g.fillRect(200 + (f - SLEEPF) * 180, 352, 880 - (f - SLEEPF) * 360, 12); } return; }
  g.fillStyle = "#0a0b16"; g.fillRect(0, 0, 1280, 720); g.fillStyle = "rgba(120,220,240,.12)"; g.beginPath(); g.moveTo(200, 0); g.lineTo(420, 0); g.lineTo(140, 720); g.lineTo(-80, 720); g.fill();
};

// ---------------- light ----------------
const DAY = { bg: "#9fd0e8", sky: "#fff4e0", ground: "#c98a6a", hemi: 1.35, amb: 0.7, ambCol: "#fff0dc", sun: { color: "#fff0cc", i: 0.95, dir: [-0.5, 1.1, 1.1], at: [0.4, 1, 1], size: 6 }, points: [{ color: "#8af0ff", i: 0.8, pos: [0, 1.4, 1.0], dist: 3 }], tint: "#fff9f0" };
const DARK = { ...DAY, bg: "#141a3a", sky: "#5a6ac0", ground: "#2a2450", hemi: 0.55, amb: 0.25, ambCol: "#6a7ad0", sun: { ...DAY.sun, color: "#8aa0ff", i: 0.25 }, points: [{ color: "#7af0ff", i: 2.6, pos: [0.3, 1.4, 1.1], dist: 4 }, { color: "#ffd9a0", i: 0, pos: [2.7, 1.7, 0.8], dist: 3 }], tint: "#c4d0ff" };
const GANG = { ...DAY, sun: { ...DAY.sun, dir: [-0.4, 1, -1.2], at: [0, 1, 3] }, points: [{ color: "#bff6ff", i: 2, pos: [0, 1.8, 1.4], dist: 6 }] };
const STREET = { ...DAY, sun: { ...DAY.sun, dir: [0.5, 1.4, 1], at: [0, 1, 40] }, points: [] };
const OFFICE = { ...DAY, sun: { ...DAY.sun, dir: [0.3, 1.2, 1], at: [0, 1, -39.5], i: 0.8 }, points: [{ color: "#ffe0b0", i: 1.2, pos: [0, 2.5, -38], dist: 6 }] };

// ---------------- camera ----------------
const COLD = { pos: [0.06, 1.56, 3.0], look: [0.06, 1.54, 0.3], fov: 44 };
const BASE = { pos: [0, 1.66, 4.05], look: [0, 1.62, 0.2], fov: 46 };
export const frame = (E, f) => {
  const s = shotAt(f), id = s.id; let cam, light = DAY, dof = { cInf: 0 }, flash = 0;
  const c = (A, B, e) => (cam = mv(f, s, A, B, e));
  if (id === "cold") c(COLD, { pos: [0.06, 1.55, 2.78], look: [0.06, 1.53, 0.3], fov: 44 });
  else if (id === "cold2") c({ pos: [0.12, 1.38, 2.1], look: [0.12, 1.34, 0.3], fov: 44 }, { pos: [0.17, 1.36, 1.82], look: [0.17, 1.32, 0.3], fov: 44 });
  else if (id === "live") c(BASE, { ...BASE, pos: [0, 1.66, 3.75] });
  else if (id === "bus1" || id === "bus2") { const k = id === "bus1" ? 0.1 : 0; c({ pos: [0.1, 1.5, 43.6 + k], look: [0.02, 1.36, 40] }, { pos: [0.0, 1.5, 43.35 + k], look: [0.0, 1.38, 40] }); light = STREET; }
  else if (id === "play") c({ pos: [1.02, 1.6, 4.7], look: [1.0, 1.5, 0.2], fov: 46 }, { pos: [1.02, 1.6, 4.45], look: [1.0, 1.52, 0.2], fov: 46 });
  else if (id === "button") c({ pos: [0.22, 1.6, 3.05], look: [0.22, 1.58, 0.2], fov: 46 }, { pos: [0.3, 1.56, 2.8], look: [0.3, 1.54, 0.2], fov: 46 });
  else if (id === "button2") c({ pos: [0.3, 1.52, 2.7], look: [0.3, 1.5, 0.2], fov: 46 }, { pos: [0.34, 1.5, 2.5], look: [0.34, 1.48, 0.2], fov: 46 });
  else if (id === "left") c({ pos: [2.5, 1.5, 4.1], look: [2.5, 1.25, 0.2], fov: 44 }, { pos: [2.55, 1.5, 3.8], look: [2.58, 1.27, 0.2], fov: 44 });
  else if (id === "crash") c({ pos: [0, 1.9, 3.5], look: [0, 1.9, 0.2], fov: 46 }, { pos: [0, 1.88, 3.15], look: [0, 1.86, 0.2], fov: 46 });
  else if (["swim", "read", "andfish"].includes(id)) { light = GANG; c({ pos: [0.02, 1.4, 0.62], look: [0.02, 1.36, 2.2], fov: 46 }, { pos: [-0.02, 1.4, 0.78], look: [-0.01, 1.37, 2.2], fov: 46 }); dof = { cInf: 9, focus: 1.5 }; }
  else if (id === "store") c({ pos: [0, 1.7, 3.8], look: [0, 1.68, 0.2], fov: 46 }, { pos: [0, 1.76, 3.45], look: [0, 1.76, 0.2], fov: 46 });
  else if (id === "terms") c({ pos: [0, 1.7, 3.45], look: [0, 1.68, 0.2], fov: 46 }, { pos: [0, 1.68, 3.2], look: [0, 1.66, 0.2], fov: 46 });
  else if (id === "human") c({ pos: [0.0, 1.68, 3.6], look: [0.0, 1.66, 0.2], fov: 46 }, { pos: [0.0, 1.66, 3.3], look: [0.0, 1.64, 0.2], fov: 46 });
  else if (id === "card") c({ pos: [0, 1.75, 3.9], look: [0, 1.72, 0.2], fov: 46 }, { pos: [0, 1.74, 3.3], look: [0, 1.72, 0.2], fov: 46 }, ease);
  else if (id === "flip") (f < 604 ? c({ pos: [0, 1.7, 3.7], look: [0, 1.68, 0.2], fov: 46 }, { pos: [0, 1.7, 3.35], look: [0, 1.68, 0.2], fov: 46 }) : f < 641 ? (cam = mv(f, { a: 604, b: 641 }, { pos: [0.0, 1.64, 3.4], look: [0.0, 1.62, 0.2], fov: 46 }, { pos: [0.0, 1.62, 3.26], look: [0.0, 1.6, 0.2], fov: 46 })) : (cam = mv(f, { a: 641, b: 661 }, { pos: [0.1, 1.62, 3.1], look: [0.1, 1.6, 0.2], fov: 46 }, { pos: [0.06, 1.66, 3.3], look: [0.06, 1.64, 0.2], fov: 46 })));
  else if (id === "yen") c({ pos: [0, 1.78, 3.6], look: [0, 1.78, 0.2], fov: 46 }, { pos: [0, 1.9, 3.1], look: [0, 1.9, 0.2], fov: 46 });
  else if (id === "gone") c({ pos: [0, 1.4, 1.75], look: [0, 1.38, 0.3], fov: 44 }, { pos: [0, 1.4, 1.6], look: [0, 1.38, 0.3], fov: 44 });
  else if (id === "name") c({ pos: [0, 1.72, 3.75], look: [0, 1.7, 0.2], fov: 46 }, { pos: [0, 1.78, 3.4], look: [0, 1.78, 0.2], fov: 46 });
  else if (id === "name2") c({ pos: [0.1, 1.74, 3.4], look: [0.0, 1.72, 0.2], fov: 46 }, { pos: [0.0, 1.72, 3.15], look: [0.0, 1.7, 0.2], fov: 46 });
  else if (id === "tell") c({ pos: [0.78, 1.5, 4.0], look: [0.78, 1.36, 0.2], fov: 46 }, { pos: [0.78, 1.5, 3.7], look: [0.78, 1.38, 0.2], fov: 46 });
  else if (id === "agent" || id === "refund") { const k = id === "agent" ? 0 : 1; c({ pos: [0.06 + k * 0.1, 1.45, -36.6], look: [0.04 + k * 0.1, 1.24, -39.4], fov: 44 }, { pos: [0.13 + k * 0.06, 1.44, -36.8 - k * 0.2], look: [0.12 + k * 0.06, 1.24, -39.4], fov: 44 }); light = OFFICE; dof = { cInf: 3, focus: 2.6 }; }
  else if (id === "sleep") { c({ pos: [0, 1.72, 3.7], look: [0, 1.7, 0.2], fov: 46 }, { pos: [0, 1.7, 3.35], look: [0, 1.68, 0.2], fov: 46 }); if (f >= SLEEPF + 2) light = DARK; if (f >= SLEEPF + 4) cam = mv(f, { a: SLEEPF + 4, b: s.b }, { pos: [-0.02, 1.52, 2.75], look: [-0.02, 1.49, 0.2], fov: 46 }, { pos: [-0.02, 1.5, 2.5], look: [-0.02, 1.47, 0.2], fov: 46 }); }
  else if (id === "innocent") { c({ pos: [0.74, 1.5, 4.0], look: [0.74, 1.36, 0.2], fov: 46 }, { pos: [0.72, 1.5, 3.7], look: [0.72, 1.38, 0.2], fov: 46 }); light = DARK; }
  else c({ pos: [0.06, 1.55, 2.86], look: [0.06, 1.53, 0.3], fov: 44 }, COLD);
  if (["bus1", "left", "swim", "bus2", "agent", "sub"].includes(id)) flash = f - s.a < 4 ? 0.35 * (1 - (f - s.a) / 4) : 0;
  const kk = kick(f, KICKS); if (kk) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look], roll: (cam.roll ?? 0) + kk * 0.012 }; cam.pos[1] += kk * 0.014; cam.look[1] += kk * 0.014; }
  return { cam, light, dof, flash, shot: id, grade: { sat: 1.14, vig: 0.2 } };
};

// ---------------- fish choreography ----------------
const KEY = [[77, -0.5, 1.42], [92, 0.46, 1.5], [108, 0.5, 1.17], [130, -0.4, 1.3], [159, -0.5, 1.2], [168, 0.0, 1.5], [186, 0.5, 1.5], [206, -0.35, 1.5], [222, 0.25, 1.47], [236, 0.5, 1.3], [244, 0.0, 1.3], [258, 0.31, 1.22], [279, -0.4, 1.2], [312, -0.1, 1.35], [324, 0, 1.2], [335, -0.4, 1.45], [381, -0.5, 1.2], [392, -0.05, 1.5], [396, 0.42, 1.5], [411, 0.26, 1.24], [418, -0.1, 1.2], [430, 0.02, 1.16], [444, 0.0, 1.18], [477, 0, 1.3], [514, -0.3, 1.22], [545, 0.3, 1.24], [575, -0.45, 1.36], [602, -0.42, 1.4], [634, 0.31, 1.33], [645, 0.2, 1.34], [661, 0.1, 1.32], [712, 0, 1.4]];
for (const [p, b] of PRESS) if (p >= 718) KEY.push([p, BT[b][0] * 0.94, BT[b][1] - 0.03]);
KEY.push([976, 0.1, 1.3], [1013, -0.3, 1.35]); KEY.sort((a, b) => a[0] - b[0]);
const heroAt = (f) => { let i = 0; while (i < KEY.length - 2 && KEY[i + 1][0] <= f) i++; const [a, x0, y0] = KEY[i], [b, x1, y1] = KEY[i + 1], t = smooth((f - a) / (b - a)); return { x: lerp(x0, x1, t), y: Math.max(1.24, lerp(y0, y1, t)) + 0.012 * Math.sin(f * 0.3), dx: x1 - x0, v: Math.hypot(x1 - x0, y1 - y0) / (b - a) }; };
const FR = [["plum", 0.23, 0.42, 1.55, 0.05, 1.1], ["lime", 0.2, 0.5, 1.2, 0.041, 3.2], ["pearl", 0.19, 0.46, 1.33, 0.057, 4.6]];
const friends = (f, expr, z0 = 0.24, skip = []) => FR.forEach(([who, h, A, y, w, p], i) => { if (skip.includes(who)) return; const a = f * w + p, x = 0.6 * Math.sin(a), d = Math.cos(a); fish({ who, expr, x, y: y + 0.03 * Math.sin(f * 0.08 + p), z: z0 + i * 0.03, h, flip: d < 0, phase: f * 0.07 + i * 0.3, blink: blinkAt(f, 50 + i), look: [0.4, -0.2] }); });

// ---------------- overlay pieces ----------------
const pill = (g, text, x, y, bg = "#ffe14a", fg = "#111", size = 58, rot = 0, s = 1) => { if (s <= 0.02) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.font = `bold ${size}px 'Archivo Black'`; const tw = g.measureText(text).width; g.fillStyle = bg[0] === "#" ? up(bg) : bg; g.strokeStyle = "#111"; g.lineWidth = 7; rrect(g, -tw / 2 - 34, -size * 0.85, tw + 68, size * 1.7, 24); g.fill(); g.stroke(); txt(g, text, 0, 4, size, fg); g.restore(); };
const bub = (g, text, x, y, at, f, side = 1) => { const t = f - at; if (t < 0) return; pill(g, text, x, y - t * 1.1, "#ffffff", "#17131f", 50, side * 0.03, ease(t / 5)); };
const liveHud = (g, f, y = 815) => { g.save(); g.translate(0, y - 194); g.fillStyle = f % 24 < 16 ? "#ff2a2a" : "#c01a1a"; rrect(g, 56, 150, 218, 88, 22); g.fill(); g.lineWidth = 6; g.strokeStyle = "#111"; g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.arc(100, 194, 15, 0, 7); g.fill(); txt(g, "LIVE", 190, 198, 54, "#fff"); g.restore(); };
const bam = (g, w, x, y, t, rot, col = "#ffe14a", size = 110) => { if (t < 0 || t > 20) return; const s = t < 3 ? 1.5 - t * 0.16 : 1 + t * 0.004; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.font = `bold ${size}px 'Archivo Black'`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 24; g.lineJoin = "round"; g.strokeStyle = "#1a1030"; g.strokeText(w, 0, 0); g.fillStyle = up(col); g.fillText(w, 0, 0); g.restore(); };
const ovF = new Map();
/** fish drawn on the overlay, with colours lifted to match the 3D cards */
const ovFish = (g, o, x, y, h, rz = 0) => {
  const ph = Math.round((((o.phase % 1) + 1) % 1) * 12) / 12, key = [o.who, o.view, o.expr, ph, o.wear].join("|"); let c = ovF.get(key);
  if (!c) { c = document.createElement("canvas"); c.width = 900; c.height = 640; const q = c.getContext("2d"); drawFish(q, { ...o, phase: ph, look: o.look ?? [0.6, 0] }); const d = q.getImageData(0, 0, 900, 640), a = d.data, L = new Uint8Array(256); for (let i = 0; i < 256; i++) { const v = i / 255; L[i] = Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)); } for (let i = 0; i < a.length; i += 4) { a[i] = L[a[i]]; a[i + 1] = L[a[i + 1]]; a[i + 2] = L[a[i + 2]]; } q.putImageData(d, 0, 0); ovF.set(key, c); }
  g.save(); g.translate(x, y); g.rotate(rz); const w = h * 900 / 640; g.drawImage(c, -w / 2, -h / 2, w, h); g.restore();
};
const waterTint = (g, f) => { g.save();
  // tank edges: water surface + frame on top, weeds at both sides, gravel bed at the bottom
  g.strokeStyle = INK; g.lineJoin = "round"; g.fillStyle = up("#23233a"); g.fillRect(0, 0, 1080, 64); g.fillStyle = "#eaffff"; g.beginPath(); g.moveTo(0, 64); for (let x = 0; x <= 1080; x += 20) g.lineTo(x, 92 + 9 * Math.sin(x * 0.02 + f * 0.12)); g.lineTo(1080, 64); g.fill(); g.lineWidth = 7; g.beginPath(); for (let x = 0; x <= 1080; x += 20) g.lineTo(x, 94 + 9 * Math.sin(x * 0.02 + f * 0.12)); g.stroke();
  for (const [bx, n, d] of [[34, 9, 1], [112, 5, 1], [1052, 8, -1], [976, 4, -1]]) for (let i = 0; i < n; i++) { const x = bx + d * 16 * Math.sin(f * 0.08 + i * 0.6) + (i % 2 ? 14 : -14), y = 1730 - i * 84; g.save(); g.translate(x, y); g.rotate(i % 2 ? 0.35 : -0.35); g.fillStyle = up(n > 6 ? "#3fae5a" : "#5fc96a"); g.lineWidth = 9; g.beginPath(); g.ellipse(0, 0, 32, 62, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
  g.fillStyle = up("#e0b070"); g.beginPath(); g.moveTo(0, 1920); for (let x = 0; x <= 1080; x += 40) g.lineTo(x, 1752 + 14 * Math.sin(x * 0.011)); g.lineTo(1080, 1920); g.fill(); g.lineWidth = 9; g.beginPath(); for (let x = 0; x <= 1080; x += 40) g.lineTo(x, 1752 + 14 * Math.sin(x * 0.011)); g.stroke();
  for (let i = 0; i < 90; i++) { g.fillStyle = up(["#f4d49a", "#c98f54", "#ff9ab0", "#fff1cf"][i % 4]); g.beginPath(); g.ellipse((i * 137) % 1080, 1786 + ((i * 53) % 130), 17, 12, 0, 0, 7); g.fill(); } g.strokeStyle = "#ffffff"; g.lineWidth = 8; for (let i = 0; i < 18; i++) { const y = 1740 - ((f * (5 + (i % 4)) + i * 271) % 1640), x = (i * 197) % 1080 + 18 * Math.sin(f * 0.15 + i); g.beginPath(); g.arc(x, y, 10 + (i % 4) * 6, 0, 7); g.stroke(); } g.restore(); };

// ---------------- place ----------------
export const place = (E, f, st) => {
  const id = st.shot, O = E.overlay, bl = (s) => blinkAt(f, s), sh = shotAt(f), t = f - sh.a;
  const room = !["bus1", "bus2", "agent", "refund"].includes(id), rev = ["swim", "read", "andfish"].includes(id), dark = id === "innocent" || (id === "sleep" && f >= SLEEPF + 2);
  if (room) W.tv.set(f, (g) => drawTV(g, f, id));
  W.tint.visible = rev; W.water.material.color.set(dark ? "#5a86c8" : "#ffffff");
  for (const k in W.btn) { const b = W.btn[k], on = lit(f, k); b.m.map = on ? b.on : b.off; b.p.scale.setScalar(on ? 1.14 : 1); b.p.position.z = on ? 0.16 : 0.15; b.m.color.set(dark ? "#6a8ac8" : "#ffffff"); b.p.visible = !["cold", "cold2", "sub", "gone"].includes(id); }
  W.weeds.forEach((g, i) => (g.rotation.z = 0.1 * Math.sin(f * 0.09 + i)));
  W.bub.forEach((b, i) => { const u = ((f * 0.011 * (1 + (i % 3) * 0.3) + i * 0.137) % 1); b.position.set([-0.62, 0.3, 0.66, -0.2][i % 4] + 0.02 * Math.sin(f * 0.2 + i), 1.04 + u * 0.66, 0.2); });
  W.leaf.rotation.y = id === "left" ? -1.7 * ease(t / 6) : 0;
  const V = (x, y, z) => { E.camera.updateMatrixWorld(); const v = W.V.set(x, y, z).project(E.camera); return [(v.x + 1) * 540, (1 - v.y) * 960]; };
  const P_ = (o) => person({ blink: bl(o.seed), ...o }), ME = (o) => P_({ outfit: "fishMe", seed: 12, h: 1.74, ...o });

  // ---------- fish in the tank ----------
  if (id === "cold" || id === "sub" || id === "cold2") {
    const tap = id === "cold" ? Math.max(0, 1 - Math.abs(f - 12) / 5) : 0, e = id === "cold2" ? (f >= 58 ? "wink" : "grin") : id === "sub" ? "grin" : "evil";
    fish({ who: "boss", expr: e, held: "card", res: 1.5, h: 0.66 + 0.1 * tap, x: 0.02 + 0.05 * tap + 0.015 * Math.sin(f * 0.2), y: 1.37 + 0.05 * tap + 0.02 * Math.sin(f * 0.25), z: 0.46, rz: 0.06 * Math.sin(f * 0.3) - 0.03 * tap, phase: f * 0.09, look: id === "cold" && f < 26 ? [0.7, 0.4] : [0, 0.1], blink: 0 });
    if (id !== "cold2") { const b = (who, x, y, h, fl, i) => fish({ who, view: "front", expr: id === "sub" ? "laugh" : "shock", x, y: y + 0.015 * Math.sin(f * 0.22 + i), z: 0.22, h, phase: f * 0.07 + i * 0.3, look: fl }); b("plum", -0.36, 1.6, 0.24, [0.8, 0.4], 1); b("lime", 0.42, 1.6, 0.22, [-0.8, 0.5], 2); }
  } else if (room && !rev) {
    const H = heroAt(f), fast = id === "name" || id === "name2";
    if (id === "gone") { [["boss", 0, 1.36, 0.36], ["plum", -0.3, 1.56, 0.22], ["lime", 0.3, 1.56, 0.22]].forEach(([who, x, y, h], i) => fish({ who, view: "front", expr: i ? "grin" : "laugh", x, y: y + 0.02 * Math.sin(f * 0.5 + i), z: 0.4 - i * 0.04, h, phase: f * 0.12 + i * 0.2, look: [0, 0] })); }
    else if (id === "human") { friends(f, "neutral"); fish({ who: "boss", view: "front", expr: f < 493 ? "bored" : "smug", wear: "specs", h: 0.56, res: 1.5, x: 0, y: 1.37 + 0.01 * Math.sin(f * 0.3), z: 0.42, phase: f * 0.05, look: f < 486 ? [0, -0.9] : [0, 0.1], rz: f < 493 ? 0 : 0.08 }); }
    else if (id === "tell" || id === "innocent" || (id === "sleep" && f >= SLEEPF + 4)) { [["boss", 0.36, 1.36, 0.3], ["plum", -0.1, 1.5, 0.21], ["lime", 0.7, 1.52, 0.2], ["pearl", -0.4, 1.24, 0.2]].forEach(([who, x, y, h], i) => { if (id === "sleep") x -= i === 0 ? 0.36 : 0.15; fish({ who, view: "front", expr: "whistle", x: x + 0.03 * Math.sin(f * 0.12 + i * 2), y: y + 0.015 * Math.sin(f * 0.2 + i), z: 0.42 - i * 0.03, h, phase: f * 0.05 + i * 0.2, look: [Math.sin(f * 0.13 + i) > 0 ? 0.8 : -0.8, -0.7], tint: dark ? "#b9d4ff" : undefined }); }); }
    else {
      const ex = id === "crash" ? (f < 319 ? "grin" : "shock") : id === "card" ? "shock" : "grin";
      friends(f, id === "crash" && f >= 319 ? "shock" : id === "card" ? "shock" : "neutral", 0.22, fast || id === "yen" ? ["pearl"] : id === "button2" ? ["lime"] : []);
      let rz = Math.max(-0.5, Math.min(0.5, -H.v * 0)), h = 0.36;
      if (id === "flip") { rz = f >= 604 && f < 634 ? -Math.PI * 2 * smooth((f - 604) / 30) : 0; h = 0.36 + 0.14 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - 598) / 46))); H.dx = 1; }
      if (H.v > 0.03 || fast) for (let i = 1; i < 4; i++) { const G = heroAt(f - i * 1.6); fish({ who: "boss", expr: "grin", x: G.x, y: G.y, z: 0.34 - i * 0.01, h, flip: H.dx < -0.02, phase: f * 0.15, opacity: 0.2 - i * 0.05 }); }
      fish({ who: "boss", expr: id === "terms" ? "neutral" : ex, wear: id === "terms" ? "specs" : undefined, x: H.x, y: H.y, z: 0.4, h, flip: H.dx < -0.02, phase: f * (fast ? 0.2 : 0.1), blink: bl(9), look: id === "terms" ? [0.2, -0.9] : [0.5, 0], rz });
    }
  }
  // ---------- fish gang, seen from the TV's side ----------
  if (rev) {
    const R = id === "read", G = [["boss", -0.02, 1.33, 0.48], ["plum", -0.2, 1.68, 0.3], ["lime", 0.2, 1.69, 0.28], ["pearl", 0.19, 1.02, 0.25]];
    G.forEach(([who, x, y, h], i) => {
      let ex = "neutral", look = [0, 0], wear;
      if (id === "swim") { const s2 = f < 360; ex = s2 ? "dazed" : i === 0 ? "evil" : "grin"; look = s2 ? [0, -0.5] : i === 0 ? [0, 0] : [-x * 4, y > 1.3 ? 0.7 : -0.7]; }
      if (R) { ex = "neutral"; wear = i === 0 || i === 1 ? "specs" : undefined; look = [Math.sin(f * 0.8) * 0.7, 0.3]; }
      if (id === "andfish") { ex = "whistle"; look = [f % 20 < 10 ? 0.9 : -0.9, -0.6]; }
      fish({ who, view: "front", expr: ex, wear, res: i ? 1 : 1.6, x: x + 0.012 * Math.sin(f * 0.2 + i * 2), y: y + 0.014 * Math.sin(f * 0.23 + i), z: 2.2 + i * 0.05, h, yaw: Math.PI, phase: f * 0.06 + i * 0.21, look, blink: bl(60 + i) });
    });
  }

  // ---------- people ----------
  if (id === "play") ME({ x: 1.28, z: 0.95, expr: f < 184 ? "grin" : "laugh", pose: f % 14 < 7 ? "hi" : "hi2", look: f < 178 ? -1 : 0, flip: true, headTilt: 3 * Math.sin(f * 0.3) });
  if (id === "left") { ME({ outfit: "fishMeOut", x: 2.72, z: 0.55 - 0.1 * ease(t / 20), expr: "smile_closed", pose: f % 10 < 5 ? "hi" : "hi2", look: -1 }); }
  if (id === "tell") ME({ x: 1.16, z: 0.95, expr: "nervous", pose: "ear", held: "phone", glow: true, look: f % 22 < 11 ? -1 : 0, shake: f * 0.6, headTilt: 3 * Math.sin(f * 0.4) });
  if (id === "innocent") ME({ outfit: "fishMeOut", x: lerp(1.6, 1.15, ease(t / 10)), z: 0.95, expr: "stern", pose: "hang", look: -1, tint: "#d8e0ff" });
  if (id === "bus1" || id === "bus2") {
    const b = id === "bus2", e = b ? "shock" : "laugh", j = b ? f * 0.8 : f * 0.4;
    P_({ outfit: "busA", seed: 31, x: -0.45, z: 40.15, h: 1.76, expr: e, pose: b ? "phoneHigh" : "phone", held: "phone", glow: true, shake: j, look: b ? 0 : 1 }); P_({ outfit: "busB", seed: 32, x: 0.04, z: 40.0, h: 1.68, expr: b ? "shock" : "grin", pose: "phone", held: "phone", glow: true, shake: j + 2 }); P_({ outfit: "busC", seed: 33, x: 0.5, z: 40.15, h: 1.72, expr: e, pose: b ? "cheeks" : "phone", held: b ? undefined : "phone", glow: true, shake: j + 4, look: b ? -1 : 0 });
  }
  if (id === "agent" || id === "refund") {
    const r = id === "refund", k = r ? f * 0.7 : 0;
    P_({ outfit: "agentB", seed: 42, x: -0.62, z: -42, h: 1.72, mode: "sit", seat: SEAT.chair, expr: r ? "laugh" : "neutral", shake: k, look: 1 }); if (r) P_({ outfit: "agentC", seed: 43, x: 0.8, z: -42, h: 1.76, mode: "sit", seat: SEAT.chair, expr: r ? "laugh" : "neutral", shake: k + 1, look: -1 });
    P_({ outfit: "agentF", seed: 41, x: -0.16, z: -39.5, h: 1.8, mode: "sit", seat: 0.62, legs: false, expr: r ? "laugh" : f < 852 ? "neutral" : "dazed", pose: r ? "shrug" : "hang", blink: !r && f >= 852 && f < 862 ? (f % 5 < 2 ? 1 : 0) : bl(41), headTilt: r ? 4 * Math.sin(f * 0.5) : f >= 852 ? 6 : 0 });
    W.mon.set(r ? "r" + Math.min(8, t) : "a", (g, w, h) => { g.fillStyle = r ? "#22b04a" : "#dfe8f5"; g.fillRect(0, 0, w, h); if (r) { txt(g, "REFUND", w / 2, 140, 130, "#fff"); txt(g, "¥500", w / 2, 290, 150, "#ffe14a"); } else { txt(g, "CALLER", w / 2, 100, 90, "#3a3f52"); fit(g, "ROWAWAWAWA¥", w / 2, 230, 130, 590, "#e5322d"); txt(g, "ON LINE 1", w / 2, 345, 76, "#2f5ac8"); } });
  }

  // ---------- overlays ----------
  if (rev) waterTint(O, f);
  if (id === "cold" || id === "cold2") pill(O, "TRUE STORY", id === "cold" ? 330 : 540, id === "cold" ? 712 : 250, "#e5322d", "#fff", 62, -0.03, id === "cold" ? 1 + 0.05 * Math.sin(f * 0.4) : 1);
  if (id === "cold") bam(O, "BEEP!", 815, 712, f + 3, 0.06, "#4fe07a", 104);
  if (id === "cold" && f >= 21) bam(O, "BEEP!", 820, 720, f - 22, -0.08, "#ffe14a", 110);
  if (id === "live" || id === "bus1") { if (id === "live") liveHud(O, f); }
  if (id === "live") pill(O, "JAN 2023", 830, 815, "#ffe14a", "#111", 56, 0.02, 1);
  if (id === "bus1" || id === "bus2") {
    // what is on their phones: the live stream
    const b = id === "bus2", k = ease((t + 2) / 6); O.save(); O.translate(540, 400); O.scale(k, k); O.rotate(0.02 * Math.sin(f * 0.2)); O.fillStyle = "#17131f"; rrect(O, -330, -215, 660, 430, 48); O.fill(); O.beginPath(); O.roundRect(-300, -187, 600, 374, 28); O.clip();
    if (b) { O.fillStyle = up("#ffcf3a"); O.fillRect(-300, -187, 600, 374); creditCard(O, 70, 10, 400, 0.04 * Math.sin(f * 0.4)); ovFish(O, { who: "boss", expr: "shock", phase: f * 0.1 }, -190, 100, 190); } else { O.fillStyle = up("#33c2d2"); O.fillRect(-300, -187, 600, 374); O.fillStyle = up("#e0b070"); O.fillRect(-300, 140, 600, 60); ovFish(O, { who: "plum", expr: "neutral", phase: f * 0.09 }, 190 - t * 3, -70, 130); ovFish(O, { who: "boss", expr: "grin", phase: f * 0.1 }, -100 + t * 4, 20, 260, 0.08 * Math.sin(f * 0.3)); }
    O.restore(); O.save(); O.translate(540, 400); O.scale(k, k); O.translate(-410, -355); liveHud(O, f, 204); O.restore();
    const L = b ? ["STOP THE FISH!!", "WHERE'S THE OWNER?!"] : ["GO, FISH, GO!", "IT'S WINNING?!"], h2 = b ? 559 : 137; if (f < h2) bub(O, L[0], 360, 740, sh.a + 5, f); else bub(O, L[1], 690, 740, h2, f, -1);
  }
  if (id === "play") pill(O, "6 GAMES BEATEN!", 650, 290 + 4 * Math.sin(f * 0.3), "#ffe14a", "#111", 66, -0.03, ease((f - 172) / 6));
  for (const [p, k] of PRESS) if (room && !rev && f >= p && f < p + 12 && !["name2", "crash"].includes(id) && sh.a <= p) { const [x, y] = V(BT[k][0], BT[k][1], 0.16), [, y2] = V(0, 1.87, 0.1), u = ease((f - p) / 9); O.save(); O.globalAlpha = 1 - Math.max(0, (f - p - 8) / 4); O.strokeStyle = "#ffe14a"; O.lineWidth = 14; O.lineCap = "round"; for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3, r0 = 120 + u * 50; O.beginPath(); O.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 0.75); O.lineTo(x + Math.cos(a) * (r0 + 44), y + Math.sin(a) * (r0 + 44) * 0.75); O.stroke(); } O.restore(); }
  if (id === "button" && f >= 222) bam(O, "WALK!", 480, 250, f - 222, -0.06, "#4fe07a", 120);
  if (id === "button2" && f >= 258) bam(O, "ATTACK!", 400, 560, f - 258, 0.04, "#ff5a4a", 104);
  if (id === "left") pill(O, "“BE GOOD!”", 420, 420, "#ffffff", "#111", 66, -0.04, ease((t - 3) / 5));
  if (id === "crash") bam(O, "UH OH…", 540, 930, f - 322, -0.05, "#ffffff", 110);
  if (id === "read") pill(O, "READING… PAGE " + (17 + t), 540, 168, "#ffffff", "#111", 54, -0.02, 1);
  if (id === "card" || id === "bus2") { if (id === "card") liveHud(O, f, 850); };
  if (id === "card") { if (f < 533) bub(O, "IS THAT HIS CARD?!", 650, 852, 520, f); else bub(O, "FISH, NO!!", 640, 852, 533, f, -1); }
  if (id === "flip") { if (f >= 604 && f < 634) { O.save(); const [x, y] = V(heroAt(f).x, heroAt(f).y, 0.4); O.strokeStyle = "#ffffff"; O.lineWidth = 16; O.lineCap = "round"; const a = -Math.PI * 2 * smooth((f - 604) / 30); for (const q of [0, 2.1, 4.2]) { O.beginPath(); O.arc(x, y, 260, a + q, a + q + 1.1); O.stroke(); } O.restore(); } bam(O, "OOPS!", 540, 890, f - 643, -0.05, "#4fe07a", 120); }
  if (id === "yen" || id === "gone") { O.save(); for (let i = 0; i < 12; i++) { const a = f - 661 - i * 1.4; if (a < 0) continue; const x = i % 2 ? 30 + (i * 37) % 60 : 990 + (i * 37) % 60, y = -80 + a * 34 + (i % 3) * 40; if (y > 2000) continue; O.save(); O.translate(x, y); O.scale(Math.abs(Math.cos(a * 0.25 + i)) * 0.85 + 0.15, 1); O.fillStyle = up("#f2b21e"); O.strokeStyle = "#17131f"; O.lineWidth = 9; O.beginPath(); O.arc(0, 0, 52, 0, 7); O.fill(); O.stroke(); txt(O, "¥", 0, 4, 64, "#6a3a08"); O.restore(); } O.restore(); }
  if (id === "name2" && f >= 799) bam(O, "WHAT?!", 540, 930, f - 799, 0.05, "#ffe14a", 120);
  if (id === "agent") { const [mx, my] = V(0.36, 1.2, -39.1); O.fillStyle = "#fff"; O.strokeStyle = "#111"; O.lineWidth = 8; O.beginPath(); O.moveTo(690, 600); O.lineTo(mx, my - 30); O.lineTo(800, 600); O.closePath(); O.fill(); O.stroke(); pill(O, "“MY FISH DID IT.”", 540, 575, "#ffffff", "#111", 74, -0.03, ease(t / 5)); if (f >= 852) pill(O, "…", 600, 775, "#ffffff", "#111", 90, -0.04, ease((f - 852) / 4)); }
  if (id === "tell") pill(O, "“HELLO, SUPPORT?”", 655, 800, "#ffffff", "#111", 64, -0.03, ease((t - 2) / 5));
  if (id === "innocent") pill(O, "“…REALLY?”", 700, 560, "#ffffff", "#111", 74, -0.03, ease((t - 8) / 5));
  if (id === "andfish" || id === "innocent" || (id === "sleep" && f >= SLEEPF + 6)) { O.save(); for (let i = 0; i < 3; i++) { const u = ((f * 0.03 + i * 0.33) % 1); if (id === "innocent" && t > 8) break; const bx = id === "innocent" ? 170 : id === "andfish" ? 450 : 560; O.globalAlpha = Math.sin(u * Math.PI); O.save(); O.translate(bx + i * (id === "andfish" ? 70 : 110) + 20 * Math.sin(f * 0.2 + i), (id === "andfish" ? 480 : 760) - u * 190); O.rotate(0.15 * Math.sin(f * 0.2 + i)); O.font = "bold 120px sans-serif"; O.lineWidth = 16; O.strokeStyle = "#17131f"; O.strokeText(i % 2 ? "♪" : "♫", 0, 0); O.fillStyle = "#fff"; O.fillText(i % 2 ? "♪" : "♫", 0, 0); O.restore(); } O.restore(); }
  if (id === "sleep") bam(O, "CLICK.", 540, 930, f - SLEEPF, -0.04, "#ffffff", 120);
  const cap = captionsAt(PH, f / 30), subOn = f >= SUBF;
  if (cap) drawCaption(O, cap, subOn ? 1505 : 1640);
  if (subOn) {
    subscribeBar(O, f - SUBF, CLICK - SUBF, 1655, false);
    // a fish swims in and bumps the button
    const a = ease((f - SUBF - 6) / (CLICK - SUBF - 6)), b = ease((f - CLICK - 3) / 14), hit = Math.max(0, 1 - Math.abs(f - CLICK) / 4);
    ovFish(O, { who: "plum", expr: f < CLICK ? "evil" : "wink", phase: f * 0.12 }, lerp(lerp(-260, 480, a), 560, b) + hit * 20, lerp(1840 - 30 * Math.sin(a * 3.14), 1812, b) - hit * 95, 230, lerp(-0.5, -0.05, b));
  }
};
