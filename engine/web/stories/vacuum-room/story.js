// "My Robot Vacuum Cleaned a Room I Don't Have" — original first-person suspense short.
// Voice 2 (Kokoro am_michael x1.12). 30 fps. Picture timed to phrases.js.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt, OUTFITS } from "../../people.js";
import { tex, dynTex } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
const SH = [
  { id: "hookA", a: 0, b: 72 },
  { id: "hookB", a: 72, b: 152 },
  { id: "map", a: 152, b: 302 },
  { id: "react1", a: 302, b: 362 },
  { id: "landlord", a: 362, b: 456 },
  { id: "watch", a: 456, b: 513 },
  { id: "roll", a: 513, b: 582 },
  { id: "wait", a: 582, b: 606 },
  { id: "drag", a: 606, b: 654 },
  { id: "gap", a: 654, b: 720 },
  { id: "buzz", a: 720, b: 765 },
  { id: "renamed", a: 765, b: 815 },
  { id: "react2", a: 815, b: 860 },
  { id: "please", a: 860, b: 915 },
  { id: "users", a: 915, b: 982 },
  { id: "landlord2", a: 982, b: 1085 },
  { id: "kitchen", a: 1085, b: 1187 },
  { id: "sub", a: 1187, b: 99999 },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const SHOCK = 103, R4 = 238, CHECK = 333, KNOCKS = [428, 438], BUZZ = 735, BANNER = 770, PLEASE = 864, DANIEL = 950, PREV = 962, SHADOW = 99999, SUB = 1191, OBST = 1128;
const KICKS = [SHOCK, 307, 610, BUZZ, PLEASE, 951, OBST];
const HX = 30; // hallway origin
const HOLE_Z = 0.2, WX = 1.71; // hole in east wall, wardrobe x

let W = {};
const lerp = (a, b, t) => a + (b - a) * t;
const L3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (Math.min(s.b, TOTAL) - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const H = (x, y, z) => [x + HX, y, z];
const sheet = () => P.fabric("#4f74c0", "#ffffff", "check", 3, 3);

OUTFITS.landlord = { jacket: "#8a6a4a", pants: "#4a4a58", boots: "#3a2a22", hat: "hair", hair: "#bdbdbd", skin: "#e8c0a0", build: "stout" };
OUTFITS.neighborLady = { jacket: "#d9534f", pants: "#7a3e3e", boots: "#f2c6d6", hat: "hair", hair: "#2a1a14", dress: "#d9534f", skin: "#a86a48" };
OUTFITS.neighborGuy = { jacket: "#5a9a4a", pants: "#6b5a44", boots: "#3a2a22", hat: "cap", cap: "#f2c14e", skin: "#c99067" };

// ---------------- props made for this story ----------------
const vacuum = (E, parent) => {
  const g = E.group(0, 0, 0, parent);
  E.cyl(0.17, 0.17, 0.075, E.mat("#2b2e36"), 0, 0.012, 0, 32, g);
  E.cyl(0.15, 0.15, 0.01, E.mat("#4a4f5c"), 0, 0.087, 0, 32, g);
  E.cyl(0.045, 0.045, 0.03, E.mat("#e9e4d8"), 0, 0.095, -0.05, 20, g); // lidar bump
  W.vacLed = E.box(0.05, 0.012, 0.012, E.mat("#58c8ff", { emissive: "#58c8ff", ei: 1.4 }), 0, 0.06, 0.168, 0, g);
  E.box(0.12, 0.01, 0.02, E.mat("#e9e4d8"), 0, 0.088, 0.09, 0, g);
  return g;
};
const wardrobe = (E, parent) => {
  const g = E.group(WX, 0, HOLE_Z, parent);
  const wd = E.mat(P.wood("#8a5a35"));
  E.box(0.56, 1.78, 1.1, wd, 0, 0.15, 0, 0, g);
  E.box(0.6, 0.05, 1.16, E.mat("#6b4428"), 0, 1.93, 0, 0, g);
  for (const sz of [-1, 1]) for (const sx of [-1, 1]) E.box(0.05, 0.15, 0.05, E.mat("#3b2a1a"), sx * 0.23, 0, sz * 0.5, 0, g);
  for (const sz of [-1, 1]) { E.box(0.02, 1.66, 0.52, E.mat(P.wood("#9a6a40")), -0.285, 0.21, sz * 0.27, 0, g); E.box(0.03, 0.2, 0.03, E.mat("#d7b450"), -0.3, 1.0, sz * 0.05, 0, g); }
  E.box(0.25, 0.3, 0.3, E.mat("#3b5b9a"), 0.05, 1.98, 0.2, 0.2, g); // suitcase on top
  return g;
};

export const build = (E) => {
  // ================= BEDROOM (origin) =================
  const r = S.room({ x: 0, z: 0, w: 4, d: 4, h: 2.6, floor: P.planks("#b9814f", 3, 3), wall: P.wallpaper("#8fa9c2", "#7f99b3", 3, 1.5), ceil: P.plaster("#e9e1d3", 2, 2), walls: ["n", "w"] });
  // east wall built by hand with a low gap at HOLE_Z
  const wallM = E.mat(P.wallpaper("#8fa9c2", "#7f99b3", 3, 1.5)), sk = E.mat("#f3efe6");
  const hw0 = HOLE_Z - 0.22, hw1 = HOLE_Z + 0.22, gh = 0.2;
  const seg = (z0, z1, y0, h, skirt) => { const L = z1 - z0; E.box(0.12, h, L, wallM, 2.06, y0, (z0 + z1) / 2, 0, r).castShadow = false; if (skirt) E.box(0.16, 0.12, L, sk, 2.06, 0, (z0 + z1) / 2, 0, r); };
  seg(-2.12, hw0, 0, 2.6, true); seg(hw1, 2.0, 0, 2.6, true); seg(hw0, hw1, gh, 2.6 - gh, false);
  W.gapTex = dynTex(512, 232);
  const gp = E.plane(0.44, gh, new E.THREE.MeshBasicMaterial({ map: W.gapTex.tex, toneMapped: false }), 2.115, 0, HOLE_Z, -Math.PI / 2, 0, r); gp.position.y = gh / 2; gp.userData.noink = true;
  E.box(0.13, 0.005, 0.44, E.mat("#3a2a20"), 2.06, 0, HOLE_Z, 0, r); // tunnel floor
  S.window_(r, 1.0, 0.95, -1.99, 0, 1.0, 1.25, true); S.curtains(r, 1.0, 0.75, -2.0, 0, 1.4, 1.65, "#c75d4e");
  S.bed(r, -0.6, -0.8, 0, sheet());
  W.blanket = S.blanket(r, -0.6, 0.55, -0.3, 0, sheet(), 1.46, 1.3, 0.2);
  S.nightstand(r, 0.55, -1.6, 0); S.lamp(r, 0.72, 0.55, -1.72, false);
  W.clock = S.clock(r, 0.42, 0.55, -1.62, -0.25);
  S.glass(r, 0.72, 0.55, -1.44, 0.6);
  S.posterOn(r, -1.94, 1.55, 0.35, Math.PI / 2, "planet", 1, 0.55);
  S.posterOn(r, 0.2, 1.7, -1.93, 0, "game", 2, 0.42);
  S.shelf(r, -1.88, 1.75, -0.6, Math.PI / 2, 0.9, 10, 2);
  S.rug(r, 0.2, 0.9, 1.9, 1.2, "#b0473f"); S.plant(r, -1.6, 0, 1.5, 1.1);
  E.box(0.5, 0.06, 0.35, E.mat("#e45b4b"), -1.5, 0, 0.9, 0.4, r);
  // dock under the window
  E.box(0.2, 0.12, 0.1, E.mat("#2b2e36"), 1.35, 0, -1.94, 0, r);
  W.dockLed = E.box(0.03, 0.015, 0.01, E.mat("#5cff8a", { emissive: "#5cff8a", ei: 1.2 }), 1.35, 0.09, -1.885, 0, r);
  W.vac = vacuum(E, r);
  W.ward = wardrobe(E, r);
  W.scrape = []; for (const dz of [-0.5, 0.5]) for (const dx of [-0.23, 0.23]) { const m = E.box(0.03, 0.004, 1, E.mat("#5a3a22"), WX + dx, 0.001, HOLE_Z, 0, r); m.castShadow = false; W.scrape.push([m, dz]); }
  W.phoneLap = S.phone(r, -0.6, 0.9, -0.32); W.phoneLap.group.rotation.set(-1.05, 0, 0);
  // ================= HALLWAY (x = HX) =================
  const hw = E.group(HX, 0, 0);
  E.box(2.4, 0.1, 13, E.mat(P.carpet("#3f6f8f", 2, 8)), 0, -0.1, 0, 0, hw).castShadow = false;
  E.box(2.4, 0.1, 13, E.mat(P.plaster("#e9e1d3", 2, 8)), 0, 2.6, 0, 0, hw).castShadow = false;
  const hwM = E.mat(P.wallpaper("#e0cfa0", "#d4c290", 8, 1.5));
  for (const sx of [-1, 1]) { E.box(0.12, 2.6, 13, hwM, sx * 1.26, 0, 0, 0, hw).castShadow = false; E.box(0.04, 0.12, 13, E.mat("#f3efe6"), sx * 1.19, 0, 0, 0, hw); E.box(0.03, 0.05, 13, E.mat("#8a5a35"), sx * 1.19, 0.95, 0, 0, hw); }
  E.box(2.4, 2.6, 0.12, hwM, 0, 0, -6.5, 0, hw); E.box(2.4, 2.6, 0.12, hwM, 0, 0, 6.5, 0, hw);
  S.window_(hw, 0, 0.9, -6.43, 0, 1.0, 1.3, false);
  W.myDoor = S.door(hw, -1.2, 0, Math.PI / 2, 0, "#6a4a8a", "#2a2440"); S.plaque(W.myDoor, "3B");
  W.oppDoor = S.door(hw, 1.2, 1.6, -Math.PI / 2, 0, "#3e6d8c", "#e8d8b8"); S.plaque(W.oppDoor, "3C");
  S.plaque(S.door(hw, 1.2, -3.0, -Math.PI / 2, 0, "#8c5a3e"), "3A");
  S.plaque(S.door(hw, -1.2, -3.6, Math.PI / 2, 0, "#3e8c6a"), "3D");
  S.plaque(S.door(hw, -1.2, 3.8, Math.PI / 2, 0, "#8c3e4a"), "3F");
  E.plane(0.7, 0.45, E.mat(P.doormat("HI")), -0.75, 0.006, 0, 0, -Math.PI / 2, hw);
  S.plant(hw, 1.0, 0, -5.9, 1.3); S.plant(hw, -1.0, 0, 6.0, 1.2, "#4a7bd0");
  S.posterOn(hw, -1.19, 1.4, -1.8, Math.PI / 2, "wave", 3, 0.5); S.posterOn(hw, 1.19, 1.4, -0.6, -Math.PI / 2, "game", 4, 0.45);
  E.box(0.12, 0.08, 0.28, E.mat("#2b2b33"), 1.0, 0, 2.35, 0, hw); E.box(0.12, 0.08, 0.28, E.mat("#2b2b33"), 0.86, 0, 2.4, 0, hw);
  // old moving box with a name by my door

  for (const z of [-4.5, -1.5, 1.5, 4.5]) E.box(0.5, 0.05, 0.5, E.mat("#fff4d8", { emissive: "#fff1c8", ei: 1 }), 0, 2.55, z, 0, hw);
};

// ---------------- screens ----------------
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const vacIcon = (g, x, y, s) => { g.fillStyle = "#58c8ff"; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.fillStyle = "#101624"; g.beginPath(); g.arc(x, y, s * 0.62, 0, 7); g.fill(); g.fillStyle = "#e9e4d8"; g.beginPath(); g.arc(x, y - s * 0.15, s * 0.25, 0, 7); g.fill(); };
const drawMap = (g, f, o) => {
  // floor plan in the box (30..510, 300..860)
  g.fillStyle = "#18203a"; rr(g, 24, 290, 492, 580, 28); g.fill();
  const room = (x, y, w, h, col, label, a = 1) => { g.save(); g.globalAlpha = a; g.fillStyle = col; rr(g, x, y, w, h, 10); g.fill(); g.fillStyle = "#fff"; g.font = "800 38px 'Fira Sans'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, x + w / 2, y + h / 2); g.restore(); };
  room(48, 314, 200, 196, "#d9a63a", "Kitchen");
  room(256, 314, 236, 196, "#3f9a5a", "Living");
  room(48, 518, 268, 330, "#3f6fc0", "Bedroom");
  // the wall line between bedroom and room 4
  if (o.r4 > 0) {
    const pulse = 0.75 + 0.25 * Math.sin(f * 0.35);
    g.save(); g.globalAlpha = o.r4; g.fillStyle = `rgba(229,50,45,${pulse})`; rr(g, 330, 600, 160, 170, 10); g.fill();
    g.strokeStyle = "#ffe14a"; g.lineWidth = 6; g.setLineDash([14, 10]); rr(g, 330, 600, 160, 170, 10); g.stroke(); g.setLineDash([]);
    g.fillStyle = "#fff"; g.font = "800 34px 'Fira Sans'"; g.textAlign = "center"; g.textBaseline = "middle";
    if (o.please) { g.font = "800 80px 'Archivo Black'"; g.fillText("!", 410, 690); }
    else { g.font = "800 36px 'Fira Sans'"; g.fillText("Room 4", 410, 660); g.font = "800 50px 'Fira Sans'"; g.fillText("?", 410, 718); }
    g.restore();
  }
  g.fillStyle = "#e9e4d8"; g.fillRect(316, 518, 14, 330); // thick wall
  // cleaning path
  g.save(); g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 5; g.setLineDash([10, 9]); g.beginPath();
  const pts = [[150, 420], [380, 420], [380, 470], [120, 470], [120, 600], [260, 600], [260, 690], [120, 690], [120, 780], [290, 780], [290, 685], [400, 685], [460, 720]];
  const n = Math.max(2, Math.floor(pts.length * Math.min(1, o.path))); pts.slice(0, n).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.restore();
  const [vx, vy] = pts[n - 1]; vacIcon(g, vx, vy, 16);
  if (o.obst > 0) {
    const k = ease(o.obst), p = 0.6 + 0.4 * Math.sin(f * 0.45);
    g.save(); g.globalAlpha = k;
    g.fillStyle = `rgba(229,50,45,${0.45 * p})`; g.beginPath(); g.arc(148, 468, 40, 0, 7); g.fill();
    g.fillStyle = "#e5322d"; g.strokeStyle = "#fff"; g.lineWidth = 4; g.beginPath(); g.arc(148, 450, 12, 0, 7); g.fill(); g.stroke(); rr(g, 134, 464, 28, 36, 10); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.font = "800 22px 'Fira Sans'"; g.textAlign = "center"; g.fillText("F", 148, 458); // standing figure
    g.restore();
  }
};
const drawApp = (g, w, h, f, o) => {
  const sc = w / 540; g.save(); g.scale(sc, sc);
  g.fillStyle = "#0e1322"; g.fillRect(0, 0, 540, 1160);
  g.fillStyle = "#e8edf2"; g.font = "600 26px 'Fira Sans'"; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillText(o.clock, 34, 46); g.textAlign = "right"; g.fillText("▮▮▮  23%", 506, 46);
  if (o.mode === "users") {
    g.textAlign = "left"; g.fillStyle = "#fff"; g.font = "800 54px 'Fira Sans'"; g.fillText("Shared with", 34, 160);
    g.fillStyle = "#8c96aa"; g.font = "600 32px 'Fira Sans'"; g.fillText("RoboVac · Flat 3B", 34, 212);
    const row = (y, av, avCol, name, sub, hl) => {
      g.fillStyle = hl ? "#2a1d24" : "#18203a"; rr(g, 24, y, 492, 200, 28); g.fill();
      if (hl) { g.strokeStyle = "#e5322d"; g.lineWidth = 6; rr(g, 24, y, 492, 200, 28); g.stroke(); }
      g.fillStyle = avCol; g.beginPath(); g.arc(100, y + 100, 54, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "800 40px 'Fira Sans'"; g.textAlign = "center"; g.fillText(av, 100, y + 114);
      g.textAlign = "left"; g.fillStyle = "#fff"; g.font = "800 50px 'Fira Sans'"; g.fillText(name, 176, y + 90); g.fillStyle = "#c3cad8"; g.font = "600 36px 'Fira Sans'"; g.fillText(sub, 176, y + 144);
    };
    row(260, "ME", "#3f6fc0", "You", "Owner", false);
    const hl = f >= DANIEL;
    row(490, "F", "#8a6a4a", "Frank", hl ? "Landlord" : "Joined 2018", hl);
    if (hl) {
      const k = ease((f - DANIEL) / 8), p = 0.55 + 0.45 * Math.sin(f * 0.4);
      g.save(); g.globalAlpha = k; g.fillStyle = "#123a22"; rr(g, 24, 720, 492, 96, 48); g.fill();
      g.fillStyle = `rgba(92,255,138,${p})`; g.beginPath(); g.arc(80, 768, 18, 0, 7); g.fill();
      g.fillStyle = "#5cff8a"; g.font = "800 42px 'Fira Sans'"; g.fillText("Active now", 116, 783); g.restore();
    }
    if (f >= PREV) {
      const k = ease((f - PREV) / 8);
      g.save(); g.globalAlpha = k; g.fillStyle = "#ffe14a"; rr(g, 24, 846, 492, 150, 30); g.fill(); g.fillStyle = "#111"; g.font = "800 40px 'Fira Sans'"; g.textAlign = "center"; g.fillText("Last cleaned:", 270, 906); g.fillText("Room 4 · 3:40 AM", 270, 960); g.restore();
    }
    g.restore(); return;
  }
  vacIcon(g, 62, 120, 28); g.textAlign = "left"; g.fillStyle = "#fff"; g.font = "800 42px 'Fira Sans'"; g.fillText("RoboVac", 104, 135);
  if (o.banner === undefined && !o.obst) { g.fillStyle = "#2e9e57"; rr(g, 34, 180, 330, 62, 31); g.fill(); g.fillStyle = "#fff"; g.font = "700 32px 'Fira Sans'"; g.fillText("✓ Cleaning done", 56, 222);
  g.fillStyle = "#aab3c5"; g.font = "600 30px 'Fira Sans'"; g.fillText("3:40 AM", 384, 222); }
  drawMap(g, f, o);
  if (o.obst > 0) {
    const k = ease(o.obst), y = 900 + (1 - k) * 80;
    g.save(); g.globalAlpha = k; g.fillStyle = "#f5f6f8"; rr(g, 24, y, 492, 210, 30); g.fill();
    g.fillStyle = "#8a6a4a"; g.beginPath(); g.arc(98, y + 88, 50, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "800 50px 'Fira Sans'"; g.textAlign = "center"; g.fillText("F", 98, y + 106);
    g.textAlign = "left"; g.fillStyle = "#101318"; g.font = "800 44px 'Fira Sans'"; g.fillText("Frank · Kitchen", 166, y + 82);
    g.fillStyle = "#2e9e57"; g.font = "800 38px 'Fira Sans'"; g.fillText("● Active now", 166, y + 140);
    g.fillStyle = "#6a7280"; g.font = "600 30px 'Fira Sans'"; g.fillText("Shared user · 3:58 AM", 166, y + 186);
    g.restore(); g.restore(); return;
  }
  // bottom card
  if (o.card > 0) {
    const k = ease(o.card), y = 900 + (1 - k) * 80;
    g.save(); g.globalAlpha = k; g.fillStyle = "#f5f6f8"; rr(g, 24, y, 492, o.please ? 210 : 200, 30); g.fill();
    g.fillStyle = "#e5322d"; rr(g, 50, y + 34, 96, 96, 20); g.fill(); g.fillStyle = "#fff"; g.font = "800 50px 'Archivo Black'"; g.textAlign = "center"; g.fillText("4", 98, y + 100);
    g.textAlign = "left";
    if (o.please) { g.fillStyle = "#6a7280"; g.font = "700 30px 'Fira Sans'"; g.fillText("Room 4 is now called:", 170, y + 62); g.fillStyle = "#c81e1e"; g.font = "800 40px 'Fira Sans'"; g.fillText("“Please put the", 170, y + 116); g.fillText("wardrobe back.”", 170, y + 164); }
    else { g.fillStyle = "#101318"; g.font = "800 46px 'Fira Sans'"; g.fillText("Room 4", 170, y + 78);
    g.fillStyle = o.checked ? "#2e9e57" : "#8c96aa"; g.font = "700 36px 'Fira Sans'"; g.fillText(o.checked ? "✓ Cleaned · 40 min" : "Cleaning…", 170, y + 130); }
    g.restore();
  }
  if (o.banner !== undefined && o.banner >= 0) {
    const k = ease(o.banner / 8), y = -200 + 220 * k;
    g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 24; g.fillStyle = "rgba(245,246,248,.98)"; rr(g, 10, y, 520, 200, 30); g.fill(); g.shadowBlur = 0;
    vacIcon(g, 70, y + 62, 26); g.fillStyle = "#101318"; g.font = "800 32px 'Fira Sans'"; g.fillText("RoboVac", 110, y + 72); g.fillStyle = "#6a7280"; g.font = "500 26px 'Fira Sans'"; g.fillText("now", 452, y + 72);
    g.fillStyle = "#101318"; g.font = "700 40px 'Fira Sans'"; g.fillText("Room 4 was renamed", 36, y + 126); g.fillText("by another user.", 36, y + 172);
  }
  g.restore();
};
const drawGap = (g, w, h, f, o) => {
  g.fillStyle = "#07060a"; g.fillRect(0, 0, w, h);
  if (o.warm > 0 && false) {
    g.fillStyle = "#5a3a26"; g.fillRect(0, 0, w, h * 0.62); // far wall
    g.fillStyle = "#8a5a36"; g.fillRect(0, h * 0.62, w, h * 0.38); // floor
    const gr = g.createRadialGradient(w * 0.4, h * 0.3, 4, w * 0.4, h * 0.4, w * 0.6); gr.addColorStop(0, "rgba(255,200,120,.95)"); gr.addColorStop(1, "rgba(255,170,90,0)");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // the vacuum parked inside
    g.fillStyle = "#1a1c22"; rr(g, w * 0.62, h * 0.6, w * 0.22, h * 0.2, 18); g.fill();
    const vg = g.createLinearGradient(0, 0, 0, h); vg.addColorStop(0, "rgba(0,0,0,.55)"); vg.addColorStop(0.25, "rgba(0,0,0,0)"); vg.addColorStop(0.8, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.45)"); g.fillStyle = vg; g.fillRect(0, 0, w, h);
  }
  if (o.led) {
    const vg = g.createRadialGradient(w * 0.72, h * 0.75, 4, w * 0.72, h * 0.75, w * 0.4); vg.addColorStop(0, "rgba(88,200,255,.28)"); vg.addColorStop(1, "rgba(88,200,255,0)"); g.fillStyle = vg; g.fillRect(0, 0, w, h);
    g.fillStyle = "#14202c"; rr(g, w * 0.56, h * 0.62, w * 0.32, h * 0.26, 24); g.fill(); g.strokeStyle = "rgba(120,210,255,.55)"; g.lineWidth = 4; g.beginPath(); g.moveTo(w * 0.58, h * 0.64); g.lineTo(w * 0.86, h * 0.64); g.stroke();
  }
  if (o.led) { const on = f % 24 < 14; if (on) { const lg = g.createRadialGradient(w * 0.72, h * 0.72, 1, w * 0.72, h * 0.72, 30); lg.addColorStop(0, "rgba(88,200,255,1)"); lg.addColorStop(1, "rgba(88,200,255,0)"); g.fillStyle = lg; g.fillRect(0, 0, w, h); g.fillStyle = "#bff0ff"; g.fillRect(w * 0.72 - 16, h * 0.72 - 5, 32, 10); } }
  if (o.feet !== undefined && o.feet > -0.2 && o.feet < 1.2) {
    // two dark feet walking past the light, left to right
    const x = lerp(-0.15, 1.15, o.feet) * w, st = Math.sin(o.feet * 18) * 18;
    g.fillStyle = "#020203";
    for (const [dx, lift] of [[-40, st], [40, -st]]) { rr(g, x + dx - 34, h * 0.42 - Math.max(0, lift) * 0.6, 70, h * 0.46, 16); g.fill(); rr(g, x + dx - 24, h * 0.82 - 16 - Math.max(0, lift) * 0.6, 92, 32, 14); g.fill(); }
  }
};

// ---------------- lights ----------------
const NIGHT_BED = { bg: "#0b1228", sky: "#6b85c8", ground: "#1b1830", hemi: 1.0, amb: 0.3, ambCol: "#6b7fc0", sun: { color: "#a9bfff", i: 0.95, dir: [0.35, 0.9, -1], at: [0.2, 0.5, -0.6], size: 3.4 }, tint: "#a9b8ea" };
const withPts = (L, pts) => ({ ...L, points: [...(L.points ?? []), ...pts].slice(0, 4) });
const phoneGlow = (pos, i = 1.6) => ({ color: "#bfe6ff", i, pos, dist: 2.2 });
const HALL_DAY = { bg: "#b8d4ef", sky: "#ffffff", ground: "#8a6a5a", hemi: 0.95, amb: 0.35, ambCol: "#fff1dc", sun: { i: 0 },
  points: [{ color: "#fff6e0", i: 2.0, pos: H(0, 2.4, -1.5), dist: 6 }, { color: "#fff6e0", i: 2.0, pos: H(0, 2.4, 1.5), dist: 6 }, { color: "#fff6e0", i: 1.8, pos: H(0, 2.0, -5.5), dist: 6 }], tint: "#ffffff" };
const NG = { sat: 1.12, gain: [1.08, 1.08, 1.12], lift: [0.012, 0.016, 0.04], vig: 0.38 };
const DG = { sat: 1.1, gain: [1.04, 1.0, 0.96], lift: [0.01, 0.008, 0], vig: 0.22 };
const PHONE_C = [-0.6, 0.861, -0.253], PHONE_N = [0, 0.867, 0.498];

// ---------------- vacuum + wardrobe motion ----------------
const path = (pts, t) => { // piecewise linear by segment length
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let s = Math.max(0, Math.min(1, t)) * tot;
  for (let i = 0; i < L.length; i++) { if (s <= L[i] || i === L.length - 1) { const u = L[i] ? Math.min(1, s / L[i]) : 0; const a = pts[i], b = pts[i + 1]; return { x: lerp(a[0], b[0], u), z: lerp(a[1], b[1], u), yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) }; } s -= L[i]; }
};
const vacAt = (f) => {
  if (f < 72) return { ...path([[WX, HOLE_Z], [1.15, HOLE_Z + 0.1], [1.25, -0.9], [1.35, -1.72]], (f + 8) / 80), vis: true };
  if (f < 456) return { x: 1.35, z: -1.72, yaw: Math.PI, vis: true };
  if (f < 513) return { ...path([[1.35, -1.72], [1.3, -1.2], [1.1, -0.5]], (f - 456) / 57), vis: true };
  if (f < 606) { const p = path([[1.05, -0.4], [0.95, 0.3], [1.2, HOLE_Z], [WX, HOLE_Z], [2.35, HOLE_Z]], (f - 500) / 78); return { ...p, vis: p.x < 2.3 }; }
  return { x: 0, z: 0, yaw: 0, vis: false };
};
const wardZ = (f) => {
  if (f < 606) return HOLE_Z;
  if (f < 1180) return HOLE_Z + 0.95 * ease((f - 610) / 34);
  return HOLE_Z - 0.95 * (1 - smooth((f - 1196) / 46));
};

// ---------------- frame ----------------
export const frame = (E, f) => {
  const s = shotAt(f), id = s.id;
  let cam, light = NIGHT_BED, dof = { cInf: 0 }, grade = NG, flash = 0;
  const v = vacAt(f);
  const vacLight = { color: "#9fe0ff", i: 1.1, pos: [v.x, 0.35, v.z], dist: 1.6 };
  if (id === "hookA") {
    const v0 = vacAt(Math.max(f, 0));
    cam = { pos: [v0.x - 0.75, 0.62, v0.z + 1.15], look: [v0.x + 0.05, 0.12, v0.z - 0.1], fov: 42 };
    light = withPts(NIGHT_BED, [vacLight]); dof = { cInf: 5, focus: 1.9 };
  } else if (id === "hookB" || id === "buzz" || id === "sub" || id === "react1" || id === "react2") {
    cam = id === "react1" || id === "react2" ? mv(f, s, { pos: [-0.5, 1.28, 0.3], look: [-0.6, 1.2, -1.2], fov: 34 }, { pos: [-0.52, 1.27, 0.05], look: [-0.6, 1.21, -1.2], fov: 32 }, (x) => x) : id === "sub" ? mv(f, s, { pos: [-0.3, 1.25, 0.8], look: [-0.6, 1.05, -1.2], fov: 40 }, { pos: [-0.38, 1.22, 0.55], look: [-0.6, 1.07, -1.2], fov: 37 }) : id === "hookB" ? mv(f, s, { pos: [-0.3, 1.25, 0.75], look: [-0.6, 1.05, -1.2], fov: 38 }, { pos: [-0.36, 1.22, 0.5], look: [-0.6, 1.07, -1.2], fov: 35 }, ease)
      : mv(f, s, { pos: [-0.85, 1.25, 0.55], look: [-0.6, 1.08, -1.2], fov: 38 }, { pos: [-0.8, 1.24, 0.35], look: [-0.6, 1.1, -1.2], fov: 36 });
    light = withPts(NIGHT_BED, [phoneGlow([-0.6, 0.95, -0.95], 1.8)]); dof = { cInf: 7, focus: 1.8 };
  } else if (["map", "room4", "renamed", "please", "users", "kitchen"].includes(id)) {
    const at = (d) => [PHONE_C[0], PHONE_C[1] + PHONE_N[1] * d, PHONE_C[2] + PHONE_N[2] * d];
    const n = ["map", "room4", "renamed", "please", "users", "kitchen"].indexOf(id);
    const d0 = id === "please" || id === "kitchen" ? 0.27 : 0.29, d1 = id === "please" || id === "kitchen" ? 0.25 : 0.268;
    const rl = id === "users" ? 0.3 : 1;
    cam = mv(f, s, { pos: at(d0), look: PHONE_C, fov: 40, roll: rl * (n % 2 ? 0.04 : -0.035) }, { pos: at(d1), look: PHONE_C, fov: 40, roll: rl * (n % 2 ? 0.015 : -0.015) }, id === "map" ? (x) => x : smooth);
    dof = { cInf: 12, focus: 0.32 }; light = withPts(NIGHT_BED, [phoneGlow([-0.6, 1.05, -0.2], 0.6)]);
    if (id === "please" && f >= PLEASE && f < PLEASE + 6) flash = 0.5 * (1 - (f - PLEASE) / 6);
  } else if (id === "landlord") {
    cam = mv(f, s, { pos: H(0.75, 1.5, 3.9), look: H(-0.2, 1.1, 0.2), fov: 44 }, { pos: H(0.7, 1.48, 3.6), look: H(-0.2, 1.12, 0.2), fov: 43 });
    light = HALL_DAY; grade = DG; dof = { cInf: 4, focus: 2.6 };
  } else if (id === "landlord2") {
    cam = mv(f, s, { pos: H(0.55, 1.45, 2.9), look: H(-0.45, 1.3, 0.85), fov: 40 }, { pos: H(0.2, 1.42, 2.0), look: H(-0.45, 1.36, 0.85), fov: 36 }, ease);
    light = { ...HALL_DAY, hemi: 0.6, points: HALL_DAY.points.map((q) => ({ ...q, i: q.i * 0.7 })) }; grade = { sat: 0.35, gain: [1.08, 0.98, 0.88], lift: [0.03, 0.02, 0.0], vig: 0.55 }; dof = { cInf: 5, focus: 2.2 };
    if (f < 988) flash = 1 - (f - 982) / 6;
  } else if (id === "watch") {
    cam = mv(f, s, { pos: [0.15, 1.35, 2.05], look: [0.62, 0.68, -0.6], fov: 46 }, { pos: [0.2, 1.3, 1.85], look: [0.65, 0.66, -0.55], fov: 45 });
    light = withPts(NIGHT_BED, [vacLight, phoneGlow([0.45, 1.15, -0.1], 1.2)]); dof = { cInf: 5, focus: 1.9 };
  } else if (id === "wait") {
    cam = mv(f, s, { pos: [0.25, 1.4, 1.2], look: [0.45, 1.25, -0.25], fov: 40 }, { pos: [0.27, 1.38, 1.05], look: [0.45, 1.26, -0.25], fov: 38 });
    light = withPts(NIGHT_BED, [phoneGlow([0.45, 1.15, -0.1], 1.2)]); dof = { cInf: 6, focus: 1.4 };
  } else if (id === "roll") {
    const tgt = [Math.min(v.x, 1.75), 0.08, v.z];
    const late = f > 570 ? smooth((f - 570) / 30) : 0;
    cam = { pos: [lerp(0.05, 0.45, late), lerp(0.7, 0.38, late), lerp(1.65, 1.1, late)], look: L3([tgt[0], 0.25, tgt[2]], [1.65, 0.1, HOLE_Z], late), fov: 42 };
    const under = f > 560 ? Math.max(0, 1 - (f - 572) / 26) : 1;
    light = withPts(NIGHT_BED, [{ ...vacLight, pos: [Math.min(v.x, 1.8), 0.1, v.z], i: 1.3 * under }]); dof = { cInf: 6, focus: 1.3 };
  } else if (id === "drag") {
    cam = id === "drag" ? mv(f, s, { pos: [-0.35, 1.55, -1.7], look: [1.6, 0.8, 0.2], fov: 50 }, { pos: [-0.28, 1.5, -1.55], look: [1.6, 0.78, 0.4], fov: 49 })
      : mv(f, s, { pos: [-0.75, 1.4, 2.75], look: [1.2, 0.85, 0.2], fov: 46 }, { pos: [-0.6, 1.36, 2.5], look: [1.2, 0.86, 0.2], fov: 45 });
    light = withPts(NIGHT_BED, [{ color: "#58c8ff", i: f >= 626 ? (f % 24 < 14 ? 0.9 : 0.4) : 0, pos: [1.98, 0.05, HOLE_Z], dist: 0.9 }, { color: "#bcd0ff", i: 0.9, pos: [1.0, 2.2, 0.3], dist: 3 }]); dof = { cInf: 4, focus: 2.8 };
  } else if (id === "gap" || id === "leave") {
    const push = id === "leave" ? 0.15 : 0;
    cam = mv(f, s, { pos: [0.45, 0.62, 0.55], look: [2.05, 0.25, HOLE_Z], fov: 40 }, { pos: [0.65, 0.55, 0.48], look: [2.05, 0.22, HOLE_Z], fov: 38 });
    light = withPts(NIGHT_BED, [{ color: "#58c8ff", i: f % 24 < 14 ? 0.6 : 0.1, pos: [1.96, 0.05, HOLE_Z], dist: 0.7 }, { color: "#ffffff", i: 1.3, pos: [1.2, 0.35, 0.45], dist: 1.6 }]); dof = { cInf: 1.5, focus: 1.6 };
  }
  const kk = kick(f, KICKS);
  if (kk) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; cam.pos[1] += kk * 0.02; cam.look[1] += kk * 0.02; cam.roll = (cam.roll ?? 0) + kk * 0.012; }
  return { cam, light, dof, grade, flash, shot: id };
};

// ---------------- place ----------------
export const place = (E, f, st) => {
  const id = st.shot;
  const v = vacAt(f);
  W.vac.visible = v.vis; W.vac.position.set(v.x, 0, v.z); W.vac.rotation.y = v.yaw;
  W.ward.position.z = wardZ(f);
  const moving = f >= 610 && f < 644;
  for (const [m, dz] of W.scrape) { const z0 = HOLE_Z + dz, z1 = W.ward.position.z + dz, L = Math.max(0.001, z1 - z0); m.visible = f >= 610 && f < 1187 && L > 0.02; m.scale.z = L; m.position.z = (z0 + z1) / 2; }
  W.ward.rotation.x = moving ? 0.012 * Math.sin(f * 1.7) : 0;
  W.clock.screen.set("340", (g, w, h) => { g.fillStyle = "#0a0505"; g.fillRect(0, 0, w, h); g.fillStyle = "#ff4a3d"; g.shadowColor = "#ff2a1d"; g.shadowBlur = 18; g.font = "700 88px 'DejaVu Sans Mono'"; g.textAlign = "center"; g.fillText("3:40", w / 2 - 14, 86); g.shadowBlur = 0; g.font = "700 20px 'Fira Sans'"; g.fillText("AM", w - 26, 40); });
  // gap texture
  const gapO = { warm: 0, led: f >= 606, feet: id === "leave" ? (f - SHADOW) / 36 : undefined };
  const gk = `${gapO.warm}|${gapO.led ? f % 24 < 14 : 0}|${gapO.feet !== undefined ? Math.round(gapO.feet * 60) : "x"}`;
  W.gapTex.set(gk, (g, w, h) => drawGap(g, w, h, f, gapO));
  // phone
  const phoneShot = ["map", "room4", "renamed", "please", "users", "kitchen"].includes(id);
  W.phoneLap.group.visible = phoneShot;
  if (phoneShot) {
    const o = { clock: id === "map" || id === "room4" ? "3:41" : id === "kitchen" ? "3:58" : "3:52", mode: id === "users" ? "users" : "app",
      r4: id === "map" ? smooth((f - R4) / 10) : 1, path: id === "map" ? 0.25 + 0.75 * smooth((f - 160) / 120) : 1,
      card: id === "map" ? 0 : id === "room4" ? (f - 305) / 8 : 1, checked: f >= CHECK, please: id === "please",
      banner: id === "renamed" ? f - BANNER : id === "please" ? 99 : undefined, obst: id === "kitchen" ? (f - OBST + 4) / 10 : 0 };
    if (id === "kitchen") { o.r4 = 1; o.card = 0; o.clock = "3:58"; }
    const key = [Math.round(Math.max(0, Math.min(1, o.obst)) * 10), id, Math.round(o.r4 * 10), Math.round(o.path * 40), Math.round(Math.min(1, o.card) * 8), o.checked, o.banner === undefined ? -1 : Math.min(9, o.banner), f % 4 === 0 ? f : Math.floor(f / 4) * 4, f >= DANIEL, Math.min(8, f - PREV)].join("|");
    W.phoneLap.screen.set(key, (g, w, h) => drawApp(g, w, h, f, o));
  }
  const me = { outfit: "pajamas", seed: 3 }, bl = (s) => blinkAt(f, s);
  // ---- bedroom: me in bed with the phone ----
  if (id === "hookB" || id === "buzz" || id === "sub" || id === "react1" || id === "react2") {
    let st2;
    if (id === "react1") st2 = f < 333 ? { expr: "nervous", pose: "phone" } : { expr: "shock", pose: "phone", blink: 0, shake: f };
    if (id === "react2") st2 = { expr: f < 838 ? "nervous" : "shock", pose: "phoneHigh", shake: f, blink: f < 838 ? undefined : 0 };
    if (id === "sub") st2 = { expr: "shock", pose: "blanket", blink: 0, shake: f };
    else if (id === "react1" || id === "react2") {}
    else if (id === "hookB") st2 = f < SHOCK ? { expr: "neutral", pose: "phone" } : { expr: "shock", pose: "phone", blink: 0 };
    else st2 = f < BUZZ ? { expr: "nervous", pose: "phone" } : { expr: "shock", pose: "phone", blink: 0, shake: f };
    const bob = id === "hookB" && f >= SHOCK ? Math.max(0, 1 - (f - SHOCK) / 6) * 0.04 : 0;
    person({ ...me, ...st2, held: id === "sub" ? null : "phone", glow: id !== "sub", blink: st2.blink ?? bl(3), x: -0.6, y: 0.47 + bob, z: -1.2, h: 1.75, mode: "sit", lit: 1.2 });
    if (id === "buzz" && f >= BUZZ && f < BUZZ + 18) {
      const t = (f - BUZZ) / 18;
      E.card({ key: "buzz" + Math.round(t * 9), cw: 400, ch: 300, h: 0.4, x: -0.6, y: 0.85, z: -0.9, shadow: false, opacity: 1 - t, draw: (g) => { g.strokeStyle = "#fff"; g.lineWidth = 12; g.lineCap = "round"; for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(200, 150, 70 + i * 40 + t * 30, sd > 0 ? -0.6 : Math.PI - 0.6, sd > 0 ? 0.6 : Math.PI + 0.6); g.stroke(); } } });
    }
  }
  if (id === "watch" || id === "wait") {
    person({ ...me, expr: id === "wait" ? (f < 590 ? "nervous" : "shock") : "nervous", pose: "phone", held: "phone", glow: true, blink: bl(3), x: 0.45, y: 0, z: -0.25, h: 1.76, mode: "stand", look: 0.8, lit: 1.15 });
  }
  if (id === "drag") {
    const wz = wardZ(f);
    const pushing = id === "drag" && f < 648;
    const ex = id === "drag" ? (f < 612 ? "stern" : "pained") : f < 1196 ? "nervous" : "shock";
    const side = wz - 0.66;
    person({ ...me, expr: ex, pose: pushing ? "boxOut" : "hang", blink: id === "sub" && f >= 1196 ? 0 : bl(3), shake: pushing ? f : 0, tilt: pushing ? 0.22 : 0, x: 1.18, y: 0, z: side, h: 1.76, mode: "stand", look: id === "sub" ? 0.8 : 0.6, lit: 1.1 });
  }
  if (id === "gap") {
    const c = frame(E, f).cam, dx = c.look[0] - c.pos[0], dz = c.look[2] - c.pos[2], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
    const hx = c.pos[0] + ux * 0.6 + uz * 0.07, hz = c.pos[2] + uz * 0.6 - ux * 0.07;
    E.card({ key: "torchHand", cw: 400, ch: 500, h: 0.15, x: hx, y: c.pos[1] - 0.22, z: hz, shadow: false, draw: (g) => {
      g.lineJoin = "round"; g.lineWidth = 12; g.strokeStyle = "#0a090c";
      g.fillStyle = "#4f8fd0"; g.beginPath(); g.moveTo(0, 500); g.lineTo(0, 330); g.lineTo(150, 250); g.lineTo(230, 330); g.lineTo(120, 500); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#1d1d24"; g.beginPath(); g.roundRect(170, 60, 120, 230, 22); g.fill(); g.stroke();
      g.fillStyle = "#ffffff"; g.beginPath(); g.arc(258, 92, 14, 0, 7); g.fill();
      g.fillStyle = "#f0c8a8"; g.beginPath(); g.ellipse(195, 250, 75, 58, -0.5, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(270, 200, 30, 20, -0.3, 0, 7); g.fill(); g.stroke();
    } });
  }
  // ---- hallway ----
  if (id === "landlord") {
    const laugh = f < 402;
    const knock = f >= 420 && f < 446 ? (Math.floor((f - 420) / 5) % 2 ? "knock2" : "knock") : laugh ? "hang" : "point";
    person({ outfit: "landlord", seed: 31, expr: laugh ? "laugh" : "grin", pose: knock, blink: laugh ? 0 : bl(31), x: HX - 0.45, y: 0, z: 0.85, h: 1.8, headTilt: laugh ? 0.07 * Math.sin(f * 0.8) : 0 });
    person({ ...me, outfit: "meHoodie", expr: "nervous", pose: "shrug", blink: bl(3), x: HX + 0.05, y: 0, z: -0.3, h: 1.76, look: -1 });
    person({ outfit: "neighborLady", seed: 44, expr: laugh ? "smile" : "smile_closed", pose: "mugHold", held: "mug", blink: bl(44), x: HX + 0.3, y: 0, z: -2.9, h: 1.7, look: -1 });
  }
  if (id === "landlord2") {
    const knock = f >= 1040 && f < 1066 ? (Math.floor((f - 1040) / 5) % 2 ? "knock2" : "knock") : "hang";
    person({ outfit: "landlord", seed: 31, expr: f < 1030 ? "laugh" : "grin", pose: knock, blink: 0, x: HX - 0.45, y: 0, z: 0.85, h: 1.8, look: 0, headTilt: f < 1030 ? 0.07 * Math.sin(f * 0.5) : 0.08 });
  }
  // ---- overlay ----
  const O = E.overlay;
  if (id === "hookA" && f >= 6) {
    const k = ease((f - 6) / 9), y = -260 + 380 * k;
    O.save(); O.shadowColor = "rgba(0,0,0,.5)"; O.shadowBlur = 30; O.fillStyle = "rgba(245,246,248,.97)"; O.beginPath(); O.roundRect(40, y, 1000, 250, 50); O.fill(); O.shadowBlur = 0;
    O.fillStyle = "#0e1322"; O.beginPath(); O.roundRect(76, y + 40, 112, 112, 26); O.fill(); vacIcon(O, 132, y + 96, 40);
    O.fillStyle = "#101318"; O.font = "800 52px 'Fira Sans'"; O.textAlign = "left"; O.textBaseline = "alphabetic"; O.fillText("RoboVac", 220, y + 96); O.fillStyle = "#6a7280"; O.font = "500 44px 'Fira Sans'"; O.fillText("3:40 AM", 800, y + 96);
    O.fillStyle = "#101318"; O.font = "700 54px 'Fira Sans'"; O.fillText("Cleaning done: 4 rooms ✓", 220, y + 180); O.restore();
  }
  const cap = captionsAt(PH, f / 30);
  const subOn = f >= SUB;
  const phoneShot2 = ["map", "room4", "renamed", "please", "users", "kitchen"].includes(id);
  if (cap) drawCaption(O, cap, subOn ? 1420 : phoneShot2 ? 1770 : id === "gap" ? 1640 : 1360);
  if (subOn) subscribeBar(O, f - SUB, 45, 1640);
};
