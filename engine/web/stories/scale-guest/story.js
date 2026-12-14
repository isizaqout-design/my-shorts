// "My Smart Scale Weighed Someone at 3:02 AM… I Live Alone" — first-person suspense short with a comic twist.
// Voice 2 (Kokoro am_michael x1.12). 30 fps. Picture timed to phrases.js.
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt } from "../../people.js";
import { tex } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
const SH = [
  { id: "cold", a: 0, b: 46 }, { id: "scaleCU", a: 46, b: 112 }, { id: "kilos", a: 112, b: 156 }, { id: "alone", a: 156, b: 192 },
  { id: "hist", a: 192, b: 282 }, { id: "hide", a: 282, b: 332 }, { id: "rec", a: 332, b: 365 }, { id: "door", a: 365, b: 447 },
  { id: "man", a: 447, b: 516 }, { id: "weigh", a: 516, b: 617 }, { id: "gus", a: 617, b: 671 }, { id: "keys", a: 671, b: 724 },
  { id: "wife", a: 724, b: 768 }, { id: "mine", a: 768, b: 818 }, { id: "two", a: 818, b: 890 }, { id: "wifeIR", a: 890, b: 931 },
  { id: "sub", a: 931, b: TOTAL - 22 }, { id: "loop", a: TOTAL - 22, b: TOTAL },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const SUBF = 935, CLICK = 975;
const KICKS = [0, 46, 112, 386, 447, 590, 617, 818, 890];
const UI = ["hist", "two"];
const IR = ["cold", "door", "man", "weigh", "wifeIR", "loop"];
const LX = 30, KX = 60; // lobby + super's kitchen origins
const SC = [0.3, 0.045, 0.38]; // scale centre (top surface y)
let W = {};
const L3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lerp = (a, b, t) => a + (b - a) * t;
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const MONO = "'DejaVu Sans Mono'";

// scale display (drawn upside-down so it reads correctly from the north side, where every camera is)
const drawDisplay = (g, w, h, txt, on) => {
  g.fillStyle = on ? "#06141c" : "#1d2a33"; g.fillRect(0, 0, w, h);
  if (!on) return;
  g.save(); g.translate(w / 2, h / 2); g.rotate(Math.PI);
  g.shadowColor = "#5ad1ff"; g.shadowBlur = 24; g.fillStyle = "#bff0ff"; g.font = `bold 124px ${MONO}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, -36, 6);
  g.shadowBlur = 0; g.font = "bold 44px 'Fira Sans'"; g.fillText("kg", w / 2 - 42, 34);
  g.restore();
};

export const build = (E) => {
  const { THREE } = E;
  const basic = (t, o = {}) => new THREE.MeshBasicMaterial({ map: t, toneMapped: false, ...o });
  const HP = Math.PI / 2;
  // ================= MY BATHROOM (origin) =================
  const br = S.room({ x: 0, z: 0, w: 3.6, d: 3.4, h: 2.55, floor: P.tiles("#2f4a5a", "#e9eef0", 8, 4, 4), wall: P.subway("#f4cdb9", 3, 2), ceil: P.plaster("#f2ece4", 2, 2), walls: ["n", "e", "w", "s"], skirt: "#2f4a5a" });
  const white = E.mat("#f6f7f8"), chrome = E.mat("#c6ccd3");
  // bathtub along the west wall + striped shower curtain
  S.rbox(br, 0.74, 0.56, 1.72, white, -1.42, 0.28, -0.75, 0, 0, 0, 0.08);
  E.box(0.56, 0.02, 1.5, E.mat("#bfe3f0"), -1.42, 0.5, -0.75, 0, br);
  E.cyl(0.012, 0.012, 1.8, chrome, -1.04, 2.05, -0.75, 8, br).rotation.x = HP;
  W.curtain = E.plane(0.9, 1.5, E.mat(tex("curtain", 256, 420, (g, r, w, h) => { g.fillStyle = "#f6f2ea"; g.fillRect(0, 0, w, h); const c = ["#ff8a5a", "#ffd25a", "#5ab0c8"]; for (let i = 0; i < 9; i++) { g.fillStyle = c[i % 3]; g.fillRect(i * 30 + 6, 0, 12, h); } }), { side: THREE.DoubleSide }), -1.03, 0.55, -1.15, HP, 0, br);
  // toilet on the north wall
  E.cyl(0.13, 0.16, 0.4, white, 0.15, 0, -1.4, 20, br); E.sphere(0.22, white, 0.15, 0.36, -1.32, 1, 0.35, 1.25, br);
  E.box(0.46, 0.42, 0.2, white, 0.15, 0.42, -1.6, 0, br); E.box(0.48, 0.04, 0.22, E.mat("#dde4e8"), 0.15, 0.84, -1.6, 0, br);
  // sink + wooden medicine cabinet (no mirror) + toothbrush cup
  E.cyl(0.07, 0.1, 0.78, white, 1.15, 0, -1.48, 16, br); S.rbox(br, 0.56, 0.16, 0.42, white, 1.15, 0.82, -1.47, 0, 0, 0, 0.06);
  E.cyl(0.015, 0.015, 0.16, chrome, 1.15, 0.9, -1.64, 8, br); E.box(0.03, 0.03, 0.12, chrome, 1.15, 1.04, -1.58, 0, br);
  S.rbox(br, 0.6, 0.62, 0.16, E.mat(P.wood("#a8744a")), 1.15, 1.55, -1.62, 0, 0, 0, 0.03); E.box(0.02, 0.08, 0.02, E.mat("#d7b450"), 1.39, 1.82, -1.53, 0, br);
  E.cyl(0.035, 0.03, 0.1, E.mat("#ffd25a"), 0.92, 0.9, -1.5, 12, br); E.cyl(0.005, 0.005, 0.12, E.mat("#5ab0c8"), 0.92, 0.97, -1.5, 6, br);
  // small window above the toilet
  S.window_(br, 0.15, 1.45, -1.69, 0, 0.62, 0.62, true);
  // towel shelf on the east wall (the hidden phone lives here)
  E.box(0.34, 0.03, 0.9, E.mat(P.wood("#8a5a35")), 1.62, 1.22, -0.6, 0, br);
  const tc = ["#ff8a5a", "#5ab0c8", "#ffd25a", "#f6f2ea"];
  [-0.95, -0.78, -0.42, -0.25].forEach((z, i) => S.rbox(br, 0.3, 0.17, 0.16, E.mat(tc[i]), 1.62, 1.32, z, 0, 0, 0, 0.05));
  S.rbox(br, 0.3, 0.12, 0.34, E.mat("#e45b4b"), 1.62, 1.47, -0.86, 0, 0, 0, 0.05);
  W.phone = S.phone(br, 1.66, 1.4, -0.6); W.phone.group.rotation.set(0, -HP, 0.0);
  // towel ring + hanging towel on the east wall, laundry basket, bath mat, plant
  E.box(0.06, 0.7, 0.5, E.mat("#5ab0c8"), 1.75, 0.75, 0.7, 0, br);
  E.cyl(0.22, 0.18, 0.5, E.mat(P.wood("#c9a46a")), 1.45, 0, 1.35, 16, br); S.rbox(br, 0.3, 0.1, 0.25, E.mat("#ff8a5a"), 1.45, 0.5, 1.32, 0.3, 0.2, 0, 0.04);
  S.rug(br, -0.8, -0.3, 0.6, 1.0, "#ffd25a"); S.plant(br, -1.5, 0, 1.35, 0.9, "#5ab0c8");
  S.ceilingLamp(br, 0.2, 2.55, 0.1, true);
  // door on the south wall (hinged at its east side, swings into the room)
  W.door = S.door(br, 0.2, 1.69, Math.PI, 0, "#f6f2ea", "#0b0d14");
  W.door.scale.x = -1;
  W.leaf = W.door.children.find((c) => c.type === "Group");
  // scale: white glass slab + display near its north edge
  S.rbox(br, 0.36, 0.04, 0.36, E.mat("#a9b6c2"), SC[0], 0.02, SC[2], 0, 0, 0, 0.02);
  W.disp = E.dynTex(400, 160);
  const dp = E.plane(0.15, 0.06, basic(W.disp.tex), SC[0], 0.0425, SC[2] - 0.12, 0, -HP, br); dp.userData.noink = true;
  W.dispGlow = E.plane(0.5, 0.5, new THREE.MeshBasicMaterial({ color: "#5ad1ff", transparent: true, opacity: 0.0, depthWrite: false }), SC[0], 0.006, SC[2] - 0.1, 0, -HP, br); W.dispGlow.userData.noink = true;
  // ================= LOBBY (x = LX) =================
  const lb = S.room({ x: LX, z: 0, w: 6, d: 5, h: 2.9, floor: P.tiles("#c9a26a", "#e9dcc0", 10, 5, 4), wall: P.wallpaper("#2f6a5a", "#2a604f", 4, 1.5), ceil: P.plaster("#efe8dc", 2, 2), walls: ["n", "e", "w"], skirt: "#e9dcc0" });
  E.plane(2.6, 1.3, E.mat(tex("mailboxes", 1040, 520, (g, r, w, h) => {
    g.fillStyle = "#9aa3ab"; g.fillRect(0, 0, w, h); g.strokeStyle = "#5a6068"; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    for (let rr_ = 0; rr_ < 4; rr_++) for (let c = 0; c < 8; c++) { const x = 14 + c * 127, y = 14 + rr_ * 125; g.fillStyle = "#c6ccd3"; g.fillRect(x, y, 117, 115); g.strokeStyle = "#6a7078"; g.lineWidth = 4; g.strokeRect(x, y, 117, 115); g.fillStyle = "#2b2b33"; g.fillRect(x + 20, y + 16, 77, 30); g.fillStyle = "#f2e6c8"; g.font = "bold 24px 'Fira Sans'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`${rr_ + 1}${"ABCDEFGH"[c]}`, x + 58, y + 32); g.fillStyle = "#5a6068"; g.beginPath(); g.arc(x + 58, y + 82, 9, 0, 7); g.fill(); }
  })), LX - 1.4, 1.5, -2.44, 0, 0, null);
  E.plane(1.1, 0.75, E.mat(tex("notice", 440, 300, (g, r, w, h) => { g.fillStyle = "#b8864a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#5a3a20"; g.lineWidth = 14; g.strokeRect(0, 0, w, h); [["#fff6c8", 40, 40], ["#cfe9ff", 230, 30], ["#ffd0d0", 120, 160]].forEach(([c, x, y]) => { g.fillStyle = c; g.fillRect(x, y, 170, 110); g.fillStyle = "#555"; for (let i = 0; i < 4; i++) g.fillRect(x + 16, y + 20 + i * 20, 130 - i * 20, 8); }); })), LX + 1.25, 1.55, -2.44, 0, 0, null);
  // glass entrance door (daylight) on the east wall
  const fr = E.mat("#2b2b33");
  E.plane(1.4, 2.3, E.mat("#cfe9ff", { emissive: "#dff2ff", ei: 0.9 }), LX + 2.93, 1.15, 0.6, -HP, 0, null).userData.noink = true;
  E.box(0.08, 2.35, 0.1, fr, LX + 2.92, 0, -0.12, -HP); E.box(0.08, 2.35, 0.1, fr, LX + 2.92, 0, 1.32, -HP); E.box(1.5, 0.08, 0.1, fr, LX + 2.92, 2.3, 0.6, -HP);
  E.box(0.06, 2.3, 0.08, fr, LX + 2.92, 0, 0.6, -HP);
  // bench, plants, ceiling lamps, rug, stroller
  E.box(1.3, 0.08, 0.4, E.mat(P.wood("#8a5a35")), LX - 2.3, 0.42, -0.2, HP); for (const dz of [-0.55, 0.55]) E.box(0.35, 0.42, 0.06, fr, LX - 2.3, 0, -0.2 + dz, HP);
  S.plant(null, LX + 2.5, 0, -2.0, 1.6, "#e45b4b"); S.plant(null, LX - 2.6, 0, -2.0, 1.4, "#ffd25a");
  S.ceilingLamp(null, LX - 1.0, 2.9, -0.4, true); S.ceilingLamp(null, LX + 1.2, 2.9, -0.4, true);
  S.rug(null, LX + 0.3, 0.2, 2.6, 1.6, "#b0473f");
  E.box(0.5, 0.35, 0.8, E.mat("#e07ab0"), LX - 2.3, 0.45, 1.6, 0); for (const dz of [-0.3, 0.3]) E.cyl(0.13, 0.13, 0.04, fr, LX - 2.3, 0.13, 1.6 + dz, 14).rotation.z = HP;
  // ================= GUS'S KITCHEN (x = KX) =================
  const kr = S.room({ x: KX, z: 0, w: 4.6, d: 4, h: 2.7, floor: P.planks("#c9a46a", 3, 3), wall: P.wallpaper("#e9d36a", "#e0c85a", 3, 1.5), ceil: P.plaster("#f4efe6", 2, 2), walls: ["n", "e", "w"], skirt: "#f4efe6" });
  S.counter(kr, -2.0, -1.68, 2.8, { sinkX: 1.0, cab: "#d9534f", top: "#f2ece4" });
  W.cabs = S.upperCabs(kr, -2.0, 1.6, -1.82, 2.8, "#e2735f");
  // one upper cabinet hanging open (the hiding place)
  W.cabDoor = E.group(KX + 0.35, 1.63, -1.62); E.box(0.42, 0.64, 0.025, E.mat("#e2735f"), 0.21, 0, 0, 0, W.cabDoor); W.cabDoor.rotation.y = -1.2;
  E.box(0.4, 0.62, 0.02, E.mat("#2a1810"), KX + 0.56, 1.64, -1.64, 0);
  S.fridge(kr, 1.6, -1.6, 0, "#e8eef0"); S.table(kr, -0.6, 0.4, 1.0, 0.7, "#8a5a35"); S.chair(kr, -1.2, 0.4, HP, "#3fa39a");
  S.mug(kr, -0.5, 0.77, 0.35, "#3fa39a"); E.box(0.24, 0.05, 0.18, E.mat("#f2c14e"), -0.8, 0.77, 0.5, 0.3, kr);
  S.window_(kr, 2.29, 0.95, 0.2, -HP, 1.1, 1.2, false); S.curtains(kr, 2.28, 0.75, 0.2, -HP, 1.5, 1.6, "#3fa39a");
  S.posterOn(kr, -2.29, 1.5, -0.3, HP, "wave", 4, 0.5); S.ceilingLamp(kr, 0, 2.7, -0.2, true);
};

// ---------------- overlays ----------------
const pill = (g, text, x, y, bg = "#ffd60a", fg = "#111", size = 58) => {
  g.save(); g.font = `bold ${size}px 'Archivo Black'`; const tw = g.measureText(text).width; g.fillStyle = bg; rrect(g, x - tw / 2 - 34, y - size * 0.85, tw + 68, size * 1.7, 24); g.fill();
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, x, y + 3); g.restore();
};
const pad = (n) => String(Math.floor(n)).padStart(2, "0");
/** scale app: mode "one" | "hist" | "two"; t = frames since the screen appeared */
const drawApp = (g, f, mode, t, glitch = 0) => {
  g.save(); g.fillStyle = "rgba(6,10,16,.6)"; g.fillRect(0, 0, 1080, 1920);
  const pop = (0.92 + 0.08 * ease(t / 8)) * (1 + 0.0012 * t); g.translate(540, 830); g.scale(pop, pop); g.translate(-540, -830);
  const x0 = 60, y0 = 330, w = 960, h = 1010;
  g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 60; g.fillStyle = "#f6f8fb"; rrect(g, x0, y0, w, h, 54); g.fill(); g.shadowColor = "transparent";
  // header
  g.fillStyle = "#1fb5a8"; g.beginPath(); g.arc(x0 + 100, y0 + 100, 46, 0, 7); g.fill();
  g.fillStyle = "#fff"; g.font = "bold 50px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("⚖", x0 + 100, y0 + 104);
  g.textAlign = "left"; g.fillStyle = "#101418"; g.font = "bold 56px 'Archivo Black'"; g.fillText("HomeScale", x0 + 170, y0 + 104);
  g.fillStyle = "#e5322d"; g.font = "bold 46px 'Fira Sans'"; g.textAlign = "right"; g.fillText("3:02 AM", x0 + w - 60, y0 + 104); g.textAlign = "left";
  g.fillStyle = "#e3e8ee"; g.fillRect(x0 + 40, y0 + 175, w - 80, 4);
  if (mode === "one") {
    const v = "91.0";
    pill(g, "⚠ UNKNOWN USER", 540, y0 + 290, "#e5322d", "#fff", 54);
    g.fillStyle = "#101418"; g.font = `bold 270px 'Archivo Black'`; g.textAlign = "center"; g.fillText(v, 480, y0 + 560);
    g.fillStyle = "#6a7480"; g.font = "bold 90px 'Archivo Black'"; g.fillText("kg", 870, y0 + 600);
    g.font = "600 50px 'Fira Sans'"; g.fillStyle = "#3a4250"; g.fillText("Weighed today at 3:02 AM", 540, y0 + 760);
    g.fillStyle = "#e9f7f5"; rrect(g, x0 + 80, y0 + 830, w - 160, 120, 30); g.fill(); g.fillStyle = "#108a80"; g.font = "bold 48px 'Fira Sans'"; g.fillText("Not you? Tap to assign", 540, y0 + 892);
  } else if (mode === "hist") {
    g.fillStyle = "#101418"; g.font = "bold 54px 'Archivo Black'"; g.textAlign = "left"; g.fillText("HISTORY", x0 + 70, y0 + 255);
    g.fillStyle = "#e5322d"; g.font = "bold 42px 'Fira Sans'"; g.textAlign = "right"; g.fillText("UNKNOWN USER", x0 + w - 70, y0 + 257);
    const days = ["MON", "TUE", "WED", "THU", "FRI", "SAT"];
    days.forEach((d, i) => {
      const a = 2 + i * 4; if (t < a) return; const k = ease((t - a) / 5), y = y0 + 380 + i * 112;
      g.save(); g.globalAlpha = k; g.translate((1 - k) * 80, 0);
      g.fillStyle = i % 2 ? "#eef2f6" : "#ffffff"; rrect(g, x0 + 50, y - 50, w - 100, 100, 22); g.fill();
      g.fillStyle = "#3a4250"; g.font = "bold 52px 'Archivo Black'"; g.textAlign = "left"; g.fillText(d, x0 + 90, y + 2);
      const hiT = f >= 221, hiW = f >= 251;
      if (hiT) { g.fillStyle = "#ffe14a"; rrect(g, x0 + 290, y - 38, 300, 76, 16); g.fill(); }
      if (hiW) { g.fillStyle = "#ffe14a"; rrect(g, x0 + 630, y - 38, 270, 76, 16); g.fill(); }
      g.fillStyle = "#101418"; g.font = `bold 56px ${MONO}`; g.fillText("3:02AM", x0 + 305, y + 4);
      g.fillStyle = "#e5322d"; g.fillText("91.0kg", x0 + 645, y + 4);
      g.restore();
    });
  } else {
    const pulse = 1 + 0.06 * Math.sin(f * 0.5);
    g.save(); g.translate(540, y0 + 290); g.scale(pulse, pulse); pill(g, "⚠ 2 PEOPLE WEIGHED", 0, 0, "#e5322d", "#fff", 56); g.restore();
    [["91.0", "UNKNOWN USER", "#3a4250", 4], ["54.2", "NEW USER", "#e5322d", 16]].forEach(([v, lab, c, a], i) => {
      if (t < a) return; const k = ease((t - a) / 6), y = y0 + 470 + i * 260;
      g.save(); g.globalAlpha = k; g.translate(0, (1 - k) * 60);
      g.fillStyle = i ? "#fff0ee" : "#eef2f6"; rrect(g, x0 + 50, y - 105, w - 100, 220, 34); g.fill();
      g.fillStyle = "#101418"; g.font = "bold 150px 'Archivo Black'"; g.textAlign = "left"; g.fillText(v, x0 + 90, y + 10);
      g.fillStyle = "#6a7480"; g.font = "bold 60px 'Archivo Black'"; g.fillText("kg", x0 + 480, y + 40);
      g.fillStyle = c; g.font = "bold 44px 'Fira Sans'"; g.textAlign = "right"; g.fillText(lab, x0 + w - 90, y - 30);
      g.fillStyle = "#3a4250"; g.font = `bold 48px ${MONO}`; g.fillText("3:02 AM", x0 + w - 90, y + 40);
      g.restore();
    });
  }
  g.restore();
  if (glitch) for (let i = 0; i < 6; i++) { g.fillStyle = ["rgba(255,0,80,.35)", "rgba(0,255,200,.3)", "rgba(255,214,10,.3)"][i % 3]; g.fillRect(0, 300 + ((i * 337 + f * 211) % 1000), 1080, 24 + (i * 17) % 50); }
};
/** compact app alert over the night footage (cold open + loop) */
const drawAlert = (g, f, t, glitch) => {
  g.save(); const pop = 0.9 + 0.1 * ease(t / 8); g.translate(540, 520); g.scale(pop, pop); g.translate(-540, -520);
  const x0 = 70, y0 = 300, w = 940, h = 440;
  g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 50; g.fillStyle = "rgba(246,248,251,.97)"; rrect(g, x0, y0, w, h, 48); g.fill(); g.shadowColor = "transparent";
  g.fillStyle = "#1fb5a8"; g.beginPath(); g.arc(x0 + 80, y0 + 80, 40, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "bold 44px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("⚖", x0 + 80, y0 + 84);
  g.textAlign = "left"; g.fillStyle = "#101418"; g.font = "bold 50px 'Archivo Black'"; g.fillText("HomeScale", x0 + 140, y0 + 84);
  g.fillStyle = "#e5322d"; g.font = "bold 44px 'Fira Sans'"; g.textAlign = "right"; g.fillText("3:02 AM", x0 + w - 50, y0 + 84);
  pill(g, "⚠ UNKNOWN USER", 540, y0 + 190, "#e5322d", "#fff", 50);
  g.fillStyle = "#101418"; g.font = "bold 190px 'Archivo Black'"; g.textAlign = "center"; g.fillText("91.0", 490, y0 + 340);
  g.fillStyle = "#6a7480"; g.font = "bold 74px 'Archivo Black'"; g.fillText("kg", 790, y0 + 370);
  g.restore();
  if (glitch) for (let i = 0; i < 6; i++) { g.fillStyle = ["rgba(255,0,80,.35)", "rgba(0,255,200,.3)", "rgba(255,214,10,.3)"][i % 3]; g.fillRect(0, 300 + ((i * 337 + f * 211) % 1000), 1080, 24 + (i * 17) % 50); }
};
/** night-vision camera UI (the phone hidden in the towels) */
const camUI = (g, f, o) => {
  g.save(); g.fillStyle = "rgba(0,0,0,.5)"; g.fillRect(0, 0, 1080, 220);
  g.font = "700 50px 'Fira Sans'"; g.textBaseline = "middle"; g.textAlign = "left";
  g.fillStyle = f % 30 < 18 ? "#ff3b30" : "rgba(255,59,48,.35)"; g.beginPath(); g.arc(75, 85, 18, 0, 7); g.fill(); g.fillStyle = "#fff"; g.fillText("REC", 108, 88);
  g.textAlign = "right"; g.fillText(o.label, 1030, 88);
  g.font = `500 46px ${MONO}`; g.textAlign = "left"; g.fillStyle = "#f2f2f2"; g.fillText(`03:02:${pad(o.sec)}  NIGHT`, 55, 170);
  if (o.box) { const [x, y, w, h] = o.box; g.strokeStyle = "#ffd60a"; g.lineWidth = 7; g.strokeRect(x, y, w, h); g.fillStyle = "#ffd60a"; g.font = "700 40px 'Fira Sans'"; const lw = g.measureText(o.boxLabel).width; g.fillRect(x, y - 58, lw + 30, 54); g.fillStyle = "#111"; g.fillText(o.boxLabel, x + 15, y - 30); }
  g.restore();
};
const drawRecScreen = (g, w, h, f) => {
  const sc = w / 540; g.save(); g.scale(sc, sc);
  g.fillStyle = "#0b0f0b"; g.fillRect(0, 0, 540, 1160);
  const gr = g.createRadialGradient(270, 560, 40, 270, 560, 420); gr.addColorStop(0, "#7a8a7a"); gr.addColorStop(1, "#101410"); g.fillStyle = gr; g.fillRect(20, 200, 500, 720);
  g.fillStyle = "#2a322a"; g.fillRect(170, 330, 180, 400); g.strokeStyle = "#cfd6cf"; g.lineWidth = 6; g.strokeRect(170, 330, 180, 400);
  g.fillStyle = "#cfd6cf"; g.fillRect(200, 800, 120, 18);
  g.fillStyle = f % 30 < 18 ? "#ff3b30" : "#5a1a1a"; g.beginPath(); g.arc(270, 1010, 58, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 8; g.beginPath(); g.arc(270, 1010, 72, 0, 7); g.stroke();
  g.fillStyle = "#ff3b30"; rrect(g, 150, 60, 240, 80, 20); g.fill(); g.fillStyle = "#fff"; g.font = "bold 46px 'Fira Sans'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("● REC", 270, 102);
  g.restore();
};

// ---------------- lights ----------------
const BATH_NIGHT = (glow = 1) => ({ bg: "#05070d", sky: "#5a6fb0", ground: "#1b1830", hemi: 0.4, amb: 0.16, ambCol: "#6b7fc0", sun: { color: "#9db4ff", i: 0.35, dir: [0.1, 1, -1], at: [0, 0.5, 0], size: 3 },
  points: [{ color: "#7fd8ff", i: 0.35 * glow, pos: [SC[0], 0.25, SC[2] - 0.1], dist: 1.6 }, { color: "#8fa8ff", i: 0.7, pos: [0.15, 1.6, -1.2], dist: 3 }], tint: "#aab8ea" });
const BATH_DAY = { bg: "#f6efe4", sky: "#fff6ea", ground: "#8a7a6a", hemi: 0.95, amb: 0.32, ambCol: "#fff1dc", sun: { color: "#fff1d0", i: 0.8, dir: [0.2, 1, 0.6], at: [0, 0.5, 0], size: 3.5 },
  points: [{ color: "#ffe9c8", i: 1.4, pos: [0.2, 2.1, 0.1], dist: 5 }, { color: "#fff6e8", i: 0.6, pos: [0.3, 1.6, -1.2], dist: 3 }], tint: "#fff6ee" };
const BATH_EVE = { ...BATH_DAY, hemi: 0.75, points: [{ color: "#ffcf8a", i: 1.6, pos: [0.2, 2.1, 0.1], dist: 5 }], tint: "#ffe8d6" };
const IR_BATH = { bg: "#05060a", sky: "#ffffff", ground: "#777777", hemi: 0.6, amb: 0.32, ambCol: "#ffffff", sun: { i: 0 }, points: [{ color: "#ffffff", i: 4.2, pos: [1.5, 1.8, -0.7], dist: 6, decay: 1.1 }, { color: "#ffffff", i: 1.4, pos: [SC[0], 0.3, SC[2]], dist: 1.4 }], tint: "#ffffff" };
const LOBBY = { bg: "#e9f2ff", sky: "#fff6ea", ground: "#8a7a6a", hemi: 0.95, amb: 0.32, ambCol: "#fff1dc", sun: { color: "#fff1d0", i: 0.9, dir: [1, 1, 0.4], at: [LX, 0.5, 0], size: 5 },
  points: [{ color: "#ffe9c8", i: 1.3, pos: [LX - 1.0, 2.4, -0.2], dist: 5 }, { color: "#ffe9c8", i: 1.3, pos: [LX + 1.2, 2.4, -0.2], dist: 5 }, { color: "#dff2ff", i: 1.0, pos: [LX + 2.4, 1.5, 0.6], dist: 4 }], tint: "#fff8f0" };
const KITCHEN = { bg: "#e9f2ff", sky: "#fff6ea", ground: "#8a7a6a", hemi: 0.95, amb: 0.32, ambCol: "#fff1dc", sun: { color: "#fff1d0", i: 1.0, dir: [1, 1, 0.3], at: [KX, 0.5, 0], size: 5 },
  points: [{ color: "#ffe9c8", i: 1.3, pos: [KX, 2.3, 0], dist: 5 }, { color: "#fff6e8", i: 0.7, pos: [KX - 0.2, 1.6, 1.4], dist: 4 }], tint: "#fff8f0" };
const NG = { sat: 1.12, gain: [1.06, 1.06, 1.1], lift: [0.012, 0.016, 0.035], vig: 0.34 };
const DG = { sat: 1.1, gain: [1.04, 1.01, 0.97], lift: [0.01, 0.008, 0], vig: 0.22 };
const IRG = { sat: 1, gain: [1, 1, 1], lift: [0, 0, 0], vig: 0 };
const BX0 = [180, 390, 320, 840], BX1 = [440, 530, 440, 950];
const IRPOS = [1.5, 1.36, -0.66], IRLOOK = [-0.05, 0.55, 1.05];

// ---------------- frame ----------------
export const frame = (E, f) => {
  const s = shotAt(f), id = s.id;
  let cam, light = BATH_NIGHT(), dof = { cInf: 0 }, grade = NG, camfx = {}, flash = 0;
  if (UI.includes(id)) {
    cam = mv(f, s, { pos: [0.3, 0.75, -0.55], look: [SC[0], 0.05, SC[2]], fov: 50 }, { pos: [0.3, 0.7, -0.45], look: [SC[0], 0.05, SC[2]], fov: 48 });
    dof = { cInf: 16, focus: 0.3 };
  } else if (id === "scaleCU") {
    cam = mv(f, s, { pos: [0.3, 0.72, -0.5], look: [0.3, 0.06, 0.4], fov: 46 }, { pos: [0.3, 0.42, -0.12], look: [0.3, 0.03, 0.28], fov: 42 });
    dof = { cInf: 5, focus: 0.5 };
  } else if (id === "kilos") {
    cam = mv(f, s, { pos: [0.3, 1.4, -1.25], look: [0.55, 1.12, 0.8], fov: 50 }, { pos: [0.36, 1.4, -0.95], look: [0.55, 1.15, 0.8], fov: 48 });
    light = BATH_DAY; grade = DG; dof = { cInf: 4, focus: 1.6 }; flash = f < 118 ? 1 - (f - 112) / 6 : 0;
  } else if (id === "alone") {
    cam = mv(f, s, { pos: [-0.2, 1.25, -1.3], look: [SC[0], 0.9, SC[2]], fov: 62 }, { pos: [-0.12, 1.22, -1.15], look: [SC[0], 0.88, SC[2]], fov: 60 });
    light = BATH_DAY; grade = DG; dof = { cInf: 4, focus: 1.4 };
  } else if (id === "hide") {
    cam = mv(f, s, { pos: [-0.9, 1.6, 1.15], look: [1.3, 1.45, -0.4], fov: 54 }, { pos: [-0.7, 1.6, 0.95], look: [1.35, 1.48, -0.45], fov: 52 });
    light = BATH_EVE; grade = DG; dof = { cInf: 4, focus: 1.9 };
  } else if (id === "rec") {
    cam = mv(f, s, { pos: [0.75, 1.42, -0.5], look: [1.67, 1.36, -0.62], fov: 44 }, { pos: [0.9, 1.42, -0.52], look: [1.67, 1.36, -0.62], fov: 42 });
    light = { ...BATH_EVE, hemi: 0.55 }; grade = NG; dof = { cInf: 1.5, focus: 0.85 };
  } else if (IR.includes(id)) {
    cam = { pos: IRPOS, look: IRLOOK, fov: 92 };
    light = IR_BATH; grade = IRG;
    if (id === "door") camfx = { ir: 1, fish: 0.3, zoom: lerp(1.25, 1.45, smooth((f - s.a) / 82)), cx: 0.47, cy: 0.5 };
    if (id === "man") camfx = { ir: 1, fish: 0.3, zoom: lerp(1.3, 1.2, smooth((f - s.a) / 69)), cx: 0.46, cy: 0.55 };
    if (id === "weigh") { const u = smooth((f - 520) / 50), v = smooth((f - 585) / 14); camfx = { ir: 1, fish: 0.3, zoom: lerp(lerp(1.2, 1.45, u), 1.75, v), cx: lerp(lerp(0.46, 0.5, u), 0.53, v), cy: lerp(lerp(0.55, 0.5, u), 0.56, v) }; }
    if (id === "wifeIR") camfx = { ir: 1, fish: 0.3, zoom: lerp(1.0, 1.08, smooth((f - s.a) / 41)), cx: 0.54, cy: 0.52 };
    if (id === "cold" || id === "loop") camfx = { ir: 1, fish: 0.3, zoom: 1.3, cx: 0.5, cy: 0.74 };
  } else if (id === "gus") {
    cam = mv(f, s, { pos: [LX - 0.5, 1.55, 2.4], look: [LX + 0.1, 1.25, -1.0], fov: 54 }, { pos: [LX - 0.35, 1.55, 2.05], look: [LX + 0.15, 1.3, -1.0], fov: 52 });
    light = LOBBY; grade = DG; dof = { cInf: 3, focus: 2.6 }; flash = f < 623 ? 1 - (f - 617) / 6 : 0;
  } else if (id === "keys") {
    cam = mv(f, s, { pos: [LX + 0.4, 1.55, 1.3], look: [LX + 0.5, 1.35, -0.9], fov: 48 }, { pos: [LX + 0.45, 1.55, 1.0], look: [LX + 0.5, 1.38, -0.9], fov: 46 });
    light = LOBBY; grade = DG; dof = { cInf: 5, focus: 1.6 };
  } else if (id === "wife") {
    cam = mv(f, s, { pos: [KX - 0.15, 1.6, 1.95], look: [KX - 0.15, 1.3, -1.0], fov: 60 }, { pos: [KX - 0.12, 1.6, 1.75], look: [KX - 0.13, 1.32, -1.0], fov: 58 });
    light = KITCHEN; grade = DG; dof = { cInf: 3, focus: 2.2 };
  } else if (id === "mine") {
    cam = mv(f, s, { pos: [0.15, 1.35, -1.35], look: [0.45, 0.95, 0.6], fov: 56 }, { pos: [0.18, 1.35, -1.1], look: [0.45, 0.97, 0.6], fov: 54 });
    light = BATH_DAY; grade = DG; dof = { cInf: 4, focus: 1.2 };
  } else if (id === "sub") {
    cam = mv(f, s, { pos: [0.25, 1.35, -1.05], look: [0.3, 0.95, 0.9], fov: 54 }, { pos: [0.25, 1.35, -0.85], look: [0.3, 0.98, 0.9], fov: 52 });
    light = BATH_NIGHT(1); dof = { cInf: 3, focus: 1.7 };
  }
  const kk = kick(f, KICKS);
  if (kk && cam) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; const a = UI.includes(id) ? 0.01 : IR.includes(id) ? 0.012 : 0.025; cam.pos[1] += kk * a; cam.look[1] += kk * a; cam.roll = (cam.roll ?? 0) + kk * 0.015; }
  return { cam, light, dof, grade, camfx, flash, shot: id };
};

// ---------------- place ----------------
const me = { outfit: "scaleMe", seed: 41 };
const gus = { seed: 42 }, wife = { seed: 43 };
export const place = (E, f, st) => {
  const id = st.shot, O = E.overlay;
  const bl = (sd) => blinkAt(f, sd);
  // world state: door, scale display
  const doorOpen = id === "door" ? 1.25 * smooth((f - 384) / 50) : ["man", "weigh", "wifeIR"].includes(id) ? 1.25 : id === "scaleCU" || UI.includes(id) ? 0.35 : id === "cold" || id === "loop" ? 1.25 : 0.08;
  if (W.leaf) W.leaf.rotation.y = -doorOpen;
  let disp = "", on = false;
  if (id === "scaleCU" || id === "cold" || id === "loop" || UI.includes(id)) { disp = "91.0"; on = true; }
  if (id === "alone") { disp = "60.4"; on = f >= 160; }
  if (id === "weigh") { on = f >= 528; disp = (91.0 * ease((f - 528) / 18)).toFixed(1); }
  if (id === "wifeIR") { on = true; disp = "54.2"; }
  if (id === "mine") { on = true; disp = "91.0"; }
  W.disp.set(disp + on, (g, w, h) => drawDisplay(g, w, h, disp, on));
  W.dispGlow.material.opacity = on && !["alone", "mine", "wifeIR"].includes(id) ? 0.1 : 0;
  W.phone.group.visible = f >= 306;
  if (W.phone.group.visible) W.phone.screen.set("rec" + (f % 30 < 18), (g, w, h) => drawRecScreen(g, w, h, f));
  // ---------- people ----------
  if (id === "kilos") person({ ...me, expr: f < 124 ? "nervous" : "shock", pose: "phone", held: "phone", glow: true, blink: f < 124 ? bl(41) : 0, x: 0.55, y: 0, z: 0.8, h: 1.76, mode: "stand", shake: f >= 124 && f < 134 ? f : 0 });
  if (id === "alone") person({ ...me, expr: f < 168 ? "neutral" : "dazed", pose: "phone", held: "phone", glow: true, blink: bl(41), x: SC[0], y: SC[1], z: SC[2] + 0.02, h: 1.76, mode: "stand", look: f > 172 ? -1 : 0 });
  if (id === "hide") { person({ ...me, expr: f < 318 ? "stern" : "smile_closed", pose: f < 318 ? "raise" : "hang", held: f < 306 ? "phone" : undefined, blink: bl(41), x: 1.25, y: 0, z: -0.2, h: 1.76, mode: "stand", look: f < 318 ? 1 : 0 }); }
  if (id === "man") {
    const k = smooth((f - 452) / 58), x = lerp(0.2, SC[0], k), z = lerp(1.5, SC[2] + 0.02, k);
    person({ outfit: "gusRobe", ...gus, expr: "nervous", pose: "shrug", blink: bl(42), x, y: k > 0.95 ? SC[1] : 0, z, h: 1.9, mode: k < 0.95 ? "stroll" : "stand", phase: ((f - 447) / 30 * 0.8) % 1, look: -1 });
  }
  if (id === "cold" || id === "loop") person({ outfit: "gusRobe", ...gus, expr: "nervous", faceShadow: 0.3, pose: "hang", blink: 0, x: SC[0], y: SC[1], z: SC[2] - 0.1, h: 1.9, mode: "stand" });
  if (id === "weigh") {
    const sad = f >= 586;
    person({ outfit: "gusRobe", ...gus, expr: f < 545 ? "nervous" : sad ? "nervous" : "stern", pose: sad ? "cheeks" : "hang", blink: sad ? 0 : bl(42), x: SC[0], y: SC[1], z: SC[2] - 0.1, h: 1.9, mode: "stand", headTilt: sad ? 0.1 : 0, look: f < 560 ? 0 : 0 });
  }
  if (id === "gus" || id === "keys") {
    const jingle = id === "keys" ? f * 0.9 : f * 0.4;
    person({ outfit: "gusWork", ...gus, expr: id === "keys" ? "grin" : "smile", pose: "raise", held: "keyring", blink: bl(42), x: LX + 0.55, y: 0, z: -0.9, h: 1.9, mode: "stand", shake: jingle });
    person({ outfit: "commuterA", seed: 51, expr: "neutral", pose: "phone", held: "phone", blink: bl(51), x: LX - 0.6, y: 0, z: -2.0, h: 1.72, mode: "stand", look: -1 });
    const wx = LX + 2.2 - (f - 617) * 0.018 - (id === "keys" ? 0.4 : 0);
    person({ outfit: "commuterB", seed: 52, expr: "smile", pose: "mugHold", held: "mug", blink: bl(52), x: wx, y: 0, z: -2.05, h: 1.8, mode: "stroll", phase: ((f - 617) / 30 * 0.9) % 1 });
    person({ outfit: "diner1", seed: 53, expr: "smile_closed", pose: "hang", blink: bl(53), x: LX - 2.3, y: 0, z: -0.2, h: 1.7, mode: "sit", seat: 0.5 });
    if (id === "gus") person({ ...me, expr: f < 640 ? "shock" : "stern", pose: "hang", blink: f < 640 ? 0 : bl(41), x: LX - 0.3, y: 0, z: 0.4, h: 1.76, mode: "stand", look: 1 });
  }
  if (id === "wife") {
    const up = smooth((f - 728) / 14);
    person({ outfit: "gusWifeDay", ...wife, expr: "stern", pose: "boxOut", held: "scale", blink: bl(43), x: KX + 0.35, y: 0, z: -1.05, h: 1.68, mode: "stand", look: -1 });
    person({ outfit: "gusWork", ...gus, expr: "nervous", pose: "shrug", blink: bl(42), x: KX - 0.6, y: 0, z: -0.5, h: 1.9, mode: "stand", look: 1, shake: f * 0.2 });
  }
  if (id === "mine") {
    person({ outfit: "gusWork", ...gus, expr: "smile_closed", pose: f < 790 ? "hang" : "hi", blink: bl(42), x: SC[0], y: SC[1], z: SC[2] + 0.02, h: 1.9, mode: "stand" });
    person({ ...me, expr: "stern", pose: "shrug", blink: bl(41), x: 1.05, y: 0, z: 1.05, h: 1.76, mode: "stand", look: -1 });
  }
  if (id === "wifeIR") {
    person({ outfit: "gusWife", ...wife, expr: "nervous", pose: "cheeks", blink: bl(43), x: SC[0], y: SC[1], z: SC[2] - 0.1, h: 1.68, mode: "stand", look: 1 });
    person({ outfit: "gusRobe", ...gus, expr: "grin", pose: "hang", blink: bl(42), x: 0.62, y: 0, z: 0.72, h: 1.9, mode: "stand" });
  }
  if (id === "sub") person({ ...me, expr: f < 960 ? "shock" : "nervous", pose: "phone", held: "phone", glow: true, blink: f < 960 ? 0 : bl(41), x: 0.3, y: 0, z: 0.95, h: 1.76, mode: "stand", lit: 1.15 });
  // ---------- overlays ----------
  if (id === "cold" || id === "loop") drawAlert(O, f, id === "cold" ? f + 6 : 30, (id === "cold" && f < 5) || (id === "loop" && f > TOTAL - 4));
  if (id === "hist") drawApp(O, f, "hist", f - 192);
  if (id === "two") drawApp(O, f, "two", f - 818, f < 823 ? 1 : 0);
  if (id === "scaleCU") pill(O, "3:02 AM", 540, 260, "#ffd60a", "#111", 66);
  if (id === "kilos") pill(O, "91.0 kg ?!", 540, 260, "#e5322d", "#fff", 66);
  if (id === "alone" && f >= 172) pill(O, "ME: 60.4 kg", 540, 260, "#1fb5a8", "#fff", 66);
  if (id === "rec") pill(O, "HIDDEN CAMERA", 540, 260, "#ff3b30", "#fff", 60);
  if (IR.includes(id)) {
    const sec = id === "cold" || id === "loop" ? 4 : Math.floor((f - 365) / 30) + 4;
    let box = null, boxLabel = "";
    if (id === "man" && f > 452) { const k = smooth((f - 452) / 58); box = [Math.round(lerp(BX0[0], BX1[0], k)), Math.round(lerp(BX0[1], BX1[1], k)), Math.round(lerp(BX0[2], BX1[2], k)), Math.round(lerp(BX0[3], BX1[3], k))]; boxLabel = "PERSON"; }
    if (id === "wifeIR") { box = W.box2 ?? [400, 640, 330, 700]; boxLabel = "PERSON 2"; }
    camUI(O, f, { label: "BATHROOM", sec: id === "wifeIR" ? 7 + Math.floor((f - 890) / 30) : sec, box, boxLabel });
    if (id === "weigh" && f >= 546 && f < 586) pill(O, "91.0 kg", 540, 330, "#bff0ff", "#06141c", 72);
    if (id === "wifeIR") { pill(O, "LAST NIGHT", 540, 330, "#ffd60a", "#111", 60); pill(O, "91.0 + 54.2 kg", 540, 1420, "#bff0ff", "#06141c", 64); }
  }
  if (id === "gus" && f >= 628) pill(O, "GUS • BUILDING SUPER", 540, 260, "#ffd60a", "#111", 58);
  if (id === "keys" && f >= 676) pill(O, "🔑 EVERY FLAT", 540, 260, "#ffd60a", "#111", 62);
  if (id === "wife") pill(O, "THEIR SCALE: HIDDEN", 540, 260, "#e5322d", "#fff", 56);
  if (UI.includes(id) || IR.includes(id)) { const gr = O.createLinearGradient(0, 1400, 0, 1920); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.35, "rgba(0,0,0,.6)"); gr.addColorStop(1, "rgba(0,0,0,.75)"); O.fillStyle = gr; O.fillRect(0, 1400, 1080, 520); }
  const cap = captionsAt(PH, f / 30);
  const subOn = f >= SUBF && id !== "loop";
  const capY = subOn ? 1420 : UI.includes(id) ? 1560 : IR.includes(id) ? (id === "weigh" || id === "man" ? 1780 : 1640) : 1500;
  if (cap) drawCaption(O, cap, capY);
  if (subOn) subscribeBar(O, f - SUBF, CLICK - SUBF, 1640);
};
