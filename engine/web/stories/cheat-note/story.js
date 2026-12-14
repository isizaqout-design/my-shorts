// "The Teacher Found a Cheat Note on Your Desk… It's Not Yours" — WHAT WOULD YOU DO? (subject: school). Voice 2 (Kokoro am_michael x1.12). 30 fps.
// Sets: apricot classroom with green chalkboard (x=0, board on the north wall z=-4, students face north = towards front cameras),
//       red-locker school hallway (x=30). Note inserts + A/B choice cards drawn in the overlay.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt, OUTFITS, SEAT } from "../../people.js";
import { tex } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
// narrator "you": caramel-dyed hair, deep-brown skin, mint hoodie, navy joggers, red sneakers (new look)
OUTFITS.noteMe = { jacket: "#5cc9a0", pants: "#2f3a5a", boots: "#e5322d", hat: "hair", hair: "#c98a3a", skin: "#7a4a30" };
OUTFITS.leo = { jacket: "#2f4a8a", pants: "#3b3f52", boots: "#f4f1ea", hat: "cap", cap: "#e5322d", skin: "#f0c8a8", buttons: "#f2c14e" };
OUTFITS.grant = { jacket: "#7a2a5a", pants: "#4a2040", dress: "#7a2a5a", boots: "#2b2b33", hat: "hair", hair: "#2a1a14", skin: "#c48a5a", glasses: "#2a1a14" };

const SH = [
  { id: "cold", a: 0, b: 46 }, { id: "noteCU", a: 46, b: 84 }, { id: "notmine", a: 84, b: 128 }, { id: "exam", a: 128, b: 184 },
  { id: "flick", a: 184, b: 238 }, { id: "board", a: 238, b: 292 }, { id: "march", a: 292, b: 350 }, { id: "stare", a: 350, b: 414 },
  { id: "optA", a: 414, b: 466 }, { id: "repeat", a: 466, b: 512 }, { id: "strikes", a: 512, b: 577 }, { id: "expelled", a: 577, b: 614 },
  { id: "leoaway", a: 614, b: 650 }, { id: "nolook", a: 650, b: 689 }, { id: "slide", a: 689, b: 758 }, { id: "read", a: 758, b: 850 }, { id: "choiceA", a: 850, b: 897 },
  { id: "choiceB", a: 897, b: 945 }, { id: "comment", a: 945, b: 990 }, { id: "sub", a: 990, b: TOTAL - 14 }, { id: "loop", a: TOTAL - 14, b: TOTAL },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const SUBF = 992, CLICK = 1030;
const KICKS = [0, 46, 84, 238, 276, 292, 350, 444, 466, 548, 577, 650, 689, 758, 818, 850, 897, 945];
const HX = 30; // hallway origin
const ME = { x: 0.5, z: 0 }, LEO = { x: -0.5, z: 0 }, TCH = { x: 0.02, z: -0.9 };
const COLS = [-2.1, -0.5, 0.5, 2.1], ROWS = [0, 1.5, 3.0];
const FACE = SEAT.chair + 0.69; // seated face height (card 1.72)
let W = {};
const L3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lerp = (a, b, t) => a + (b - a) * t;
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

// classmates: [outfit, col, row, seed] (me + Leo are front row cols 2 and 1)
const CLASS = [["gamerB", 0, 0, 61], ["commuterC", 3, 0, 62], ["diner1", 0, 1, 63], ["gamerC", 1, 1, 64], ["winB", 2, 1, 65], ["visitorA", 3, 1, 66],
  ["diner2", 0, 2, 67], ["commuterA", 1, 2, 68], ["party3", 2, 2, 69], ["winA", 3, 2, 70]];

const examTex = () => tex("examPaper", 512, 680, (g, r, w, h) => {
  g.fillStyle = "#fbf9f2"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#1d1d24"; g.font = "bold 44px 'Archivo Black'"; g.textAlign = "left"; g.fillText("FINAL EXAM", 30, 66);
  g.font = "bold 28px 'Fira Sans'"; g.fillStyle = "#6b7078"; g.fillText("MATH · Name: ________", 30, 108);
  g.fillStyle = "#1d1d24"; g.font = "bold 26px 'Fira Sans'";
  for (let i = 0; i < 7; i++) { g.fillText(`${i + 4}.`, 30, 170 + i * 72); g.fillStyle = "#c8c2b4"; g.fillRect(80, 178 + i * 72, 380, 3); g.fillStyle = "#1d1d24"; }
  g.fillStyle = "#3a4a8a"; g.font = "28px 'Comic Relief'"; ["x = 4", "x = −2", "y = 7", "12 cm²", "3/5"].forEach((a, i) => g.fillText(a, 100, 168 + i * 72));
});
const noteTex = () => tex("note2", 400, 300, (g, r, w, h) => {
  g.fillStyle = "#fffbe8"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "#9cc3e6"; g.lineWidth = 3; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, i * 52); g.lineTo(w, i * 52); g.stroke(); }
  g.strokeStyle = "#c9a66a"; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
  g.fillStyle = "rgba(36,48,138,.55)"; for (let i = 0; i < 3; i++) g.fillRect(40, 80 + i * 52, 120 - i * 20, 10);
});

