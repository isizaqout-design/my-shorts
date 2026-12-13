// "My Smartwatch Tracked a Night Walk at 3:47 AM… I Was Asleep" — original first-person suspense short.
// Voice 2 (Kokoro am_michael x1.12). 30 fps. Picture timed to phrases.js.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt } from "../../people.js";
import { tex } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";
import PH1 from "./phrases_v1.js";

export const TOTAL = Math.ceil(PH.duration * 30);
// v2 voice: picture is authored on the v1 timeline; map new frames -> v1 frames through matching phrases
const GROUPS = [[[0], [0]], [[1], [1]], [[2], [2]], [[3, 4], [3]], [[5], [4]], [[6], [5]], [[7, 8], [6]], [[9], [7]], [[10], [8]], [[11], [9]], [[12], [10]], [[13], [11]], [[14], [12]], [[15], [13]], [[16], [14]], [[17], [15]], [[18], [16]], [[19], [17]], [[20], [18]], [[21], [19, 20]], [[22], [21]]];
const ANCH = [[0, 0]];
for (const [o, n] of GROUPS) { ANCH.push([PH1.phrases[o[0]].start * 30, PH.phrases[n[0]].start * 30]); ANCH.push([PH1.phrases[o[o.length - 1]].end * 30, PH.phrases[n[n.length - 1]].end * 30]); }
ANCH.push([PH1.duration * 30, PH.duration * 30]);
const toOld = (fn) => { for (let i = 1; i < ANCH.length; i++) { const [o0, n0] = ANCH[i - 1], [o1, n1] = ANCH[i]; if (fn <= n1) return o0 + (o1 - o0) * ((fn - n0) / Math.max(1e-6, n1 - n0)); } return ANCH[ANCH.length - 1][0] + (fn - ANCH[ANCH.length - 1][1]); };
const SH = [
  { id: "watch", a: 0, b: 188 },
  { id: "asleep", a: 188, b: 268 },
  { id: "map", a: 268, b: 482 },
  { id: "week", a: 482, b: 530 },
  { id: "hall", a: 530, b: 618 },
  { id: "meHall", a: 618, b: 660 },
  { id: "wife", a: 660, b: 722 },
  { id: "setup", a: 722, b: 774 },
  { id: "rec", a: 774, b: 820 },
  { id: "ir1", a: 820, b: 924 },
  { id: "ir2", a: 924, b: 990 },
  { id: "ir3", a: 990, b: 1056 },
  { id: "morning", a: 1056, b: 1158 },
  { id: "key", a: 1158, b: 1212 },
  { id: "sub", a: 1212, b: 1284 },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const SIT = 857, OPEN = 884, SMILE = 997, REACH = 1022, OFF = 1040, KEY = 1112, PALE = 534, PULL = 668;
const KICKS = [SIT, SMILE - 1, 1164, 1187];
const HX = 40; // hallway origin (bedroom at origin)

let W = {};
const L3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lerp = (a, b, t) => a + (b - a) * t;
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const Hr = (x, y, z) => [x + HX, y, z];

// key positions
const WATCH = [-0.15, 0.771, -0.42];
const MAPA = 0.5, MAP0 = [-0.3, 0.71 + 0.155 * Math.cos(MAPA), -0.95];
const MAP_C = [MAP0[0], MAP0[1] - 0.0775 * Math.cos(MAPA), MAP0[2] + 0.0775 * Math.sin(MAPA)], MAP_N = [0, Math.sin(MAPA), Math.cos(MAPA)];
const mapAt = (d) => [MAP_C[0], MAP_C[1] + MAP_N[1] * d, MAP_C[2] + MAP_N[2] * d];
const IRCAM = [1.4, 1.62, 0.95];

export const build = (E) => {
  const { THREE } = E;
  // ================= BEDROOM (origin) =================
  const br = S.room({ x: 0, z: 0, w: 4.2, d: 4.2, h: 2.6, floor: P.planks("#7a5a44", 3, 3), wall: P.wallpaper("#d9b45a", "#cfa94e", 3, 1.5), ceil: P.plaster("#efe6d2", 2, 2), walls: ["n", "e", "w", "s"] });
  W.winNight = S.window_(br, 1.15, 0.95, -2.09, 0, 1.0, 1.25, true); W.winDay = S.window_(br, 1.15, 0.95, -2.08, 0, 1.0, 1.25, false);
  S.curtains(br, 1.15, 0.75, -2.1, 0, 1.4, 1.65, "#3f6f8f");
  const sheet = P.fabric("#2f5f7a", "#ffffff", "check", 3, 3);
  S.bed(br, -0.6, -0.8, 0, sheet, "#5a3b2a"); W.blanket = S.blanket(br, -0.6, 0.55, -0.15, 0, sheet, 1.46, 1.55, 0.16);
  S.nightstand(br, 0.55, -1.6, 0, "#5a3b2a"); S.lamp(br, 0.68, 0.55, -1.72, false, "#e8e1cf");
  W.clock = S.clock(br, 0.45, 0.55, -1.55, -0.25);
  S.posterOn(br, -1.95 - 0.04, 1.55, 0.2, Math.PI / 2, "mountain", 4, 0.55);
  S.posterOn(br, 0.15, 1.75, -2.04, 0, "planet", 5, 0.4);
  S.shelf(br, -2.0 + 0.12, 1.85, -1.0, Math.PI / 2, 0.9, 10, 7);
  S.rug(br, -0.3, 0.9, 2.2, 1.3, "#5a4a8a"); S.plant(br, 1.75, 0, -1.7, 1.2, "#4a7bd0");
  S.door(br, -1.2, 2.09, Math.PI, 0, "#e8e1cf", "#0c0e18");
  // laundry chair with a hoodie, sneakers
  const ch = S.chair(br, -1.6, 1.3, 0.6, "#e2a03a"); S.rbox(br, 0.4, 0.12, 0.36, E.mat("#d63a2f"), -1.6, 0.52, 1.3, 0, 0.6, 0.1, 0.05);
  
  // dresser facing the bed (phone propped on it)
  const dr = E.group(1.5, 0, 1.05, br); dr.rotation.y = -2.3;
  E.box(0.95, 0.82, 0.45, E.mat(P.wood("#a8744a")), 0, 0, 0, 0, dr);
  for (let i = 0; i < 3; i++) { E.box(0.88, 0.22, 0.02, E.mat("#b9814f"), 0, 0.06 + i * 0.25, 0.23, 0, dr); E.box(0.14, 0.03, 0.03, E.mat("#e9e4d8"), 0, 0.16 + i * 0.25, 0.25, 0, dr); }
  S.mug(dr, -0.32, 0.82, 0.0, "#4a7bd0"); S.plant(dr, 0.34, 0.82, -0.05, 0.7, "#c8693e");
  W.recPhone = S.phone(dr, 0.0, 1.5 + 0.155, 0.04); W.recPhone.group.rotation.x = -0.2;
  E.cyl(0.012, 0.012, 0.66, E.mat("#2b2b33"), 0, 0.84, 0.0, 8, dr); E.cyl(0.09, 0.1, 0.03, E.mat("#2b2b33"), 0, 0.82, 0.0, 16, dr); E.box(0.09, 0.03, 0.05, E.mat("#2b2b33"), 0, 1.49, 0.01, 0, dr); // tripod
  // smartwatch on the blanket
  // my arm out of the covers, watch on the wrist
  const SHO = new THREE.Vector3(-0.42, 0.69, 0.05), WC = new THREE.Vector3(WATCH[0], 0.745, WATCH[2]), AX = WC.clone().sub(SHO).normalize();
  W.arm = [];
  const limb = (A, B, r, col) => { const L = A.distanceTo(B), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 16), E.mat(col)); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); m.castShadow = m.receiveShadow = true; br.add(m); W.arm.push(m); return m; };
  limb(SHO, WC.clone().addScaledVector(AX, -0.06), 0.045, "#4f9a5a");
  limb(WC.clone().addScaledVector(AX, -0.08), WC.clone().addScaledVector(AX, 0.05), 0.026, "#f0c090");
  const hand = E.sphere(0.04, E.mat("#f0c090"), WC.x + AX.x * 0.09, 0.738, WC.z + AX.z * 0.09, 1.0, 0.4, 1.2, br); hand.rotation.y = Math.atan2(AX.x, AX.z); W.arm.push(hand);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.029, 0.007, 10, 24), E.mat("#2f3a44")); band.position.copy(WC); band.rotation.y = Math.atan2(AX.x, AX.z); br.add(band); W.arm.push(band);
  const wg = E.group(WATCH[0], WATCH[1], WATCH[2], br); W.arm.push(wg); wg.rotation.y = Math.atan2(AX.x, AX.z) + Math.PI;
  S.rbox(wg, 0.046, 0.012, 0.054, E.mat("#14161a"), 0, 0.004, 0, 0, 0, 0, 0.008);
  W.watch = E.dynTex(400, 480);
  const ws = E.plane(0.039, 0.047, new THREE.MeshBasicMaterial({ map: W.watch.tex, toneMapped: false }), 0, 0.0105, 0, 0, -Math.PI / 2, wg); ws.userData.noink = true;
  // phone on the bed for the map (leaning on the pillow)
  W.mapPhone = S.phone(br, MAP0[0], MAP0[1], MAP0[2]); W.mapPhone.group.rotation.set(-MAPA, 0, 0);

  // ================= HALLWAY (x = HX): runs along z, walls at x = ±1.2 =================
  const hw = E.group(HX, 0, 0);
  E.box(2.4, 0.1, 13, E.mat(P.carpet("#2f6f6a", 2, 8)), 0, -0.1, 0, 0, hw).castShadow = false;
  E.box(2.4, 0.1, 13, E.mat(P.plaster("#eef0ec", 2, 8)), 0, 2.6, 0, 0, hw).castShadow = false;
  const wallM = E.mat(P.wallpaper("#b9c4c9", "#aab6bc", 8, 1.5));
  for (const sx of [-1, 1]) { E.box(0.12, 2.6, 13, wallM, sx * 1.26, 0, 0, 0, hw).castShadow = false; E.box(0.04, 0.12, 13, E.mat("#f3efe6"), sx * 1.19, 0, 0, 0, hw); E.box(0.03, 0.05, 13, E.mat("#5a3b2a"), sx * 1.19, 0.95, 0, 0, hw); }
  E.box(2.4, 2.6, 0.12, wallM, 0, 0, -6.5, 0, hw); E.box(2.4, 2.6, 0.12, wallM, 0, 0, 6.5, 0, hw);
  S.window_(hw, 0, 0.9, -6.43, 0, 1.0, 1.3, false);
  W.myDoor = S.door(hw, -1.2, 2.0, Math.PI / 2, 0, "#c75d4e", "#07080d"); S.plaque(W.myDoor, "6A");
  S.plaque(S.door(hw, 1.2, 2.0, -Math.PI / 2, 0, "#5a6a8c"), "6B");
  W.cView = tex("sixcView", 512, 1024, (g, r, w, h) => {
    g.fillStyle = "#e6a8a0"; g.fillRect(0, 0, w, h); g.fillStyle = "#dc9c94"; for (let x = 0; x < w; x += 48) g.fillRect(x, 0, 18, h * 0.62);
    g.fillStyle = "#8a5a35"; g.fillRect(0, h * 0.62, w, h * 0.38); g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 4; for (let y = h * 0.62; y < h; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = "#cfe2f5"; g.fillRect(60, 170, 170, 210); g.strokeStyle = "#f4f1ea"; g.lineWidth = 12; g.strokeRect(60, 170, 170, 210);
    g.fillStyle = "#4a7bd0"; g.fillRect(250, 520, 230, 120); g.fillRect(250, 470, 40, 170); g.strokeStyle = "#0a090c"; g.lineWidth = 5; g.strokeRect(250, 520, 230, 120);
    g.fillStyle = "#f2c14e"; g.beginPath(); g.arc(380, 300, 40, 0, 7); g.fill(); g.stroke();
  });
  W.cDoor = S.door(hw, 1.2, -2.6, -Math.PI / 2, 0, "#3e8c6a", "#ffcf8a"); const tp = S.plaque(W.cDoor, "6C"); tp.position.set(0, 2.32, 0.09); tp.scale.set(1.6, 1.6, 1);
  W.cDark = W.cDoor.children[0];
  W.eDoor = S.door(hw, -1.2, -4.3, Math.PI / 2, 0, "#8c5a3e", "#2a1d14"); S.plaque(W.eDoor, "6D");
  E.plane(0.7, 0.45, E.mat(P.doormat("")), 0.75, 0.006, -2.6, -Math.PI / 2, -Math.PI / 2, hw);
  S.plant(hw, 1.0, 0, -5.9, 1.3); S.plant(hw, -1.0, 0, 5.9, 1.2, "#e2a03a");
  S.posterOn(hw, -1.19, 1.4, -0.4, Math.PI / 2, "wave", 8, 0.5); S.posterOn(hw, 1.19, 1.4, 0.2, -Math.PI / 2, "mountain", 9, 0.45);
  E.box(0.12, 0.08, 0.28, E.mat("#d63a2f"), 1.0, 0, -2.0); E.box(0.09, 0.06, 0.2, E.mat("#f2c14e"), 0.88, 0, -1.95); // kid's shoes
  E.cyl(0.18, 0.14, 0.4, E.mat("#4a7bd0"), -0.95, 0, -0.9); // laundry basket
  for (const z of [-4.5, -1.5, 1.5, 4.5]) E.box(0.5, 0.05, 0.5, E.mat("#fff4d8", { emissive: "#fff1c8", ei: 1 }), 0, 2.55, z, 0, hw);
};

