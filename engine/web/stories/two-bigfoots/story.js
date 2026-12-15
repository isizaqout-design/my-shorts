// "Our Trail Cam Caught Two Bigfoots… They Only Pay ONE" — FUNNY TWIST STORY (famous mysteries). Made-up story.
// Voice 2 (Kokoro am_michael x1.12). 30 fps. Picture timed to phrases.js.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt, SEAT } from "../../people.js";
import { squatch, maskCard } from "../../creatures.js";
import { tex } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
const SH = [
  { id: "cold", a: 0, b: 54 }, { id: "cold2", a: 54, b: 101 }, { id: "diner", a: 101, b: 164 }, { id: "pay", a: 164, b: 212 }, { id: "fans", a: 212, b: 253 },
  { id: "who", a: 253, b: 303 }, { id: "hide", a: 303, b: 340 }, { id: "grab", a: 340, b: 381 }, { id: "gary", a: 381, b: 433 }, { id: "fifty", a: 433, b: 471 },
  { id: "laugh", a: 471, b: 536 }, { id: "ping", a: 536, b: 592 }, { id: "live", a: 592, b: 628 }, { id: "behind", a: 628, b: 694 }, { id: "whisper", a: 694, b: 763 },
  { id: "run", a: 763, b: 806 }, { id: "heads", a: 806, b: 843 }, { id: "mayor", a: 843, b: 926 }, { id: "whog", a: 926, b: 953 }, { id: "sheet", a: 953, b: 1054 },
  { id: "sub", a: 1054, b: TOTAL },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const PULL = 366, STAMP = 1031, SUBF = 1056, CLICK = 1084;
const KICKS = [26, 54, PULL, 433, 628, STAMP];
const OX = 40, DX = 80, TX = 120;
const W = {};
const lerp = (a, b, t) => a + (b - a) * t;
const L3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const txt = (c, s, x, y, font, col, align = "center") => { c.font = font; c.fillStyle = col; c.textAlign = align; c.textBaseline = "middle"; c.fillText(s, x, y); };
const AB = "'Archivo Black'";
const pill = (g, s, x, y, bg, fg, size = 60, rot = 0, pop = 1) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(pop, pop); g.font = `${size}px ${AB}`; const w = g.measureText(s).width + size * 1.0, h = size * 1.55; g.fillStyle = bg; g.strokeStyle = "#111"; g.lineWidth = 8; rrect(g, -w / 2, -h / 2, w, h, size * 0.35); g.fill(); g.stroke(); txt(g, s, 0, 3, `${size}px ${AB}`, fg); g.restore(); };
const popAt = (f, at) => { const t = (f - at) / 6; return t < 0 ? 0 : t < 1 ? 0.4 + 0.75 * t : 1 + 0.15 * Math.max(0, 1 - (f - at - 6) / 4); };

// ---------------- painted textures ----------------
const bark = (col) => tex("bark" + col, 256, 512, (g, r, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { const x = r() * w, y = r() * h, L = 50 + r() * 140; g.strokeStyle = i % 3 ? "rgba(30,12,10,.45)" : "rgba(255,225,180,.2)"; g.lineWidth = 3 + r() * 5; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 8, y + L * 0.3, x - 8, y + L * 0.6, x + 3, y + L); g.stroke(); } }, 2, 3);
const litter = (col, col2) => tex("litter" + col, 512, 512, (g, r, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = [col2, "#8a5a30", "#5f8a3c", "#b8843c", "#4a3a22"][(r() * 5) | 0]; g.globalAlpha = 0.5; g.save(); g.translate(r() * w, r() * h); g.rotate(r() * 6.3); g.beginPath(); g.ellipse(0, 0, 4 + r() * 8, 2 + r() * 3, 0, 0, 7); g.fill(); g.restore(); } g.globalAlpha = 1; }, 10, 8);
const backdrop = (key, top, mid, layers, extra) => tex("bd" + key, 1536, 1024, (g, r, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, top); s.addColorStop(0.75, mid); g.fillStyle = s; g.fillRect(0, 0, w, h); extra?.(g, r, w, h);
  layers.forEach((c, k) => { const base = h * (0.63 + k * 0.07); g.fillStyle = c; for (let x = -20; x < w + 40; x += 34 + r() * 26) { const H = (120 + r() * 110) * (0.9 + k * 0.12), W2 = H * 0.27; for (let j = 0; j < 4; j++) { const y = base - H + j * H * 0.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + W2 * (0.45 + j * 0.2), y + H * 0.4); g.lineTo(x - W2 * (0.45 + j * 0.2), y + H * 0.4); g.fill(); } g.fillRect(x - 5, base - H * 0.2, 10, H); } g.fillRect(0, base, w, h); });
});
const signT = (key, w, h, bg, fg, lines, border = fg) => tex(key, w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = border; c.lineWidth = 16; c.strokeRect(16, 16, w - 32, h - 32); lines.forEach(([s, y, size, col]) => { c.font = `${size}px ${AB}`; const mw = c.measureText(s).width, k = Math.min(1, (w - 70) / mw); txt(c, s, w / 2, y * h, `${size * k}px ${AB}`, col ?? fg); }); });
// a Bigfoot silhouette for posters / the diner sign
const footprint = (g, x, y, s, col, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = col; g.beginPath(); g.moveTo(-62, -70); g.bezierCurveTo(-90, 20, -48, 60, -50, 130); g.bezierCurveTo(-48, 200, 48, 200, 50, 130); g.bezierCurveTo(52, 60, 92, 10, 66, -70); g.bezierCurveTo(40, -110, -40, -110, -62, -70); g.fill(); [[-70, -128, 27], [-28, -152, 24], [10, -156, 22], [44, -144, 20], [74, -118, 18]].forEach(([a, b, r]) => { g.beginPath(); g.ellipse(a, b, r, r * 1.2, 0, 0, 7); g.fill(); }); g.restore(); };