export const build = (E) => {
  const { THREE } = E;
  const HP = Math.PI / 2;
  // ================= CLASSROOM (x = 0) =================
  const wallT = tex("clsWall", 512, 512, (g, r, w, h) => { g.fillStyle = "#f6c48a"; g.fillRect(0, 0, w, h); g.fillStyle = "#f0b87a"; for (let i = 0; i < 16; i++) g.fillRect(i * 32, 0, 10, h * 0.6); g.fillStyle = "#f4f1ea"; g.fillRect(0, h * 0.6, w, 12); g.fillStyle = "#2f8a7a"; g.fillRect(0, h * 0.62, w, h * 0.38); }, 3, 1);
  S.room({ x: 0, z: 0.5, w: 7, d: 9, h: 3.0, floor: P.tiles("#efe6cf", "#8ab89a", 10, 4, 5), wall: wallT, ceil: P.plaster("#f4efe6", 3, 3), walls: ["n", "e", "w", "s"], skirt: "#1f5a52" });
  // chalkboard (north wall)
  const boardT = tex("board", 1400, 460, (g, r, w, h) => {
    g.fillStyle = "#2f5a44"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,.05)"; for (let i = 0; i < 40; i++) g.fillRect(r() * w, r() * h, 120 + r() * 200, 8);
    g.fillStyle = "#f4f1ea"; g.font = "bold 84px 'Comic Relief'"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("FINAL EXAM", w / 2, 90); g.font = "bold 62px 'Comic Relief'"; g.fillStyle = "#ffe08a"; g.fillText("NO NOTES!", w / 2, 195);
    g.fillStyle = "#f4f1ea"; g.font = "bold 52px 'Comic Relief'"; g.fillText("x² − 5x + 6 = 0", w / 2, 300); g.fillStyle = "#ffb3b3"; g.fillText("10 min left", w / 2, 395);
    g.strokeStyle = "#f4f1ea"; g.lineWidth = 6; g.beginPath(); g.arc(1220, 240, 110, 0, 7); g.stroke(); g.beginPath(); g.moveTo(1110, 240); g.lineTo(1330, 240); g.stroke();
    g.beginPath(); g.moveTo(80, 360); g.lineTo(300, 360); g.lineTo(80, 120); g.closePath(); g.stroke();
  });
  E.plane(4.4, 1.45, E.mat(boardT), 0.4, 1.75, -3.93);
  const woodF = E.mat(P.wood("#8a5a35"));
  E.box(4.6, 0.08, 0.08, woodF, 0.4, 0.98, -3.92); E.box(4.6, 0.08, 0.08, woodF, 0.4, 2.48, -3.92); E.box(0.08, 1.56, 0.08, woodF, -1.9, 0.98, -3.92); E.box(0.08, 1.56, 0.08, woodF, 2.7, 0.98, -3.92);
  E.box(4.6, 0.04, 0.14, woodF, 0.4, 0.98, -3.86); E.box(0.14, 0.035, 0.035, E.mat("#ffffff"), -0.6, 1.02, -3.86); E.box(0.18, 0.05, 0.06, E.mat("#d9c8a8"), 0.3, 1.02, -3.86);
  // wall clock above the board (10:50)
  const clockT = tex("aclock", 256, 256, (g, r, w, h) => { g.fillStyle = "#ffffff"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = "#1d1d24"; g.lineWidth = 12; g.stroke();
    g.fillStyle = "#1d1d24"; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillRect(128 + Math.cos(a) * 96 - 5, 128 + Math.sin(a) * 96 - 5, 10, 10); }
    g.lineCap = "round"; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); const ha = (10 + 50 / 60) / 12 * Math.PI * 2 - HP; g.lineTo(128 + Math.cos(ha) * 56, 128 + Math.sin(ha) * 56); g.stroke();
    g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); const ma = 50 / 60 * Math.PI * 2 - HP; g.lineTo(128 + Math.cos(ma) * 88, 128 + Math.sin(ma) * 88); g.stroke(); });
  E.cyl(0.24, 0.24, 0.05, E.mat("#e5322d"), -2.6, 2.3, -3.92, 28).rotation.x = HP;
  E.plane(0.42, 0.42, E.mat(clockT, { transparent: true }), -2.6, 2.09, -3.88);
  // math posters on the north wall (text faces the room)
  const mathPoster = (txt, bg, fg) => tex("mp" + txt, 300, 400, (g, r, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = "bold 150px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2); g.strokeStyle = "#1b1b1f"; g.lineWidth = 12; g.strokeRect(0, 0, w, h); });
  E.plane(0.6, 0.8, E.mat(mathPoster("π", "#f2c14e", "#2b2d42")), 3.05, 1.75, -3.93);
  E.plane(0.6, 0.8, E.mat(mathPoster("÷", "#8ecae6", "#e5322d")), -2.6, 1.3, -3.93);
  // teacher desk + chair + apple + books
  S.table(E.scene, -2.1, -2.9, 1.5, 0.75, "#7a4a2a"); S.chair(E.scene, -2.1, -3.45, 0, "#2f4a8a");
  E.sphere(0.05, E.mat("#e5322d"), -2.55, 0.81, -2.85); S.mug(E.scene, -1.7, 0.77, -2.75, "#2f7de1");
  for (let i = 0; i < 4; i++) E.box(0.32, 0.05, 0.24, E.mat(["#e5322d", "#2f7de1", "#f2c14e", "#3fa35a"][i]), -2.15, 0.77 + i * 0.05, -3.0, 0.1 * i);
  // windows (east wall, daylight) + plants
  for (const z of [-1.6, 1.4]) S.window_(E.scene, 3.47, 1.0, z, -HP, 1.5, 1.4, false);
  S.plant(E.scene, 3.05, 0, -2.9, 1.0, "#e5322d");
  // back wall (south): posters + shelf (text planes face north = into the room)
  S.posterOn(E.scene, -1.8, 1.8, 4.93, Math.PI, "planet", 2, 0.6); S.posterOn(E.scene, -0.6, 1.8, 4.93, Math.PI, "mountain", 1, 0.6); S.posterOn(E.scene, 0.6, 1.8, 4.93, Math.PI, "wave", 4, 0.6);
  S.shelf(E.scene, 2.2, 1.1, 4.8, Math.PI, 1.4, 11, 3); S.shelf(E.scene, 2.2, 1.6, 4.8, Math.PI, 1.4, 9, 7);
  // west wall cork board
  const corkT = tex("cork", 512, 360, (g, r, w, h) => { g.fillStyle = "#c9925a"; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.fillStyle = ["#fff3a0", "#ffffff", "#a8e0ff", "#ffc2d1"][i % 4]; g.save(); g.translate(40 + (i % 3) * 160, 40 + Math.floor(i / 3) * 105); g.rotate((r() - 0.5) * 0.2); g.fillRect(0, 0, 120, 80); g.fillStyle = "#e5322d"; g.beginPath(); g.arc(60, 8, 7, 0, 7); g.fill(); g.restore(); } g.strokeStyle = "#7a4a2a"; g.lineWidth = 18; g.strokeRect(0, 0, w, h); });
  E.plane(1.6, 1.12, E.mat(corkT), -3.47, 1.6, 1.0, HP);
  // ceiling panels
  for (const x of [-1.7, 1.7]) for (const z of [-2.2, 0.6, 3.2]) E.box(1.2, 0.04, 0.5, E.mat("#fffbea", { emissive: "#fff6d8", ei: 1 }), x, 2.95, z);
  // student desks + chairs (desks north of chairs; students face north)
  const deskTop = E.mat(P.wood("#d9a86a")), metal = E.mat("#6b7078"), exam = E.mat(examTex());
  const blank = E.mat(tex("blankPaper", 256, 340, (g, r, w, h) => { g.fillStyle = "#fbf9f2"; g.fillRect(0, 0, w, h); g.fillStyle = "#1d1d24"; g.fillRect(20, 24, 150, 22); for (let i = 0; i < 8; i++) { g.fillStyle = "#c8c2b4"; g.fillRect(20, 80 + i * 30, 210, 3); g.fillStyle = "#6a78a8"; g.fillRect(24, 66 + i * 30, 40 + ((i * 37) % 60), 6); } }));
  W.deskPapers = [];
  for (const cx of COLS) for (const rz of ROWS) {
    const dz = rz - 0.52;
    E.box(0.86, 0.04, 0.52, deskTop, cx, 0.72, dz); E.box(0.8, 0.18, 0.46, metal, cx, 0.54, dz);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) E.box(0.035, 0.54, 0.035, metal, cx + sx * 0.38, 0, dz + sz * 0.2);
    const mine = cx === ME.x && rz === ME.z;
    const pp = E.plane(0.3, 0.4, mine ? exam : blank, cx + 0.06, 0.765, dz + 0.02, 0, -HP); pp.rotation.z = Math.PI + 0.08; pp.userData.noink = true; if (mine) W.myPaper = pp;
    E.cyl(0.008, 0.008, 0.17, E.mat("#f2c14e"), cx - 0.22, 0.75, dz + 0.05, 6).rotation.z = HP;
    S.chair(E.scene, cx, rz, Math.PI, ["#e5322d", "#2f7de1", "#f2c14e", "#3fa35a"][(COLS.indexOf(cx) + ROWS.indexOf(rz)) % 4]);
  }
  // flying / sliding notes (3D)
  W.note1 = E.group(0, 0, 0); E.box(0.24, 0.014, 0.17, E.mat("#ffffff", { emissive: "#ffffff", ei: 0.3 }), 0, 0, 0, 0, W.note1);
  W.note2 = E.group(0, 0, 0); const n2 = E.plane(0.2, 0.15, E.mat(noteTex()), 0, 0.012, 0, 0, -HP, W.note2); n2.userData.noink = true; E.box(0.2, 0.01, 0.15, E.mat("#fffbe8"), 0, 0, 0, 0, W.note2);
  W.note2.visible = false;

  // ================= HALLWAY (x = HX) =================
  S.room({ x: HX, z: -1, w: 3.4, d: 10, h: 2.8, floor: P.tiles("#e8e2cc", "#c9c2b0", 8, 2, 6), wall: P.plaster("#f4ecd8", 2, 2), ceil: P.plaster("#f4efe6", 2, 4), walls: ["n", "e", "w"], skirt: "#3a3f52" });
  const lockerT = tex("locker", 256, 640, (g, r, w, h) => { g.fillStyle = "#d6433a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#8a2420"; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#8a2420"; for (let i = 0; i < 5; i++) g.fillRect(70, 40 + i * 22, 116, 8); g.fillStyle = "#c6ccd3"; g.fillRect(196, 300, 20, 70); g.fillStyle = "#f4f1ea"; g.fillRect(90, 520, 76, 40); });
  const lockM = E.mat(lockerT);
  for (const sd of [-1, 1]) for (let i = 0; i < 16; i++) { const z = -5.5 + i * 0.55; const b = E.box(0.4, 1.9, 0.52, lockM, HX + sd * 1.48, 0, z); }
  E.box(3.3, 0.35, 0.1, E.mat("#2f7de1"), HX, 2.4, -5.9);
  const signT = tex("hallSign", 700, 140, (g, r, w, h) => { g.fillStyle = "#1d1d24"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffffff"; g.font = "bold 72px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("EXIT →", w / 2, h / 2 + 4); });
  E.plane(1.0, 0.2, E.mat(signT, { emissive: "#ffffff", emap: signT, ei: 0.4 }), HX, 2.42, -5.84);
  for (let i = 0; i < 4; i++) E.box(1.0, 0.04, 0.4, E.mat("#fffbea", { emissive: "#fff6d8", ei: 1 }), HX, 2.76, -4.5 + i * 2.2);
};

// ---------------- overlay helpers ----------------
const pill = (g, text, x, y, bg = "#ffd60a", fg = "#111", size = 58, rot = 0, sc = 1) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.font = `bold ${size}px 'Archivo Black'`; const tw = g.measureText(text).width; g.fillStyle = bg; rrect(g, -tw / 2 - 34, -size * 0.85, tw + 68, size * 1.7, 24); g.fill();
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 0, 3); g.restore();
};
const stamp = (g, text, x, y, t, col = "#e5322d", size = 110, rot = -0.12) => {
  if (t < 0) return; const s = t < 5 ? 2.2 - 1.2 * ease(t / 5) : 1;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.globalAlpha = Math.min(1, t / 3);
  g.font = `bold ${size}px 'Archivo Black'`; const tw = g.measureText(text).width;
  g.strokeStyle = col; g.lineWidth = 14; rrect(g, -tw / 2 - 30, -size * 0.75, tw + 60, size * 1.5, 18); g.stroke();
  g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 0, 6); g.restore();
};
/** big paper card with handwriting */
const paper = (g, x, y, w, h, rot, lines, t, opts = {}) => {
  g.save(); g.translate(x, y); g.rotate(rot); const s = 0.85 + 0.15 * ease(t / 6) + 0.0012 * t; g.scale(s, s);
  g.shadowColor = "rgba(0,0,0,.45)"; g.shadowBlur = 40; g.fillStyle = opts.bg ?? "#fffbe8"; g.fillRect(-w / 2, -h / 2, w, h); g.shadowColor = "transparent";
  g.strokeStyle = "#9cc3e6"; g.lineWidth = 4; for (let yy = -h / 2 + 90; yy < h / 2; yy += 80) { g.beginPath(); g.moveTo(-w / 2, yy); g.lineTo(w / 2, yy); g.stroke(); }
  g.strokeStyle = "#e88a8a"; g.beginPath(); g.moveTo(-w / 2 + 80, -h / 2); g.lineTo(-w / 2 + 80, h / 2); g.stroke();
  lines.forEach(([txt, yy, size, col, at = 0]) => { if (t < at) return; g.fillStyle = col ?? "#24308a"; g.font = `bold ${size}px 'Comic Relief'`; g.textAlign = "center"; g.textBaseline = "middle"; g.globalAlpha = Math.min(1, (t - at) / 4); g.fillText(txt, 20, yy); g.globalAlpha = 1; });
  g.restore();
};
const choiceCard = (g, letter, text, x, y, col, t, dim = false, sub = "") => {
  if (t < 0) return; const s = t < 6 ? 0.5 + 0.5 * ease(t / 6) : 1 + 0.012 * Math.sin(t * 0.25);
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = dim ? 0.55 : 1;
  g.font = "bold 54px 'Archivo Black'"; const tw = g.measureText(text).width, w = tw + 200;
  g.shadowColor = "rgba(0,0,0,.4)"; g.shadowBlur = 20; g.fillStyle = "#ffffff"; rrect(g, -w / 2, -70, w, 140, 70); g.fill(); g.shadowColor = "transparent";
  if (!dim && t < 48) { g.strokeStyle = col; g.lineWidth = 10; rrect(g, -w / 2 - 6, -76, w + 12, 152, 76); g.stroke(); }
  g.fillStyle = col; g.beginPath(); g.arc(-w / 2 + 70, 0, 54, 0, 7); g.fill();
  g.fillStyle = "#fff"; g.font = "bold 70px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(letter, -w / 2 + 70, 4);
  g.fillStyle = "#1d1d24"; g.font = "bold 54px 'Archivo Black'"; g.textAlign = "left"; g.fillText(text, -w / 2 + 140, sub ? -14 : 4);
  if (sub) { g.fillStyle = col; g.font = "bold 38px 'Fira Sans'"; g.fillText(sub, -w / 2 + 142, 36); }
  g.restore();
};