// ---------------- screens ----------------
const RR = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const drawWatch = (g, w, h, f) => {
  g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
  const n = f >= 100, k = ease((f - 100) / 8);
  g.textAlign = "center"; g.textBaseline = "middle";
  if (!n || k < 1) { g.save(); g.globalAlpha = 1 - k; g.fillStyle = "#fff"; g.font = "700 150px 'Fira Sans'"; g.fillText("3:47", w / 2, 210); g.font = "700 56px 'Fira Sans'"; g.fillStyle = "#9ad7ff"; g.fillText("AM", w / 2, 330); g.restore(); }
  if (n) {
    g.save(); g.translate(0, (1 - k) * 200); g.globalAlpha = k;
    g.fillStyle = "#3ccf6a"; g.font = "700 62px 'Fira Sans'"; g.fillText("Great night", w / 2, 70); g.fillText("walk!", w / 2, 140);
    const p = f >= 140 ? ease((f - 140) / 14) : 0;
    g.lineWidth = 22; g.strokeStyle = "#1d3a24"; g.beginPath(); g.arc(w / 2, 320, 120, 0, 7); g.stroke();
    g.strokeStyle = "#3ccf6a"; g.lineCap = "round"; g.beginPath(); g.arc(w / 2, 320, 120, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * Math.max(0.02, p * 0.92)); g.stroke();
    g.fillStyle = "#fff"; g.font = "700 76px 'Fira Sans'"; g.fillText(f >= 140 ? String(Math.round(300 * p)) : "···", w / 2, 305);
    g.font = "600 40px 'Fira Sans'"; g.fillStyle = "#cfd6cf"; g.fillText("steps", w / 2, 370);
    g.restore();
  }
};
const header = (g, t1, t2) => {
  g.fillStyle = "#0f7a63"; g.fillRect(0, 0, 540, 190);
  g.fillStyle = "#e8f5f0"; g.font = "600 26px 'Fira Sans'"; g.textAlign = "left"; g.fillText("8:02", 30, 44); g.textAlign = "right"; g.fillText("▮▮▮  64%", 510, 44);
  g.textAlign = "left"; g.fillStyle = "#fff"; g.font = "700 50px 'Fira Sans'"; g.fillText(t1, 30, 112); g.font = "600 34px 'Fira Sans'"; g.fillStyle = "#c9f0e2"; g.fillText(t2, 30, 162);
};
const drawMap = (g, w, h, f) => {
  const sc = w / 540; g.save(); g.scale(sc, sc);
  g.fillStyle = "#f1f4f2"; g.fillRect(0, 0, 540, 1160);
  header(g, "Night walk", "Today · ended 3:47 AM");
  g.fillStyle = "#101318"; g.textAlign = "left"; g.font = "700 52px 'Fira Sans'"; g.fillText("300 steps", 30, 262); g.textAlign = "right"; g.fillStyle = "#3a4250"; g.font = "600 40px 'Fira Sans'"; g.fillText("14 min", 510, 262);
  // floor plan
  g.fillStyle = "#d6dcd9"; g.fillRect(212, 300, 116, 720);
  const flat = (x, y, lab, me) => { g.fillStyle = me ? "#ffe9a8" : "#ffffff"; g.fillRect(x, y, 182, 300); g.strokeStyle = "#7a8796"; g.lineWidth = 5; g.strokeRect(x, y, 182, 300); g.fillStyle = "#2a3240"; g.font = "700 48px 'Fira Sans'"; g.textAlign = "center"; g.fillText(lab, x + 91, y + 70); if (me) { g.font = "700 32px 'Fira Sans'"; g.fillText("YOU", x + 91, y + 112); } };
  flat(25, 320, "6A", 1); flat(25, 680, "6D", 0); flat(333, 320, "6B", 0); flat(333, 680, "6C", 0);
  // bed icon in 6A
  g.fillStyle = "#3f8f8a"; RR(g, 60, 520, 80, 70, 10); g.fill(); g.fillStyle = "#fff"; RR(g, 66, 526, 68, 18, 6); g.fill();
  const path = [[100, 560], [175, 560], [270, 560], [270, 830], [365, 830]];
  const seg = (t) => { const L = path.length - 1, u = Math.min(L - 1e-6, Math.max(0, t * L)), i = Math.floor(u), q = u - i; return [lerp(path[i][0], path[i + 1][0], q), lerp(path[i][1], path[i + 1][1], q)]; };
  const out = smooth((f - 312) / 80), back = smooth((f - 416) / 24);
  g.lineCap = "round"; g.lineJoin = "round";
  if (out > 0) { g.strokeStyle = "#0f9a78"; g.lineWidth = 12; g.beginPath(); g.moveTo(...path[0]); for (let s = 0; s <= 1.0001; s += 0.02) { if (s > out) break; g.lineTo(...seg(s)); } g.lineTo(...seg(out)); g.stroke(); }
  if (back > 0) { g.strokeStyle = "#e5322d"; g.lineWidth = 8; g.setLineDash([14, 14]); g.beginPath(); g.moveTo(...seg(1)); for (let s = 1; s >= 0; s -= 0.02) { if (1 - s > back) break; g.lineTo(...seg(s).map((v) => v - 14)); } g.stroke(); g.setLineDash([]); }
  // walker dot
  if (out > 0) {
    const pos = back > 0 ? seg(1 - back) : seg(out), pul = 1 + 0.25 * Math.sin(f * 0.4);
    g.fillStyle = "rgba(15,154,120,.25)"; g.beginPath(); g.arc(pos[0], pos[1], 30 * pul, 0, 7); g.fill();
    g.fillStyle = "#0f9a78"; g.beginPath(); g.arc(pos[0], pos[1], 18, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 5; g.stroke();
  }
  // 10 min pin at 6C
  if (f >= 403) {
    const k = ease((f - 403) / 8);
    g.save(); g.translate(424, 930); g.scale(k, k);
    g.fillStyle = "#e5322d"; RR(g, -88, -40, 176, 84, 22); g.fill(); g.beginPath(); g.moveTo(-60, -38); g.lineTo(-30, -38); g.lineTo(-58, -66); g.fill();
    g.fillStyle = "#fff"; g.font = "700 46px 'Fira Sans'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("10 min", 0, 3); g.textBaseline = "alphabetic";
    g.restore();
  }
  g.restore();
};
const drawWeek = (g, w, h, f) => {
  const sc = w / 540; g.save(); g.scale(sc, sc);
  g.fillStyle = "#f1f4f2"; g.fillRect(0, 0, 540, 1160);
  header(g, "Night walks", "This week");
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], st = ["306", "309", "311", "304", "310", "308", "300"];
  days.forEach((d, i) => {
    const k = ease((f - 486 - i * 3) / 7), y = 215 + i * 112;
    g.save(); g.globalAlpha = k; g.translate((1 - k) * 60, 0);
    g.fillStyle = "#ffffff"; RR(g, 20, y, 500, 96, 18); g.fill();
    g.fillStyle = "#101318"; g.font = "700 40px 'Fira Sans'"; g.textAlign = "left"; g.fillText(d, 42, y + 62);
    g.fillStyle = "#e5322d"; g.fillText("3:47 AM", 140, y + 62);
    g.fillStyle = "#3a4250"; g.textAlign = "right"; g.font = "600 40px 'Fira Sans'"; g.fillText(st[i], 498, y + 62);
    g.restore();
  });
  g.restore();
};
const drawRec = (g, w, h, f) => {
  const sc = w / 540; g.save(); g.scale(sc, sc);
  g.fillStyle = "#0d0f12"; g.fillRect(0, 0, 540, 1160);
  // night-mode preview of the bed
  g.fillStyle = "#26302a"; g.fillRect(20, 230, 500, 640);
  g.lineJoin = "round"; g.strokeStyle = "#0a0d0b"; g.lineWidth = 6;
  g.fillStyle = "#3f4f44"; g.fillRect(330, 420, 170, 230); g.strokeRect(330, 420, 170, 230); // headboard
  g.fillStyle = "#6f8a76"; g.beginPath(); g.moveTo(40, 640); g.lineTo(500, 560); g.lineTo(510, 700); g.lineTo(60, 800); g.closePath(); g.fill(); g.stroke(); // bed
  g.fillStyle = "#c9dccd"; g.beginPath(); g.ellipse(420, 585, 62, 28, -0.15, 0, 7); g.fill(); g.stroke(); // pillow
  g.fillStyle = "#e6f2e8"; g.beginPath(); g.arc(380, 590, 44, 0, 7); g.fill(); g.stroke(); // my head
  g.fillStyle = "#9fb4a4"; g.beginPath(); g.arc(380, 578, 44, Math.PI * 1.05, Math.PI * 1.95); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(360, 600); g.lineTo(376, 600); g.moveTo(388, 600); g.lineTo(404, 600); g.stroke(); // closed eyes
  g.fillStyle = "#4f6656"; g.beginPath(); g.moveTo(60, 660); g.quadraticCurveTo(200, 600, 340, 610); g.lineTo(350, 680); g.lineTo(70, 760); g.closePath(); g.fill(); g.stroke(); // blanket
  g.fillStyle = f % 30 < 18 ? "#ff3b30" : "#7a1d18"; g.beginPath(); g.arc(60, 140, 22, 0, 7); g.fill();
  g.fillStyle = "#fff"; g.font = "700 52px 'Fira Sans'"; g.textAlign = "left"; g.fillText("REC", 95, 158);
  g.textAlign = "right"; g.font = "600 44px 'DejaVu Sans Mono'"; g.fillText("00:00:" + String(Math.floor((f - 722) / 30) % 60).padStart(2, "0"), 515, 158);
  g.fillStyle = "#9effc0"; g.textAlign = "center"; g.font = "700 40px 'Fira Sans'"; g.fillText("NIGHT MODE", 270, 920);
  g.beginPath(); g.arc(270, 1040, 62, 0, 7); g.strokeStyle = "#fff"; g.lineWidth = 10; g.stroke(); g.fillStyle = "#ff3b30"; RR(g, 241, 1011, 58, 58, 10); g.fill();
  g.restore();
};

