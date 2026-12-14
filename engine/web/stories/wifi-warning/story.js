// "A Wi-Fi Network Called 'I CAN SEE YOU' Showed Up at 1:08 AM" — first-person suspense short with an ironic twist.
// Voice 2 (Kokoro am_michael x1.12). 30 fps. Picture timed to phrases.js.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt } from "../../people.js";
import { tex } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
const SH = [
  { id: "cold", a: 0, b: 44 },
  { id: "meSofa", a: 44, b: 104 },
  { id: "wifiZoom", a: 104, b: 156 },
  { id: "oldman", a: 156, b: 250 },
  { id: "wifi2", a: 250, b: 302 },
  { id: "glass", a: 302, b: 336 },
  { id: "tvPov", a: 336, b: 428 },
  { id: "wifi3", a: 428, b: 462 },
  { id: "dial", a: 462, b: 497 },
  { id: "eyes", a: 497, b: 536 },
  { id: "fake", a: 536, b: 603 },
  { id: "cops", a: 603, b: 662 },
  { id: "cops2", a: 662, b: 723 },
  { id: "morning", a: 723, b: 794 },
  { id: "binoc", a: 794, b: 878 },
  { id: "blockPov", a: 878, b: 906 },
  { id: "annoyed", a: 906, b: 936 },
  { id: "wifi4", a: 936, b: 1002 },
  { id: "sub", a: 1002, b: TOTAL - 23 },
  { id: "loop", a: TOTAL - 23, b: TOTAL },
];
const RM = (f) => f < 104 ? f : f < 167 ? 104 + ((f - 104) * 52) / 63 : f - 11;
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const SUBF = 1008, CLICK = 1046;
const KICKS = [0, 250, 301, 428, 462, 603, 878];
const UI_SHOTS = ["cold", "wifiZoom", "wifi2", "wifi3", "wifi4", "loop"];

const MX = 40; // morning room origin (my living room at 0, across-street facade at z = ZF)
const ZF = -15;
let W = {};
const L3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x) => Math.max(0, Math.min(1, x));
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

// ---------------- TV show (a bright cooking-show cartoon) ----------------
const drawShow = (g, w, h, k) => {
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#ffb347"); sky.addColorStop(1, "#ff6f61"); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = "#6a3a8a"; g.fillRect(0, h * 0.68, w, h * 0.32);
  const bob = (k % 2) * 8;
  for (const [x, c] of [[w * 0.32, "#ffe14a"], [w * 0.66, "#5ad1ff"]]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, h * 0.48 - (c === "#ffe14a" ? bob : 0), 46, 54, 0, 0, 7); g.fill(); g.fillStyle = "#222"; g.beginPath(); g.arc(x - 14, h * 0.45, 6, 0, 7); g.arc(x + 14, h * 0.45, 6, 0, 7); g.fill(); g.fillRect(x - 40, h * 0.58, 80, 90); }
  g.fillStyle = "#fff"; g.font = "bold 40px 'Archivo Black'"; g.textAlign = "center"; g.fillText(k % 4 < 2 ? "BAKE OFF" : "FINAL!", w / 2, 50);
};

