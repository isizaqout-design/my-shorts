// "The Movie Trailer Was Filmed in My Living Room" — first-person suspense short.
// Voice 2 (Kokoro am_michael x1.12). 30 fps. Picture timed to phrases.js.
// The cinema screen shows a LIVE render of the living-room set (render-to-texture pre-pass from the "bookshelf camera").
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt, OUTFITS } from "../../people.js";
import { tex, card } from "../../engine.js";
import { INK, mix } from "../../toon.js";
import { mergeGeometries } from "../../geo/BufferGeometryUtils.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
const TV1 = TOTAL + 7;
const SH = [
  { id: "cold", a: 0, b: 46 }, { id: "me1", a: 46, b: 100 }, { id: "trailerA", a: 100, b: 146 }, { id: "couch", a: 146, b: 175 },
  { id: "lamp", a: 175, b: 211 }, { id: "socks", a: 211, b: 244 }, { id: "laugh", a: 244, b: 279 }, { id: "didnt", a: 279, b: 305 },
  { id: "alone", a: 305, b: 341 }, { id: "manIn", a: 341, b: 392 }, { id: "manKey", a: 392, b: 447 }, { id: "title", a: 447, b: 514 },
  { id: "tonight", a: 514, b: 542 }, { id: "aisle", a: 542, b: 600 }, { id: "cops", a: 600, b: 638 }, { id: "empty", a: 638, b: 681 },
  { id: "hook", a: 681, b: 744 }, { id: "notice", a: 744, b: 821 }, { id: "cap", a: 821, b: 851 }, { id: "whole", a: 851, b: 892 },
  { id: "key", a: 892, b: 932 }, { id: "sub", a: 932, b: TV1 - 16 }, { id: "loop", a: TV1 - 16, b: TV1 },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const SUBF = 934, CLICK = 972;
const KICKS = [0, 46, 100, 341, 392, 514, 542, 681, 821, 851, 892];
const LIV = ["trailerA", "couch", "lamp", "socks", "manIn", "manKey", "title", "tonight"]; // trailer footage (full frame)
const ROOM = ["cops", "empty", "hook"]; // living room, lights on
const LX = 40; // living room origin x
const rowZ = (i) => -2.6 + i * 1.05, rowY = (i) => i * 0.32;
const MEROW = 4, MEX = -0.3, GUYX = 0.3;
let W = {};
const L3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lerp = (a, b, t) => a + (b - a) * t;
const mv = (f, s, A, B, e = smooth) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const MONO = "'DejaVu Sans Mono'";
const TCAM = { pos: [LX + 1.75, 2.0, 1.85], look: [LX - 0.35, 0.75, -1.0] }; // the hidden "bookshelf" camera

// audience: [row, x, outfit, seed]
const AUD = [
  [0, -0.3, "commuterB", 61], [0, 2.1, "diner3", 62],
  [1, -1.5, "party4", 63], [1, 0.9, "commuterD", 64], [1, 2.7, "gamerA", 65],
  [2, -0.9, "winA", 66], [2, 0.3, "party1", 67], [2, 1.5, "zoeGreen", 68], [2, -2.7, "tomCap", 69],
  [3, -2.1, "commuterC", 70], [3, 2.1, "party2", 71], [3, 3.3, "diner2", 72],
  [4, -1.5, "commuterA", 73], [4, 1.5, "diner1", 74], [4, -2.7, "party3", 75], [4, 2.7, "gamerC", 76],
  [5, -2.1, "party1", 77], [5, 2.1, "winB", 78], [5, -3.3, "commuterE", 79],
];

export const build = (E) => {
  const { THREE } = E;
  const HP = Math.PI / 2;
  const merged = (list, m, cast = true) => {
    const gs = list.map(([w, h, d, x, y, z, ry = 0]) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); if (ry) g.rotateY(ry); g.translate(x, y, z); return g; });
    const o = new THREE.Mesh(mergeGeometries(gs), m); o.castShadow = cast; o.receiveShadow = true; E.scene.add(o); return o;
  };
  // ================= CINEMA (origin) =================
  const wallTex = tex("cinWall", 512, 512, (g, r, w, h) => { g.fillStyle = "#4a1f34"; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#542440" : "#43192e"; g.fillRect(i * 64, 0, 64, h); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(i * 64 + 60, 0, 4, h); } });
  wallTex.repeat.set(4, 2);
  const carpetTex = tex("cinCarpet", 512, 512, (g, r, w, h) => { g.fillStyle = "#1c2448"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c9a24a"; g.lineWidth = 6; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(x * 128 + 64, y * 128 + 64, 26, 0, 7); g.stroke(); g.fillStyle = "#8a2a3a"; g.beginPath(); g.arc(x * 128, y * 128, 10, 0, 7); g.fill(); } });
  carpetTex.repeat.set(5, 7);
  S.room({ x: 0, z: 0, w: 10, d: 14, h: 6.2, floor: carpetTex, wall: wallTex, ceil: "#141018", walls: ["n", "e", "w", "s"], skirt: "#2a1018" });
  // screen + frame + curtains
  W.rt = new THREE.WebGLRenderTarget(1280, 720, { samples: 4 });
  W.tcam = new THREE.PerspectiveCamera(50, 16 / 9, 0.05, 60);
  W.scrMat = new THREE.ShaderMaterial({ uniforms: { t: { value: W.rt.texture }, k: { value: 1.7 }, seed: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 vUv; uniform sampler2D t; uniform float k, seed;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + seed) * 43758.5453); }
      void main(){ vec3 c = texture2D(t, vUv).rgb * k; float l = dot(c, vec3(.3,.59,.11)); c = mix(vec3(l), c, .85);
        c += (h(floor(vUv*vec2(640.,360.))) - .5) * .05; vec2 q = vUv - .5; c *= 1. - .5*dot(q,q)*2.; gl_FragColor = vec4(max(c, vec3(0.012)), 1.); }` });
  W.scrMat.userData.noink = true;
  W.screen = E.plane(7.2, 4.05, W.scrMat, 0, 3.35, -6.88); W.screen.userData.noink = true;
  E.box(7.6, 0.2, 0.2, E.mat("#0b0a0e"), 0, 1.13, -6.9); E.box(7.6, 0.2, 0.2, E.mat("#0b0a0e"), 0, 5.38, -6.9);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) E.cyl(0.13, 0.15, 5.4, E.mat("#8a1a2a"), s * (3.9 + i * 0.22), 0.3, -6.75, 12);
  E.box(9.8, 0.3, 0.8, E.mat("#2a1018"), 0, 0, -6.5); // stage lip
  // stadium risers + seats (merged for speed)
  const riser = [], cush = [], backs = [], arms = [], steps = [];
  for (let i = 1; i <= 6; i++) riser.push([10, rowY(i), 1.05, 0, 0, rowZ(i) + 0.05]);
  for (let i = 0; i <= 6; i++) {
    const y0 = rowY(i), z = rowZ(i);
    for (let k = 0; k < 12; k++) {
      const x = -3.3 + k * 0.6;
      cush.push([0.5, 0.1, 0.48, x, y0 + 0.36, z - 0.02]); cush.push([0.24, 0.36, 0.24, x, y0, z + 0.04]);
      backs.push([0.52, 0.64, 0.1, x, y0 + 0.4, z + 0.27]);
      arms.push([0.06, 0.2, 0.5, x + 0.3, y0 + 0.46, z]); arms.push([0.06, 0.46, 0.08, x + 0.3, y0, z + 0.2]);
      if (k === 0) { arms.push([0.06, 0.2, 0.5, x - 0.3, y0 + 0.46, z]); arms.push([0.06, 0.46, 0.08, x - 0.3, y0, z + 0.2]); }
    }
    steps.push([0.9, 0.03, 0.05, 4.25, y0 + 0.005, z - 0.5]);
  }
  merged(riser, E.mat(carpetTex));
  merged(cush, E.mat("#b0283a")); merged(backs, E.mat("#9a2032")); merged(arms, E.mat("#1d1418"));
  // wall sconces + exit sign
  for (const s of [-1]) for (const z of [-3.5, 0, 3.5]) { E.cyl(0.14, 0.06, 0.3, E.mat("#e8b860", { emissive: "#ffb84a", ei: 0.9 }), s * 4.93, 2.6, z, 12); }
  const exitT = tex("exitSign", 256, 110, (g, r, w, h) => { g.fillStyle = "#0c3a1a"; g.fillRect(0, 0, w, h); g.fillStyle = "#5aff8a"; g.font = "bold 78px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("EXIT", w / 2, h / 2 + 4); });
  // projector booth window on the back wall

  // ================= MY LIVING ROOM (x = LX) =================
  const lr = S.room({ x: LX, z: 0, w: 4.6, d: 4.2, h: 2.6, floor: P.planks("#a06a3e", 3, 3), wall: P.wallpaper("#7fae9a", "#74a28e", 3, 1.5), ceil: P.plaster("#f2ece4", 2, 2), walls: ["n", "e", "w", "s"], skirt: "#f4efe6" });
  // couch (north wall, facing +z): mustard
  const cm = E.mat("#d9a03a"), cmd = E.mat("#c08a2a");
  S.rbox(lr, 2.0, 0.42, 0.9, cmd, 0.2, 0.25, -1.62, 0, 0, 0, 0.06);
  S.rbox(lr, 0.95, 0.16, 0.78, cm, -0.28, 0.52, -1.56, 0, 0, 0, 0.06); S.rbox(lr, 0.95, 0.16, 0.78, cm, 0.68, 0.52, -1.56, 0, 0, 0, 0.06);
  S.rbox(lr, 2.0, 0.6, 0.22, cmd, 0.2, 0.78, -1.98, 0, 0, 0, 0.08);
  for (const s of [-1, 1]) S.rbox(lr, 0.22, 0.62, 0.9, cmd, 0.2 + s * 1.04, 0.36, -1.62, 0, 0, 0, 0.08);
  S.rbox(lr, 0.42, 0.36, 0.14, E.mat("#3fa39a"), -0.45, 0.78, -1.8, 0.15, 0, 0.12, 0.06); S.rbox(lr, 0.42, 0.36, 0.14, E.mat("#e8643a"), 0.9, 0.78, -1.8, 0.15, 0, -0.1, 0.06);
  // orange floor lamp (right of couch)
  E.cyl(0.16, 0.18, 0.04, E.mat("#2b2b33"), LX + 1.55, 0, -1.75, 16); E.cyl(0.02, 0.02, 1.4, E.mat("#2b2b33"), LX + 1.55, 0.04, -1.75, 8);
  W.lampShade = E.cyl(0.18, 0.28, 0.34, E.mat("#ff8a2a", { emissive: "#ff9a3a", ei: 1.0 }), LX + 1.55, 1.38, -1.75, 20);
  const lampL = new THREE.PointLight("#ffb060", 2.4, 6, 1.2); lampL.position.set(LX + 1.5, 1.45, -1.55); E.scene.add(lampL);
  const fillL = new THREE.PointLight("#ffd8a8", 0.7, 7, 1.2); fillL.position.set(LX - 0.4, 2.2, 0.6); E.scene.add(fillL);
  W.ceilL = new THREE.PointLight("#fff4e0", 0, 8, 1); W.ceilL.position.set(LX, 2.3, 0); E.scene.add(W.ceilL);
  // coffee table + cereal bowl + remote, rug, socks
  S.rug(lr, 0.2, -0.2, 2.4, 1.6, "#3a5a9a");
  E.box(1.1, 0.06, 0.6, E.mat(P.wood("#6b4426")), LX + 0.2, 0.38, -0.5); for (const sx of [-0.48, 0.48]) for (const sz of [-0.24, 0.24]) E.box(0.05, 0.38, 0.05, E.mat("#4a2e1a"), LX + 0.2 + sx, 0, -0.5 + sz);
  E.cyl(0.11, 0.07, 0.07, E.mat("#f4f1ea"), LX + 0.0, 0.44, -0.45, 16); E.cyl(0.095, 0.095, 0.01, E.mat("#f2c14e"), LX + 0.0, 0.5, -0.45, 16);
  E.box(0.06, 0.025, 0.2, E.mat("#1d1d24"), LX + 0.5, 0.44, -0.55, 0.4);
  const sock = (x, z, ry, col) => { const g = E.group(x, 0.015, z); g.rotation.y = ry; S.rbox(g, 0.1, 0.05, 0.26, E.mat(col), 0, 0.025, 0, 0, 0, 0, 0.025); S.rbox(g, 0.1, 0.05, 0.12, E.mat(col), 0.06, 0.025, 0.14, 0, 0.6, 0, 0.025); E.box(0.1, 0.052, 0.05, E.mat("#ffffff"), 0, 0, -0.12, 0, g); };
  sock(LX - 0.45, 0.35, 0.6, "#e5322d"); sock(LX - 0.2, 0.55, -0.9, "#e5322d");
  // window with curtains (north wall, left of couch), shelves, posters, plant, TV (east wall)
  S.window_(lr, -1.55, 1.0, -2.09, 0, 0.9, 1.1, true); S.curtains(lr, -1.55, 0.85, -2.08, 0, 1.3, 1.5, "#c75d4e");
  S.shelf(lr, 2.18, 1.5, -0.4, -HP, 1.0, 9, 3); S.shelf(lr, 2.18, 1.1, -0.4, -HP, 1.0, 8, 5);
  S.posterOn(lr, 0.2, 1.75, -2.09, 0, "wave", 7, 0.55); S.plant(lr, -1.9, 0, -1.75, 1.2, "#e8643a");
  E.box(0.08, 0.6, 1.0, E.mat("#1d1d24"), LX + 2.22, 0.9, 0.9); E.box(0.5, 0.5, 1.2, E.mat(P.wood("#6b4426")), LX + 2.0, 0, 0.9);
  // front door on the west wall (opens into the room), key hooks beside it
  W.door = S.door(lr, -2.29, -0.6, HP, 0, "#2f4a6a", "#3a3428");
  W.door.scale.x = -1;
  W.leaf = W.door.children.find((c) => c.type === "Group");
  W.hooks = E.plane(0.62, 0.42, E.mat(tex("keyhooks", 620, 420, (g, r, w, h) => {
    g.fillStyle = "#c9a46a"; rrect(g, 6, 6, w - 12, h - 12, 26); g.fill(); g.strokeStyle = "#6b4426"; g.lineWidth = 12; g.stroke();
    g.save(); g.globalAlpha = 0.28; g.fillStyle = "#6b4426"; g.fillRect(506, 110, 18, 120); g.fillRect(496, 230, 38, 44); g.restore();
    g.fillStyle = "#3a2418"; g.font = "bold 52px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle";
    ["CAR", "BIKE", "SPARE"].forEach((t, i) => g.fillText(t, 110 + i * 205, 330));
    for (let i = 0; i < 3; i++) { g.fillStyle = "#6b6f7a"; g.beginPath(); g.arc(110 + i * 205, 90, 18, 0, 7); g.fill(); }
  })), LX - 2.28, 1.42, 0.35, HP);
  for (let i = 0; i < 2; i++) { const z = 0.55 - i * 0.2; E.box(0.02, 0.14, 0.04, E.mat("#c0c6cf"), LX - 2.26, 1.38, z - 0.01 + 0.0); E.box(0.02, 0.06, 0.07, E.mat(["#e5322d", "#2f7de1"][i]), LX - 2.26, 1.33, z); }
  W.ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.01, 8, 40), E.mat("#e5322d", { emissive: "#e5322d", ei: 0.6 })); W.ring.position.set(LX - 2.265, 1.45, 0.14); W.ring.rotation.y = HP; W.ring.visible = false; E.scene.add(W.ring);
  // the bookshelf the camera hides on (south-east corner)
  E.box(0.8, 0.04, 0.3, E.mat(P.wood("#8a5a35")), LX + 1.75, 1.85, 1.95);
};

// ---------------- overlays ----------------
const pill = (g, text, x, y, bg = "#ffd60a", fg = "#111", size = 58) => {
  g.save(); g.font = `bold ${size}px 'Archivo Black'`; const tw = g.measureText(text).width; g.fillStyle = bg; rrect(g, x - tw / 2 - 34, y - size * 0.85, tw + 68, size * 1.7, 24); g.fill();
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, x, y + 3); g.restore();
};
/** found-footage UI over the trailer shots */
const footUI = (g, f, sec) => {
  g.save(); g.fillStyle = "#000"; g.fillRect(0, 0, 1080, 130); g.fillRect(0, 1790, 1080, 130);
  g.font = "700 50px 'Fira Sans'"; g.textBaseline = "middle"; g.textAlign = "left";
  g.fillStyle = f % 30 < 18 ? "#ff3b30" : "rgba(255,59,48,.3)"; g.beginPath(); g.arc(80, 210, 18, 0, 7); g.fill(); g.fillStyle = "#fff"; g.fillText("REC", 112, 213);
  g.font = `bold 52px ${MONO}`; g.textAlign = "right"; g.fillText(`YESTERDAY 20:26:${String(sec).padStart(2, "0")}`, 1030, 213);
  g.restore();
};
const titleCard = (g, f, t, tonight) => {
  g.save(); g.textAlign = "center"; g.textBaseline = "middle";
  const k = ease(t / 6);
  g.globalAlpha = k; g.fillStyle = "#f4efe6"; g.font = "bold 128px 'Archivo Black'";
  g.save(); g.translate(540, 760); const sc0 = 1.25 - 0.25 * ease(t / 6) + 0.1 * (t / 95); g.scale(sc0, sc0); g.shadowColor = "rgba(255,255,255,.5)"; g.shadowBlur = 30; g.fillText("COMING", 0, -75); g.fillText("SOON", 0, 75); g.restore();
  g.globalAlpha = 1;
  if (tonight >= 0) {
    const s = 1.6 - 0.6 * ease(tonight / 6) + 0.006 * tonight;
    g.save(); g.translate(540, 1040); g.rotate(-0.06); g.scale(s, s);
    g.fillStyle = "#e5322d"; rrect(g, -330, -95, 660, 190, 20); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 10; rrect(g, -312, -77, 624, 154, 14); g.stroke();
    g.fillStyle = "#fff"; g.font = "bold 124px 'Archivo Black'"; g.fillText("TONIGHT", 0, 8); g.restore();
  }
  g.restore();
};

// ---------------- lights ----------------
const CIN = (glow = 1) => ({ bg: "#05050a", sky: "#7a8ad0", ground: "#1a1020", hemi: 0.45, amb: 0.14, ambCol: "#8090d0", sun: { color: "#b8c8ff", i: 0.55 * glow, dir: [0.15, 0.45, -1], at: [0, 1.5, 1.0], size: 7 },
  points: [{ color: "#c8d8ff", i: 2.2 * glow, pos: [0, 3.0, -4.5], dist: 16, decay: 1 }, { color: "#ffb84a", i: 0.6, pos: [4.6, 2.5, 0], dist: 4 }, { color: "#ffb84a", i: 0.6, pos: [-4.6, 2.5, 0], dist: 4 }], tint: glow > 1.15 ? "#dce4fa" : glow > 1.05 ? "#c8d4f4" : "#aebde8" });
const LIV_NIGHT = { bg: "#05050a", sky: "#7080b0", ground: "#2a2018", hemi: 0.42, amb: 0.16, ambCol: "#c0b0a0", sun: { color: "#9db4ff", i: 0.25, dir: [-0.2, 1, -1], at: [LX, 0.5, 0], size: 4 }, points: [], tint: "#f2dcc6" };
const LIV_ON = { bg: "#e9f2ff", sky: "#fff6ea", ground: "#8a7a6a", hemi: 0.9, amb: 0.3, ambCol: "#fff1dc", sun: { color: "#fff1d0", i: 0.5, dir: [0.3, 1, 0.5], at: [LX, 0.5, 0], size: 4 },
  points: [{ color: "#fff2dc", i: 1.4, pos: [LX, 2.2, 0.2], dist: 6 }, { color: "#dfe8ff", i: 0.8, pos: [LX - 1.8, 2.0, -0.6], dist: 3 }], tint: "#fff6ee" };
const NG = { sat: 1.12, gain: [1.04, 1.04, 1.08], lift: [0.01, 0.012, 0.03], vig: 0.36 };
const FG = { sat: 0.92, gain: [1.08, 1.04, 0.96], lift: [0.02, 0.02, 0.025], vig: 0.42 }; // footage
const DG = { sat: 1.1, gain: [1.04, 1.01, 0.97], lift: [0.01, 0.008, 0], vig: 0.22 };
const myY = rowY(MEROW), myZ = rowZ(MEROW);
const FACE = myY + 1.12; // seated face height in my row

// ---------------- frame ----------------
// voice v2 is 7 frames shorter after the hook: story timeline stays in v1 frames, real frame f -> v1 frame
const V1 = (f) => f < 100 ? f : f < 139 ? Math.round(100 + (f - 100) * 46 / 39) : f + 7;
export const frame = (E, fr) => {
  const f = V1(fr);
  const s = shotAt(f), id = s.id;
  let cam, light = CIN(), dof = { cInf: 0 }, grade = NG, camfx = {}, flash = 0, fade = 0;
  if (id === "cold" || id === "loop") {
    cam = mv(f, s, { pos: [0.05, rowY(5) + 0.98, myZ + 1.0], look: [-0.15, 2.75, -6.9], fov: 36 }, { pos: [0.05, rowY(5) + 0.98, myZ + 0.85], look: [-0.15, 2.8, -6.9], fov: 33 });
    if (id === "loop") cam = { pos: [0.05, rowY(5) + 0.98, myZ + 1.0], look: [-0.15, 2.75, -6.9], fov: 36 };
    light = CIN(1.15); dof = { cInf: 0.8, focus: 8 };
  } else if (id === "me1" || id === "whole") {
    cam = mv(f, SH[1], { pos: [-0.42, FACE + 0.15, myZ - 1.9], look: [-0.36, FACE + 0.02, myZ], fov: 44 }, { pos: [-0.42, FACE + 0.12, myZ - 1.55], look: [-0.36, FACE + 0.04, myZ], fov: 42 });
    if (id === "whole") cam = { pos: [-0.05, FACE + 0.15, myZ - 2.0], look: [0, FACE - 0.05, myZ], fov: 48 };
    light = CIN(1.15); dof = { cInf: 4, focus: 2.0 };
    if (id === "whole") { grade = { sat: 0.7, gain: [1.25, 1.25, 1.3], lift: [0.04, 0.04, 0.05], vig: 0.3 }; flash = f < 857 ? 1 - (f - 851) / 6 : 0; }
  } else if (LIV.includes(id)) {
    light = LIV_NIGHT; grade = FG; camfx = { fish: 0.12 };
    if (id === "trailerA") cam = mv(f, s, { pos: TCAM.pos, look: [LX - 0.1, 0.8, -1.2], fov: 66 }, { pos: [LX + 1.6, 1.95, 1.65], look: [LX - 0.05, 0.8, -1.25], fov: 62 });
    if (id === "couch") cam = mv(f, s, { pos: [LX + 0.55, 1.35, 0.75], look: [LX + 0.2, 0.65, -1.7], fov: 50 }, { pos: [LX + 0.5, 1.3, 0.45], look: [LX + 0.2, 0.65, -1.7], fov: 48 });
    if (id === "lamp") cam = mv(f, s, { pos: [LX + 0.75, 1.45, -0.2], look: [LX + 1.5, 1.25, -1.75], fov: 48 }, { pos: [LX + 0.85, 1.45, -0.45], look: [LX + 1.52, 1.3, -1.75], fov: 46 });
    if (id === "socks") cam = mv(f, s, { pos: [LX + 0.15, 0.95, 1.25], look: [LX - 0.35, 0.05, 0.4], fov: 46 }, { pos: [LX + 0.05, 0.85, 1.1], look: [LX - 0.35, 0.05, 0.42], fov: 44 });
    if (id === "manIn") cam = mv(f, s, { pos: [LX + 1.2, 1.95, 1.6], look: [LX - 1.9, 1.05, -0.5], fov: 54 }, { pos: [LX + 1.0, 1.9, 1.45], look: [LX - 1.8, 1.05, -0.5], fov: 50 });
    if (id === "manKey") cam = mv(f, s, { pos: [LX + 0.45, 1.6, 1.05], look: [LX - 1.3, 1.3, -0.3], fov: 46 }, { pos: [LX + 0.2, 1.58, 0.75], look: [LX - 1.3, 1.35, -0.3], fov: 44 });
    if (id === "title" || id === "tonight") { const u = smooth((f - 447) / 95); cam = { pos: L3(TCAM.pos, [LX + 0.9, 1.7, 1.0], u), look: L3([LX - 0.6, 0.9, -0.9], [LX - 1.0, 1.2, -0.7], u), fov: lerp(60, 50, u), roll: id === "tonight" ? 0.02 * Math.sin(f * 0.9) * Math.max(0, 1 - (f - 514) / 20) : 0 }; fade = 0.74; camfx = {}; }
    if (id === "trailerA") flash = f < 106 ? 1 - (f - 100) / 6 : 0;
    if (id === "tonight") flash = f < 520 ? 0.8 * (1 - (f - 514) / 6) : 0;
    dof = { cInf: 2.5, focus: 1.8 };
  } else if (id === "laugh") {
    cam = mv(f, s, { pos: [1.3, 1.85, -4.3], look: [-0.1, 1.85, 1.2], fov: 52 }, { pos: [1.15, 1.85, -4.0], look: [-0.15, 1.85, 1.2], fov: 50 });
    light = CIN(1.15); dof = { cInf: 2, focus: 3.5 };
  } else if (id === "didnt") {
    cam = mv(f, s, { pos: [-0.4, FACE + 0.2, myZ - 2.0], look: [-0.32, FACE + 0.1, myZ], fov: 44 }, { pos: [-0.36, FACE + 0.14, myZ - 1.45], look: [-0.3, FACE + 0.1, myZ], fov: 40 });
    light = CIN(1.0); dof = { cInf: 4, focus: 1.5 };
  } else if (id === "alone") {
    cam = mv(f, s, { pos: [-0.75, myY + 1.45, myZ + 1.25], look: [0.3, 3.1, -6.9], fov: 48 }, { pos: [-0.7, myY + 1.42, myZ + 0.95], look: [0.35, 3.15, -6.9], fov: 44 });
    light = CIN(1.1); dof = { cInf: 3, focus: 8 };
  } else if (id === "aisle") {
    const az = rowZ(3);
    cam = mv(f, s, { pos: [3.7, rowY(3) + 1.5, az - 2.0], look: [4.12, rowY(3) + 1.35, az], fov: 50 }, { pos: [3.8, rowY(3) + 1.5, az - 1.55], look: [4.12, rowY(3) + 1.45, az], fov: 46 });
    light = CIN(1.0); dof = { cInf: 2.5, focus: 2.3 };
  } else if (id === "cops") {
    cam = mv(f, s, { pos: [LX + 1.3, 1.6, 1.7], look: [LX - 0.7, 1.1, -0.5], fov: 56 }, { pos: [LX + 1.15, 1.6, 1.5], look: [LX - 0.7, 1.12, -0.5], fov: 54 });
    light = LIV_ON; grade = DG; dof = { cInf: 2, focus: 2.4 }; flash = f < 606 ? 1 - (f - 600) / 6 : 0;
  } else if (id === "empty") {
    cam = mv(f, s, { pos: [LX + 0.75, 1.6, 0.95], look: [LX - 0.4, 1.25, -0.9], fov: 46 }, { pos: [LX + 0.6, 1.6, 0.75], look: [LX - 0.4, 1.27, -0.9], fov: 44 });
    light = LIV_ON; grade = DG; dof = { cInf: 3, focus: 1.8 };
  } else if (id === "hook") {
    cam = mv(f, s, { pos: [LX - 0.95, 1.5, 0.5], look: [LX - 2.28, 1.42, 0.35], fov: 54 }, { pos: [LX - 1.5, 1.45, 0.2], look: [LX - 2.28, 1.42, 0.15], fov: 50 });
    light = LIV_ON; grade = DG; dof = { cInf: 2, focus: 0.9 };
  } else if (id === "notice") {
    cam = f < 790 ? mv(f, { a: 744, b: 790 }, { pos: [0, FACE + 0.15, myZ - 2.3], look: [0, FACE, myZ], fov: 54 }, { pos: [0, FACE + 0.15, myZ - 2.15], look: [0, FACE, myZ], fov: 54 })
      : mv(f, { a: 790, b: 821 }, { pos: [0, FACE + 0.15, myZ - 2.15], look: [0, FACE, myZ], fov: 54 }, { pos: [0.2, FACE + 0.12, myZ - 1.7], look: [0.25, FACE + 0.02, myZ], fov: 44 });
    light = CIN(1.2); dof = { cInf: 4, focus: 1.7 };
  } else if (id === "cap") {
    cam = mv(f, s, { pos: [0.3, FACE + 0.14, myZ - 1.6], look: [0.3, FACE + 0.02, myZ], fov: 44 }, { pos: [0.3, FACE + 0.1, myZ - 1.15], look: [0.3, FACE + 0.06, myZ], fov: 38 });
    light = CIN(1.2); dof = { cInf: 4, focus: 1.35 }; flash = f < 827 ? 0.7 * (1 - (f - 821) / 6) : 0;
  } else if (id === "key") {
    cam = f < 912 ? mv(f, { a: 892, b: 912 }, { pos: [0.1, FACE + 0.15, myZ - 1.95], look: [0.3, FACE + 0.12, myZ], fov: 48 }, { pos: [0.2, FACE + 0.15, myZ - 1.75], look: [0.34, FACE + 0.13, myZ], fov: 47 })
      : mv(f, { a: 912, b: 932 }, { pos: [W.kx ?? 0.02, FACE + 0.05, myZ - 0.95], look: [W.kx ?? 0.02, FACE + 0.02, myZ], fov: 40 }, { pos: [W.kx ?? 0.02, FACE + 0.05, myZ - 0.8], look: [W.kx ?? 0.02, FACE + 0.02, myZ], fov: 38 });
    light = CIN(1.2); dof = { cInf: 4, focus: 1.4 };
  } else if (id === "sub") {
    cam = mv(f, s, { pos: [-0.05, FACE + 0.12, myZ - 1.9], look: [0, FACE - 0.08, myZ], fov: 48 }, { pos: [-0.05, FACE + 0.1, myZ - 1.7], look: [0, FACE - 0.06, myZ], fov: 46 });
    light = CIN(1.2); dof = { cInf: 3, focus: 1.8 };
  }
  const kk = kick(f, KICKS);
  if (kk && cam) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; const a = 0.02; cam.pos[1] += kk * a; cam.look[1] += kk * a; cam.roll = (cam.roll ?? 0) + kk * 0.015; }
  return { cam, light, dof, grade, camfx, flash, fade, shot: id };
};

// ---------------- place ----------------
/** back of a seated head + shoulders (audience seen from behind) */
const backHead = (o, lit) => (g) => {
  const hair = o.hat === "cap" ? o.cap : o.hair ?? "#2a1a14";
  g.lineJoin = "round";
  g.fillStyle = mix(o.jacket, "#000000", 0.25); g.strokeStyle = INK; g.lineWidth = 10;
  g.beginPath(); g.ellipse(200, 395, 175, 120, 0, Math.PI, 0); g.lineTo(375, 400); g.lineTo(25, 400); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = mix(o.skin ?? "#e0b48f", "#000000", 0.2); g.fillRect(165, 250, 70, 60); g.strokeRect(165, 250, 70, 60);
  for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(200 + sx * 98, 205, 20, 30, 0, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = hair; g.beginPath(); g.arc(200, 180, 100, 0, 7); g.fill(); g.stroke();
  if (o.hat === "cap") { g.fillStyle = mix(o.cap, "#000000", 0.3); g.beginPath(); g.ellipse(200, 236, 98, 22, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#e9e4d8"; g.beginPath(); g.ellipse(200, 238, 26, 12, 0, 0, 7); g.fill(); g.fillStyle = o.cap; g.beginPath(); g.arc(200, 82, 12, 0, 7); g.fill(); g.stroke();
    g.lineWidth = 8; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(200 + sx * 60, 92); g.quadraticCurveTo(200 + sx * 30, 160, 200 + sx * 40, 230); g.stroke(); } }
  g.strokeStyle = "rgba(220,230,255,.45)"; g.lineWidth = 10; g.beginPath(); g.arc(200, 180, 88, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
};
const me = { outfit: "cinemaMe", seed: 81 }, guy = { outfit: "capMan", seed: 82 };
export const place = (E, fr, st) => {
  const f = V1(fr);
  const id = st.shot, O = E.overlay, cam = st.cam;
  const bl = (sd) => blinkAt(f, sd);
  const inCinema = !LIV.includes(id) && !ROOM.includes(id);
  // ---- live screen pre-pass (only when the screen is on camera) ----
  if (["cold", "loop", "alone"].includes(id)) {
    const tc = W.tcam; tc.position.set(...TCAM.pos); if (id === "alone") tc.lookAt(...TCAM.look); else tc.lookAt(LX - 0.9, 0.95, -0.45); tc.updateMatrixWorld();
    if (id !== "alone") { const mx = LX - 1.15 + 0.15 * smooth(f / 46), mz = -0.25; person({ ...guy, expr: "smile_closed", faceShadow: 0.3, pose: "raise", held: "sparekey", blink: 0, x: mx, y: 0, z: mz, h: 1.82, mode: "stand", yaw: Math.atan2(TCAM.pos[0] - mx, TCAM.pos[2] - mz) }); }
    W.screen.visible = false;
    E.renderer.setRenderTarget(W.rt); E.renderer.clear(); E.renderer.render(E.scene, tc); E.renderer.setRenderTarget(null);
    W.screen.visible = true; W.scrMat.uniforms.seed.value = f % 53;
  }
  // ---- living room state ----
  const doorOpen = id === "cold" || id === "loop" ? 1.3 : id === "manIn" ? 1.3 * smooth((f - 345) / 26) : id === "manKey" ? 1.3 : ["cops", "empty"].includes(id) ? 0.45 : 0;
  if (W.leaf) W.leaf.rotation.y = -doorOpen;
  W.ceilL.intensity = ROOM.includes(id) ? 1.2 : 0;
  W.ring.visible = id === "hook" && f >= 700 && (f - 700) % 10 < 7;
  // ---- cinema people ----
  if (inCinema) {
    const front = cam.pos[2] < myZ - 0.3; // camera in front of the rows -> we see faces
    const laughing = id === "laugh";
    for (const [r, x, outfit, sd] of AUD) {
      const y0 = rowY(r), z = rowZ(r);
      if (front) {
        if (z > cam.pos[2] + 0.9 || id === "laugh" || id === "aisle") {
          const ex = laughing ? (sd % 3 ? "laugh" : "grin") : id === "aisle" ? (sd % 2 ? "stern" : "nervous") : "neutral";
          person({ outfit, seed: sd, expr: ex, pose: sd % 4 === 0 ? "mugHold" : "hang", held: sd % 4 === 0 ? "popcorn" : undefined, blink: laughing ? 0 : bl(sd), x, z, h: 1.72, mode: "sit", seat: y0 + 0.46, floor: y0, legsZ: -0.3, lit: 0.95, shake: laughing ? f * 0.6 + sd : 0, look: id === "aisle" ? -1 : 0 });
        }
      } else card({ key: "bh|" + outfit, cw: 400, ch: 400, h: 0.82, x, y: y0 + 0.5, z: z - 0.05, draw: backHead(OUTFITS[outfit]), yaw: 0, shadow: false, lit: 0.85 });
    }
    // me + the guy in the yellow cap
    const seat = myY + 0.46, sitMe = { ...me, x: MEX, z: myZ, h: 1.76, mode: "sit", seat, floor: myY, legsZ: -0.3 };
    const sitGuy = { ...guy, x: GUYX, z: myZ, h: 1.82, mode: "sit", seat, floor: myY, legsZ: -0.3 };
    if (!front) {
      if (id !== "aisle") card({ key: "bh|cinemaMe", cw: 400, ch: 400, h: 0.82, x: MEX, y: myY + 0.5, z: myZ - 0.05, draw: backHead(OUTFITS.cinemaMe), yaw: 0, shadow: false, lit: 0.6 });
      card({ key: "bh|capMan", cw: 400, ch: 400, h: 0.82, x: GUYX, y: myY + 0.5, z: myZ - 0.05, draw: backHead(OUTFITS.capMan), yaw: 0, shadow: false, lit: 1.2 });
    } else {
      const reveal = ["cap", "key", "sub"].includes(id);
      // the guy: cap down and in shadow until the reveal
      let gexpr = "neutral", gtilt = 0.22, gshadow = 0.55, gpose = "hang", gheld;
      if (id === "notice") { gtilt = 0.22 - 0.1 * smooth((f - 790) / 25); gshadow = 0.55 - 0.25 * smooth((f - 790) / 25); }
      if (id === "cap") { const u = smooth((f - 823) / 12); gtilt = lerp(0.18, 0, u); gshadow = lerp(0.4, 0, u); gexpr = f < 832 ? "neutral" : "grin"; }
      if (id === "key" || id === "sub") { gtilt = 0; gshadow = 0; gexpr = "grin"; gpose = "raise"; gheld = "sparekey"; }
      if (id === "laugh") { gtilt = 0.22; gshadow = 0.6; }
      person({ ...sitGuy, expr: gexpr, pose: gpose, held: gheld, blink: reveal ? bl(82) : 0, headTilt: gtilt, faceShadow: gshadow, look: reveal ? 1 : 0, lit: reveal ? 1.05 : 0.9, shake: id === "key" ? f * 0.25 : 0 });
      // me
      let mexpr = "neutral", mlook = 0, mpose = "mugHold", mheld = "popcorn", mshake = 0;
      if (id === "me1" || id === "whole") { mexpr = f < 66 ? "dazed" : "shock"; mshake = f >= 66 && f < 76 ? f : 0; }
      if (id === "laugh") mexpr = "stern";
      if (id === "didnt") mexpr = f < 290 ? "stern" : "nervous";
      if (id === "notice") { mexpr = f < 785 ? "nervous" : "dazed"; mlook = f < 770 ? 0 : -1; }
      if (id === "cap" || id === "key") { mexpr = "shock"; mlook = -1; }
      if (id === "sub") { mexpr = f < 960 ? "shock" : "nervous"; mlook = f < 960 ? -1 : 0; }
      if (id !== "aisle") person({ ...sitMe, expr: mexpr, pose: mpose, held: mheld, blink: ["me1", "cap", "key"].includes(id) ? 0 : bl(81), look: mlook, lit: 1.08, shake: mshake });
    }
    if (id === "aisle") person({ ...me, expr: f < 570 ? "nervous" : "shock", pose: "ear", held: "phone", glow: true, blink: bl(81), x: 4.15, y: rowY(3), z: rowZ(3) - 0.2, h: 1.76, mode: "stand", lit: 1.3, look: -1 });
  }
  // ---- trailer man ----
  if (id === "manIn") {
    const k = smooth((f - 352) / 34), x = lerp(LX - 2.75, LX - 1.75, k);
    if (f >= 352) person({ ...guy, expr: "smile_closed", faceShadow: 0.35, pose: "raise", held: "sparekey", blink: bl(82), x, y: 0, z: -0.6, h: 1.82, mode: k < 0.98 ? "stroll" : "stand", phase: ((f - 352) / 30 * 0.9) % 1, look: 1 });
  }
  if (id === "manKey") person({ ...guy, expr: f < 420 ? "smile_closed" : "grin", faceShadow: 0.3, pose: "raise", held: "sparekey", blink: bl(82), x: LX - 1.5, y: 0, z: -0.45, h: 1.82, mode: "stand", look: 1, shake: f * 0.3 });
  if (id === "title" || id === "tonight") person({ ...guy, expr: "smile_closed", faceShadow: 0.7, pose: "hang", blink: 0, x: LX - 1.3 + 0.006 * (f - 447), y: 0, z: -0.8, h: 1.82, mode: "stand", lit: 0.6 });
  // ---- police in my flat ----
  if (id === "cops" || id === "empty") {
    const sh = id === "empty" && f > 646;
    person({ outfit: "cop", seed: 91, expr: id === "cops" ? "stern" : "nervous", pose: "point", blink: bl(91), x: LX - 1.35, y: 0, z: -0.05, h: 1.8, mode: "stand", look: 1 });
    person({ outfit: "cop2", seed: 92, expr: sh ? "nervous" : "stern", pose: sh ? "shrug" : "hang", blink: bl(92), x: LX - 0.1, y: 0, z: -0.55, h: 1.82, mode: "stand" });
  }
  // ---------- overlays ----------
  if (LIV.includes(id) && id !== "title" && id !== "tonight") footUI(O, f, 3 + Math.floor((f - 100) / 30));
  if (id === "title" || id === "tonight") titleCard(O, f, f - 447, id === "tonight" ? f - 514 : -1);
  if (id === "cold" || id === "loop") { pill(O, "8:26 PM", 540, 250, "#ffd60a", "#111", 68); pill(O, "MY LIVING ROOM?!", 540, 400, "#e5322d", "#fff", 60); O.save(); O.fillStyle = "rgba(0,0,0,.6)"; rrect(O, 250, 1180, 580, 80, 20); O.fill(); O.fillStyle = f % 30 < 18 ? "#ff3b30" : "#5a1a1a"; O.beginPath(); O.arc(295, 1220, 16, 0, 7); O.fill(); O.fillStyle = "#fff"; O.font = `bold 44px ${MONO}`; O.textAlign = "left"; O.textBaseline = "middle"; O.fillText("YESTERDAY 20:26", 325, 1222); O.restore(); }
  if (id === "trailerA" && f >= 110) pill(O, "MY LIVING ROOM?!", 540, 340, "#e5322d", "#fff", 62);
  if (id === "manKey" && f >= 410) pill(O, "MY SPARE KEY", 540, 340, "#ffd60a", "#111", 62);
  if (id === "aisle") { pill(O, "📞 CALLING 911", 540, 260, "#1fb5a8", "#fff", 60); }
  if (id === "whole") {
    
    O.save(); for (let i = 0; i < 5; i++) { O.fillStyle = i % 2 ? "rgba(255,255,255,.16)" : "rgba(0,0,0,.25)"; O.fillRect(0, (i * 431 + f * 97) % 1920, 1080, 18 + (i * 13) % 30); }
    O.fillStyle = "#fff"; O.font = "bold 84px 'Archivo Black'"; O.textAlign = "center"; O.textBaseline = "middle"; O.fillText(f % 20 < 13 ? "◀◀ REWIND" : "", 540, 360); O.restore();
    pill(O, "HE WAS RIGHT THERE", 540, 520, "#ffd60a", "#111", 58);
  }
  if (LIV.includes(id) && !["title", "tonight"].includes(id)) { const gr = O.createLinearGradient(0, 1380, 0, 1790); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.55)"); O.fillStyle = gr; O.fillRect(0, 1380, 1080, 410); }
  const cap = captionsAt(PH, fr / 30);
  const subOn = f >= SUBF && id !== "loop";
  const capY = subOn ? 1330 : LIV.includes(id) ? 1620 : id === "key" ? (f >= 912 ? 330 : 1660) : 1500;
  if (cap) drawCaption(O, cap, capY);
  if (subOn) subscribeBar(O, f - SUBF, CLICK - SUBF, 1700);
};