// ---------------- lights ----------------
const BED_NIGHT = (glow = 0) => ({ bg: "#0b1228", sky: "#6b85c8", ground: "#1b1830", hemi: 0.95, amb: 0.3, ambCol: "#6b7fc0", sun: { color: "#a9bfff", i: 0.9, dir: [0.4, 0.9, -1], at: [-0.2, 0.5, -0.6], size: 3.4 },
  points: glow ? [{ color: "#9effc0", i: glow, pos: [WATCH[0], WATCH[1] + 0.08, WATCH[2]], dist: 0.6 }] : [], tint: "#b4c0ec" });
const BED_LAMP = { bg: "#0b1228", sky: "#8a8ac8", ground: "#2b1830", hemi: 0.8, amb: 0.28, ambCol: "#8a7fb0", sun: { color: "#a9bfff", i: 0.5, dir: [0.4, 0.9, -1], at: [-0.2, 0.5, -0.6], size: 3.4 },
  points: [{ color: "#ffcf8a", i: 2.4, pos: [0.68, 1.1, -1.5], dist: 4.5 }], tint: "#e0d0d8" };
const BED_DAY = { bg: "#9cc5ef", sky: "#ffffff", ground: "#8a6a5a", hemi: 1.0, amb: 0.38, ambCol: "#fff1dc", sun: { color: "#fff1d0", i: 1.6, dir: [0.5, 0.9, -1.1], at: [-0.3, 0.5, -0.4], size: 4 }, points: [{ color: "#fff6e0", i: 0.8, pos: [0, 2.2, 1.2], dist: 5 }], tint: "#ffffff" };
const IR_BED = { bg: "#05060a", sky: "#ffffff", ground: "#777777", hemi: 0.55, amb: 0.3, ambCol: "#ffffff", sun: { i: 0 }, points: [{ color: "#ffffff", i: 4.2, pos: [1.3, 1.3, 0.8], dist: 6.5, decay: 1.1 }], tint: "#ffffff" };
const HALL_DAY = { bg: "#b8d4ef", sky: "#ffffff", ground: "#8a6a5a", hemi: 1.05, amb: 0.4, ambCol: "#fff1dc", sun: { i: 0 },
  points: [{ color: "#fff6e0", i: 2.0, pos: Hr(0, 2.4, -1.5), dist: 6 }, { color: "#fff6e0", i: 2.0, pos: Hr(0, 2.4, 1.5), dist: 6 }, { color: "#fff6e0", i: 1.8, pos: Hr(0, 2.2, -4.5), dist: 6 }, { color: "#fff1d0", i: 2.0, pos: Hr(1.5, 1.6, -2.6), dist: 4 }], tint: "#ffffff" };