export const build = (E) => {
  const { THREE } = E;
  const basic = (t, o = {}) => new THREE.MeshBasicMaterial({ map: t, toneMapped: false, ...o });
  const glassM = new THREE.MeshBasicMaterial({ color: "#a8c8e8", transparent: true, opacity: 0.14, depthWrite: false });
  // ================= MY LIVING ROOM (origin) =================
  const lr = S.room({ x: 0, z: 0, w: 5, d: 4.5, h: 2.6, floor: P.planks("#b98a5a", 3, 3), wall: P.wallpaper("#c47a5a", "#b86e50", 3, 1.5), ceil: P.plaster("#efe6d6", 2, 2), walls: ["e", "w", "s"], skirt: "#efe6d6" });
  const wallM = E.mat(P.wallpaper("#c47a5a", "#b86e50", 1, 1.5)), brickM = E.mat(P.subway("#d9cdb8", 3, 6)), frM = E.mat("#f4f1ea");
  for (const [x0, x1, y0, y1] of [[-2.5, -2.0, 0, 2.6], [-2.0, -0.9, 0, 0.9], [-2.0, -0.9, 2.2, 2.6], [-0.9, 0.0, 0, 2.6], [0.0, 1.4, 2.2, 2.6], [1.4, 2.5, 0, 2.6]])
    E.box(x1 - x0, y1 - y0, 0.1, wallM, (x0 + x1) / 2, y0, -2.3, 0, lr);
  for (const [x0, x1, y0, y1] of [[-7, -2.0, -7, 7], [-2.0, -0.9, -7, 0.9], [-2.0, -0.9, 2.2, 7], [-0.9, 0, -7, 7], [0, 1.4, -7, -0.15], [0, 1.4, 2.2, 7], [1.4, 7, -7, 7]])
    E.box(x1 - x0, y1 - y0, 0.12, brickM, (x0 + x1) / 2, y0, -2.42, 0, lr);
  E.box(5, 0.12, 0.1, E.mat("#efe6d6"), 0, 0, -2.24, 0, lr);
  // north window (left) with frame + glass
  const win = (cx, w, y0, y1) => {
    E.box(w + 0.16, 0.06, 0.3, frM, cx, y0 - 0.06, -2.3, 0, lr); E.box(w + 0.16, 0.06, 0.3, frM, cx, y1, -2.3, 0, lr);
    E.box(0.06, y1 - y0, 0.3, frM, cx - w / 2 - 0.03, y0, -2.3, 0, lr); E.box(0.06, y1 - y0, 0.3, frM, cx + w / 2 + 0.03, y0, -2.3, 0, lr);
    const gl = E.plane(w, y1 - y0, glassM, cx, (y0 + y1) / 2, -2.36, 0, 0, lr); gl.userData.noink = true;
  };
  win(-1.45, 1.1, 0.9, 2.2);
  win(0.7, 1.4, 0.0, 2.2); E.box(0.05, 2.2, 0.1, frM, 0.3, 0.0, -2.33, 0, lr); E.box(0.03, 0.18, 0.04, E.mat("#9aa3a8"), 0.36, 1.0, -2.27, 0, lr);
  S.curtains(lr, -1.45, 0.75, -2.3, 0, 1.55, 1.7, "#f0e2c0"); S.curtains(lr, 0.7, 0.05, -2.3, 0, 2.05, 2.1, "#f0e2c0");
  // sofa facing the TV (south)
  const sofaM = E.mat(P.fabric("#2f4a7a", "#3e5c90", "stripe", 2, 1));
  S.rbox(lr, 2.1, 0.42, 0.85, sofaM, 0.7, 0.25, -1.4, 0, 0, 0, 0.08);
  S.rbox(lr, 2.1, 0.62, 0.24, sofaM, 0.7, 0.72, -1.8, -0.1, 0, 0, 0.08);
  for (const sx of [-0.35, 1.75]) S.rbox(lr, 0.22, 0.6, 0.85, sofaM, sx, 0.32, -1.4, 0, 0, 0, 0.07);
  for (const sx of [0.2, 1.2]) S.rbox(lr, 0.95, 0.14, 0.72, E.mat("#3e5c90"), sx, 0.5, -1.35, 0, 0, 0, 0.06);
  S.rbox(lr, 0.38, 0.34, 0.12, E.mat("#f2c14e"), 1.45, 0.74, -1.62, -0.3, -0.3, 0, 0.05);
  S.rbox(lr, 0.34, 0.3, 0.12, E.mat("#e45b4b"), -0.05, 0.72, -1.62, -0.3, 0.3, 0, 0.05);
  S.table(lr, 0.7, -0.35, 1.0, 0.5, "#5a3b2a").scale.set(1, 0.6, 1);
  E.box(0.22, 0.02, 0.05, E.mat("#2b2b33"), 0.45, 0.46, -0.3, 0.4, lr); S.mug(lr, 0.95, 0.46, -0.4, "#3fa39a");
  E.box(0.26, 0.1, 0.2, E.mat("#e8cf9a"), 0.7, 0.46, -0.45, -0.2, lr);
  S.rug(lr, 0.7, -0.6, 2.8, 1.8, "#d9a03a");
  W.lamp = S.lamp(lr, 2.15, 0.55, -1.65, true, "#f2d38a"); S.nightstand(lr, 2.15, -1.65, 0, "#5a3b2a");
  S.shelf(lr, -2.45, 1.6, 0.2, Math.PI / 2, 1.4, 12, 3); S.posterOn(lr, -2.47, 1.6, 1.4, Math.PI / 2, "game", 3, 0.45);
  S.posterOn(lr, 2.47, 1.6, -0.6, -Math.PI / 2, "wave", 6, 0.5); S.posterOn(lr, 2.47, 1.6, 0.4, -Math.PI / 2, "planet", 7, 0.4);
  S.plant(lr, 2.2, 0, -0.6, 1.4, "#3a6a8a"); S.plant(lr, -2.15, 0, -1.95, 1.1);
  // TV on the south wall, facing the balcony door
  E.box(1.6, 0.5, 0.4, E.mat(P.wood("#3a2a22")), 0.7, 0, 2.0, 0, lr);
  E.box(1.4, 0.82, 0.06, E.mat("#121216"), 0.7, 0.62, 2.12, 0, lr);
  W.tv = E.dynTex(512, 288);
  E.plane(1.3, 0.72, basic(W.tv.tex), 0.7, 1.03, 2.085, Math.PI, 0, lr).userData.noink = true;
  // balcony outside the glass door
  E.box(2.6, 0.15, 1.35, E.mat(P.concrete(2, 1)), 0.7, -0.15, -3.1, 0, lr);
  const railM = E.mat("#3b3f4a"); const rl = E.group(0, 0, 0, lr); W.rail = rl;
  for (let i = 0; i <= 13; i++) E.box(0.03, 1.0, 0.03, railM, -0.55 + i * 0.2, 0, -3.73, 0, rl);
  for (let i = 0; i <= 6; i++) { E.box(0.03, 1.0, 0.03, railM, -0.55, 0, -2.5 - i * 0.2, 0, rl); E.box(0.03, 1.0, 0.03, railM, 1.95, 0, -2.5 - i * 0.2, 0, rl); }
  E.box(2.6, 0.06, 0.08, railM, 0.7, 1.0, -3.73, 0, rl); E.box(0.08, 0.06, 1.3, railM, -0.55, 1.0, -3.1, 0, rl); E.box(0.08, 0.06, 1.3, railM, 1.95, 1.0, -3.1, 0, rl);
  S.plant(lr, -0.25, 0, -3.45, 1.0, "#b0473f"); S.chair(lr, 1.6, -3.35, 0.4, "#4a7bd0");
  // ================= ACROSS-STREET BUILDING (front face at z = ZF) =================
  const fac = E.mat(P.subway("#b4664a", 10, 12)), sillM = E.mat("#e9e4d8");
  const XS = [-7.5, -4.5, -1.45, 1.8, 4.8, 7.8], YS = [-6, -3, 0, 3, 6], ww = 1.4, zc = ZF - 0.15;
  E.box(22, 2.5, 0.3, fac, 0, -9.5, zc, 0); E.box(22, 2.6, 0.3, fac, 0, 8.5, zc, 0);
  for (const fy of YS) {
    E.box(22, 1.4, 0.3, fac, 0, fy - 0.5, zc, 0);
    let px = -11;
    for (const wx of XS) { E.box(wx - ww / 2 - px, 1.6, 0.3, fac, (px + wx - ww / 2) / 2, fy + 0.9, zc, 0); px = wx + ww / 2; }
    E.box(11 - px, 1.6, 0.3, fac, (px + 11) / 2, fy + 0.9, zc, 0);
  }
  const LIT = new Set(["-1.45,0", "1.8,0", "-4.5,3", "4.8,-3", "-7.5,3", "1.8,6", "-4.5,-6", "7.8,0", "4.8,3"]);
  const curtCols = ["#d9534f", "#4a7bd0", "#5cb85c", "#f0ad4e", "#7b5ac9"];
  W.winInt = {};
  XS.forEach((wx, i) => YS.forEach((fy, j) => {
    const lit = LIT.has(wx + "," + fy);
    E.box(ww + 0.2, 0.08, 0.42, sillM, wx, fy + 0.84, ZF + 0.02, 0);
    E.box(0.05, 1.6, 0.06, sillM, wx, fy + 0.9, ZF - 0.12, 0);
    const back = E.plane(2.4, 2.4, new THREE.MeshBasicMaterial({ color: lit ? (wx === -1.45 && fy === 0 ? "#f6d39a" : "#efc58a") : "#151c30" }), wx, fy + 1.5, ZF - 1.6, 0, 0); back.userData.noink = true;
    if (lit) { const c = E.mat(curtCols[(i + j) % 5]); E.box(0.3, 1.6, 0.06, c, wx - 0.58, fy + 0.9, ZF - 0.4, 0); E.box(0.3, 1.6, 0.06, c, wx + 0.58, fy + 0.9, ZF - 0.4, 0); }
    else { const rf = E.plane(0.5, 1.4, new THREE.MeshBasicMaterial({ color: "#3a4a70", transparent: true, opacity: 0.35, depthWrite: false }), wx - 0.3, fy + 1.7, ZF - 0.16, 0, 0); rf.rotation.z = -0.5; rf.userData.noink = true; }
  }));
  // old man's room behind his window: lamp + armchair top visible
  E.box(0.8, 1.0, 0.5, E.mat("#4f8a5a"), -1.0, 0, ZF - 1.2, 0); S.lamp(null, -2.1, 0.9, ZF - 1.3, true, "#ffe0a0");
  E.box(0.6, 0.9, 0.4, E.mat("#8a5a35"), -2.1, 0, ZF - 1.3, 0);
  // street lamp glow between the buildings (far below)
  // ================= OLD MAN'S ROOM, MORNING (x = MX) =================
  const mr = S.room({ x: MX, z: 0, w: 4.6, d: 4, h: 2.6, floor: P.carpet("#7a5a8a", 3, 3), wall: P.wallpaper("#e8d9a8", "#dccb94", 3, 1.5), ceil: P.plaster("#f2ece0", 2, 2), walls: ["n", "e", "w"], skirt: "#8a5a35" });
  S.window_(mr, -0.2, 0.9, -1.94, 0, 1.4, 1.4, false); S.curtains(mr, -0.2, 0.8, -1.94, 0, 2.0, 1.7, "#5a8a6a");
  const chM = E.mat(P.fabric("#3f7a5a", "#4f8a6a", "stripe", 1, 1));
  S.rbox(mr, 0.9, 0.42, 0.8, chM, -0.6, 0.22, -1.0, 0, 0, 0, 0.08); S.rbox(mr, 0.9, 0.7, 0.22, chM, -0.6, 0.75, -1.38, -0.08, 0, 0, 0.08);
  for (const sx of [-1.1, -0.1]) S.rbox(mr, 0.18, 0.55, 0.8, chM, sx, 0.4, -1.0, 0, 0, 0, 0.06);
  S.nightstand(mr, 0.4, -1.25, 0, "#8a5a35");
  E.cyl(0.035, 0.035, 0.14, E.mat("#2b2b33"), 0.35, 0.56, -1.2, 12, mr); E.cyl(0.035, 0.035, 0.14, E.mat("#2b2b33"), 0.45, 0.56, -1.2, 12, mr);
  E.cyl(0.11, 0.08, 0.16, E.mat("#e5322d"), 0.52, 0.56, -1.35, 16, mr); for (let i = 0; i < 6; i++) E.sphere(0.04, E.mat("#fff3c4"), 0.52 + Math.cos(i) * 0.05, 0.74, -1.35 + Math.sin(i) * 0.05, 1, 0.8, 1, mr);
  S.shelf(mr, 1.4, 1.6, -1.9, 0, 1.2, 10, 5); S.posterOn(mr, -1.6, 1.65, -1.97, 0, "mountain", 11, 0.45);
  S.plant(mr, 1.9, 0, -1.6, 1.3); S.rug(mr, -0.3, -0.6, 2.4, 1.6, "#c8693e"); S.lamp(mr, 1.8, 0, 0.2, false);
  W.tv.set("s0", (g, w, h) => drawShow(g, w, h, 0));
};