// ---------------- forest builder ----------------
const forest = (E, cx, seed, opt = {}) => {
  const R = E.rng(seed), g = E.group(cx, 0, 0);
  E.box(46, 0.1, 34, E.mat(litter(opt.g1 ?? "#6f7a3a", opt.g2 ?? "#a06a34")), 0, -0.1, -5, 0, g).castShadow = false;
  const path = E.box(2.6, 0.012, 22, E.mat(litter("#a8804e", "#8a6436")), 0.1, 0, -4, 0.04, g); path.castShadow = false;
  const tree = (x, z, r) => { const t = E.cyl(r * 0.75, r * 1.15, 9, E.mat(bark(R() < 0.5 ? "#8a5638" : "#74483a")), x, 0, z, 14, g); for (let k = 0; k < 4; k++) { const a = k * 1.57 + R(); const q = E.sphere(r * 0.6, t.material, x + Math.cos(a) * r * 1.05, 0.02, z + Math.sin(a) * r * 1.05, 1.3, 0.5, 1.3, g); } for (let k = 0; k < 2; k++) { const b = E.cyl(0.02, 0.045, 0.7 + R() * 0.5, t.material, x, 2.4 + R() * 1.6, z, 8, g); b.rotation.z = (R() < 0.5 ? -1 : 1) * (1.0 + R() * 0.3); } };
  (opt.trees ?? []).forEach(([x, z, r]) => tree(x, z, r));
  const pine = (x, z, s) => { E.cyl(0.07 * s, 0.1 * s, 0.6 * s, E.mat("#6b4230"), x, 0, z, 8, g); const cs = ["#3f7a4a", "#4b8a50", "#5a9a58"]; for (let k = 0; k < 3; k++) E.cyl(0.01, (0.75 - k * 0.17) * s, 0.9 * s, E.mat(cs[k]), x, (0.35 + k * 0.5) * s, z, 9, g); };
  (opt.pines ?? []).forEach(([x, z, s]) => pine(x, z, s));
  // ferns, mushrooms, rocks along the path edges
  for (let i = 0; i < (opt.ferns ?? 26); i++) { const sd = i % 2 ? 1 : -1, x = sd * (1.55 + R() * 2.6), z = 2.4 - R() * 9, s = 0.6 + R() * 0.7; const fg = E.group(x, 0, z, g); for (let k = 0; k < 6; k++) { const l = E.sphere(0.2 * s, E.mat(k % 2 ? "#5f9a44" : "#4a8040"), Math.cos(k * 1.05) * 0.16 * s, 0.14 * s, Math.sin(k * 1.05) * 0.16 * s, 1.2, 0.24, 0.42, fg); l.rotation.set(0, -k * 1.05, 0.75); } }
  for (let i = 0; i < 7; i++) { const x = (i % 2 ? 1 : -1) * (1.4 + R() * 1.2), z = 1.6 - R() * 5; E.cyl(0.025, 0.035, 0.1, E.mat("#f4ead6"), x, 0, z, 8, g); E.sphere(0.08, E.mat("#d8432f"), x, 0.1, z, 1, 0.6, 1, g); }
  for (let i = 0; i < 6; i++) E.sphere(0.2 + R() * 0.2, E.mat("#8f8f98"), (i % 2 ? 1 : -1) * (1.9 + R() * 2), 0.02, 1.5 - R() * 7, 1.3, 0.7, 1, g);
  return g;
};