const NG = { sat: 1.08, gain: [1.04, 1.06, 1.14], lift: [0.012, 0.016, 0.04], vig: 0.38 };
const DG = { sat: 1.1, gain: [1.05, 1.01, 0.96], lift: [0.01, 0.008, 0], vig: 0.2 };
const IRG = { sat: 1, gain: [1, 1, 1], lift: [0, 0, 0], vig: 0 };

// ---------------- frame ----------------
export const frame = (E, fNew) => {
  const f = toOld(fNew);
  const s = shotAt(f), id = s.id;
  let cam, light, dof = { cInf: 0 }, grade = NG, camfx = {}, flash = 0;
  if (id === "watch") {
    const C = WATCH, at = (dy, dz, dx = 0) => [C[0] + dx, C[1] + dy, C[2] + dz];
    cam = mv(f, s, { pos: at(0.31, 0.22, 0.02), look: at(0, 0, 0), fov: 40, roll: 0.07 }, { pos: at(0.19, 0.12, -0.01), look: at(0, 0, 0), fov: 40, roll: -0.05 }, (x) => x);
    for (const bz of [4, 100]) if (f >= bz && f < bz + 22) { const b = Math.sin((f - bz) * 2.4) * 0.003 * (1 - (f - bz) / 22); cam.pos = [cam.pos[0] + b, cam.pos[1], cam.pos[2]]; }
    light = { ...BED_NIGHT(0), hemi: 0.7, sun: { ...BED_NIGHT().sun, i: 0.45 } }; dof = { cInf: 10, focus: 0.27 }; grade = { ...NG, vig: 0.5 };
  } else if (id === "asleep") {
    cam = mv(f, s, { pos: [-0.2, 1.85, -0.2], look: [-0.6, 0.7, -1.35], fov: 44 }, { pos: [-0.25, 1.75, -0.4], look: [-0.6, 0.7, -1.4], fov: 42 });
    light = { ...BED_NIGHT(0.15), hemi: 0.6, sun: { ...BED_NIGHT().sun, i: 0.5 } }; dof = { cInf: 4, focus: 2.0 };
  } else if (id === "map" || id === "week") {
    if (id === "map") cam = mv(f, s, { pos: mapAt(0.245), look: MAP_C, fov: 40, roll: 0.02 }, { pos: mapAt(0.222), look: MAP_C, fov: 40, roll: -0.015 }, (x) => x);
    else cam = mv(f, s, { pos: mapAt(0.232), look: MAP_C, fov: 40, roll: -0.03 }, { pos: mapAt(0.222), look: MAP_C, fov: 40, roll: -0.01 }, (x) => x);
    light = BED_DAY; grade = DG; dof = { cInf: 12, focus: 0.23 };
  } else if (id === "hall") {
    cam = mv(f, s, { pos: Hr(-0.85, 1.55, 1.6), look: Hr(0.45, 1.2, -2.6), fov: 50 }, { pos: Hr(-0.8, 1.52, 1.2), look: Hr(0.5, 1.22, -2.6), fov: 48 });
    light = HALL_DAY; grade = DG; dof = { cInf: 4, focus: 3.0 };
  } else if (id === "meHall") {
    cam = mv(f, s, { pos: Hr(0.45, 1.5, -2.55), look: Hr(-0.45, 1.3, -0.95), fov: 42 }, { pos: Hr(0.4, 1.48, -2.35), look: Hr(-0.45, 1.32, -0.95), fov: 40 });
    light = HALL_DAY; grade = DG; dof = { cInf: 5, focus: 1.8 };
  } else if (id === "wife") {
    cam = mv(f, s, { pos: Hr(-0.45, 1.42, 0.05), look: Hr(0.85, 1.0, -2.55), fov: 46 }, { pos: Hr(-0.4, 1.4, -0.2), look: Hr(0.85, 1.0, -2.55), fov: 45 });
    light = HALL_DAY; grade = DG; dof = { cInf: 5, focus: 2.5 };
  } else if (id === "setup") {
    cam = mv(f, s, { pos: [-0.85, 1.5, -1.15], look: [0.8, 1.15, 0.15], fov: 46 }, { pos: [-0.65, 1.47, -0.95], look: [0.8, 1.17, 0.15], fov: 44 });
    light = BED_LAMP; dof = { cInf: 5, focus: 2.0 };
  } else if (id === "rec") {
    const g = W.recPhone.group; g.updateWorldMatrix(true, false);
    const C = g.localToWorld(new E.THREE.Vector3(0, -0.0775, 0.001)), N = new E.THREE.Vector3(0, 0, 1).transformDirection(g.matrixWorld);
    const at = (d) => [C.x + N.x * d, C.y + N.y * d, C.z + N.z * d];
    cam = mv(f, s, { pos: at(0.34), look: [C.x, C.y, C.z], fov: 40, roll: 0.02 }, { pos: at(0.3), look: [C.x, C.y, C.z], fov: 40, roll: -0.01 }, (x) => x);
    light = BED_LAMP; dof = { cInf: 12, focus: 0.245 };
  } else if (id === "ir1" || id === "ir2" || id === "ir3") {
    cam = { pos: IRCAM, look: [-0.45, 0.75, -0.8], fov: 88 };
    light = IR_BED; grade = IRG;
    let z = 1.05 + 0.0008 * (f - s.a), cx = 0.5, cy = 0.5;
    if (id === "ir1" && f >= OPEN) { const u = smooth((f - OPEN) / 22); z = lerp(1.1, 1.9, u); cx = lerp(0.5, FACE1[0], u); cy = lerp(0.5, FACE1[1], u); }
    if (id === "ir2") { z = 1.0 + 0.002 * (f - s.a); }
    if (id === "ir3") { const u = smooth((f - s.a) / 14); z = lerp(1.25, 1.45, u) + 0.004 * Math.max(0, f - REACH); cx = 0.5; cy = lerp(0.47, 0.45, u); }
    camfx = { ir: 1, fish: 0.32, zoom: z, cx, cy };
  } else if (id === "morning") {
    cam = mv(f, s, { pos: [-0.35, 1.3, 2.05], look: [-0.6, 1.0, 0.3], fov: 42 }, { pos: [-0.4, 1.25, 1.75], look: [-0.6, 1.02, 0.3], fov: 40 });
    light = BED_DAY; grade = DG; dof = { cInf: 6, focus: 1.6 };
  } else if (id === "key") {
    const C = KEYPOS;
    cam = mv(f, s, { pos: [C[0] + 0.02, C[1] + 0.5, C[2] + 0.16], look: C, fov: 40, roll: 0.02 }, { pos: [C[0], C[1] + 0.4, C[2] + 0.12], look: C, fov: 40, roll: -0.015 }, ease);
    light = BED_DAY; grade = DG; dof = { cInf: 10, focus: 0.45 };
  } else {
    cam = mv(f, s, { pos: [-0.35, 1.32, 2.0], look: [-0.6, 1.02, 0.3], fov: 42 }, { pos: [-0.45, 1.28, 1.62], look: [-0.6, 1.04, 0.3], fov: 40 });
    light = BED_LAMP; dof = { cInf: 6, focus: 1.5 };
  }
  for (const t0 of [722, 1056]) if (f >= t0 && f < t0 + 6) flash = 1 - (f - t0) / 6;
  const kk = kick(f, KICKS);
  if (kk && !camfx.ir) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; cam.pos[1] += kk * 0.02; cam.look[1] += kk * 0.02; cam.roll = (cam.roll ?? 0) + kk * 0.012; }
  if (kk && camfx.ir) camfx = { ...camfx, cy: camfx.cy + kk * 0.006 };
  return { cam, light, dof, grade, camfx, flash, shot: id };
};
const FACE1 = [0.43, 0.6];
const KEYPOS = [-0.35, 0.716, 0.15];