// ---------------- phone Wi-Fi UI (overlay) ----------------
const STAGES = {
  1: { time: "1:08", hero: "I CAN SEE YOU", col: "#ffd60a", ink: "#111", prev: [], others: ["NETGEAR-4B", "Linden_Guest", "DIRECT-22 Printer", "xfinitywifi", "Apt 3C", "Pixel_9"] },
  2: { time: "1:08", hero: "NOT ME. YOUR BALCONY", col: "#ffd60a", ink: "#111", prev: ["I CAN SEE YOU"], others: ["NETGEAR-4B", "Linden_Guest", "DIRECT-22 Printer", "xfinitywifi", "Apt 3C"] },
  3: { time: "1:09", hero: "DON'T LOOK. CALL THE POLICE", col: "#ff3b30", ink: "#fff", prev: ["NOT ME. YOUR BALCONY", "I CAN SEE YOU"], others: ["NETGEAR-4B", "Linden_Guest", "DIRECT-22 Printer", "xfinitywifi"] },
  4: { time: "1:08", hero: "TURN UP THE VOLUME", col: "#34c759", ink: "#111", prev: [], others: ["NETGEAR-4B", "Linden_Guest", "DIRECT-22 Printer", "xfinitywifi", "Apt 3C", "Pixel_9"] },
};
const wifiIcon = (g, x, y, s, col) => { g.save(); g.strokeStyle = col; g.lineCap = "round"; g.lineWidth = 7 * s; for (let i = 1; i <= 3; i++) { g.beginPath(); g.arc(x, y, 14 * i * s, -Math.PI * 0.75, -Math.PI * 0.25); g.stroke(); } g.fillStyle = col; g.beginPath(); g.arc(x, y, 5 * s, 0, 7); g.fill(); g.restore(); };
const lockIcon = (g, x, y, col) => { g.save(); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 6; rrect(g, x - 15, y - 4, 30, 26, 5); g.fill(); g.beginPath(); g.arc(x, y - 6, 10, Math.PI, 0); g.stroke(); g.restore(); };
const wrap = (g, text, maxW) => { const words = text.split(" "), lines = []; let cur = ""; for (const w of words) { const t = cur ? cur + " " + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; } lines.push(cur); return lines; };
const drawPhone = (g, f, stage, t0, zoom = 1, zy = 700) => {
  const st = STAGES[stage], k = clamp((f - t0) / 8), pop = ease(k);
  g.save(); g.fillStyle = "rgba(5,6,12,.38)"; g.fillRect(0, 0, 1080, 1920);
  g.translate(540, zy); g.scale(zoom, zoom); g.rotate(0.012 * Math.sin(f * 0.13)); g.translate(-540, -zy);
  const x0 = 130, y0 = 110, w = 820, h = 1300;
  g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 50; g.fillStyle = "#0b0b0e"; rrect(g, x0, y0, w, h, 100); g.fill(); g.shadowColor = "transparent";
  g.fillStyle = "#16161a"; rrect(g, x0 + 22, y0 + 22, w - 44, h - 44, 80); g.fill(); rrect(g, x0 + 22, y0 + 22, w - 44, h - 44, 80); g.clip();
  g.fillStyle = "#000"; rrect(g, 440, y0 + 42, 200, 52, 26); g.fill();
  g.textBaseline = "middle"; g.textAlign = "left"; g.fillStyle = "#fff"; g.font = "bold 50px 'Fira Sans'"; g.fillText(st.time, x0 + 90, y0 + 70);
  g.strokeStyle = "#fff"; g.lineWidth = 4; rrect(g, x0 + w - 170, y0 + 54, 66, 32, 8); g.stroke(); g.fillStyle = stage === 3 ? "#ff3b30" : "#fff"; g.fillRect(x0 + w - 165, y0 + 59, stage === 3 ? 18 : 40, 22);
  g.font = "bold 84px 'Archivo Black'"; g.fillStyle = "#fff"; g.fillText("Wi-Fi", x0 + 70, y0 + 200);
  g.fillStyle = "#26262c"; rrect(g, x0 + 50, y0 + 260, w - 100, 120, 30); g.fill();
  g.fillStyle = "#fff"; g.font = "600 50px 'Fira Sans'"; g.fillText("Home_5G", x0 + 90, y0 + 320); g.fillStyle = "#4da3ff"; g.fillText("✓", x0 + w - 130, y0 + 320);
  g.fillStyle = "#8e8e96"; g.font = "600 40px 'Fira Sans'"; g.fillText("OTHER NETWORKS", x0 + 70, y0 + 440);
  // hero row (new network)
  g.font = "bold 66px 'Archivo Black'"; const lines = wrap(g, st.hero, 560);
  const hh = 70 + lines.length * 78; let y = y0 + 480;
  const hy = y - (1 - pop) * 60;
  g.save(); g.globalAlpha = pop; const pulse = 1 + 0.025 * Math.sin((f - t0) * 0.35) * (f - t0 > 8 ? 1 : 0);
  g.translate(540, hy + hh / 2); g.scale(pulse * (0.9 + 0.1 * pop), pulse * (0.9 + 0.1 * pop)); g.translate(-540, -(hy + hh / 2));
  g.shadowColor = st.col; g.shadowBlur = 40 + 20 * Math.sin(f * 0.4); g.fillStyle = st.col; rrect(g, x0 + 40, hy, w - 80, hh, 34); g.fill(); g.shadowColor = "transparent";
  g.fillStyle = st.ink; g.font = "bold 66px 'Archivo Black'"; lines.forEach((l, i) => g.fillText(l, x0 + 80, hy + 74 + i * 78));
  wifiIcon(g, x0 + w - 120, hy + hh / 2 + 18, 1.5, st.ink);
  g.fillStyle = st.ink; g.font = "bold 30px 'Archivo Black'"; g.textAlign = "center"; rrect(g, x0 + w - 200, hy - 22, 110, 46, 23); g.fill(); g.fillStyle = st.col; g.fillText("NEW", x0 + w - 145, hy + 2); g.textAlign = "left";
  g.restore();
  y += hh * pop + 24;
  for (const p of st.prev) { g.font = "bold 46px 'Archivo Black'"; const ls = wrap(g, p, 600); const rh = 40 + ls.length * 56; g.fillStyle = "#2c2c33"; rrect(g, x0 + 50, y, w - 100, rh, 28); g.fill(); g.fillStyle = "#ffe9a0"; ls.forEach((l, i) => g.fillText(l, x0 + 90, y + 48 + i * 56)); wifiIcon(g, x0 + w - 120, y + rh / 2 + 12, 1.1, "#ffe9a0"); y += rh + 18; }
  for (const o of st.others) { g.fillStyle = "#d8d8de"; g.font = "600 46px 'Fira Sans'"; g.fillText(o, x0 + 90, y + 50); lockIcon(g, x0 + w - 190, y + 46, "#8e8e96"); wifiIcon(g, x0 + w - 120, y + 62, 1.0, "#8e8e96"); g.fillStyle = "#2a2a30"; g.fillRect(x0 + 90, y + 100, w - 180, 3); y += 106; }
  g.restore();
};
const binocMask = (g) => {
  g.save(); g.fillStyle = "#020203"; g.fillRect(0, 0, 1080, 1920);
  g.globalCompositeOperation = "destination-out";
  for (const cx of [330, 750]) { const rg = g.createRadialGradient(cx, 860, 470, cx, 860, 600); rg.addColorStop(0, "rgba(0,0,0,1)"); rg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = rg; g.beginPath(); g.arc(cx, 860, 600, 0, 7); g.fill(); }
  g.restore();
};
const label = (g, text, x, y, bg = "#ffd60a", fg = "#111", size = 60) => {
  g.save(); g.font = `bold ${size}px 'Archivo Black'`; const tw = g.measureText(text).width; g.fillStyle = bg; rrect(g, x - tw / 2 - 34, y - size * 0.85, tw + 68, size * 1.7, 22); g.fill();
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, x, y + 3); g.restore();
};
const scratch = (g, f, x, y) => { g.save(); g.translate(x, y); g.rotate(-0.12); g.font = "bold 92px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 18; g.strokeStyle = "#000"; g.strokeText("HEY!", (f % 2) * 4, 0); g.fillStyle = "#ffd60a"; g.fillText("HEY!", (f % 2) * 4, 0); g.restore(); };

// ---------------- lights ----------------
const APT = (tv) => ({ bg: "#070a16", sky: "#6f7fb8", ground: "#2a2030", hemi: 0.7, amb: 0.3, ambCol: "#8a90b8", sun: { color: "#9db4ff", i: 0.2, dir: [0.3, 1, -0.6], at: [0.5, 0.5, -1], size: 5 },
  points: [{ color: "#ffcf80", i: 1.5, pos: [2.0, 1.2, -1.2], dist: 3.8 }, { color: "#ffd9a0", i: 0.5, pos: [0.7, 2.3, 0.2], dist: 3.5 }, { color: "#8fb8ff", i: 1.0 + tv, pos: [0.7, 1.1, 1.6], dist: 4.5 }, { color: "#7f9ad8", i: 0.55, pos: [1.1, 1.4, -2.75], dist: 1.6 }], tint: "#e4e2ee" });
const ACROSS = { bg: "#060914", sky: "#4f5f9a", ground: "#1a1424", hemi: 0.6, amb: 0.25, ambCol: "#7a84b0", sun: { color: "#9db4ff", i: 0.15, dir: [0, 1, 1], at: [0, 1, ZF], size: 10 },
  points: [{ color: "#ffd9a0", i: 1.6, pos: [-1.45, 1.9, ZF - 0.9], dist: 2.6 }, { color: "#ffd9a0", i: 1.2, pos: [1.8, 1.9, ZF - 0.9], dist: 2.4 }, { color: "#ffd9a0", i: 1.0, pos: [-4.5, 4.9, ZF - 0.9], dist: 2.4 }, { color: "#ffd9a0", i: 1.0, pos: [4.8, -1.1, ZF - 0.9], dist: 2.4 }], tint: "#ffe6c4" };
const COPS = (f) => { const r = (Math.floor(f / 4) % 2) === 0; return { bg: "#05070f", sky: "#5a6aa0", ground: "#1a1424", hemi: 0.55, amb: 0.28, ambCol: "#8a90b8", sun: { color: "#9db4ff", i: 0.2, dir: [0, 1, -1], at: [0.7, 0.5, -3], size: 5 },
  points: [{ color: "#ff2a2a", i: r ? 3.2 : 0.4, pos: [-0.4, 1.0, -6.0], dist: 7 }, { color: "#2a6aff", i: r ? 0.4 : 3.2, pos: [1.8, 1.0, -6.0], dist: 7 }, { color: "#ffd9a0", i: 1.2, pos: [0.7, 1.5, -1.6], dist: 3 }, { color: "#ffcf80", i: 1.0, pos: [-0.75, 1.2, -1.3], dist: 3 }], tint: "#e8e4f0" }; };
const DAY = { bg: "#cfe2f5", sky: "#fff4dc", ground: "#8a7a6a", hemi: 1.0, amb: 0.4, ambCol: "#fff1d8", sun: { color: "#fff1d0", i: 1.0, dir: [0.4, 1, 0.8], at: [MX, 0.5, -0.8], size: 4 },
  points: [{ color: "#fff1d8", i: 1.0, pos: [MX - 0.2, 1.6, -1.2], dist: 3 }, { color: "#fff1d8", i: 0.6, pos: [MX + 0.5, 2.0, 0.8], dist: 4 }], tint: "#fff8ec" };
const NG = { sat: 1.12, gain: [1.04, 1.03, 1.08], lift: [0.012, 0.014, 0.03], vig: 0.32 };
const DG = { sat: 1.12, gain: [1.08, 1.04, 0.98], lift: [0.02, 0.015, 0.0], vig: 0.25 };

// ---------------- frame ----------------
const TVP = (f, s, d0, d1) => mv(f, s, { pos: [0.75, 1.24, d0], look: [0.72, 1.0, -2.6], fov: 50 }, { pos: [0.74, 1.2, d1], look: [0.72, 0.98, -2.6], fov: 46 });
export const frame = (E, fr) => {
  const f = RM(fr);
  const s = shotAt(f), id = s.id;
  const tvFlick = 0.35 * Math.sin(f * 0.7) + 0.2 * Math.sin(f * 2.1);
  let cam, light = APT(tvFlick), dof = { cInf: 0 }, grade = NG, camfx = {}, flash = 0;
  if (UI_SHOTS.includes(id)) {
    cam = mv(f, s, { pos: [0.75, 1.35, 1.3], look: [0.7, 1.05, -2.6], fov: 48 }, { pos: [0.75, 1.32, 1.05], look: [0.7, 1.05, -2.6], fov: 46 });
    dof = { cInf: 16, focus: 0.5 };
    if (id === "wifi4") light = APT(0.8 * Math.sin(f * 0.9));
  } else if (id === "meSofa") {
    cam = mv(f, s, { pos: [0.72, 1.12, 0.7], look: [0.7, 0.93, -1.4], fov: 42 }, { pos: [0.72, 1.1, 0.4], look: [0.7, 0.93, -1.4], fov: 40 });
    dof = { cInf: 5, focus: 1.9 };
  } else if (id === "lookOut") {
    cam = mv(f, s, { pos: [0.25, 1.4, 0.7], look: [-0.85, 1.15, -2.3], fov: 50 }, { pos: [0.15, 1.38, 0.4], look: [-0.85, 1.15, -2.3], fov: 48 });
    dof = { cInf: 4, focus: 1.9 };
  } else if (id === "oldman") {
    cam = mv(f, s, { pos: [-1.3, 1.6, -1.95], look: [-1.45, 1.75, ZF], fov: 34 }, { pos: [-1.3, 1.6, -2.0], look: [-1.45, 1.65, ZF], fov: 16 }, smooth);
    light = ACROSS; grade = { ...NG, vig: 0.4 };
  } else if (id === "tvPov" || id === "fake" || id === "sub") {
    cam = id === "tvPov" ? TVP(f, s, 1.75, 1.15) : id === "fake" ? TVP(f, s, 1.35, 1.0) : TVP(f, s, 1.7, 1.15);
    dof = { cInf: 3, focus: 2.6 };
    if (id === "tvPov" && f >= 406) light.points[3].i = 0.9;
    if (id === "sub") light = APT(0.9 * Math.sin(f * 0.8));
  } else if (id === "glass") {
    cam = mv(f, s, { pos: [0.75, 1.35, -0.2], look: [0.8, 1.1, -3.2], fov: 50 }, { pos: [0.78, 1.3, -0.75], look: [0.8, 1.1, -3.2], fov: 44 });
    dof = { cInf: 3, focus: 2.2 }; light.points[3].i = 0.3;
  } else if (id === "dial") {
    cam = mv(f, s, { pos: [0.72, 1.12, 0.6], look: [0.7, 0.93, -1.4], fov: 40 }, { pos: [0.72, 1.1, 0.3], look: [0.7, 0.93, -1.4], fov: 38 });
    dof = { cInf: 5, focus: 1.8 };
  } else if (id === "eyes") {
    cam = mv(f, s, { pos: [0.3, 1.12, 0.05], look: [0.95, 1.02, -2.0], fov: 46 }, { pos: [0.35, 1.1, -0.15], look: [0.95, 1.02, -2.0], fov: 44 });
    dof = { cInf: 6, focus: 1.3 };
  } else if (id === "cops" || id === "cops2") {
    light = COPS(f);
    cam = id === "cops" ? mv(f, s, { pos: [0.6, 1.25, -7.6], look: [0.7, 0.95, -2.8], fov: 44 }, { pos: [0.65, 1.2, -6.8], look: [0.7, 0.95, -2.8], fov: 42 })
      : mv(f, s, { pos: [1.4, 1.2, -6.0], look: [0.35, 0.95, -2.9], fov: 50 }, { pos: [1.3, 1.18, -5.7], look: [0.3, 0.95, -2.9], fov: 48 });
    dof = { cInf: 3, focus: id === "cops" ? 4.2 : 2.7 };
    if (f < 606 && id === "cops") flash = 1 - (f - 603) / 3;
  } else if (id === "morning" || id === "annoyed") {
    light = DAY; grade = DG;
    cam = id === "morning" ? mv(f, s, { pos: [MX - 0.15, 1.35, 2.3], look: [MX + 0.1, 0.95, -1.2], fov: 52 }, { pos: [MX + 0.05, 1.32, 2.05], look: [MX + 0.1, 0.95, -1.2], fov: 50 })
      : mv(f, s, { pos: [MX - 0.05, 1.2, 1.7], look: [MX - 0.05, 0.92, -1.1], fov: 52 }, { pos: [MX - 0.05, 1.18, 1.5], look: [MX - 0.05, 0.92, -1.1], fov: 50 });
    dof = { cInf: 4, focus: id === "morning" ? 2.9 : 1.5 };
    if (id === "morning" && f < 726) flash = 1 - (f - 723) / 3;
  } else if (id === "binoc" || id === "blockPov") {
    light = APT(0.6 * Math.sin(f * 0.8)); light.bg = "#05070f";
    const t = id === "binoc" ? (f - s.a) / (s.b - s.a) : 1;
    cam = { pos: [0.75, 1.4, ZF + 0.3], look: [0.7, 0.95, 2.1], fov: lerp(11.5, 9.5, smooth(t)) };
    if (id === "blockPov") cam.fov = 10;
    grade = { sat: 1.15, gain: [1.05, 1.05, 1.1], lift: [0.01, 0.012, 0.03], vig: 0.15 };
  }
  const kk = kick(f, KICKS);
  if (kk && cam) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; const a = UI_SHOTS.includes(id) ? 0.01 : 0.025; cam.pos[1] += kk * a; cam.look[1] += kk * a; cam.roll = (cam.roll ?? 0) + kk * 0.015; }
  return { cam, light, dof, grade, camfx, flash, shot: id };
};