// ---------------- lights ----------------
const CLS = { bg: "#f4ecd8", sky: "#fffaf0", ground: "#8a7a6a", hemi: 1.0, amb: 0.32, ambCol: "#fff4e4", sun: { color: "#fff3dc", i: 0.75, dir: [1, 1.4, 0.4], at: [0, 0.8, 0], size: 6 },
  points: [{ color: "#fff6e4", i: 1.0, pos: [0, 2.6, -1.2], dist: 7 }, { color: "#fff6e4", i: 0.8, pos: [0, 2.6, 2.4], dist: 7 }], tint: "#fffaf4" };
const HALL = { bg: "#f4ecd8", sky: "#fffaf0", ground: "#8a7a6a", hemi: 1.0, amb: 0.3, ambCol: "#fff4e4", sun: { color: "#fff3dc", i: 0.5, dir: [0.4, 1.4, 1], at: [HX, 0.8, -1], size: 6 },
  points: [{ color: "#fff6e4", i: 1.0, pos: [HX, 2.4, 0], dist: 7 }], tint: "#fffaf4" };
const SFACE = 1.3; // standing face height (card 1.75)
const MEF = [ME.x, FACE, ME.z], LEOF = [LEO.x, FACE, LEO.z];

// ---------------- frame ----------------
export const frame = (E, f) => {
  const s = shotAt(f), id = s.id;
  let cam, light = CLS, dof = { cInf: 1.5, focus: 2.4 }, grade, flash = 0;
  // two-shot of me + teacher (frame 0 / sub / loop)
  const coldA = { pos: [-0.02, 1.45, -2.95], look: [-0.06, 1.32, -0.4], fov: 56 }, coldB = { pos: [-0.02, 1.43, -2.65], look: [-0.06, 1.34, -0.4], fov: 54 };
  if (id === "cold" || id === "loop") { cam = mv(f, id === "loop" ? s : { a: 0, b: 46 }, coldA, coldB); dof = { cInf: 2, focus: 2.0 }; }
  else if (id === "noteCU") { cam = coldB; dof = { cInf: 9, focus: 0.4 }; }
  else if (id === "notmine") { cam = mv(f, s, { pos: [ME.x + 0.05, FACE + 0.1, ME.z - 1.95], look: [ME.x, FACE - 0.05, 0], fov: 44 }, { pos: [ME.x + 0.05, FACE + 0.08, ME.z - 1.65], look: [ME.x, FACE - 0.03, 0], fov: 42 }); dof = { cInf: 3, focus: 1.6 }; }
  else if (id === "exam") { cam = mv(f, s, { pos: [-0.2, 2.05, -3.4], look: [0.1, 0.9, 1.6], fov: 58 }, { pos: [-0.05, 1.95, -3.0], look: [0.1, 0.92, 1.6], fov: 56 }); dof = { cInf: 1, focus: 4 }; }
  else if (id === "flick") { cam = mv(f, s, { pos: [0, 1.4, -3.0], look: [0, 1.0, -0.2], fov: 60 }, { pos: [0, 1.38, -2.75], look: [0, 1.0, -0.2], fov: 58 }); dof = { cInf: 2, focus: 2.2 }; grade = { gain: [1.06, 1.0, 0.9] }; }
  else if (id === "board") { cam = mv(f, s, { pos: [0.55, 1.5, -0.7], look: [0.45, 1.5, -3.9], fov: 64 }, { pos: [0.55, 1.5, -0.9], look: [0.45, 1.5, -3.9], fov: 62 }); dof = { cInf: 1.5, focus: 2.2 }; grade = { gain: [1.06, 1.0, 0.9] }; }
  else if (id === "march") { cam = mv(f, s, { pos: [-2.9, 1.55, -1.9], look: [0.1, 1.15, -0.5], fov: 56 }, { pos: [-2.7, 1.52, -1.8], look: [0.15, 1.18, -0.5], fov: 54 }); dof = { cInf: 1.5, focus: 2.4 }; }
  else if (id === "stare") { cam = mv(f, s, { pos: [0.1, 2.0, -3.35], look: [0.3, 0.95, 1.6], fov: 60 }, { pos: [0.4, 1.85, -2.6], look: [0.6, 1.0, 1.0], fov: 56 }); dof = { cInf: 1, focus: 3.2 }; }
  else if (id === "optA") { cam = mv(f, s, { pos: [ME.x, FACE + 0.15, -1.9], look: [ME.x, FACE - 0.1, 0], fov: 46 }, { pos: [ME.x, FACE + 0.12, -1.6], look: [ME.x, FACE - 0.1, 0], fov: 44 }); dof = { cInf: 3, focus: 1.6 }; grade = { sat: 0.7 }; }
  else if (id === "repeat") { cam = mv(f, s, { pos: [0.45, 1.35, -2.9], look: [0.3, 0.95, 0.6], fov: 58 }, { pos: [0.45, 1.32, -2.65], look: [0.3, 0.98, 0.6], fov: 56 }); dof = { cInf: 1.5, focus: 2.6 }; grade = { sat: 0.75 }; }
  else if (id === "strikes") { cam = mv(f, s, { pos: [LEO.x - 0.05, FACE + 0.12, -1.9], look: [LEO.x, FACE - 0.08, 0], fov: 46 }, { pos: [LEO.x - 0.05, FACE + 0.1, -1.55], look: [LEO.x, FACE - 0.06, 0], fov: 44 }); dof = { cInf: 3, focus: 1.6 }; grade = { sat: 0.75 }; }
  else if (id === "expelled") { cam = mv(f, s, { pos: [HX + 0.1, 1.42, 2.3], look: [HX, 1.15, -1.0], fov: 52 }, { pos: [HX + 0.1, 1.4, 1.95], look: [HX, 1.15, -1.0], fov: 50 }); light = HALL; dof = { cInf: 1.5, focus: 2.6 }; grade = { sat: 0.75 }; }
  else if (id === "leoaway") { cam = mv(f, s, { pos: [LEO.x - 0.15, FACE + 0.08, -1.6], look: [LEO.x - 0.05, FACE - 0.04, 0], fov: 44 }, { pos: [LEO.x - 0.15, FACE + 0.06, -1.35], look: [LEO.x - 0.05, FACE - 0.02, 0], fov: 42 }); dof = { cInf: 3, focus: 1.4 }; }
  else if (id === "nolook") { cam = mv(f, s, { pos: [0, 1.38, -2.7], look: [0, 1.06, 0], fov: 57 }, { pos: [0, 1.34, -2.3], look: [0, 1.08, 0], fov: 55 }); dof = { cInf: 2.5, focus: 1.9 }; }
  else if (id === "slide") { cam = mv(f, s, { pos: [ME.x + 0.0, 1.22, 0.0], look: [ME.x - 0.04, 0.74, -0.46], fov: 44 }, { pos: [ME.x + 0.0, 1.14, -0.06], look: [ME.x - 0.06, 0.74, -0.46], fov: 42 }); dof = { cInf: 2, focus: 0.8 }; }
  else if (id === "read") { cam = { pos: [ME.x + 0.0, 1.14, -0.06], look: [ME.x - 0.06, 0.74, -0.46], fov: 42 }; dof = { cInf: 9, focus: 0.3 }; }
  else if (id === "choiceA") { cam = mv(f, s, { pos: [1.3, 1.52, -3.1], look: [0.0, 1.15, -0.3], fov: 58 }, { pos: [1.15, 1.5, -2.9], look: [0.0, 1.16, -0.3], fov: 56 }); dof = { cInf: 1.5, focus: 2.6 }; }
  else if (id === "choiceB") { cam = mv(f, s, { pos: [-1.2, 1.55, -3.1], look: [0.05, 1.14, -0.3], fov: 58 }, { pos: [-1.05, 1.52, -2.9], look: [0.05, 1.16, -0.3], fov: 56 }); dof = { cInf: 1.5, focus: 2.4 }; }
  else if (id === "comment") { cam = mv(f, s, { pos: [ME.x - 0.05, FACE + 0.1, -1.8], look: [ME.x, FACE - 0.05, 0], fov: 46 }, { pos: [ME.x - 0.05, FACE + 0.08, -1.5], look: [ME.x, FACE - 0.03, 0], fov: 44 }); dof = { cInf: 3, focus: 1.5 }; }
  else if (id === "sub") { cam = mv(f, s, coldA, coldB); dof = { cInf: 2, focus: 2.0 }; }
  if (["flick", "optA", "expelled", "choiceA", "read"].includes(id)) flash = f - s.a < 6 ? 0.7 * (1 - (f - s.a) / 6) : 0;
  if (id === "march" || id === "slide") flash = f - s.a < 4 ? 0.4 * (1 - (f - s.a) / 4) : 0;
  const kk = kick(f, KICKS);
  if (kk && cam) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; const a = 0.02; cam.pos[1] += kk * a; cam.look[1] += kk * a; cam.roll = (cam.roll ?? 0) + kk * 0.015; }
  return { cam, light, dof, grade, flash, shot: id };
};