// ---------------- place ----------------
const pad = (n) => String(Math.floor(n)).padStart(2, "0");
const irUI = (g, f, sec, label) => {
  g.save(); g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(0, 0, 1080, 210);
  g.font = "700 46px 'Fira Sans'"; g.textBaseline = "middle"; g.textAlign = "left";
  g.fillStyle = f % 30 < 18 ? "#ff3b30" : "rgba(255,59,48,.35)"; g.beginPath(); g.arc(70, 78, 16, 0, 7); g.fill(); g.fillStyle = "#fff"; g.fillText("REC", 100, 80);
  g.textAlign = "right"; g.fillText(label, 1030, 80);
  g.font = "500 40px 'DejaVu Sans Mono'"; g.textAlign = "left"; g.fillStyle = "#f2f2f2"; g.fillText(`2026-12-14  03:${pad(47 + Math.floor(sec / 60))}:${pad(sec % 60)}`, 50, 160);
  g.restore();
};
export const place = (E, fNew, st) => {
  const f = toOld(fNew);
  const id = st.shot;
  const day = ["map", "week", "morning", "key"].includes(id);
  W.winNight.visible = !day; W.winDay.visible = day;
  for (const m of W.arm) m.visible = id === "watch" || id === "asleep";
  W.watch.set("w" + Math.min(f, 200), (g, w, h) => drawWatch(g, w, h, Math.min(f, 200)));
  W.clock.screen.set(day ? "d" : "n", (g, w, h) => { g.fillStyle = "#0a0505"; g.fillRect(0, 0, w, h); g.fillStyle = "#ff4a3d"; g.shadowColor = "#ff2a1d"; g.shadowBlur = 18; g.font = "700 88px 'DejaVu Sans Mono'"; g.textAlign = "center"; g.fillText(day ? "8:02" : "3:47", w / 2 - 14, 86); g.shadowBlur = 0; g.font = "700 20px 'Fira Sans'"; g.fillText("AM", w - 26, 40); });
  W.mapPhone.group.visible = id === "map" || id === "week";
  if (id === "map") W.mapPhone.screen.set("m" + f, (g, w, h) => drawMap(g, w, h, f));
  if (id === "week") W.mapPhone.screen.set("k" + Math.min(f, 520), (g, w, h) => drawWeek(g, w, h, Math.min(f, 520)));
  W.recPhone.group.visible = ["setup", "rec", "ir1", "ir2", "ir3"].includes(id);
  if (id === "setup" || id === "rec") W.recPhone.screen.set("r" + (f % 30 < 18), (g, w, h) => drawRec(g, w, h, f));
  W.cDoor.children[4].rotation.y = 1.4;
  W.cDark.material = E.mat(W.cView, { emissive: "#ffffff", emap: W.cView, ei: 0.8 });
  W.eDoor.children[4].rotation.y = id === "hall" ? -0.45 : 0;

  const me = { outfit: "ginger", seed: 5 };
  const bl = (sd) => blinkAt(f, sd);
  const O = E.overlay;
  // ---- night, bed ----
  if (id === "ir1" && f < SIT) person({ ...me, expr: "neutral", blink: 1, pose: "hang", x: -0.75, y: 0.79, z: 0.05, h: 1.75, rz: -Math.PI / 2, shadow: false });
  if (id === "watch" || id === "asleep") {
    person({ ...me, expr: "neutral", blink: 1, pose: "hang", x: -0.6, y: id === "ir1" ? 0.66 : 0.63, z: 0.0, h: 1.75, mode: "stand", yaw: 0, rx: id === "ir1" ? -Math.PI / 2 + 0.36 : -Math.PI / 2, shadow: false, lit: id === "ir1" ? 1.0 : 0.95 });
  }
  if (id === "ir1" && f >= SIT) {
    const u = smooth((f - SIT) / 5);
    person({ ...me, expr: f >= OPEN ? "stern" : "dazed", eyeGlow: f >= OPEN, blink: f >= OPEN ? 0 : 0.4, pose: "hang", x: -0.62, y: lerp(0.3, 0.5, u), z: -0.95, h: 1.72, mode: "sit", headTilt: f >= OPEN ? 0 : 0.08 });
  }
  if (id === "ir2") {
    const u = smooth((f - 928) / 44);
    person({ ...me, expr: "stern", eyeGlow: true, blink: 0, pose: "hang", x: lerp(-0.1, 0.62, u), y: 0, z: lerp(-0.55, 0.3, u), h: 1.76, mode: u > 0 && u < 1 ? "stroll" : "stand", phase: ((f - 928) / 30 * 0.8) % 1 });
  }
  if (id === "ir3") {
    const r = smooth((f - REACH) / 16), sm = f >= SMILE;
    if (f < OFF) person({ ...me, expr: sm ? "grin" : "stern", eyeGlow: true, blink: 0, pose: f >= REACH ? "point" : "hang", headTilt: sm ? 0.07 : 0, x: lerp(0.66, 0.85, r), y: 0, z: lerp(0.32, 0.5, r), h: 1.76 });
  }
  if (id === "setup") {
    person({ ...me, expr: f < 770 ? "stern" : "nervous", pose: "point", blink: bl(5), x: 1.0, y: 0, z: -0.1, h: 1.76, look: 1 });
  }
  // ---- hallway, day ----
  if (id === "meHall") person({ ...me, expr: "nervous", pose: "shrug", blink: bl(5), shake: f, x: HX - 0.42, y: 0, z: -0.95, h: 1.76, look: 1 });
  if (id === "hall" || id === "wife") {
    const pale = f >= PALE;
    person({ outfit: "sixc", seed: 23, expr: !pale ? "neutral" : f < 590 ? "shock" : "nervous", pose: f >= 588 ? "point" : "hang", blink: pale && f < 590 ? 0 : bl(23), x: HX + 0.7, y: 0, z: -2.95, h: 1.82, tint: pale ? "#bfcadf" : undefined, shake: pale && f < 600 ? f : 0, look: -1 });
    const kidOut = id === "wife" ? smooth((f - PULL) / 34) : 0;
    person({ outfit: "sixcWife", seed: 29, expr: id === "wife" ? "stern" : f < PALE ? "smile" : "nervous", pose: id === "wife" && f >= PULL - 6 ? "knock" : "hang", flip: id === "wife" && f >= PULL - 6, blink: bl(29), x: HX + 1.05, y: 0, z: -2.35, h: 1.74, look: -1 });
    const kidA = 1;
    if (kidOut < 0.999) person({ outfit: "sixcKid", seed: 31, expr: f < PALE ? "grin" : "dazed", pose: "hang", blink: bl(31), x: HX + lerp(0.72, 1.55, kidOut), y: 0, z: lerp(-2.3, -2.75, kidOut), mode: kidOut > 0.02 && kidOut < 0.98 ? "stroll" : "stand", phase: ((f - PULL) / 30 * 1.4) % 1, h: 1.12, opacity: id === "wife" ? kidA : 1, look: -1 });
    if (id === "hall") person({ ...me, expr: f < PALE ? "neutral" : "nervous", pose: "phoneOut", held: "phone", blink: bl(5), x: HX - 0.42, y: 0, z: -0.95, h: 1.76, look: 1 });
  }
  // ---- morning ----
  if (id === "morning" || id === "sub") {
    const hasKey = id === "sub";
    let s2 = { expr: f < 1090 ? "dazed" : "nervous", pose: hasKey ? "phoneOut" : "hang", held: hasKey ? "key" : undefined };
    if (id === "sub") s2 = { expr: f < 1240 ? "shock" : "nervous", pose: "phoneOut", held: "key", shake: f < 1240 ? f : 0, look: 1 };
    person({ ...me, ...s2, blink: s2.expr === "shock" ? 0 : bl(5), x: -0.62, y: 0.5, z: 0.45, h: 1.74, mode: "sit" });
  }
  if (id === "key") {
    E.card({ key: "keyflat", cw: 700, ch: 700, h: 0.3, x: KEYPOS[0], y: KEYPOS[1] + 0.004, z: KEYPOS[2] + 0.15, yaw: 0, rx: -Math.PI / 2, shadow: false, draw: drawKeyCard });
  }
  // ---- fx ----
  if (id === "watch" || id === "asleep") {
    for (const bz of [4, 100]) if (f >= bz && f < bz + 18 && id === "watch") {
      const t = (f - bz) / 18;
      E.card({ key: "wring" + Math.round(t * 9), cw: 400, ch: 300, h: 0.09, x: WATCH[0] + 0.05, y: WATCH[1] + 0.005, z: WATCH[2] + 0.01, shadow: false, opacity: 1 - t, draw: (g) => { g.strokeStyle = "#9effc0"; g.lineWidth = 14; g.lineCap = "round"; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(120, 150, 40 + i * 40 + t * 40, -0.7, 0.7); g.stroke(); } } });
    }
  }
  // ---- overlay ----
  if (id === "ir1" || id === "ir2" || id === "ir3") {
    const sec = 4 + Math.floor((f - 826) / 30);
    if (f < OFF) irUI(O, f, sec, "BEDROOM");
    if (id === "ir3" && f >= OFF - 6 && f < OFF) { O.save(); for (let i = 0; i < 9; i++) { O.fillStyle = i % 2 ? "rgba(255,255,255,.5)" : "rgba(0,0,0,.6)"; O.fillRect(0, ((i * 263 + f * 97) % 1920), 1080, 18 + (i * 7) % 40); } O.restore(); }
    if (f >= OFF) {
      O.save(); O.fillStyle = "#6a7282"; O.fillRect(0, 0, 1080, 1920); for (let i = 0; i < 400; i++) { O.fillStyle = `rgba(255,255,255,${((i * 37 + f * 11) % 10) / 90})`; O.fillRect((i * 997 + f * 131) % 1080, (i * 613 + f * 71) % 1920, 4, 4); }
      const zz = 1 + 0.006 * (f - OFF); O.translate(540, 860); O.scale(zz, zz); O.translate(-540, -860); O.fillStyle = "#ffffff"; O.font = "700 74px 'Fira Sans'"; O.textAlign = "center"; O.textBaseline = "middle"; O.fillText("Recording stopped", 540, 860);
      O.fillStyle = "#9aa3ad"; O.font = "500 46px 'DejaVu Sans Mono'"; O.fillText("03:47:12  ·  by user", 540, 950);
      O.strokeStyle = "#9aa3ad"; O.lineWidth = 8; O.beginPath(); O.arc(540, 700, 60, 0, 7); O.stroke(); O.fillStyle = "#9aa3ad"; O.fillRect(515, 675, 50, 50);
      O.restore();
    }
  }
  const cap = captionsAt(PH, Math.max(fNew / 30, 0.16));
  const subOn = f >= 1218;
  const ir = ["ir1", "ir2", "ir3"].includes(id);
  if (cap) drawCaption(O, cap, subOn ? 1400 : id === "map" || id === "week" ? 1790 : id === "watch" ? 1560 : ir ? (f >= OFF ? 1180 : 1560) : id === "key" ? 1640 : id === "rec" ? 1780 : id === "asleep" ? 1560 : 1360);
  if (subOn) subscribeBar(O, f - 1218, 1258 - 1218, 1640);
};
const drawKeyCard = (g) => {
  // brass key on a string with a paper tag "6C / NEW LOCK", lying on the blanket
  g.lineJoin = "round"; g.lineCap = "round";
  const ink = "#0a090c";
  g.save(); g.translate(350, 520); g.rotate(-0.3);
  g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(14, 16, 250, 70, 0, 0, 7); g.fill();
  g.strokeStyle = ink; g.lineWidth = 10;
  g.fillStyle = "#e8c04a"; g.beginPath(); g.arc(-120, 0, 66, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#2f5f7a"; g.beginPath(); g.arc(-120, 0, 24, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#e8c04a"; g.beginPath(); g.rect(-58, -17, 220, 34); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(96, 17); g.lineTo(96, 54); g.lineTo(116, 54); g.lineTo(116, 38); g.lineTo(136, 38); g.lineTo(136, 54); g.lineTo(158, 54); g.lineTo(158, 17); g.fill(); g.stroke();
  g.fillStyle = "rgba(255,255,255,.7)"; g.fillRect(-40, -10, 150, 7); // shine: brand new
  g.restore();
  g.strokeStyle = "#f4efe0"; g.lineWidth = 7; g.beginPath(); g.moveTo(215, 560); g.quadraticCurveTo(170, 380, 250, 300); g.stroke();
  g.save(); g.translate(350, 210); g.rotate(0.06);
  g.fillStyle = "#f4efe0"; g.strokeStyle = ink; g.lineWidth = 10; g.beginPath(); g.moveTo(-170, -120); g.lineTo(170, -120); g.lineTo(170, 120); g.lineTo(-170, 120); g.lineTo(-205, 0); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.arc(-150, 0, 13, 0, 7); g.stroke();
  g.fillStyle = "#c0302a"; g.font = "bold 130px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("6C", 20, -22);
  g.fillStyle = "#1d3fb0"; g.font = "bold 42px 'Archivo Black'"; g.fillText("NEW LOCK", 10, 76);
  g.restore();
};