// ---------------- place ----------------
const me = { outfit: "wifiMe", seed: 21 };
const om = { outfit: "watcher", seed: 31 };
export const place = (E, fr, st) => {
  const f = RM(fr);
  const id = st.shot, O = E.overlay;
  const bl = (sd) => blinkAt(f, sd);
  W.tv.set("s" + Math.floor(f / 12), (g, w, h) => drawShow(g, w, h, Math.floor(f / 12)));
  const sofa = { x: 0.7, y: 0.06, z: -1.32, h: 1.78, mode: "sit" };
  // ---------- across-street windows (always populated) ----------
  const across = ["glass", "dial", "oldman", "tvPov", "eyes", "fake", "sub", "wifi2", "wifi3", "cold", "meSofa", "wifiZoom", "loop", "wifi4"].includes(id);
  if (across) {
    const wave = id === "oldman" ? (Math.floor(f / 5) % 2 ? "wave" : "wave2") : id === "sub" || id === "wifi4" ? "hang" : "wave";
    const omPose = id === "sub" || id === "wifi4" ? { pose: "phone", held: "popcorn", expr: "grin" } : id === "oldman" ? { pose: Math.floor(f / 6) % 2 ? "hi" : "hi2", expr: "grin" } : { pose: wave, expr: "smile" };
    person({ ...om, ...omPose, blink: bl(31), x: -1.45, y: id === "oldman" ? 0.5 : 0.25, z: ZF - 0.75, h: 1.75, mode: "stand", lit: 1.2, shake: id === "oldman" ? f * 0.3 : 0 });
    person({ outfit: "winA", seed: 41, expr: "smile_closed", pose: "mugHold", held: "mug", blink: bl(41), x: 1.95, y: 0, z: ZF - 0.8, h: 1.7, mode: "stand", lit: 1.1 });
    person({ outfit: "winB", seed: 42, expr: "neutral", pose: "phone", held: "phone", glow: true, blink: bl(42), x: -4.4, y: 3, z: ZF - 0.8, h: 1.75, mode: "stand", lit: 1.1 });
    person({ outfit: "kidPj", seed: 43, expr: "laugh", pose: "hang", blink: bl(43), x: 4.8, y: -3, z: ZF - 0.7, h: 1.3, mode: "stand", lit: 1.1 });
  }
  // ---------- masked man on my balcony ----------
  const mk = { outfit: "masked", seed: 51, blink: 0, held: "crowbar" };
  if (id === "tvPov") { const rise = smooth((f - 352) / 30); if (f >= 352) person({ ...mk, eyeGlow: f >= 380, expr: "stern", pose: "pocket", x: 1.2, y: lerp(-0.7, 0, rise), z: -2.75, h: 1.82, mode: "stand", lit: 1.0 }); }
  if (id === "eyes") person({ ...mk, eyeGlow: true, expr: "stern", pose: "raise", x: 1.2, y: -0.3, z: -2.8, h: 1.8, mode: "stand", lit: 0.7 });
  if (id === "fake") person({ ...mk, eyeGlow: true, expr: "stern", pose: f > 566 ? "armOut" : "raise", x: lerp(1.2, 0.95, smooth((f - 540) / 50)), y: -0.1, z: -2.7, h: 1.85, mode: "stand", lit: 0.85 });
  if (id === "cops" || id === "cops2") {
    const tug = Math.sin(f * 0.9) * 0.03, dx = id === "cops2" ? -1.1 * smooth((f - 668) / 50) : 0;
    person({ ...mk, held: undefined, eyeGlow: true, expr: "pained", pose: "shrug", x: 0.75 + tug + dx, y: 0, z: -3.05, h: 1.82, mode: "stand", shake: f, lit: 1.0, rz: tug * 2 + (id === "cops2" ? 0.12 : 0) });
    person({ outfit: "cop", seed: 61, expr: "stern", pose: "grab", blink: bl(61), x: 0.28 + dx, y: 0, z: -3.0, h: 1.8, mode: "stand", lit: 1.0, look: 1 });
    person({ outfit: "cop2", seed: 62, expr: "stern", pose: "grab", blink: bl(62), x: 1.22 + dx, y: 0, z: -3.0, h: 1.82, mode: "stand", lit: 1.0, look: -1, flip: true });
    person({ ...me, expr: "shock", pose: "ear", held: "phone", blink: 0, x: id === "cops" ? -0.15 : 0.05, y: 0, z: -1.7, h: 1.78, mode: "stand", lit: 1.0 });
  }
  if (id === "blockPov") person({ ...mk, eyeGlow: true, expr: "stern", pose: "hang", x: 0.72, y: 0, z: -2.85, h: 1.82, mode: "stand", lit: 0.8 });
  W.rail.visible = !["cops", "cops2", "binoc", "blockPov"].includes(id);
  if (id === "cops" || id === "cops2") { const r = (Math.floor(f / 4) % 2) === 0; const gr = O.createLinearGradient(r ? 0 : 1080, 0, r ? 300 : 780, 0); gr.addColorStop(0, r ? "rgba(255,40,40,.45)" : "rgba(40,90,255,.45)"); gr.addColorStop(1, "rgba(0,0,0,0)"); O.fillStyle = gr; O.fillRect(0, 0, 1080, 1920); }
  // ---------- me ----------
  if (UI_SHOTS.includes(id) && id !== "wifi4") person({ ...me, ...sofa, expr: "shock", pose: "phone", held: "phone", glow: true, blink: 0 });
  if (id === "wifi4") person({ ...me, ...sofa, expr: "laugh", pose: "phone", held: "phone", glow: true, blink: bl(21) });
  if (id === "meSofa") person({ ...me, ...sofa, expr: f < 74 ? "neutral" : "shock", pose: "phone", held: "phone", glow: true, blink: f < 74 ? bl(21) : 0, shake: f > 74 ? f * 0.5 : 0, headTilt: f < 74 ? 0.05 : 0 });
  if (id === "lookOut") person({ ...me, expr: f < 176 ? "nervous" : "shock", pose: f < 176 ? "phone" : "phoneOut", held: "phone", glow: true, blink: bl(21), x: -0.5, y: 0, z: -1.95, h: 1.78, mode: "stand", look: -1 });
  if (id === "tvPov") person({ ...me, ...sofa, expr: f < 400 ? "nervous" : "shock", pose: "phone", held: "phone", glow: true, blink: f < 400 ? bl(21) : 0, look: f > 380 && f < 410 ? 1 : 0 });
  if (id === "eyes") person({ ...me, ...sofa, expr: "nervous", pose: "phone", held: "phone", glow: true, blink: 0, look: (Math.floor(f / 10) % 2) ? 1 : 0, shake: f * 0.4 });
  if (id === "fake") person({ ...me, ...sofa, expr: f < 560 ? "nervous" : "smile", pose: "ear", held: "phone", glow: true, blink: bl(21), shake: f * 0.25 });
  if (id === "sub") person({ ...me, ...sofa, expr: "laugh", pose: "cheeks", blink: bl(21) });
  if (id === "dial") person({ ...me, ...sofa, expr: "shock", pose: f < 470 ? "phone" : "ear", held: "phone", glow: true, blink: 0, shake: f * 0.6 });
  if (id === "morning") {
    const give = f >= 752;
    person({ ...om, expr: give ? "grin" : "smile", pose: give ? "boxOut" : "hang", held: give ? "cake" : undefined, blink: bl(31), x: MX - 0.35, y: 0.05, z: -0.95, h: 1.72, mode: "sit" });
    person({ ...me, expr: give ? "grin" : "smile", pose: give ? "hang" : "boxOut", held: give ? undefined : "cake", blink: bl(21), x: MX + 0.4, y: 0, z: -0.45, h: 1.78, mode: "stand", look: -1 });
  }
  if (id === "annoyed") {
    person({ ...om, expr: f < 920 ? "stern" : "grin", pose: f >= 920 ? "point" : (Math.floor(f / 8) % 2) ? "shrug" : "point", blink: bl(31), x: MX - 0.35, y: 0.05, z: -0.95, h: 1.72, mode: "sit", shake: f * 0.2 });
    person({ ...me, expr: "nervous", pose: "hang", blink: bl(21), x: MX + 0.3, y: 0, z: -0.6, h: 1.78, mode: "stand", look: -1 });
  }
  // ---------- overlay ----------
  if (id === "cold" || id === "loop") drawPhone(O, f, 1, -20, id === "cold" ? 1.0 + 0.22 * (1 - ease(f / 12)) : 1.0, 560);
  if (id === "cold" && f < 7) { O.save(); for (let i = 0; i < 6; i++) { O.fillStyle = ["rgba(255,0,80,.35)", "rgba(0,255,220,.3)", "rgba(255,214,10,.3)"][i % 3]; O.fillRect(0, 300 + ((i * 337 + f * 211) % 1300), 1080, 30 + (i * 17) % 60); } O.restore(); }
  if (id === "wifiZoom") drawPhone(O, f, 1, -20, lerp(1.0, 1.28, smooth((f - 104) / 40)), 700);
  if (id === "wifi2") drawPhone(O, f, 2, 254, lerp(1.0, 1.08, smooth((f - 250) / 80)), 700);
  if (id === "wifi3") drawPhone(O, f, 3, 430, lerp(1.04, 1.12, smooth((f - 428) / 60)), 700);
  if (id === "wifi4") drawPhone(O, f, 4, 930, lerp(1.0, 1.06, smooth((f - 936) / 60)), 700);
  if (id === "binoc" || id === "blockPov") binocMask(O);
  if (id === "blockPov") scratch(O, f, 540, 560);
  if (id === "oldman") label(O, "ACROSS THE STREET", 540, 230, "rgba(10,12,20,.85)", "#ffd60a", 54);
  if (id === "cops") label(O, "4 MINUTES LATER", 540, 230, "#ffd60a", "#111", 58);
  if (id === "morning") label(O, "NEXT MORNING", 540, 230, "#ffd60a", "#111", 58);
    const cap = captionsAt(PH, fr / 30);
  const subOn = f >= SUBF;
  const capY = subOn && id !== "loop" ? 1400 : UI_SHOTS.includes(id) ? 1680 : id === "eyes" ? 1730 : id === "binoc" || id === "blockPov" ? 1450 : 1480;
  if (cap) drawCaption(O, cap, capY);
  if (subOn && id !== "loop") subscribeBar(O, f - SUBF, CLICK - SUBF, 1620);
};