// ---------------- place ----------------
const me = { outfit: "noteMe", seed: 81 }, leo = { outfit: "leo", seed: 82 }, tch = { outfit: "grant", seed: 83 };
const KIDS = ["gamerA", "kidPj", "sixcKid", "gamerA", "kidPj", "sixcKid", "gamerA", "kidPj"];
export const place = (E, f, st) => {
  const id = st.shot, O = E.overlay, sh = shotAt(f), ts = f - sh.a;
  const bl = (sd) => blinkAt(f, sd);
  const inClass = id !== "expelled";
  W.note1.visible = false; W.note2.visible = false;
  if (W.myPaper) W.myPaper.rotation.z = ["slide", "read"].includes(id) ? 0.08 : Math.PI + 0.08;
  if (inClass) {
    // ---- classmates ----
    const staring = ["cold", "loop", "noteCU", "notmine", "march", "stare", "sub", "choiceA", "choiceB", "comment", "optA"].includes(id);
    if (id === "repeat") {
      // next year: little kids all around me
      KIDS.forEach((o, i) => { const c = [0, 3, 0, 1, 2, 3, 1, 2][i], r = [0, 0, 1, 1, 1, 1, 2, 2][i]; person({ outfit: o, seed: 90 + i, expr: i % 3 === 0 ? "grin" : i % 3 === 1 ? "laugh" : "smile", blink: bl(90 + i), x: COLS[c], z: ROWS[r], h: 1.2, mode: "sit", seat: SEAT.chair, legsZ: -0.24, look: COLS[c] > ME.x ? 1 : -1, shake: i % 2 ? f * 0.4 : 0 }); });
      person({ outfit: "gamerA", seed: 99, expr: "laugh", blink: bl(99), x: LEO.x, z: LEO.z, h: 1.2, mode: "sit", seat: SEAT.chair, legsZ: -0.24, look: -1, pose: "point" });
    } else {
      CLASS.forEach(([o, c, r, sd]) => {
        const x = COLS[c], z = ROWS[r];
        const lk = staring ? (x > ME.x + 0.1 ? 1 : x < ME.x - 0.1 ? -1 : 0) : 0;
        const ex = staring ? (sd % 3 === 0 ? "shock" : sd % 3 === 1 ? "dazed" : "nervous") : id === "flick" || id === "board" ? "neutral" : sd % 2 ? "neutral" : "stern";
        const pose = !staring && ["exam", "flick", "board", "nolook", "leoaway", "slide"].includes(id) ? "mouth" : staring && sd % 4 === 0 ? "cheeks" : "hang";
        person({ outfit: o, seed: sd, expr: ex, pose, blink: bl(sd), x, z, h: 1.68, mode: "sit", seat: SEAT.chair, legsZ: -0.24, look: lk, headTilt: staring ? 0 : (sd % 2 ? 0.08 : -0.06) });
      });
      // ---- Leo ----
      let lex = "neutral", lpose = "mouth", llook = 0, lsh = 0, ltilt = 0.06;
      if (id === "flick") { lex = "nervous"; lpose = f >= 196 && f < 216 ? "armOut" : "mouth"; llook = -1; }
      if (id === "board" || id === "exam") { lex = "smile_closed"; }
      if (["cold", "loop", "noteCU", "sub", "march"].includes(id)) { lex = "nervous"; lpose = "mouth"; llook = 1; ltilt = 0.12; }
      if (id === "notmine") { lex = "nervous"; llook = 1; }
      if (id === "stare") { lex = "nervous"; llook = 1; ltilt = 0.14; }
      if (id === "strikes") { lex = f < 552 ? "nervous" : "shock"; lpose = "throat"; lsh = f >= 552 ? f * 0.8 : 0; }
      if (id === "nolook" || id === "leoaway" || id === "slide" || id === "read") { lex = "stern"; lpose = "mouth"; llook = 1; ltilt = 0.16; }
      if (id === "choiceA" || id === "choiceB") { lex = "nervous"; llook = 1; ltilt = 0.12; }
      if (id === "comment") { lex = "nervous"; llook = 1; }
      if (id === "optA") { lex = "relief"; llook = 1; }
      person({ ...leo, expr: lex, pose: lpose, blink: bl(82), x: LEO.x, z: LEO.z, h: 1.72, mode: "sit", seat: SEAT.chair, legsZ: -0.24, look: llook, shake: lsh, headTilt: ltilt });
    }
    // ---- me ----
    if (!["slide", "read"].includes(id)) {
      let ex = "shock", pose = "hang", look = 0, shk = 0, tilt = 0, held;
      if (id === "cold" || id === "loop" || id === "noteCU") { ex = "shock"; pose = "cheeks"; shk = f * 0.7; }
      if (id === "notmine") { ex = "nervous"; pose = "shrug"; shk = f * 0.35; }
      if (id === "exam" || id === "board") { ex = "neutral"; pose = "mouth"; tilt = -0.06; }
      if (id === "flick") { ex = f < 214 ? "dazed" : "shock"; pose = "mouth"; look = f < 222 ? 0 : 1; }
      if (id === "march") { ex = "shock"; pose = "cheeks"; }
      if (id === "stare") { ex = "nervous"; pose = "shrug"; }
      if (id === "optA") { ex = "dazed"; pose = "headGrab"; }
      if (id === "repeat") { ex = "dazed"; pose = "hang"; }
      if (id === "nolook" || id === "leoaway") { ex = "nervous"; look = 1; tilt = 0.05; }
      if (id === "choiceA") { ex = "nervous"; look = -1; }
      if (id === "choiceB") { ex = "nervous"; look = 1; }
      if (id === "comment") { ex = "dazed"; pose = "shrug"; }
      if (id === "sub") { ex = f < 1030 ? "shock" : "nervous"; pose = "cheeks"; }
      person({ ...me, expr: ex, pose, held, blink: id === "cold" ? 0 : bl(81), x: ME.x, z: ME.z, h: id === "repeat" ? 1.78 : 1.74, mode: "sit", seat: SEAT.chair, legsZ: -0.24, look, shake: shk, headTilt: tilt });
    }
    // ---- Miss Grant ----
    let tx = TCH.x, tz = TCH.z, tex2 = "stern", tpose = "raise", theld = "cheat", tlook = -1, tmode = "stand", tphase = 0;
    let showT = ["cold", "loop", "noteCU", "notmine", "march", "stare", "optA", "choiceA", "choiceB", "sub", "board", "exam"].includes(id);
    if (id === "exam") { tx = -1.6; tz = -3.1; tex2 = "neutral"; tpose = "hang"; theld = undefined; tlook = 0; }
    if (id === "board") { tx = 1.15; tz = -3.5; tpose = "raise"; theld = undefined; tlook = -1; tex2 = f < 270 ? "neutral" : "stern"; if (f >= 270) { tpose = "point"; tlook = 0; } }
    if (id === "march") { const k = smooth((f - 292) / 40); tx = lerp(-0.9, TCH.x, k); tz = lerp(-2.6, TCH.z, k); tmode = k < 1 ? "stroll" : "stand"; tphase = ((f - 292) / 30 * 1.6) % 1; tex2 = "stern"; }
    if (id === "notmine") { tex2 = "stern"; }
    if (id === "stare") { tex2 = "stern"; }
    if (id === "optA") { tpose = "point"; theld = undefined; tex2 = "stern"; }
    if (id === "choiceA" || id === "choiceB") { tex2 = "stern"; tlook = -1; }
    if (showT) person({ ...tch, expr: tex2, pose: tpose, held: theld, blink: bl(83), x: tx, z: tz, h: 1.76, mode: tmode, phase: tphase, look: tlook });
    // ---- notes ----
    if (id === "flick") {
      const k = Math.max(0, Math.min(1, (f - 200) / 16));
      if (f >= 196) { W.note1.visible = true; W.note1.position.set(lerp(LEO.x + 0.15, ME.x - 0.12, k), 0.8 + Math.sin(k * Math.PI) * 0.3, lerp(-0.45, -0.5, k)); W.note1.rotation.set(0, k * 6, Math.sin(k * Math.PI) * 0.6); }
    }
    if (id === "slide" || id === "read") {
      const k = id === "read" ? 1 : ease((f - 700) / 22);
      W.note2.visible = f >= 696; W.note2.scale.setScalar(0.6); W.note2.position.set(lerp(ME.x - 0.55, ME.x - 0.04, k), 0.79, -0.34); W.note2.rotation.y = lerp(0.6, 0.15, k);
    }
  } else {
    // ---- hallway: Leo walks out with a box, students at the lockers ----
    const k = smooth((f - 577) / 37);
    person({ ...leo, expr: "nervous", pose: "boxOut", held: "carton", blink: bl(82), x: HX + 0.05, z: lerp(-1.4, -0.4, k), h: 1.74, mode: "stroll", phase: ((f - 577) / 30 * 1.4) % 1 });
    person({ outfit: "commuterA", seed: 71, expr: "shock", pose: "mouth", blink: bl(71), x: HX - 1.0, z: -0.2, h: 1.7, look: 1 });
    person({ outfit: "diner2", seed: 72, expr: "dazed", pose: "phone", held: "phone", glow: true, blink: bl(72), x: HX + 1.0, z: 0.4, h: 1.74, look: -1 });
    person({ outfit: "winA", seed: 73, expr: "nervous", pose: "cheeks", blink: bl(73), x: HX - 0.95, z: -2.6, h: 1.68, look: 1 });
    person({ outfit: "gamerC", seed: 74, expr: "shock", blink: bl(74), x: HX + 0.95, z: -3.2, h: 1.72, look: -1 });
  }

  // ---------- overlays ----------
  if (id === "cold" || id === "loop") {
    stamp(O, "CAUGHT", 540, 400, id === "loop" ? ts : f + 6, "#e5322d", 104, -0.1);
    pill(O, "ZERO FOR YOU… OR EXPELLED FOR HIM?", 540, 560, "#1d1d24", "#fff", 40, 0, 1 + 0.02 * Math.sin((id === "loop" ? ts : f) * 0.3));
  }
  if (id === "noteCU") {
    O.fillStyle = "rgba(0,0,0,.35)"; O.fillRect(0, 0, 1080, 1920);
    paper(O, 540, 820, 700, 820, -0.05, [["a² + b² = c²", -250, 66, "#3a3f52"], ["x = −b ± √(b²−4ac)", -150, 50, "#3a3f52"], ["           2a", -95, 44, "#3a3f52"], ["A = πr²", 10, 66, "#3a3f52"], ["Q10: x = 2 , x = 3", 120, 56, "#c0302a"], ["(don't get caught)", 250, 46, "#3a3f52"]], ts, { bg: "#fbf9f2" });
    pill(O, "THE CHEAT NOTE", 540, 290, "#e5322d", "#fff", 60, -0.03);
  }
  if (id === "notmine" && f >= 88) stamp(O, "NOT YOURS", 540, 330, f - 88, "#e5322d", 96, -0.08);
  if (id === "exam" && f >= 132) pill(O, "FINAL MATH EXAM", 540, 300, "#ffd60a", "#111", 60);
  if (id === "flick") { pill(O, "YOUR BEST FRIEND, LEO", 540, 280, "#2f7de1", "#fff", 52); if (f >= 208) pill(O, "HIDING IT ON YOUR DESK", 540, 420, "#e5322d", "#fff", 46, 0.03); }
  if (id === "board" && f >= 244) pill(O, "SHE TURNED AROUND…", 540, 280, "#1d1d24", "#fff", 52);
  if (id === "stare") pill(O, "EVERYONE IS STARING", 540, 280, "#1d1d24", "#fff", 52);
  if (id === "optA") { O.fillStyle = "rgba(0,0,0,.25)"; O.fillRect(0, 0, 1080, 1920); pill(O, "SAY IT'S YOURS", 540, 260, "#2f7de1", "#fff", 56); if (f >= 440) { paper(O, 830, 1180, 400, 460, 0.08, [["FINAL EXAM", -150, 46, "#1d1d24"], ["Name: YOU", -85, 36, "#3a4a8a"]], f - 440, { bg: "#fbf9f2" }); stamp(O, "0", 850, 1220, f - 443, "#e5322d", 190, -0.15); } }
  if (id === "repeat") { pill(O, "REPEAT THE YEAR", 540, 280, "#2f7de1", "#fff", 60, -0.03, 1 + 0.03 * Math.sin(ts * 0.3)); if (ts > 12) pill(O, "WITH THE LITTLE KIDS", 540, 420, "#ffd60a", "#111", 46, 0.03); }
  if (id === "strikes") {
    pill(O, "SAY IT'S LEO'S", 540, 250, "#e5322d", "#fff", 56);
    for (let i = 0; i < 3; i++) { const at = i < 2 ? 512 + i * 6 : 548; if (f < at) continue; const tt = f - at; const s = tt < 5 ? 2 - ease(tt / 5) : 1; O.save(); O.translate(300 + i * 240, 470); O.scale(s, s); O.globalAlpha = i < 2 ? 0.75 : 1; O.strokeStyle = "#e5322d"; O.lineWidth = 34; O.lineCap = "round"; O.beginPath(); O.moveTo(-70, -70); O.lineTo(70, 70); O.moveTo(70, -70); O.lineTo(-70, 70); O.stroke(); O.restore(); }
    if (f >= 548) pill(O, "STRIKE 3", 540, 640, "#1d1d24", "#fff", 50);
  }
  if (id === "expelled") stamp(O, "EXPELLED", 540, 330, f - 571, "#e5322d", 110, -0.1);
  if (id === "leoaway" || id === "nolook") pill(O, "HE WON'T LOOK AT YOU", 540, 280, "#1d1d24", "#fff", 50);
  if (id === "slide" && f >= 700) pill(O, "A SECOND NOTE", 540, 280, "#ffd60a", "#111", 60);
  if (id === "read") {
    O.fillStyle = "rgba(0,0,0,.4)"; O.fillRect(0, 0, 1080, 1920);
    paper(O, 540, 800, 760, 700, -0.04, [["Please.", -150, 120, "#24308a", 10], ["Say it's yours.", 60, 96, "#24308a", 36], ["— Leo", 230, 60, "#24308a", 44]], ts);
    pill(O, "LEO'S HANDWRITING", 540, 300, "#2f7de1", "#fff", 54);
  }
  if (id === "choiceA" || id === "choiceB" || id === "comment") {
    const ca = id === "choiceA" ? ts : 60, cb = id === "choiceB" ? ts : id === "comment" ? 60 : -1;
    const y0 = id === "comment" ? 420 : 300;
    choiceCard(O, "A", "TAKE THE ZERO", 540, y0, "#2f7de1", ca, false, "you repeat the year");
    choiceCard(O, "B", "TELL ON LEO", 540, y0 + 180, "#e5322d", cb, false, "he gets expelled");
    if (id === "comment") pill(O, "COMMENT A or B 👇", 540, 230, "#ffd60a", "#111", 58, 0, 1 + 0.04 * Math.sin(ts * 0.4));
  }
  if (id === "sub") pill(O, "WHAT WOULD YOU DO?", 540, 240, "#ffd60a", "#111", 56);
  const cap = captionsAt(PH, f / 30);
  const subOn = f >= SUBF && id !== "loop";
  const capY = subOn ? 1330 : ["noteCU", "read"].includes(id) ? 1600 : 1520;
  if (cap) drawCaption(O, cap, capY);
  if (subOn) subscribeBar(O, f - SUBF, CLICK - SUBF, 1700);
};