export const build = (E) => {
  const HP = Math.PI / 2;
  // ================= THE FOREST (x = 0) =================
  forest(E, 0, 11, {
    trees: [[-1.85, -1.5, 0.27], [1.95, -2.1, 0.3], [-2.7, 0.6, 0.3], [2.75, 0.3, 0.26], [-1.25, -4.6, 0.24], [1.15, -5.6, 0.26], [-3.6, -3.6, 0.34], [3.5, -4.2, 0.32], [-2.6, -7.2, 0.3], [2.7, -7.6, 0.3], [0.42, -6.6, 0.26], [-4.6, -1.2, 0.3], [4.6, -1.4, 0.3], [-4.8, -6.4, 0.3], [4.9, -6.8, 0.3]],
    pines: [[-3.2, -5.2, 1.3], [3.1, -6.0, 1.4], [-0.9, -9.6, 1.5], [1.6, -10.2, 1.6], [-5.4, -4.2, 1.5], [5.3, -4.6, 1.4], [-3.9, -9.4, 1.7], [4.0, -10, 1.7]],
  });
  W.log = E.group(0, 0, -0.12); const lg = E.cyl(0.25, 0.27, 2.5, E.mat(bark("#8a5638")), 0, 0, 0, 18, W.log); lg.geometry.translate(0, -1.25, 0); lg.rotation.z = HP; lg.position.y = 0.24;
  for (const s of [-1, 1]) { const e = E.cyl(0.24, 0.24, 0.02, E.mat(tex("rings", 128, 128, (g, r, w) => { g.fillStyle = "#e2b676"; g.fillRect(0, 0, w, w); g.strokeStyle = "#9a6a3a"; g.lineWidth = 4; for (let k = 8; k < 64; k += 11) { g.beginPath(); g.arc(64, 64, k, 0, 7); g.stroke(); } })), s * 1.26, 0.24, 0, 18, W.log); e.rotation.z = HP; }
  for (const [x, c] of [[-0.95, "#5f9a44"], [0.15, "#6aa84e"], [0.9, "#5f9a44"]]) E.sphere(0.16, E.mat(c), x, 0.47, -0.06, 1.4, 0.28, 0.8, W.log);
  // the tree I hide behind (night)
  W.hideTree = E.cyl(0.24, 0.33, 9, E.mat(bark("#8a5638")), -0.62, 0, 1.15, 16);
  // camping lantern by the log
  W.lantern = E.group(1.02, 0, 0.5); E.cyl(0.11, 0.12, 0.06, E.mat("#2f5a4a"), 0, 0, 0, 14, W.lantern); E.cyl(0.085, 0.085, 0.2, E.mat("#ffe6a0", { emissive: "#ffc860", ei: 1 }), 0, 0.06, 0, 14, W.lantern); E.cyl(0.05, 0.12, 0.08, E.mat("#2f5a4a"), 0, 0.26, 0, 14, W.lantern);
  // backdrops
  const bd = (key, t, x, w = 46, h = 30, y = 8.4, z = -15) => { const p = E.plane(w, h, new E.THREE.MeshBasicMaterial({ map: t, fog: false }), x, y, z); p.userData.noink = true; p.material.userData.noink = true; p.receiveShadow = false; return p; };
  W.bdDawn = bd("d", backdrop("dawn", "#ff9c66", "#fff0b8", ["#f6c090", "#e09a78", "#a8746a"], (g, r, w, h) => { g.fillStyle = "#fff6d0"; g.beginPath(); g.arc(w * 0.47, h * 0.46, 62, 0, 7); g.fill(); }), 0);
  W.bdNight = bd("n", backdrop("night", "#141c4a", "#3f5aa8", ["#2c4080", "#20306a", "#162250"], (g, r, w, h) => { g.fillStyle = "#fff"; for (let i = 0; i < 160; i++) g.fillRect(r() * w, r() * h * 0.5, 3, 3); g.fillStyle = "#fdf6d8"; g.beginPath(); g.arc(w * 0.53, h * 0.37, 46, 0, 7); g.fill(); g.fillStyle = "#e4dcb8"; g.beginPath(); g.arc(w * 0.54, h * 0.38, 11, 0, 7); g.arc(w * 0.522, h * 0.355, 7, 0, 7); g.fill(); }), 0);

  // ================= TOWN SIGN + TOURISTS (x = TX, day) =================
  forest(E, TX, 23, { g1: "#7a9a46", g2: "#9ab050", trees: [[-3.4, -3.2, 0.3], [3.4, -3.4, 0.3], [-5, -5, 0.32], [5.2, -5, 0.3]], pines: [[-2.6, -5, 1.5], [2.8, -5.4, 1.6], [-4.4, -7, 1.8], [4.4, -7.4, 1.8], [0.6, -8, 1.7], [-1.4, -8.4, 1.5]], ferns: 14 });
  bd("day", backdrop("day", "#58a8ee", "#d8f0ff", ["#9ac8b0", "#6aa880", "#4a8a5a"], (g, r, w, h) => { g.fillStyle = "#fff"; for (let i = 0; i < 9; i++) { const x = r() * w, y = h * (0.05 + r() * 0.3); for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + k * 34, y - (k % 2) * 14, 32, 0, 7); g.fill(); } } }), TX);
  const sg = E.group(TX, 0, -1.5); const wd = E.mat(P.wood("#8a5a35"));
  for (const s of [-1, 1]) E.box(0.14, 2.7, 0.14, wd, s * 1.28, 0, 0, 0, sg);
  E.box(2.5, 0.95, 0.1, wd, 0, 1.75, 0, 0, sg);
  E.plane(2.36, 0.84, E.mat(signT("townsign", 1180, 420, "#2f6a4a", "#fff3cf", [["PINE HOLLOW", 0.34, 130], ["HOME OF BIGFOOT", 0.72, 100, "#ffd84a"]])), 0, 2.225, 0.056, 0, 0, sg);

  // ================= MAYOR'S OFFICE (x = OX) =================
  const of = S.room({ x: OX, z: 0, w: 4.8, d: 4.2, h: 2.8, floor: P.planks("#a8683a", 3, 3), wall: P.wallpaper("#8fb8c8", "#82adbe", 3, 1.5), ceil: P.plaster("#f4efe6", 2, 2), walls: ["n", "e", "w"], skirt: "#5a3b2a" });
  E.box(4.8, 0.9, 0.05, E.mat(P.wood("#7a4a2c")), 0, 0, -2.07, 0, of);
  const desk = E.group(0, 0, -0.35, of); E.box(2.3, 0.72, 0.75, E.mat(P.wood("#7a3e24")), 0, 0, 0, 0, desk); E.box(2.44, 0.06, 0.86, E.mat("#5a2a1a"), 0, 0.72, 0, 0, desk); for (const s of [-0.72, 0, 0.72]) E.box(0.62, 0.5, 0.03, E.mat("#8a4a2c"), s, 0.1, 0.38, 0, desk);
  E.plane(0.5, 0.12, E.mat(signT("mayorplate", 620, 150, "#1d1d24", "#f2d27a", [["MAYOR", 0.54, 96]])), -0.4, 0.86, 0.4, 0, -0.15, desk);
  E.box(0.54, 0.12, 0.05, E.mat("#1d1d24"), -0.4, 0.785, 0.36, 0, desk);
  for (let i = 0; i < 4; i++) E.box(0.3, 0.025, 0.22, E.mat(["#fbf7ee", "#f2e6c8", "#fbf7ee", "#e9e4d8"][i]), 0.86, 0.78 + i * 0.026, 0, i * 0.12, desk);
  { const w = S.window_(of, 1.35, 1.1, -2.04, 0, 1.1, 1.25, false), vw = backdrop("officeview", "#58a8ee", "#d8f0ff", ["#9ac8b0", "#6aa880", "#4a8a5a"]); const pl = E.plane(1.1, 1.25, E.mat(vw, { emissive: "#ffffff", emap: vw, ei: 0.8 }), 0, 0.625, 0.026, 0, 0, w); pl.userData.noink = true; }
  E.plane(0.68, 0.86, E.mat(tex("visit", 570, 720, (g, r, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#f59a6a"); s.addColorStop(1, "#ffe9b0"); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = "#2f6a4a"; for (let x = 0; x < w + 40; x += 62) { g.beginPath(); g.moveTo(x, h * 0.36 + (x % 3) * 20); g.lineTo(x + 46, h * 0.72); g.lineTo(x - 46, h * 0.72); g.fill(); } g.fillRect(0, h * 0.7, w, h); footprint(g, w / 2, h * 0.5, 0.95, "#3d2f33"); g.fillStyle = "#1d1d24"; g.fillRect(0, h * 0.82, w, h); txt(g, "I SAW HIM!", w / 2, h * 0.91, `76px ${AB}`, "#ffd84a"); g.strokeStyle = "#5a3b2a"; g.lineWidth = 24; g.strokeRect(12, 12, w - 24, h - 24); })), 0.14, 2.06, -2.02, 0, 0, of);
  const fl = E.group(-1.75, 0, -1.6, of); E.cyl(0.02, 0.02, 2.2, E.mat("#d7b450"), 0, 0, 0, 10, fl); E.cyl(0.16, 0.18, 0.05, E.mat("#d7b450"), 0, 0, 0, 16, fl); E.sphere(0.05, E.mat("#d7b450"), 0, 2.22, 0, 1, 1, 1, fl);
  E.plane(0.62, 0.95, E.mat(tex("tflag", 310, 475, (g, r, w, h) => { g.fillStyle = "#2f6a4a"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd84a"; g.fillRect(0, h * 0.32, w, h * 0.36); footprint(g, w / 2, h / 2 - 8, 0.42, "#3d2f33"); }), { side: E.THREE.DoubleSide }), 0.3, 1.65, 0.02, 0.2, 0, fl);
  S.plant(of, 2.05, 0, -1.6, 1.5, "#c8693e"); S.rug(of, 0, 0.9, 3.0, 1.7, "#8a2f3a"); S.ceilingLamp(of, 0, 2.8, 0.2, true); S.lamp(of, 1.0, 0.78, -0.5, true, "#7fd0a0");
  S.shelf(of, 2.28, 1.4, 0.2, -HP, 1.2, 12, 3); S.shelf(of, -2.28, 1.4, 0.2, HP, 1.2, 11, 5);

  // ================= BIGFOOT DINER (x = DX) =================
  const di = S.room({ x: DX, z: 0, w: 6, d: 5, h: 2.9, floor: P.tiles("#f6efe0", "#e08a5a", 8, 3, 3), wall: P.wallpaper("#f6d98a", "#f0cf78", 4, 1.5), ceil: P.plaster("#f4efe6", 2, 2), walls: ["n", "e", "w"], skirt: "#c8452f" });
  E.box(6, 0.95, 0.05, E.mat("#3f9a94"), 0, 0, -2.47, 0, di);
  E.plane(1.9, 0.51, E.mat(signT("dinersign", 1150, 310, "#c8452f", "#fff3cf", [["BIGFOOT DINER", 0.54, 130]]), { emissive: "#401008", ei: 0.4 }), 0.0, 2.45, -2.44, 0, 0, di);
  E.box(4.2, 1.0, 0.5, E.mat("#3f9a94"), 0.4, 0, -1.75, 0, di); E.box(4.3, 0.06, 0.6, E.mat("#f6efe0"), 0.4, 1.0, -1.75, 0, di);
  for (const x of [-1.1, -0.2, 1.3, 2.1]) { E.cyl(0.18, 0.18, 0.08, E.mat("#c8452f"), x, 0.56, -1.15, 18, di); E.cyl(0.04, 0.04, 0.56, E.mat("#c6ccd3"), x, 0, -1.15, 10, di); }
  E.box(0.3, 0.42, 0.28, E.mat("#2b2b33"), 1.9, 1.06, -1.85, 0, di); for (let i = 0; i < 4; i++) S.mug(di, -0.9 + i * 0.28, 1.06, -1.8, ["#e45b4b", "#f2c14e", "#4a7bd0", "#f4f1ea"][i]);
  // my booth: bench behind me, table in front
  S.rbox(di, 1.7, 0.42, 0.5, E.mat("#c8452f"), 0, 0.27, 0.12, 0, 0, 0, 0.06); S.rbox(di, 1.7, 0.75, 0.16, E.mat("#c8452f"), 0, 0.78, -0.16, 0, 0, 0, 0.06); for (const x of [-0.55, 0, 0.55]) E.box(0.02, 0.6, 0.01, E.mat("#f6efe0"), x, 0.5, -0.075, 0, di);
  E.box(1.5, 0.05, 0.62, E.mat("#f6efe0"), 0, 0.7, 0.92, 0, di); E.box(1.52, 0.03, 0.64, E.mat("#c6ccd3"), 0, 0.685, 0.92, 0, di); E.cyl(0.05, 0.05, 0.68, E.mat("#c6ccd3"), 0, 0, 0.92, 12, di);
  S.mug(di, 0.36, 0.75, 0.95, "#4a7bd0"); E.cyl(0.17, 0.17, 0.012, E.mat("#ffffff"), -0.4, 0.75, 0.92, 24, di); for (let i = 0; i < 3; i++) E.cyl(0.13, 0.13, 0.03, E.mat(i % 2 ? "#f0c070" : "#e0a450"), -0.42, 0.762 + i * 0.03, 0.95, 20, di); E.box(0.05, 0.025, 0.05, E.mat("#fff2a0"), -0.42, 0.853, 0.95, 0.3, di);
  E.cyl(0.035, 0.04, 0.16, E.mat("#d63a2f"), 0.54, 0.75, 0.74, 12, di); E.cyl(0.035, 0.04, 0.16, E.mat("#f2c14e"), 0.62, 0.75, 0.7, 12, di);
  S.window_(di, -2.1, 1.1, -2.44, 0, 1.1, 1.2, false); S.window_(di, 2.97, 1.0, -0.4, -HP, 1.5, 1.3, false);
};

// ---------------- lights ----------------
const DAWN = { sky: "#ffe2b8", ground: "#8a6a5a", hemi: 1.0, amb: 0.45, ambCol: "#ffd8b8", sun: { color: "#ffc890", i: 1.5, dir: [-1.6, 2.2, 1.6], at: [0, 0, -1], size: 9 }, bg: "#f8cfa0", fog: [7, 26], tint: "#fff2e2" };
const NIGHT = { sky: "#8ea6f0", ground: "#3a3f78", hemi: 0.95, amb: 0.42, ambCol: "#8a9cf0", sun: { color: "#b8c8ff", i: 1.0, dir: [1.2, 2.4, 1.5], at: [0, 0, -1], size: 9 }, points: [{ color: "#ffc060", i: 5, pos: [1.0, 0.6, 1.0], dist: 5 }], bg: "#2c3f80", fog: [7, 26], tint: "#c2caf2" };
const IRL = { sky: "#ffffff", ground: "#666666", hemi: 0.9, amb: 0.35, sun: { color: "#ffffff", i: 0.8, dir: [0.1, 0.6, 2], at: [0, 0, 0], size: 9 }, bg: "#060606", fog: [3.5, 11], tint: "#c8c8c8" };
const DAYOUT = { sky: "#ffffff", ground: "#8a9a6a", hemi: 1.05, amb: 0.45, sun: { color: "#fff2d0", i: 1.5, dir: [1.3, 2.4, 1.8], at: [TX, 0, -1], size: 9 }, bg: "#cfe9fa", fog: [10, 34] };
const ROOM = (x, w) => ({ sky: "#fff8ea", ground: "#a08a7a", hemi: 1.0, amb: 0.4, sun: { color: "#fff0d0", i: 0.95, dir: [1.0, 2.2, 2.2], at: [x, 0, 0], size: 6 }, points: [{ color: "#ffe0a0", i: 3, pos: [x, 2.1, 0.6], dist: 6 }], bg: "#222222" });

export const frame = (E, f) => {
  const s = shotAt(f), id = s.id; let cam, light = NIGHT, dof = { cInf: 2, focus: 3 }, grade = {}, flash = 0, camfx;
  const C1 = { pos: [0.03, 1.3, 4.1], look: [0.03, 1.14, 0], fov: 45 };
  if (id === "cold") { { const q = f < 24 ? 0 : ease((f - 24) / 5), d = f * 0.004; cam = { pos: [lerp(0.03, 0.06, q), lerp(1.3, 1.34, q), lerp(4.1, 3.35, q) - d * 0.6], look: [lerp(0.03, 0.04, q), lerp(1.14, 1.2, q), 0], fov: 45 }; } light = DAWN; grade = { gain: [1.12, 1.08, 1.04], sat: 1.14, vig: 0.18 }; dof = { cInf: 0 }; camfx = { fish: 0.05 }; }
  else if (id === "cold2") { cam = mv(f, s, { pos: [0.02, 1.3, 3.75], look: [0.02, 1.2, 0], fov: 44 }, { pos: [0.04, 1.3, 3.4], look: [0.05, 1.24, 0], fov: 43 }, (x) => x); light = DAWN; grade = { gain: [1.12, 1.08, 1.04], sat: 1.14, vig: 0.18 }; dof = { cInf: 0 }; camfx = { fish: 0.05 }; }
  else if (id === "who") { const z = f < 270 ? 0 : f < 285 ? 1 : 2; cam = [{ pos: [0.05, 1.28, 3.75], look: [0.06, 1.14, 0], fov: 45 }, { pos: [0.35, 1.27, 2.4], look: [0.46, 1.18, -0.75], fov: 40 }, { pos: [0.48, 1.27, 1.75], look: [0.52, 1.24, -0.75], fov: 36 }][z]; cam = { ...cam, pos: [cam.pos[0], cam.pos[1], cam.pos[2] - (f - [253, 270, 285][z]) * 0.006] }; light = DAWN; grade = { gain: [1.12, 1.08, 1.04], sat: 1.14, vig: 0.18 }; dof = { cInf: 0 }; camfx = { fish: 0.05 }; }
  else if (id === "diner") { cam = mv(f, s, { pos: [DX + 0.15, 1.42, 3.5], look: [DX, 1.22, 0], fov: 44 }, { pos: [DX + 0.02, 1.36, 2.75], look: [DX, 1.22, 0], fov: 42 }); light = ROOM(DX); dof = { cInf: 4, focus: 2.6 }; }
  else if (id === "pay") { cam = mv(f, s, { pos: [OX + 0.02, 1.4, 3.75], look: [OX + 0.02, 1.2, -0.5], fov: 44 }, { pos: [OX + 0.04, 1.36, 3.35], look: [OX + 0.04, 1.22, -0.5], fov: 43 }); light = ROOM(OX); dof = { cInf: 2, focus: 3.2 }; }
  else if (id === "fans") { cam = mv(f, s, { pos: [TX - 0.2, 1.5, 5.3], look: [TX, 1.4, -0.6], fov: 46 }, { pos: [TX + 0.12, 1.45, 4.9], look: [TX, 1.4, -0.6], fov: 45 }); light = DAYOUT; dof = { cInf: 1.5, focus: 4.2 }; }
  else if (id === "hide") { cam = mv(f, s, { pos: [0.1, 1.3, 4.3], look: [0.02, 1.15, 0.6], fov: 42 }, { pos: [0.0, 1.28, 3.95], look: [-0.04, 1.15, 0.6], fov: 41 }); dof = { cInf: 2, focus: 3.2 }; }
  else if (id === "grab") { const k = f >= PULL; cam = k ? mv(f, { a: PULL, b: 381 }, { pos: [0.05, 1.35, 4.1], look: [0.06, 1.38, 0.5], fov: 43 }, { pos: [0.05, 1.35, 3.8], look: [0.06, 1.4, 0.5], fov: 43 }) : mv(f, s, { pos: [0.04, 1.3, 4.0], look: [0.05, 1.2, 0.5], fov: 43 }, { pos: [0.05, 1.32, 3.55], look: [0.06, 1.25, 0.5], fov: 42 }); dof = { cInf: 2, focus: 2.9 }; }
  else if (id === "gary") { cam = mv(f, s, { pos: [-0.02, 1.32, 4.1], look: [-0.02, 1.24, 0.5], fov: 42 }, { pos: [0.0, 1.31, 3.7], look: [0.0, 1.25, 0.5], fov: 42 }); dof = { cInf: 3, focus: 2.2 }; }
  else if (id === "fifty") { cam = mv(f, s, { pos: [-0.04, 1.35, 4.15], look: [-0.04, 1.3, 0.5], fov: 43 }, { pos: [-0.04, 1.33, 3.85], look: [-0.04, 1.3, 0.5], fov: 43 }); dof = { cInf: 2, focus: 2.9 }; }
  else if (id === "laugh") { cam = mv(f, s, { pos: [0.1, 1.55, 5.0], look: [0, 1.0, 0], fov: 42 }, { pos: [0.0, 1.35, 4.1], look: [0, 1.06, 0], fov: 40 }); dof = { cInf: 1.5, focus: 4.1 }; }
  else if (id === "ping") { cam = mv(f, s, { pos: [-0.02, 1.36, 4.0], look: [0, 1.2, 0.25], fov: 42 }, { pos: [-0.06, 1.33, 3.5], look: [-0.03, 1.22, 0.25], fov: 41 }); dof = { cInf: 3, focus: 2.5 }; }
  else if (id === "live") { cam = mv(f, s, { pos: [0, 1.2, 3.75], look: [0, 1.0, 0], fov: 40 }, { pos: [0, 1.2, 3.6], look: [0, 1.0, 0], fov: 40 }); light = IRL; dof = { cInf: 0 }; camfx = { ir: true, fish: 0.12 }; }
  else if (id === "behind") { cam = f < 662 ? mv(f, { a: 628, b: 650 }, { pos: [0, 1.2, 3.6], look: [0, 1.0, 0], fov: 40 }, { pos: [0, 1.3, 4.1], look: [0, 1.42, 0], fov: 44 }) : mv(f, { a: 662, b: 694 }, { pos: [0, 1.5, 2.9], look: [0, 1.66, -0.9], fov: 40 }, { pos: [0, 1.55, 2.2], look: [0, 1.78, -0.9], fov: 38 }, (x) => x); light = IRL; dof = { cInf: 0 }; camfx = { ir: true, fish: 0.12 }; }
  else if (id === "whisper") { cam = mv(f, s, { pos: [0.04, 1.26, 3.75], look: [0, 1.34, 0.2], fov: 43 }, { pos: [0.0, 1.26, 3.35], look: [0, 1.36, 0.2], fov: 42 }); dof = { cInf: 3, focus: 2.9 }; }
  else if (id === "run") { cam = mv(f, s, { pos: [0.05, 1.25, 5.3], look: [0, 1.1, 0.3], fov: 43 }, { pos: [0.05, 1.2, 5.0], look: [0, 1.1, 0.3], fov: 43 }); dof = { cInf: 1, focus: 4 }; }
  else if (id === "heads") { cam = mv(f, s, { pos: [0.25, 1.2, 4.0], look: [0.05, 1.22, -0.4], fov: 46 }, { pos: [0.1, 1.28, 3.6], look: [0, 1.32, -0.4], fov: 45 }); dof = { cInf: 1.5, focus: 3.6 }; }
  else if (id === "mayor") { cam = f < 886 ? mv(f, { a: 843, b: 886 }, { pos: [OX + 0.02, 1.42, 3.8], look: [OX + 0.02, 1.22, -0.5], fov: 44 }, { pos: [OX + 0.02, 1.4, 3.4], look: [OX + 0.02, 1.22, -0.5], fov: 43 }) : mv(f, { a: 886, b: 926 }, { pos: [OX - 0.3, 1.42, 1.95], look: [OX - 0.34, 1.36, -0.9], fov: 42 }, { pos: [OX - 0.32, 1.42, 1.78], look: [OX - 0.35, 1.36, -0.9], fov: 41 }); light = ROOM(OX); dof = { cInf: 2.5, focus: f < 886 ? 3.3 : 2.6 }; }
  else if (id === "whog") { cam = mv(f, s, { pos: [OX + 0.4, 1.34, 2.75], look: [OX + 0.44, 1.24, 0.1], fov: 42 }, { pos: [OX + 0.42, 1.33, 2.4], look: [OX + 0.45, 1.26, 0.1], fov: 41 }); light = ROOM(OX); dof = { cInf: 3, focus: 2.2 }; }
  else if (id === "sheet") { cam = { pos: [OX + 0.02, 1.4, 3.05], look: [OX + 0.02, 1.2, -0.5], fov: 43 }; light = ROOM(OX); dof = { cInf: 18, focus: 0.5 }; }
  else { cam = mv(f, s, { pos: [0.05, 1.42, 4.0], look: [0.05, 1.42, 0], fov: 45 }, { pos: [0.05, 1.4, 3.75], look: [0.05, 1.42, 0], fov: 45 }, (x) => x); light = DAWN; grade = { gain: [1.12, 1.08, 1.04], sat: 1.14, vig: 0.18 }; dof = { cInf: 0 }; camfx = { fish: 0.05 }; }
  if (id === "behind") flash = f - s.a < 3 ? 0.5 : 0;
  if (["pay", "hide", "mayor"].includes(id)) flash = f - s.a < 6 ? 0.8 * (1 - (f - s.a) / 6) : 0;
  const kk = kick(f, KICKS);
  if (kk) { const a = 0.025; cam = { ...cam, pos: [cam.pos[0], cam.pos[1] + kk * a, cam.pos[2]], look: [cam.look[0], cam.look[1] + kk * a, cam.look[2]], roll: (cam.roll ?? 0) + kk * 0.018 }; }
  return { cam, light, dof, grade, flash, camfx, shot: id };
};

// ---------------- overlays ----------------
const camUI = (g, f, o = {}) => {
  g.save(); g.fillStyle = "rgba(10,10,12,.78)"; g.fillRect(0, 96, 1080, 104);
  if (o.live || f % 24 < 15) { g.fillStyle = "#ff3b30"; g.beginPath(); g.arc(58, 148, 15, 0, 7); g.fill(); }
  txt(g, o.label ?? "REC", 86, 150, `44px ${AB}`, "#fff", "left"); txt(g, "TRAIL CAM 2", 540, 150, `44px ${AB}`, "#fff"); txt(g, o.time ?? "6:04 AM", 1040, 150, `44px ${AB}`, "#ffe14a", "right");
  g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 7; for (const [x, y, a, b] of [[44, 244, 1, 1], [1036, 244, -1, 1], [44, 1840, 1, -1], [1036, 1840, -1, -1]]) { g.beginPath(); g.moveTo(x, y + b * 70); g.lineTo(x, y); g.lineTo(x + a * 70, y); g.stroke(); }
  g.restore();
};
const proj = (E, x, y, z) => { E.camera.updateMatrixWorld(); const v = new E.THREE.Vector3(x, y, z).project(E.camera); return [(v.x + 1) * 540, (1 - v.y) * 960]; };
const box = (E, g, x, y, z, hw, hh, label, col, pop = 1, right = false) => {
  const [x0, y0] = proj(E, x - hw, y + hh, z), [x1, y1] = proj(E, x + hw, y - hh, z), X0 = Math.max(26, x0), X1 = Math.min(1054, x1), Y0 = Math.max(290, y0), Y1 = Math.min(1830, y1);
  g.save(); g.strokeStyle = col; g.lineWidth = 8; g.strokeRect(X0, Y0, X1 - X0, Y1 - Y0); g.font = `46px ${AB}`; const w = g.measureText(label).width + 34; const lx = right ? X1 + 4 - w : Math.min(X0 - 4, 1054 - w); g.translate(lx, Y0 - 66); g.scale(pop, pop); g.fillStyle = col; g.fillRect(0, 0, w, 66); txt(g, label, w / 2, 36, `46px ${AB}`, col === "#e5322d" ? "#fff" : "#111"); g.restore();
};
const YEL = "#ffd60a", RED = "#e5322d";
const sheetUI = (g, f) => {
  const inn = ease((f - 953) / 9), stamped = f >= STAMP, z = smooth((f - 994) / 20);
  g.save(); g.fillStyle = "rgba(20,12,10,.35)"; g.fillRect(0, 0, 1080, 1920);
  const sc = 1 + 0.05 * z + (f - 953) * 0.0005; g.translate(540, 820 + (1 - inn) * 1300 - 130 * z); g.rotate(-0.025 + (1 - inn) * 0.2); g.scale(sc, sc); g.translate(-540, -820);
  g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 40; g.shadowOffsetY = 18; g.fillStyle = "#fbf4e2"; rrect(g, 90, 290, 900, 1120, 18); g.fill(); g.shadowColor = "transparent"; g.lineWidth = 8; g.strokeStyle = "#241726"; g.stroke();
  g.fillStyle = "#2f6a4a"; rrect(g, 90, 290, 900, 150, 18); g.fill(); g.stroke(); txt(g, "BIGFOOT PAY SHEET", 540, 370, `70px ${AB}`, "#fff3cf");
  const row = (y, n, pay, h) => { g.lineWidth = 6; g.strokeStyle = "#241726"; g.strokeRect(130, y, 820, h); txt(g, n, 165, y + 56, `54px ${AB}`, "#241726", "left"); { const big = pay === "$60" && f >= 996 ? 1 + 0.5 * Math.max(0, 1 - (f - 996) / 10) : 1; txt(g, pay, 915, y + 58, `${(pay === "$60" ? 74 : 60) * big}px ${AB}`, "#1f7a3a", "right"); } txt(g, "SIGN HERE:", 165, y + 122, "bold 40px 'Comic Relief'", "#8a7a66", "left"); };
  row(480, "BIGFOOT #1 (me)", "$40", 270);
  g.strokeStyle = "#2f4ac0"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(430, 690); g.bezierCurveTo(470, 560, 520, 560, 505, 690); g.bezierCurveTo(540, 600, 580, 620, 575, 690); g.bezierCurveTo(610, 600, 650, 640, 640, 690); g.bezierCurveTo(700, 640, 740, 700, 830, 650); g.stroke();
  if (f >= 996 && !stamped) { g.save(); g.globalAlpha = 0.35 + 0.25 * Math.sin(f * 0.6); g.fillStyle = "#ffd60a"; g.fillRect(130, 790, 820, 560); g.restore(); txt(g, "???", 560, 1120, `190px ${AB}`, "#d8c8a4"); }
  row(790, "BIGFOOT #2", "$60", 560);
  if (stamped) { const k = 1 + 0.22 * Math.max(0, 1 - (f - STAMP) / 4); g.save(); g.translate(570, 1120); g.scale(k, k); footprint(g, 0, 0, 0.98, "#5a3a24", 0.14); g.fillStyle = "#5a3a24"; const R = [[-190, -120, 12], [180, -60, 16], [-170, 90, 10], [210, 80, 9], [160, 150, 13], [-220, -10, 8], [-130, 160, 9]]; R.forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); g.restore(); }
  g.restore();
};

// ---------------- place ----------------
export const place = (E, f, st) => {
  const id = st.shot, O = E.overlay, sh = shotAt(f), ts = f - sh.a, bl = (s) => blinkAt(f, s);
  const dawn = ["cold", "cold2", "who", "sub"].includes(id), ir = id === "live" || id === "behind";
  W.bdDawn.visible = dawn; W.bdNight.visible = !dawn && !ir; W.hideTree.visible = id === "hide";
  const logOn = ["laugh", "ping", "live", "behind", "whisper", "run", "heads"].includes(id); W.log.visible = logOn; W.lantern.visible = logOn && !ir;
  const real = (o) => squatch({ who: "real", h: 2.75, blink: bl(9), ...o });
  const eyes = (x, y, z, dx, rad) => { if ((f + 20) % 44 < 4) return; O.save(); O.fillStyle = "#fff6c0"; O.shadowColor = "#ffe890"; O.shadowBlur = 26; for (const k of [-1, 1]) { const [ex, ey] = proj(E, x + k * dx, y, z); O.beginPath(); O.ellipse(ex, ey, rad, rad * 0.8, 0, 0, 7); O.fill(); O.fill(); } O.restore(); };
  // ---- dawn trail cam ----
  if (id === "cold" || id === "who") {
    const t = id === "who" ? 53 : f;
    squatch({ who: "me", head: "mask", mode: "stride", phase: 0.2 + t * 0.026, x: -0.43 + t * 0.002, z: 0.35, h: 1.85, noZip: id === "cold" });
    squatch({ who: "gary", head: "mask", pose: (t >> 3) % 2 ? "wave" : "wave2", x: 0.54, z: -0.75, h: 1.85, noZip: id === "cold", y: id === "cold" && f >= 24 ? Math.abs(Math.sin((f - 24) * 0.42)) * 0.09 : 0 });
    real({ pose: "hang", x: 0.05, z: -7.0, h: 2.5, tint: "#7a5e5c", blink: 1 }); if (id === "cold") eyes(0.05, 1.71, -6.9, 0.08, 7); // replay clue: he was there the whole time
  }
  if (id === "cold2") {
    const k = ease(ts / 8);
    squatch({ who: "me", head: "mask", pose: "shrug", x: -0.42, z: -0.25, h: 1.85, shake: ts * 0.3, noZip: true });
    squatch({ who: "gary", head: "mask", pose: (f >> 2) % 2 ? "wave" : "wave2", x: lerp(0.9, 0.36, k), z: 0.35, h: 1.85, headTilt: 0.06 * Math.sin(f * 0.35), y: Math.abs(Math.sin(f * 0.35)) * 0.03, noZip: true });
  }
  // ---- diner ----
  if (id === "diner") {
    squatch({ who: "me", head: "human", mode: "sit", seat: 0.5, pose: "phone", held: "phone", expr: f < 112 ? "nervous" : "shock", x: DX, z: 0.42, h: 1.8, blink: f > 112 ? 0 : bl(3), shake: f > 112 ? f * 0.3 : 0 });
    person({ outfit: "diner2", seed: 51, expr: "smile", pose: "mugHold", held: "mug", x: DX - 1.15, z: -1.05, h: 1.75, mode: "sit", seat: 0.64, blink: bl(51) });
    person({ outfit: "watcher", seed: 52, expr: "laugh", x: DX + 1.3, z: -1.05, h: 1.75, mode: "sit", seat: 0.64, blink: bl(52), shake: f * 0.3 });
    person({ outfit: "waiter", seed: 53, expr: "grin", pose: "raise", held: "mug", x: DX + 0.75, z: -2.15, h: 1.85, mode: "stand", blink: bl(53) });
  }
  // ---- office ----
  if (["pay", "mayor", "whog", "sheet"].includes(id)) {
    const talk = id === "mayor", pay = id === "pay";
    person({ outfit: MAYOR, seed: 61, expr: pay ? "grin" : talk ? ((f >> 2) % 3 ? "smile" : "grin") : "smile", pose: pay ? "armOut" : talk && f >= 886 ? "shrug" : "point", x: OX - 0.4, z: -0.95, h: 1.92, mode: "stand", blink: bl(61) });
    if (!(talk && f >= 886) && id !== "whog") person({ outfit: "visitorA", seed: 62, expr: "smile_closed", pose: "mugHold", held: "mug", x: OX - 1.02, z: -1.6, h: 1.72, mode: "stand", blink: bl(62) });
    if (pay) squatch({ who: "me", head: "human", pose: "cash", held: "cash", flip: true, expr: "grin", x: OX + 0.45, z: 0.2, h: 1.8, blink: bl(3) });
    else squatch({ who: "me", head: "human", pose: id === "whog" ? "shrug" : "hang", expr: id === "mayor" ? "neutral" : "nervous", x: OX + 0.46, z: 0.2, h: 1.8, blink: bl(3), look: id === "mayor" ? -1 : 0, headTilt: id === "whog" ? 0.08 : 0 });
  }
  // ---- tourists ----
  if (id === "fans") {
    squatch({ who: "me", head: "mask", pose: (f >> 3) % 2 ? "up" : "up2", x: TX, z: -0.3, h: 1.95, y: Math.abs(Math.sin(f * 0.3)) * 0.05 });
    const fl = (n) => (f + n * 7) % 22 < 2;
    [["miaOrange", -0.82, -0.1, "raise", "phone", "grin", 1.72], ["tomCap", 0.84, -0.05, "raise", "phone", "laugh", 1.75], ["gamerA", -0.46, 0.8, "wave", undefined, "grin", 1.25], ["diner3", 0.5, 0.75, "phoneOut", "phone", "smile", 1.3], ["commuterE", -1.3, -0.95, "wave2", undefined, "laugh", 1.75], ["zoeGreen", 1.32, -0.95, "cheeks", undefined, "shock", 1.7]].forEach(([outfit, x, z, pose, held, expr, h], i) => person({ outfit, seed: 70 + i, x: TX + x, z, pose, held, glow: fl(i), expr, h, mode: "stand", blink: bl(70 + i), y: i % 2 ? Math.abs(Math.sin(f * 0.28 + i)) * 0.05 : 0 }));
  }
  // ---- night: hide + grab ----
  if (id === "hide") {
    squatch({ who: "me", head: "human", pose: "peek", expr: "stern", look: 1, x: -0.2, z: 0.78, h: 1.8, blink: bl(3), headTilt: 0.16 });
    squatch({ who: "gary", head: "mask", mode: "stride", flip: true, phase: 0.1 + ts * 0.032, x: lerp(1.05, 0.62, ts / 37), z: -0.7, h: 1.8 });
  }
  if (id === "grab") {
    const k = f - PULL;
    squatch({ who: "gary", head: k < 0 ? "mask" : "human", expr: "shock", pose: k < 0 ? "hang" : "shrug", x: 0.42, z: 0.45, h: 1.8, shake: k < 0 && f > 350 ? f * 0.9 : 0, headTilt: k < 0 && f > 350 ? 0.07 * Math.sin(f * 1.3) : 0 });
    squatch({ who: "me", head: "human", pose: k < 0 ? "reach" : "reachUp", armsOver: true, expr: k < 0 ? "stern" : "shock", look: 1, x: k < 0 ? -0.2 : -0.26, z: 0.56, h: 1.8, shake: k < 0 ? f * 0.2 : 0 });
    if (k >= 0) { const q = ease(k / 5); maskCard("gary", { x: lerp(0.42, 0.18, q), y: lerp(0.98, 1.36, q), z: 0.5, rz: lerp(0, 0.2, q) + 0.06 * Math.sin(k * 0.8), h: 0.54 }); }
  }
  if (id === "gary" || id === "fifty") {
    const g = id === "gary";
    squatch({ who: "gary", head: "human", expr: g ? (f < 396 ? "shock" : "grin") : "smile_closed", pose: g ? (f < 396 ? "shrug" : (f >> 3) % 2 ? "wave" : "wave2") : "belly", x: g ? 0.36 : 0.38, z: g ? 0.62 : 0.45, h: 1.8, blink: bl(8) });
    squatch({ who: "me", head: "human", expr: g ? "stern" : "shock", pose: "holdMask", held: "maskG", flip: true, look: g ? -1 : 0, x: g ? -0.4 : -0.38, z: g ? 0.1 : 0.45, h: 1.8, blink: g ? bl(3) : 0, shake: g ? 0 : f * 0.6 });
  }
  // ---- the log ----
  const masks = () => { maskCard("me", { x: -0.14, y: 0.0, z: 0.8, h: 0.36, rz: 0.1 }); maskCard("gary", { x: 0.24, y: 0.0, z: 0.92, h: 0.36, rz: -0.12 }); };
  const pair = (a, b) => { squatch({ who: "me", head: "human", mode: "sit", seat: 0.5, x: -0.42, z: 0.2, h: 1.8, blink: bl(3), ...a }); squatch({ who: "gary", head: "human", mode: "sit", seat: 0.5, x: 0.42, z: 0.2, h: 1.8, blink: bl(8), ...b }); };
  const lurk = () => { real({ pose: "hang", x: 0.06, z: -7.0, h: 2.5, tint: "#4a5290", blink: 1 }); eyes(0.06, 1.71, -6.9, 0.08, 8); };
  if (id === "laugh") {
    const b = Math.abs(Math.sin(f * 0.55)) * 0.035; masks();
    pair({ expr: "laugh", pose: "belly", shake: f * 0.5, headTilt: -0.08 + 0.05 * Math.sin(f * 0.5), y: 0 }, { expr: "laugh", pose: (f >> 3) % 2 ? "belly" : "up", shake: f * 0.5, headTilt: 0.08 * Math.sin(f * 0.45) });
    if (ts > 26) lurk();
  }
  if (id === "ping") { masks(); lurk(); pair({ expr: f < 556 ? "smile" : "nervous", pose: "phone", held: "phone" }, { expr: f < 566 ? "grin" : "neutral", pose: "belly", look: -1 }); }
  if (ir) { masks(); if (id === "live") eyes(0.0, 2.2 + 0.03 * Math.sin(f * 0.5), lerp(-5.5, -3.0, ts / 36), 0.1, lerp(9, 16, ts / 36)); else real({ pose: "hang", x: 0.02, z: -0.75, glow: true, lit: 1.4, blink: 0, headTilt: f > 662 ? 0.1 * smooth((f - 662) / 20) : 0 }); pair({ expr: "nervous", pose: "phone", held: "phone", blink: 0 }, { expr: "neutral", pose: "belly", look: -1, blink: 0 }); }
  if (id === "whisper") { masks(); real({ pose: "hang", x: 0.02, z: -0.75 }); pair({ expr: f < 735 ? "nervous" : "shock", pose: "phone", held: "phone", shake: f * 0.7, blink: 0 }, { expr: "nervous", pose: f < 735 ? "belly" : "hang", look: -1, shake: f * 0.6, blink: 0, headTilt: -0.07 }); }
  if (id === "run") {
    masks(); real({ pose: "wave", x: 0.0, z: -0.85, expr: "curious" }); const k = Math.min(1, ts / 40), z = lerp(0.5, 5.2, k * k * 0.75 + k * 0.25), gone = ts > 40;
    for (let i = 0; i < 9; i++) { const at = 4 + i * 3, a = ts - at; if (a < 0 || a > 16) continue; const ka = Math.min(1, at / 40), zz = lerp(0.5, 5.2, ka * ka * 0.75 + ka * 0.25) - 0.5, sx = i % 2 ? 1 : -1; E.card({ key: "dust", cw: 200, ch: 200, h: 0.35 + a * 0.05, x: sx * (0.4 + 0.5 * ka ** 5) + sx * a * 0.01, y: 0.02, z: zz, opacity: 0.85 * (1 - a / 17), shadow: false, draw: (g) => { g.fillStyle = "#c9a478"; g.strokeStyle = "#5a3a2a"; g.lineWidth = 7; g.beginPath(); for (const [x, y, q] of [[60, 130, 42], [110, 100, 54], [150, 138, 38]]) { g.moveTo(x + q, y); g.arc(x, y, q, 0, 7); } g.stroke(); g.fill(); } }); }
    if (!gone) {
    squatch({ who: "me", head: "human", mode: "run", phase: ts * 0.11, pose: (f >> 2) % 2 ? "up" : "up2", expr: "shock", x: -0.37 - 0.75 * k ** 5, z, h: 1.8 });
    squatch({ who: "gary", head: "human", mode: "run", phase: 0.5 + ts * 0.115, pose: (f >> 2) % 2 ? "up2" : "up", expr: "shock", x: 0.42 + 0.8 * k ** 5, z: z - 0.25, h: 1.8 }); }
  }
  if (id === "heads") { maskCard("gary", { x: 0.3, y: 0.0, z: 0.85, h: 0.42, rz: -0.12 }); real({ pose: "look", held: "mask", expr: f < 824 ? "curious" : "smile", x: 0.0, z: -0.55, headTilt: 0.12 * Math.sin(f * 0.16) }); }
  // ---- outro ----
  if (id === "sub") {
    real({ pose: (f >> 3) % 2 ? "wave" : "wave2", expr: "smile", badge: true, x: 0.0, z: 0.0, h: 2.45 });
    squatch({ who: "me", head: "human", expr: "shock", pose: "hang", x: -1.12, z: -2.6, h: 1.8, blink: bl(3) });
    squatch({ who: "gary", head: "human", expr: "nervous", pose: "hang", x: 1.2, z: -2.6, h: 1.8, blink: bl(8) });
  }
  // ================= overlays =================
  if (id === "cold") { camUI(O, f); pill(O, "2 BIGFOOTS?!", 540, 310, RED, "#fff", 84 + 4 * Math.sin(f * 0.5), -0.03); box(E, O, -0.45 + f * 0.002, 0.78, 0.35, 0.42, 0.79, "BIGFOOT 1", YEL); box(E, O, 0.6, 0.8, -0.75, 0.5, 0.78, "BIGFOOT 2", RED); }
  if (id === "cold2") { camUI(O, f); pill(O, "2 BIGFOOTS?!", 540, 310, RED, "#fff", 84 + 4 * Math.sin(f * 0.5), -0.03); }
  if (id === "who") { camUI(O, f, { label: "REPLAY" }); if (f >= 270) { const [cx, cy] = proj(E, 0.54, 1.28, -0.75); const r = f < 285 ? 330 : 470; O.save(); O.strokeStyle = RED; O.lineWidth = 16; O.setLineDash([60, 26]); O.lineDashOffset = -f * 5; O.beginPath(); O.arc(Math.min(620, Math.max(460, cx)), cy, r * 0.8, 0, 7); O.stroke(); O.restore(); pill(O, "WHO IS THIS?", 540, 310, YEL, "#111", 72, -0.03, popAt(f, 270)); } }
  if (id === "diner" && f >= 124) pill(O, "PAID BIGFOOTS: 1", 540, 600, YEL, "#111", 70, -0.02, popAt(f, 124));
  if (id === "pay" && f >= 178) pill(O, "$40 A NIGHT", 540, 345, "#18a058", "#fff", 84, -0.03, popAt(f, 178));
  if (id === "gary" && f >= 392) pill(O, "GARY", 730, 400, YEL, "#111", 96, -0.03, popAt(f, 392));
  if (id === "fifty") { pill(O, "ME: $40", 285, 400, "#ffffff", "#111", 62, -0.04, popAt(f, 433)); pill(O, "HIM: $50", 790, 400, "#18a058", "#fff", 70, 0.04, popAt(f, 446)); }
  if (id === "ping" && f >= 543) { const k = ease((f - 543) / 8); O.save(); O.translate(0, -260 * (1 - k)); O.shadowColor = "rgba(0,0,0,.4)"; O.shadowBlur = 30; O.fillStyle = "#ffffff"; rrect(O, 70, 190, 940, 210, 46); O.fill(); O.shadowColor = "transparent"; O.fillStyle = "#2f6a4a"; rrect(O, 106, 228, 134, 134, 32); O.fill(); footprint(O, 173, 300, 0.32, "#ffd84a"); txt(O, "TRAIL CAM 2", 275, 258, `50px ${AB}`, "#111", "left"); txt(O, "LIVE: motion detected", 275, 326, `bold 50px 'Comic Relief'`, "#e5322d", "left"); O.restore(); }
  if (ir) {
    camUI(O, f, { label: "LIVE", live: true, time: "11:52 PM" });
    if (id === "live") { box(E, O, -0.42, 1.0, 0.2, 0.37, 0.5, "ME", YEL, popAt(f, 594)); if (f >= 610) box(E, O, 0.42, 1.0, 0.2, 0.37, 0.5, "GARY", YEL, popAt(f, 610), true); }
    else if (f < 662) { if (f >= 642) box(E, O, 0.02, 1.98, -0.75, 0.46, 0.44, f < 653 ? "???" : "BIGFOOT 3", RED, popAt(f, 642)); }
    else pill(O, "THAT'S NOT A SUIT", 540, 310, RED, "#fff", 72, -0.02, popAt(f, 666));
  }
  if (id === "run") { O.save(); O.strokeStyle = "rgba(255,255,255,.75)"; O.lineCap = "round"; const R = E.rng(f * 13 + 1); for (let i = 0; i < 20; i++) { const a = R() * 6.28, r0 = 720 + R() * 160, r1 = r0 + 160 + R() * 260; O.lineWidth = 5 + R() * 9; O.beginPath(); O.moveTo(540 + Math.cos(a) * r0 * 0.62, 900 + Math.sin(a) * r0); O.lineTo(540 + Math.cos(a) * r1 * 0.62, 900 + Math.sin(a) * r1); O.stroke(); } O.restore(); }
  if (id === "sheet") sheetUI(O, f);
  if (id === "sub") camUI(O, f);
  const cap = captionsAt(PH, f / 30), subOn = f >= SUBF;
  const tail = cap && cap.a * 30 < sh.a - 1 && cap.b * 30 - sh.a < 12; // a leftover caption never hangs over the next shot
  if (cap && !tail) drawCaption(O, cap, subOn ? 1400 : id === "sheet" || id === "diner" ? 1640 : id === "run" || id === "heads" ? 1290 : id === "laugh" || id === "ping" ? 1380 : id === "mayor" && f >= 886 ? 1390 : 1520);
  if (subOn) subscribeBar(O, f - SUBF, CLICK - SUBF, 1640);
};
const MAYOR = { jacket: "#34406e", pants: "#2c3550", boots: "#141418", hat: "hair", hair: "#d8d2c8", skin: "#f0c8a8", moustache: "#8f8a86", build: "stout", buttons: "#f2d27a" };
