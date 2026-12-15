// "You're the Team Chicken… Only You Can Stop This Goal" — WHAT WOULD YOU DO? (subject: football). Voice 2 (Kokoro am_michael x1.12). 30 fps.
// Sets: floodlit stadium (goal line z = 0, goal mouth opens to +z, ball rolls towards -z at x = BX), club gate on a grey morning (x = GX).
import * as P from "../../paint.js";
import * as S from "../../props.js";
import { person, blinkAt, OUTFITS } from "../../people.js";
import { mascot, keeperDown, drawMascot } from "../../mascots.js";
import { tex, dynTex, rng } from "../../engine.js";
import { captionsAt, drawCaption, subscribeBar, smooth, ease, kick } from "../../overlay.js";
import PH from "./phrases.js";

export const TOTAL = Math.ceil(PH.duration * 30);
Object.assign(OUTFITS, {
  ref: { jacket: "#f2d21e", pants: "#1d1d24", boots: "#1d1d24", hat: "hair", hair: "#2a1a14", skin: "#b5794e", buttons: "#1d1d24", moustache: "#2a1a14" },
  henP1: { jacket: "#e5322d", pants: "#ffffff", boots: "#1d1d24", hat: "hair", hair: "#1d1a18", skin: "#8a5a3c", noButtons: true }, henP2: { jacket: "#e5322d", pants: "#ffffff", boots: "#f2c14e", hat: "hair", hair: "#d9a23a", skin: "#f0c8a8", noButtons: true },
  foxP1: { jacket: "#22336e", pants: "#f2a03a", boots: "#ffffff", hat: "hair", hair: "#3a2a22", skin: "#e0b48f", noButtons: true }, foxP2: { jacket: "#22336e", pants: "#f2a03a", boots: "#1d1d24", hat: "hair", hair: "#141012", skin: "#6a4028", noButtons: true },
  fanA: { jacket: "#e5322d", pants: "#3b3f52", boots: "#2b2b33", hat: "cap", cap: "#ffffff", skin: "#e0b48f", build: "stout", moustache: "#6b4a30" }, fanB: { jacket: "#ffffff", pants: "#3b3f52", boots: "#2b2b33", hat: "hair", hair: "#2a1a14", dress: "#e5322d", skin: "#a8704a" },
  fanC: { jacket: "#e5322d", pants: "#2c3e5c", boots: "#ffffff", hat: "hair", hair: "#c9c2b8", skin: "#f0c8a8", glasses: "#2a2230" }, fanD: { jacket: "#ffffff", pants: "#2c3e5c", boots: "#2b2b33", hat: "cap", cap: "#e5322d", skin: "#7a4a30" }, fanKid: { jacket: "#e5322d", pants: "#3b3f52", boots: "#f4f1ea", hat: "cap", cap: "#e5322d", skin: "#e8bc96", build: "kid" },
  stfCook: { jacket: "#f4f1ea", pants: "#4a5a78", boots: "#2b2b33", hat: "hair", hair: "#b8562a", skin: "#f0c8a8", moustache: "#b8562a" }, stfGround: { jacket: "#4f8a4a", pants: "#5a4a3a", boots: "#3a2a22", hat: "cap", cap: "#2f5a3e", skin: "#8a5a3c", build: "stout", moustache: "#1e1a18" },
  stfOffice: { jacket: "#5a7ab0", pants: "#2c3550", boots: "#2b2b33", hat: "hair", hair: "#2a1a14", dress: "#5a7ab0", skin: "#c99067", glasses: "#2a2230" }, stfGuard: { jacket: "#f2a03a", pants: "#2c3550", boots: "#1d1d24", hat: "cap", cap: "#2c3550", skin: "#ecd0b6" },
});
const SH = [
  { id: "cold", a: 0, b: 48 }, { id: "coldCU", a: 48, b: 94 }, { id: "wide", a: 94, b: 143 }, { id: "screen", a: 143, b: 166 }, { id: "keeper", a: 166, b: 230 }, { id: "roll", a: 230, b: 300 },
  { id: "gate", a: 300, b: 355 }, { id: "jobs", a: 355, b: 412 }, { id: "evenyou", a: 412, b: 437 }, { id: "kick", a: 437, b: 481 }, { id: "paper", a: 481, b: 511 }, { id: "fans", a: 511, b: 552 }, { id: "fansCU", a: 552, b: 585 },
  { id: "look", a: 585, b: 625 }, { id: "sprint", a: 625, b: 699 }, { id: "rule", a: 699, b: 742 }, { id: "touch", a: 742, b: 780 }, { id: "nogoal", a: 780, b: 819 }, { id: "trip", a: 819, b: 849 }, { id: "lose", a: 849, b: 886 },
  { id: "optA", a: 886, b: 919 }, { id: "optB", a: 919, b: 960 }, { id: "comment", a: 960, b: 988 }, { id: "sub", a: 988, b: 1034 }, { id: "loop", a: 1034, b: TOTAL },
];
const shotAt = (f) => SH.find((s) => f >= s.a && f < s.b) ?? SH[SH.length - 1];
const SUBF = 988, CLICK = 1016;
const KICKS = [0, 48, 143, 166, 300, 355, 412, 449, 481, 552, 585, 625, 757, 780, 834, 862, 886, 919, 960];
const GX = 60, BX = 1.8, HENX = 2.88, GW = 2.5, GH = 2.2, BR = 0.19;
const ONE = PH.phrases.map((p) => ({ phrases: [p] })); // captions per phrase: an old line never hangs over the next one
let W = {};
const L3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lerp = (a, b, t) => a + (b - a) * t, lin = (x) => Math.max(0, Math.min(1, x));
const mv = (f, s, A, B, e = lin) => { const t = e((f - s.a) / (s.b - s.a)); return { pos: L3(A.pos, B.pos, t), look: L3(A.look, B.look, t), fov: lerp(A.fov ?? 40, B.fov ?? 40, t), roll: lerp(A.roll ?? 0, B.roll ?? 0, t) }; };
const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const fit = (g, txt, x, y, max, size, font = "'Archivo Black'") => { g.font = `bold ${size}px ${font}`; const w = g.measureText(txt).width; if (w > max) g.font = `bold ${Math.floor(size * max / w)}px ${font}`; g.fillText(txt, x, y); };

// painted fans: one seamless strip (12 m) of people from the chest up
const crowdTex = (team, v) => tex("crowd" + team + v, 2048, 256, (g, r, w, h) => {
  const cols = team === "hen" ? ["#d8302b", "#a32020", "#c22a2a", "#8a1c2a", "#e8d8d0"] : ["#22336e", "#f2a03a", "#22336e", "#2f4a9a", "#f2a03a"], skins = ["#f0c8a8", "#c99067", "#8a5a3c", "#e0b48f", "#6a4028"], hairs = ["#2a1a14", "#5a3a22", "#d9a23a", "#141012", "#b8562a", "#c9c2b8"];
  const n = 18, sp = w / n; g.lineJoin = "round"; g.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * sp + (r() - 0.5) * 12, y = 108 + r() * 18, c = cols[(r() * cols.length) | 0], sk = skins[(r() * 5) | 0], up = r() < 0.5; g.strokeStyle = "#1c1430"; g.lineWidth = 7;
    for (const sd of [-1, 1]) { g.strokeStyle = "#1c1430"; g.lineWidth = 27; g.beginPath(); g.moveTo(x + sd * 34, y + 70); if (up) g.lineTo(x + sd * 48, y - 48 - r() * 20); else g.lineTo(x + sd * 46, y + 120); g.stroke(); g.strokeStyle = c; g.lineWidth = 15; g.stroke(); }
    g.strokeStyle = "#1c1430"; g.lineWidth = 7; g.fillStyle = c; rrect(g, x - 42, y + 38, 84, 160, 30); g.fill(); g.stroke();
    g.fillStyle = sk; g.beginPath(); g.ellipse(x, y, 37, 39, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = r() < 0.35 ? c : hairs[(r() * 6) | 0]; g.beginPath(); g.ellipse(x, y - 6, 37, 34, 0, Math.PI, 0); g.fill(); g.stroke();
    g.fillStyle = "#1c1430"; for (const sd of [-1, 1]) { g.beginPath(); g.arc(x + sd * 12, y + 5, 4.5, 0, 7); g.fill(); } g.fillStyle = "#7a1f2a"; g.beginPath(); g.ellipse(x, y + 22, 9, r() < 0.6 ? 10 : 4, 0, 0, 7); g.fill();
  }
});
const boardTex = (t, bg, fg) => tex("ad" + t, 1024, 220, (g, r, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, t, w / 2, h / 2 + 8, w - 90, 130); g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); });
const netTex = () => tex("net", 512, 512, (g, r, w, h) => { g.strokeStyle = "rgba(255,255,255,.95)"; g.lineWidth = 9; for (let i = 0; i <= 4; i++) { const k = i * 128; g.beginPath(); g.moveTo(k, 0); g.lineTo(k, h); g.moveTo(0, k); g.lineTo(w, k); g.stroke(); } });
const ballTex = () => tex("ball", 512, 256, (g, r, w, h) => {
  const im = g.createImageData(w, h), ph = (1 + Math.sqrt(5)) / 2, V = []; for (const a of [-1, 1]) for (const b of [-ph, ph]) V.push([0, a, b], [a, b, 0], [b, 0, a]); const n = Math.hypot(1, ph);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const th = (y + 0.5) / h * Math.PI, la = x / w * 2 * Math.PI, d = [Math.sin(th) * Math.cos(la), Math.cos(th), Math.sin(th) * Math.sin(la)]; const ds = V.map((v) => (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / n).sort((p, q) => q - p); const k = (y * w + x) * 4; let c = [252, 250, 244]; if (ds[0] > 0.925) c = [29, 27, 36]; else if (ds[0] - ds[1] < 0.035) c = [120, 116, 128]; im.data[k] = c[0]; im.data[k + 1] = c[1]; im.data[k + 2] = c[2]; im.data[k + 3] = 255; }
  g.putImageData(im, 0, 0);
});
const basic = (E, map, o = {}) => { const m = new E.THREE.MeshBasicMaterial({ map, side: o.side ?? E.THREE.DoubleSide, transparent: !!o.transparent, alphaTest: o.alphaTest ?? 0, color: o.color ?? "#ffffff", opacity: o.opacity ?? 1, depthWrite: !o.transparent }); m.userData.noink = true; return m; };

export const build = (E) => {
  const HP = Math.PI / 2, white = E.mat("#ffffff", { emissive: "#ffffff", ei: 0.25 });
  // ================= STADIUM =================
  const pitchT = tex("pitch", 512, 512, (g, r, w, h) => { for (let i = 0; i < 2; i++) { g.fillStyle = i ? "#4c9a3e" : "#5cad48"; g.fillRect(0, i * h / 2, w, h / 2); } for (let i = 0; i < 2600; i++) { g.strokeStyle = r() < 0.5 ? "rgba(20,70,20,.35)" : "rgba(190,240,120,.28)"; g.lineWidth = 2; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 5, y - 6 - r() * 7); g.stroke(); } }, 9, 9);
  E.box(60, 0.1, 60, E.mat(pitchT), 0, -0.1, 12);
  const line = (w, d, x, z) => { const m = E.plane(w, d, E.mat("#f4fbf0"), x, 0.006, z, 0, -HP); m.userData.noink = true; return m; };
  line(34, 0.12, 0, 0); line(0.12, 4, -4.6, 2); line(0.12, 4, 4.6, 2); line(9.32, 0.12, 0, 4); line(0.12, 11, -10, 5.5); line(0.12, 11, 10, 5.5); line(20.1, 0.12, 0, 11);
  // mud: patches round the keeper, in front of goal and where the fox falls
  const mudT = tex("mud", 512, 512, (g, r, w, h) => { const bl = (n, R, c, sd) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2, k = R * (1 + 0.09 * Math.sin(a * 5 + sd) + 0.07 * Math.sin(a * 8 + sd * 2)); g.lineTo(256 + Math.cos(a) * k, 256 + Math.sin(a) * k); } g.fill(); }; bl(0, 205, "#7a5230", 1); bl(0, 175, "#6a4526", 2); bl(0, 110, "#5c3a20", 4); g.fillStyle = "rgba(190,220,255,.35)"; g.beginPath(); g.ellipse(200, 210, 60, 18, 0.2, 0, 7); g.fill(); g.beginPath(); g.ellipse(310, 300, 44, 12, -0.2, 0, 7); g.fill(); });
  const mud = (w, d, x, z, y = 0.01) => { const m = E.plane(w, d, basic(E, mudT, { transparent: true, color: "#e8e0ea" }), x, y, z, 0, -HP); m.renderOrder = 0; return m; };
  mud(3.2, 2.0, -0.3, 2.5); mud(1.5, 0.8, 1.2, 1.0, 0.012); mud(1.9, 1.1, 1.6, 3.6, 0.011); mud(1.3, 0.8, 3.6, 2.0, 0.012); mud(1.4, 0.7, -2.4, 1.0, 0.012);
  // goal + net
  for (const sx of [-1, 1]) { E.cyl(0.07, 0.07, GH, white, sx * GW, 0, 0, 16); const b = E.cyl(0.03, 0.03, 2.55, E.mat("#d8dde6"), sx * GW, 0, -1.5, 8); b.rotation.x = 0.0; b.scale.y = 0.55; }
  const bar = E.cyl(0.07, 0.07, GW * 2 + 0.14, white, 0, 0, 0, 16); bar.geometry.translate(0, -(GW * 2 + 0.14) / 2, 0); bar.rotation.z = HP; bar.position.y = GH;
  const nt = (rx, ry) => { const t = netTex().clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return basic(E, t, { transparent: true, opacity: 0.75 }); };
  W.net = [E.plane(GW * 2, 1.4, nt(6, 1.8), 0, 0.7, -1.5), E.plane(GW * 2, Math.hypot(1.5, 0.8), nt(6, 2), 0, 1.8, -0.75, 0, -Math.atan2(1.5, 0.8))];
  for (const sx of [-1, 1]) { const g = new E.THREE.BufferGeometry(); g.setAttribute("position", new E.THREE.Float32BufferAttribute([0, 0, 0, 0, GH, 0, 0, 0, -1.5, 0, 1.4, -1.5], 3)); g.setAttribute("uv", new E.THREE.Float32BufferAttribute([0, 0, 0, 2.6, 1.8, 0, 1.8, 1.7], 2)); g.setIndex([0, 1, 2, 2, 1, 3]); const m = new E.THREE.Mesh(g, nt(1, 1)); m.position.x = sx * GW; E.scene.add(m); W.net.push(m); }
  // ad boards (north, behind the goal; south far end)
  const ads = [["CLUCK SNACKS", "#f2c14e", "#b3241f"], ["SOGGY SOCKS CO.", "#1f6fb8", "#ffffff"], ["BIG NED'S PIES", "#fbf7ee", "#22336e"], ["MUD-OFF SOAP", "#2f9e6a", "#ffffff"]];
  for (let i = -3; i <= 3; i++) { const [t, b, c] = ads[(i + 8) % 4], T = boardTex(t, b, c); E.box(3.7, 0.82, 0.12, E.mat("#2b2b33"), i * 3.8 + 1.2, 0, -2.9); E.plane(3.6, 0.76, E.mat(T, { emissive: "#ffffff", emap: T, ei: 0.35 }), i * 3.8 + 1.2, 0.41, -2.83); E.box(3.7, 0.82, 0.12, E.mat("#2b2b33"), i * 3.8, 0, 25); E.plane(3.6, 0.76, E.mat(T, { emissive: "#ffffff", emap: T, ei: 0.35 }), i * 3.8, 0.41, 24.9, Math.PI); }
  // stands: stepped concrete + painted fan strips that bob
  W.tiers = [];
  const stand = (team, z0, dir, n, ry = 0, ox = 0) => { for (let i = 0; i < n; i++) { const z = z0 - dir * i * 0.95, y = 0.5 + i * 0.62; const b = E.box(48, 0.62, 0.95, E.mat("#5a5f86"), ox, y - 0.62, z - dir * 0.2); b.castShadow = false; const t = crowdTex(team, i % 3).clone(); t.needsUpdate = true; t.repeat.set(4, 1); t.offset.x = (i * 0.37) % 1; const m = E.plane(48, 1.5, basic(E, t, { alphaTest: 0.5, color: "#b9b6dc" }), ox, 0, z + dir * 0.1, dir > 0 ? 0 : Math.PI); W.tiers.push([m, y + 0.62, i, team]); } const b = E.box(48, 9, 0.4, E.mat("#2c3566"), ox, 0, z0 - dir * (n * 0.95 + 0.6)); b.castShadow = false; };
  stand("hen", -4.2, 1, 10); stand("fox", 26.5, -1, 10);
  // big screen over the north stand, floodlights
  W.screen = dynTex(1024, 560); E.box(10.4, 5.9, 0.4, E.mat("#23263a"), 0, 9.3, -14.6); const sp = E.plane(10, 5.47, new E.THREE.MeshBasicMaterial({ map: W.screen.tex, toneMapped: false }), 0, 12.25, -14.35); sp.userData.noink = true; for (const x of [-3.5, 3.5]) E.box(0.4, 10, 0.4, E.mat("#3b4268"), x, 0, -14.8);
  const lampT = tex("flood", 256, 160, (g, r, w, h) => { g.fillStyle = "#39406a"; g.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const x = 28 + i * 50, y = 28 + j * 52; const gr = g.createRadialGradient(x, y, 2, x, y, 24); gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.7, "#fff9d8"); gr.addColorStop(1, "#ffe9a0"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 21, 0, 7); g.fill(); } });
  for (const [x, z, ry] of [[-9, -15, 0.3], [9, -15, -0.3], [-12, 32, Math.PI - 0.3], [12, 32, Math.PI + 0.3]]) { E.cyl(0.2, 0.28, 13, E.mat("#4a5288"), x, 0, z, 10); E.plane(4.2, 2.6, basic(E, lampT), x, 13.6, z + (z < 0 ? 0.3 : -0.3), ry); const glow = E.plane(11, 9, basic(E, tex("glow", 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 4, 128, 128, 126); gr.addColorStop(0, "rgba(255,250,220,.75)"); gr.addColorStop(0.4, "rgba(220,230,255,.22)"); gr.addColorStop(1, "rgba(200,220,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }), { transparent: true }), x, 13.6, z + (z < 0 ? 0.6 : -0.6), ry); }
  // ball
  W.ball = new E.THREE.Mesh(new E.THREE.SphereGeometry(BR, 40, 28), E.mat(ballTex())); W.ball.castShadow = true; W.ball.receiveShadow = true; E.scene.add(W.ball);
  // mud drops for the fall
  W.drops = []; const dm = E.mat("#5c3a20"); for (let i = 0; i < 26; i++) W.drops.push(E.sphere(0.035 + (i % 4) * 0.014, dm, 0, -5, 0));

  // ================= CLUB GATE (grey morning) =================
  E.box(30, 0.1, 8, E.mat(P.concrete(8, 2)), GX, -0.1, 1.6); E.box(30, 0.08, 12, E.mat(P.asphalt(8, 3)), GX, -0.16, 11);
  const brickT = tex("brickR", 512, 512, (g, r, w, h) => { g.fillStyle = "#d8c8b4"; g.fillRect(0, 0, w, h); for (let j = 0; j < 12; j++) for (let i = -1; i < 7; i++) { const c = ["#b0553f", "#a84c38", "#bb6047", "#9c4534"][(r() * 4) | 0]; g.fillStyle = c; g.fillRect(i * 85 + (j % 2) * 42 + 3, j * 42.7 + 3, 79, 37); } }, 3, 2);
  const brick = E.mat(brickT); E.box(7, 4.4, 0.5, brick, GX - 5.15, 0, -2.2); E.box(7, 4.4, 0.5, brick, GX + 5.15, 0, -2.2); E.box(3.4, 1.35, 0.5, brick, GX, 3.05, -2.2); E.box(17.6, 0.2, 0.7, E.mat("#e9e1d3"), GX, 4.4, -2.2);
  E.plane(3.4, 3.1, E.mat("#39406a"), GX, 1.5, -2.6); for (let i = 0; i < 9; i++) E.box(0.07, 2.75, 0.07, E.mat("#b3241f"), GX - 1.5 + i * 0.375, 0, -2.0); for (const y of [0.35, 1.6, 2.65]) E.box(3.3, 0.09, 0.09, E.mat("#b3241f"), GX, y, -2.0);
  const signT = tex("clubSign", 1024, 300, (g, r, w, h) => { g.fillStyle = "#b3241f"; g.fillRect(0, 0, w, h); g.strokeStyle = "#f2c14e"; g.lineWidth = 16; g.strokeRect(16, 16, w - 32, h - 32); g.fillStyle = "#fffaf0"; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, "HENS F.C.", w / 2, h / 2 + 8, w - 140, 190); });
  E.box(3.1, 0.95, 0.12, E.mat("#7a1a16"), GX, 3.24, -1.9); E.plane(3.0, 0.88, E.mat(signT), GX, 3.715, -1.83);
  const closedT = tex("closedS", 900, 320, (g, r, w, h) => { g.fillStyle = "#fffaf0"; g.fillRect(0, 0, w, h); g.strokeStyle = "#1d1d24"; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = "#d62a25"; g.textAlign = "center"; g.textBaseline = "middle"; fit(g, "CLOSED", w / 2, 130, w - 120, 190); g.fillStyle = "#1d1d24"; fit(g, "FOREVER", w / 2, 258, w - 260, 80); });
  W.closed = E.group(GX, 2.0, -1.88); E.plane(2.3, 0.82, E.mat(closedT), 0, -0.45, 0.02, 0, 0, W.closed); for (const sx of [-1, 1]) E.box(0.02, 0.5, 0.02, E.mat("#8a8f98"), sx * 0.9, -0.05, 0, 0, W.closed);
  for (const [x, t] of [[-3.0, "mountain"], [3.0, "wave"]]) S.posterOn(E.scene, GX + x, 1.7, -1.93, 0, t, 2, 0.8);
  S.plant(E.scene, GX - 2.1, 0, -1.6, 1.3, "#4a5a78"); S.plant(E.scene, GX + 2.1, 0, -1.6, 1.3, "#4a5a78");
};

// ---------------- overlay helpers ----------------
const pill = (g, text, x, y, bg = "#ffd60a", fg = "#111", size = 58, rot = 0, sc = 1) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.font = `bold ${size}px 'Archivo Black'`; const tw = g.measureText(text).width; g.lineWidth = 10; g.strokeStyle = "#17121c"; g.fillStyle = bg; rrect(g, -tw / 2 - 34, -size * 0.85, tw + 68, size * 1.7, 24); g.stroke(); g.fill(); g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 0, 4); g.restore(); };
const popS = (t) => (t < 0 ? 0 : t < 3 ? 0.7 + 0.45 * (t / 2) : 1 + 0.15 * Math.max(0, 1 - (t - 3) / 5));
const pop = (g, text, x, y, t, bg, fg, size, rot = 0) => { if (t >= 0) pill(g, text, x, y, bg, fg, size, rot, popS(t)); };
const stamp = (g, text, x, y, t, col = "#e5322d", size = 110, rot = -0.12) => { if (t < 0) return; const s = t < 5 ? 2.2 - 1.2 * ease(t / 5) : 1; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.globalAlpha = Math.min(1, t / 3); g.font = `bold ${size}px 'Archivo Black'`; const tw = g.measureText(text).width; g.fillStyle = "#ffffff"; rrect(g, -tw / 2 - 34, -size * 0.75, tw + 68, size * 1.5, 18); g.fill(); g.strokeStyle = col; g.lineWidth = 14; g.stroke(); g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 0, 6); g.restore(); };
const choiceCard = (g, letter, text, x, y, col, t, k = 1) => { if (t < 0) return; const s = k * (t < 6 ? 0.5 + 0.5 * ease(t / 6) : 1 + 0.015 * Math.sin(t * 0.3)); g.save(); g.translate(x, y); g.scale(s, s); g.font = "bold 66px 'Archivo Black'"; const tw = g.measureText(text).width, w = tw + 230; g.fillStyle = "#ffffff"; g.strokeStyle = "#17121c"; g.lineWidth = 14; rrect(g, -w / 2, -80, w, 160, 80); g.stroke(); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(-w / 2 + 82, 0, 62, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "bold 82px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(letter, -w / 2 + 82, 5); g.fillStyle = "#1d1d24"; g.font = "bold 66px 'Archivo Black'"; g.textAlign = "left"; g.fillText(text, -w / 2 + 166, 5); g.restore(); };
const tag = (g, text, x, y, f, bg = "#ffd60a", size = 62) => { const b = Math.abs(Math.sin(f * 0.22)) * 14; g.save(); g.translate(x, y - b); g.fillStyle = bg; g.strokeStyle = "#17121c"; g.lineWidth = 10; g.lineJoin = "round"; g.beginPath(); g.moveTo(-34, 44); g.lineTo(34, 44); g.lineTo(0, 92); g.closePath(); g.stroke(); g.fill(); g.restore(); pill(g, text, x, y - b, bg, "#17121c", size); };
const proj = (E, x, y, z) => { E.camera.updateMatrixWorld(); const v = new E.THREE.Vector3(x, y, z).project(E.camera); return [(v.x * 0.5 + 0.5) * 1080, (0.5 - v.y * 0.5) * 1920]; };
const burst = (g, x, y, t) => { g.save(); g.translate(x, y); g.lineJoin = "round"; for (const [R, c] of [[1, "#ffd60a"], [0.6, "#ffffff"]]) { g.fillStyle = c; g.strokeStyle = "#17121c"; g.lineWidth = 9; g.beginPath(); for (let k = 0; k < 20; k++) { const r = R * (k % 2 ? 62 : 150) * Math.min(1, 0.55 + t * 0.15) * (t > 6 ? 1 - (t - 6) * 0.25 : 1), a = k * Math.PI / 10 + 0.2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); if (R === 1) g.stroke(); g.fill(); } g.restore(); };
/** grass spray + motion streaks trailing the rolling ball (towards the camera) */
const trail = (E, g, f, x, z, k = 1) => { g.save(); g.lineCap = "round"; for (const [dx, l, w] of [[-0.17, 0.5, 10], [-0.06, 0.8, 14], [0.06, 0.72, 14], [0.17, 0.45, 10]]) { const n = l * (0.75 + 0.25 * Math.sin(f * 1.7 + dx * 40)) * k, [x0, y0] = proj(E, x + dx, 0.02, z + 0.2), [x1, y1] = proj(E, x + dx * 1.15, 0.02, z + 0.2 + n); g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  for (let i = 0; i < 9; i++) { const u = ((f * 1.0 + i * 5) % 13) / 13, sd = i % 2 ? 1 : -1, [px, py] = proj(E, x + sd * (0.15 + u * (0.12 + (i % 3) * 0.06)), 0.04 + Math.sin(u * Math.PI) * (0.12 + (i % 4) * 0.05), z + 0.12 + u * 0.35); g.fillStyle = i % 3 ? "#7ed957" : "#6a4526"; g.strokeStyle = "#17121c"; g.lineWidth = 4; g.beginPath(); g.ellipse(px, py, 11 * (1.2 - u), 7 * (1.2 - u), i, 0, 7); g.stroke(); g.fill(); } g.restore(); };
const speedLines = (g, f, n = 26, col = "rgba(255,255,255,.75)") => { const R = rng(1 + (f >> 1) * 7); g.save(); g.strokeStyle = col; g.lineCap = "round"; for (let i = 0; i < n; i++) { const a = R() * 6.283, r0 = 620 + R() * 260, r1 = r0 + 120 + R() * 300; g.lineWidth = 4 + R() * 8; g.beginPath(); g.moveTo(540 + Math.cos(a) * r0 * 0.8, 860 + Math.sin(a) * r0 * 1.15); g.lineTo(540 + Math.cos(a) * r1 * 0.8, 860 + Math.sin(a) * r1 * 1.15); g.stroke(); } g.restore(); };
const rain = (g, f, a = 0.2) => { const R = rng(99); g.save(); g.strokeStyle = `rgba(255,255,255,${a + 0.2})`; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 80; i++) { const x = R() * 1200 - 40, y = (R() * 2100 + f * (62 + R() * 26)) % 2100 - 100, l = 50 + R() * 40; g.moveTo(x, y); g.lineTo(x - l * 0.16, y + l); } g.stroke(); g.restore(); };

// ---------------- lights ----------------
const NIGHT = { bg: "#1a2a66", sky: "#e8eeff", ground: "#5a7a6a", hemi: 1.05, amb: 0.34, ambCol: "#dfe6ff", sun: { color: "#fffbe6", i: 1.15, dir: [-0.5, 1.6, 0.9], at: [1, 0, 1.5], size: 7 }, tint: "#f6f6ff" };
const FARL = { ...NIGHT, sun: { ...NIGHT.sun, dir: [0.5, 1.6, -0.7], at: [1.5, 0, 4], size: 8 } };
const DAY = { bg: "#c3cbd6", sky: "#f2f5fa", ground: "#8a8a90", hemi: 1.05, amb: 0.34, ambCol: "#eef2fa", sun: { color: "#fff6e6", i: 0.7, dir: [0.6, 1.4, 1], at: [GX, 0.8, 0], size: 7 }, tint: "#f2f4f8" };

const ballZ = (f, id) => id === "cold" || id === "coldCU" ? lerp(2.3, 0.95, Math.min(1, f / 48)) : id === "wide" ? 1.6 : id === "roll" ? lerp(2.1, 1.15, (f - 230) / 70) : id === "sub" ? lerp(1.95, 1.8, (f - 988) / 46) : id === "loop" ? lerp(2.6, 2.3, (f - 1034) / (TOTAL - 1034)) : 1.3;
const coldA = { pos: [2.14, 0.85, 4.85], look: [2.42, 0.72, 0], fov: 50 }, coldB = { pos: [2.16, 0.85, 4.1], look: [2.46, 0.78, 0], fov: 50 };
export const frame = (E, f) => {
  const s = shotAt(f), id = s.id; let cam, light = NIGHT, dof = { cInf: 3.2, focus: 4.2 }, grade = { sat: 1.14 }, flash = 0;
  if (id === "cold") cam = mv(f, s, coldA, coldB);
  else if (id === "coldCU") { cam = mv(f, s, { pos: [HENX - 0.1, 1.5, 2.5], look: [HENX, 1.36, 0], fov: 42 }, { pos: [HENX - 0.08, 1.5, 1.95], look: [HENX, 1.36, 0], fov: 42 }); dof = { cInf: 3, focus: 2.3 }; }
  else if (id === "wide") { cam = mv(f, s, { pos: [1.5, 5.4, 17], look: [0.8, 4.8, 0], fov: 56 }, { pos: [1.2, 3.0, 12.5], look: [0.9, 3.5, 0], fov: 56 }, smooth); dof = { cInf: 0 }; }
  else if (id === "screen") { cam = mv(f, s, { pos: [0, 6.2, 5], look: [0, 10.8, -14.5], fov: 60 }, { pos: [0, 6.6, 3.2], look: [0, 10.8, -14.5], fov: 60 }); dof = { cInf: 0 }; }
  else if (id === "keeper") { cam = mv(f, s, { pos: [-0.1, 1.15, 6.9], look: [-0.2, 0.5, 2.5], fov: 46 }, { pos: [-0.15, 1.0, 6.25], look: [-0.2, 0.45, 2.5], fov: 44 }); dof = { cInf: 3, focus: 2.6 }; }
  else if (id === "roll") { cam = mv(f, s, { pos: [1.9, 0.75, 4.7], look: [1.45, 0.42, 0], fov: 50 }, { pos: [1.78, 0.62, 3.2], look: [1.5, 0.3, 0], fov: 50 }); dof = { cInf: 2, focus: 1.9 }; }
  else if (id === "gate") { cam = mv(f, s, { pos: [GX + 0.2, 1.5, 6.4], look: [GX, 1.95, -2], fov: 50 }, { pos: [GX + 0.05, 1.5, 5.5], look: [GX, 1.9, -2], fov: 50 }, smooth); light = DAY; grade = { sat: 0.85 }; }
  else if (id === "jobs") { cam = mv(f, s, { pos: [GX - 0.5, 1.35, 4.5], look: [GX - 0.25, 1.2, 0], fov: 50 }, { pos: [GX + 0.5, 1.35, 4.3], look: [GX + 0.25, 1.2, 0], fov: 50 }); light = DAY; grade = { sat: 0.85 }; }
  else if (id === "evenyou") { cam = mv(f, s, { pos: [GX, 1.35, 3.6], look: [GX, 1.15, 0.2], fov: 42 }, { pos: [GX, 1.38, 3.0], look: [GX, 1.22, 0.2], fov: 42 }); light = DAY; grade = { sat: 0.9 }; dof = { cInf: 3, focus: 3 }; }
  else if (id === "kick") { cam = mv(f, s, { pos: [2.15, 0.9, 4.9], look: [2.15, 0.82, 0], fov: 50 }, { pos: [2.2, 0.9, 4.5], look: [2.2, 0.84, 0], fov: 50 }); }
  else if (id === "paper") { cam = { pos: [2.1, 0.8, 4.2], look: [2.1, 1.1, 0], fov: 50 }; dof = { cInf: 26, focus: 0.3 }; }
  else if (id === "fans") { cam = mv(f, s, { pos: [0.15, 1.75, 0.3], look: [0.05, 1.72, -3.6], fov: 50 }, { pos: [0.05, 1.75, -0.2], look: [0.05, 1.78, -3.6], fov: 50 }); dof = { cInf: 1.5, focus: 5.5 }; }
  else if (id === "fansCU") { cam = mv(f, s, { pos: [0.1, 1.7, -0.1], look: [0.05, 1.78, -3.2], fov: 48 }, { pos: [0.05, 1.7, -0.5], look: [0.05, 1.78, -3.2], fov: 48 }); dof = { cInf: 2, focus: 3 }; }
  else if (id === "look") { cam = mv(f, s, { pos: [HENX - 0.15, 1.5, 2.9], look: [HENX - 0.05, 1.3, 0], fov: 42 }, { pos: [HENX - 0.15, 1.5, 2.1], look: [HENX - 0.05, 1.38, 0], fov: 42 }, smooth); dof = { cInf: 3, focus: 2.4 }; }
  else if (id === "sprint") { cam = f < 660 ? mv(f, { a: 625, b: 660 }, { pos: [1.9, 1.1, -0.9], look: [1.75, 0.9, 12], fov: 44 }, { pos: [1.85, 1.1, -0.8], look: [1.75, 0.9, 12], fov: 40 }) : mv(f, { a: 660, b: 699 }, { pos: [1.85, 0.95, -0.9], look: [1.75, 0.2, 7], fov: 48 }, { pos: [1.8, 0.95, -0.9], look: [1.75, 0.3, 6], fov: 52 }); light = FARL; dof = { cInf: 1.5, focus: 6 }; }
  else if (id === "rule") { cam = mv(f, s, { pos: [1.7, 1.45, 2.6], look: [1.75, 1.42, 5.2], fov: 44 }, { pos: [1.72, 1.45, 2.95], look: [1.75, 1.42, 5.2], fov: 44 }); light = FARL; dof = { cInf: 3, focus: 2.3 }; }
  else if (id === "touch") { cam = mv(f, s, { pos: [1.75, 1.0, -2.8], look: [1.55, 0.9, 2], fov: 50 }, { pos: [1.75, 1.0, -2.6], look: [1.55, 0.9, 2], fov: 50 }); light = FARL; grade = { sat: 0.8, gain: [1.0, 1.05, 1.16] }; }
  else if (id === "nogoal") { cam = mv(f, s, { pos: [0.44, 1.4, 0.7], look: [0.46, 1.25, 5], fov: 47 }, { pos: [0.44, 1.4, 1.0], look: [0.46, 1.25, 5], fov: 47 }); light = FARL; dof = { cInf: 3, focus: 2.9 }; grade = { sat: 0.8, gain: [1.0, 1.05, 1.16] }; }
  else if (id === "trip") { cam = mv(f, s, { pos: [1.5, 1.2, -1.2], look: [1.5, 0.75, 3.6], fov: 46 }, { pos: [1.5, 1.2, -0.7], look: [1.5, 0.55, 3.6], fov: 46 }); light = FARL; dof = { cInf: 2, focus: 3.6 }; }
  else if (id === "lose") { cam = mv(f, s, { pos: [2.3, 0.95, 4.7], look: [2.3, 0.72, -0.6], fov: 50 }, { pos: [2.32, 0.95, 4.2], look: [2.32, 0.74, -0.6], fov: 50 }); }
  else if (id === "optA") { cam = mv(f, s, { pos: [HENX - 0.1, 1.1, 3.9], look: [HENX - 0.04, 0.95, 0], fov: 46 }, { pos: [HENX - 0.1, 1.1, 3.5], look: [HENX - 0.04, 0.95, 0], fov: 46 }); dof = { cInf: 3, focus: 3.4 }; }
  else if (id === "optB") { cam = mv(f, s, { pos: [1.7, 1.0, 0.8], look: [1.72, 0.98, 4.6], fov: 48 }, { pos: [1.7, 1.0, 1.2], look: [1.72, 0.98, 4.6], fov: 48 }); light = FARL; dof = { cInf: 3, focus: 3.4 }; }
  else if (id === "comment") { cam = mv(f, s, { pos: [2.3, 0.9, 5.0], look: [2.3, 0.84, 0], fov: 52 }, { pos: [2.3, 0.9, 4.7], look: [2.3, 0.84, 0], fov: 52 }); }
  else if (id === "sub") cam = mv(f, s, { pos: [2.2, 0.85, 4.9], look: [2.36, 0.5, 0], fov: 54 }, { pos: [2.2, 0.85, 4.9], look: [2.36, 0.42, 0], fov: 52 });
  else cam = mv(f, s, { pos: [2.16, 0.85, 4.95], look: [2.36, 0.7, 0], fov: 50 }, coldA);
  if (["gate", "touch"].includes(id)) flash = f - s.a < 6 ? 0.5 * (1 - (f - s.a) / 6) : 0;
  if (id === "sprint" || (id === "lose" && f >= 862)) { const j = id === "sprint" ? 0.02 : Math.max(0, 0.03 * (1 - (f - 862) / 14)); cam = { ...cam, pos: [cam.pos[0] + Math.sin(f * 2.1) * j, cam.pos[1] + Math.cos(f * 2.7) * j, cam.pos[2]] }; }
  const kk = kick(f, KICKS); if (kk) { cam = { ...cam, pos: [...cam.pos], look: [...cam.look] }; cam.pos[1] += kk * 0.02; cam.look[1] += kk * 0.02; cam.roll = (cam.roll ?? 0) + kk * 0.015; }
  return { cam, light, dof, grade, flash, shot: id };
};

const drawScreen = (f, state) => W.screen.set(state + (state === "goal" || state === "no" ? (f >> 2) % 2 : 0), (g, w, h) => {
  g.fillStyle = state === "goal" ? "#22336e" : state === "no" ? "#b3241f" : "#10163a"; g.fillRect(0, 0, w, h); g.textAlign = "center"; g.textBaseline = "middle";
  if (state === "no") { g.fillStyle = "#fff"; fit(g, "NO GOAL!", w / 2, h / 2, w - 120, 200); return; }
  g.fillStyle = "#ffd60a"; fit(g, "CUP FINAL", w / 2, 78, 700, 84);
  g.fillStyle = "#e5322d"; rrect(g, 40, 150, 290, 120, 18); g.fill(); g.fillStyle = "#e8742a"; rrect(g, w - 330, 150, 290, 120, 18); g.fill(); g.fillStyle = "#fff"; fit(g, "HENS", 185, 216, 250, 84); fit(g, "FOXES", w - 185, 216, 250, 84);
  g.font = "bold 210px 'Archivo Black'"; g.fillText(state === "goal" ? "0-1" : "0-0", w / 2, 330); g.fillStyle = "#1d2658"; rrect(g, w / 2 - 190, 440, 380, 96, 20); g.fill(); g.fillStyle = "#7fffa0"; g.font = "bold 78px 'Archivo Black'"; g.fillText("90:00", w / 2, 492);
});

export const place = (E, f, st) => {
  const id = st.shot, O = E.overlay, s = shotAt(f), ts = f - s.a, bl = (n) => blinkAt(f, n), noNet = ["fans", "fansCU"].includes(id), day = ["gate", "jobs", "evenyou"].includes(id);
  const hen = (o) => mascot({ who: "hen", x: HENX, z: 0.16, h: 1.95, ...o }), fox = (o) => mascot({ who: "fox", h: 2.05, x: BX, ...o });
  // crowd bob
  for (const [m, y, i, team] of W.tiers) { const hype = ["fans", "fansCU"].includes(id) && team === "hen" ? 1.7 : 1; m.position.y = y + Math.abs(Math.sin(f * 0.19 * (hype > 1 ? 1.35 : 1) + i * 1.3)) * 0.1 * hype; }
  drawScreen(f, id === "lose" && f >= 862 ? "goal" : id === "touch" || id === "nogoal" ? "no" : "nil");
  W.net.forEach((m) => (m.visible = !noNet));
  W.drops.forEach((d) => (d.position.y = -5));
  // ---- ball ----
  let bx = BX, bz = ballZ(f, id), by = BR, show = !day && !["nogoal", "rule", "look", "fansCU"].includes(id);
  if (id === "kick") { const t = f - 449; if (t < 0) { bz = 0.42; bx = 2.02; } else { bx = 2.02 - t * 0.055; by = BR + t * 0.085 - t * t * 0.0011; bz = 0.42 + t * 0.06; } }
  if (id === "touch") { const t = f - 757; if (t < 0) { bz = 1.05; bx = BX + 0.27; } else { const k = Math.min(1, Math.max(0, t - 1) / 9); bx = BX + 0.27 - k * 0.2; bz = lerp(1.05, -0.95, k); by = t < 10 ? BR + k * 0.6 : Math.max(BR, 0.79 - (t - 10) * (t - 10) * 0.01); } }
  if (id === "trip") { bz = 1.2; bx = 1.98; } if (id === "lose") bz = lerp(0.7, -0.95, ease(ts / 24));
  if (id === "sprint") { bz = 1.5; show = f >= 660; } if (id === "optB") bz = 1.9;
  if (id === "wide") bz = 1.6; if (id === "cold" || id === "loop") bx = 1.97;
  W.ball.visible = show; W.ball.position.set(bx, by, bz); W.ball.rotation.set(-f * 0.3, 0.5, 0.35); W.ball.rotation.order = "YXZ";

  if (id === "cold") { hen({ y: Math.abs(Math.sin(f * 0.3)) * 0.07, expr: "shock", pose: (f >> 3) % 2 ? "up" : "up2", shake: f * 0.5 }); }
  if (id === "coldCU") hen({ expr: "shock", pose: "cheeks", shake: f * 0.6, look: f > 70 ? -1 : 0 });
  if (id === "wide") { hen({ expr: "shock", pose: (f >> 2) % 2 ? "up" : "up2" }); person({ outfit: "henP1", seed: 42, expr: "shock", pose: "headGrab", x: -1.5, z: 9.2, h: 1.8 }); person({ outfit: "ref", seed: 43, expr: "neutral", mode: "march", phase: f * 0.06, x: -1.9, z: 5.5, h: 1.8 }); }
  if (["wide", "roll", "kick", "lose"].includes(id)) keeperDown({ x: -0.2, z: 2.5, h: 0.86, yaw: 0, breath: 0.5 + 0.5 * Math.sin(f * 0.17) });
  if (id === "keeper") {
    keeperDown({ x: -0.2, z: 2.5, h: 0.86, yaw: 0, breath: 0.5 + 0.5 * Math.sin(f * 0.17), twitch: f > 190 && f < 214 ? Math.abs(Math.sin(f * 0.7)) : 0 });
    for (let i = 0; i < 3; i++) { const a = f * 0.16 + i * 2.1; const [x, y] = proj(E, 0.28 + Math.cos(a) * 0.26, 0.92 + Math.sin(a) * 0.07, 2.55); O.save(); O.translate(x, y); O.rotate(a); O.fillStyle = "#ffd60a"; O.strokeStyle = "#17121c"; O.lineWidth = 7; O.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 17 : 38, b = k * Math.PI / 5; O.lineTo(Math.cos(b) * r, Math.sin(b) * r); } O.closePath(); O.stroke(); O.fill(); O.restore(); }
  }
  if (id === "roll") hen({ x: 3.05, expr: "nervous", pose: "cheeks", look: -1, blink: bl(3) });
  if (id === "gate") { W.closed.rotation.z = 0.35 * Math.exp(-ts * 0.07) * Math.cos(ts * 0.35); person({ outfit: "stfGuard", seed: 51, expr: "nervous", x: GX - 0.85, z: -0.6, h: 1.8, blink: bl(51), pose: "hang", look: 1 }); person({ outfit: "stfOffice", seed: 52, expr: "pained", pose: "boxOut", held: "carton", x: GX + 0.85, z: -0.5, h: 1.72, blink: bl(52) }); }
  W.closed.position.y = id === "jobs" ? 2.62 : 2.0; if (day && id !== "gate") W.closed.rotation.z = 0.02 * Math.sin(f * 0.1);
  if (id === "jobs") { const L = ["stfCook", "stfGround", "stfOffice", "stfGuard"]; for (let r = 2; r >= 0; r--) for (let i = 0; i < 4; i++) { const k = r * 4 + i; person({ outfit: L[(i + r * 3) % 4], seed: 53 + k, expr: ["pained", "nervous", "dazed", "nervous"][(k * 3) % 4], pose: "boxOut", held: "carton", mode: "stroll", phase: f * 0.035 + k * 0.23, blink: bl(53 + k), x: GX - 1.5 + i * 1.0 + (r % 2) * 0.5, z: 0.9 - r * 0.95 + ts * 0.006, h: 1.75 }); } }
  if (id === "evenyou") { hen({ x: GX, z: 0.3, expr: "pained", pose: "hold", held: "carton", blink: bl(3) }); person({ outfit: "stfGround", seed: 61, expr: "nervous", pose: "boxOut", held: "carton", x: GX - 1.1, z: -0.8, h: 1.75, blink: bl(61) }); person({ outfit: "stfCook", seed: 62, expr: "pained", pose: "boxOut", held: "carton", x: GX + 1.1, z: -0.8, h: 1.75, blink: bl(62) }); }
  if (id === "kick") { const t = f - 449; hen({ x: t < 0 ? lerp(2.95, 2.7, ts / 12) : 2.7, z: 0.25, expr: t < 0 ? "stern" : "shock", pose: t < 0 ? "run" : "up", legs: t >= -2 && t < 16 ? "kick" : "stand", look: -1 }); if (f >= 462) person({ outfit: "ref", seed: 43, expr: "stern", pose: "raise", held: "redcard", flip: true, x: 1.64, z: 0.6, h: 1.8 }); }
  if (id === "fans" || id === "fansCU") {
    const F = [["fanA", -0.9, -3.3, 1.8], ["fanB", 0.95, -3.3, 1.72], ["fanC", -0.32, -3.5, 1.8], ["fanD", 0.36, -3.5, 1.82], ["henP2", -1.95, -3.55, 1.8], ["fanB", 2.05, -3.6, 1.74]];
    F.forEach(([o, x, z, h], i) => person({ outfit: o, seed: 31 + i, expr: i % 2 ? "shock" : "laugh", pose: (Math.floor(f / 7) + i) % 2 ? "wave" : "wave2", x, z, y: Math.abs(Math.sin(f * 0.26 + i * 1.4)) * 0.16 + 0.25, h }));
    if (id === "fansCU") { const y = 0.5 + 0.1 + Math.abs(Math.sin(f * 0.26)) * 0.14; person({ outfit: "fanKid", seed: 39, expr: "shock", pose: "wave2", x: 0.05, z: -3.1, y, h: 1.35 }); }
  }
  if (id === "look") hen({ expr: f < 596 ? "nervous" : "shock", pose: f < 596 ? "shrug" : "cheeks", look: f < 596 ? 1 : -1, shake: f > 596 ? f * 0.5 : 0 });
  if (id === "sprint") { const t = (f - 625) / 74, z = f < 660 ? lerp(12, 8, (f - 625) / 35) : lerp(7, 2.9, (f - 660) / 39); fox({ z, x: BX, expr: "grin", pose: (f >> 2) % 2 ? ["run", "run2"] : ["run2", "run"], legs: "run", phase: f * 0.075, rz: 0.05 * Math.sin(f * 0.47) }); for (const [o, x, zz, sd] of [["foxP2", 0.2, 16, 71], ["henP1", 3.4, 14, 72], ["ref", -0.9, 11, 43]]) person({ outfit: o, seed: sd, expr: "shock", mode: "march", phase: f * 0.06 + sd * 0.3, x, z: zz - ts * 0.03, h: 1.8 }); }
  if (id === "rule") fox({ z: 5.2, expr: f < 720 ? "grin" : "laugh", pose: (f >> 2) % 2 ? ["run", "run2"] : ["run2", "run"], legs: "run", phase: f * 0.075, y: Math.abs(Math.sin(f * 0.47)) * 0.05 });
  if (id === "touch") { const t = f - 757; fox({ x: BX - 0.42, z: lerp(2.2, 1.2, smooth(ts / 15)), expr: t < 0 ? "grin" : "laugh", pose: t < 0 ? ["run", "run2"] : "up", legs: t < -1 ? "run" : t < 13 ? "kick" : "stand", phase: f * 0.075, y: t > 12 ? Math.abs(Math.sin((t - 12) * 0.35)) * 0.15 : 0 }); person({ outfit: "ref", seed: 43, expr: "stern", mode: "march", phase: f * 0.06, x: 0.35, z: 4.4, h: 1.8 }); }
  if (id === "nogoal") { person({ outfit: "ref", seed: 43, expr: "stern", pose: "raise", held: "redcard", shake: ts < 12 ? f * 0.5 : 0, x: 0.0, z: 5, h: 1.8 }); mascot({ who: "fox", expr: "shock", pose: "cheeks", x: 0.98, z: 5.6, h: 2.05, shake: f * 0.5 }); person({ outfit: "foxP1", seed: 41, expr: "pained", pose: "headGrab", x: -1.35, z: 7, h: 1.8 }); }
  if (id === "trip") {
    const t = f - 827, k = lin(t / 8), fall = k * k; fox({ x: BX - 0.2 + fall * 0.75, z: lerp(4.4, 3.6, lin(ts / 14)), expr: t < 0 ? "grin" : "shock", noTail: t > 3, pose: t < 0 ? ["run", "run2"] : ["up", "cheeks"], legs: t < 0 ? "run" : "kick", phase: f * 0.075, rz: -1.45 * fall, y: 0.42 * fall });
      if (f >= 833) E.card({ key: "mudlip", cw: 1000, ch: 130, h: 0.27 * Math.min(1, (f - 831) / 4), x: 1.42, y: -0.03, z: 3.42, shadow: false, draw: (g) => { g.beginPath(); g.moveTo(10, 126); for (let i = 0; i <= 50; i++) { const u = i / 50; g.lineTo(10 + u * 980, 126 - Math.sin(u * Math.PI) ** 0.5 * (62 + 26 * Math.sin(u * 23) + 14 * Math.sin(u * 41))); } g.closePath(); g.fillStyle = "#6a4526"; g.fill(); g.lineWidth = 9; g.strokeStyle = "#241726"; g.stroke(); g.fillStyle = "#8a5e36"; for (const [x, w] of [[250, 60], [480, 90], [740, 60]]) { g.beginPath(); g.ellipse(x, 88, w, 9, 0, 0, 7); g.fill(); } } });
    if (f >= 834) W.drops.slice(0, 16).forEach((d, i) => { const u = f - 834, sd = i % 2 ? 1 : -1, v = 0.02 + (i % 5) * 0.012; d.scale.set(1.5, 0.9, 1); d.position.set(1.45 + sd * (0.55 + v * u), 0.02 + (0.075 + (i % 4) * 0.022) * u - 0.0085 * u * u, 3.75 + (i % 3) * 0.12); });
  }
  if (id === "lose") { hen({ expr: f < 862 ? "shock" : "pained", pose: f < 862 ? "up" : "cheeks", look: -1, shake: f * 0.5 }); }
  if (id === "optA") hen({ expr: "stern", pose: ["run", "run2"], look: -1, legs: ts > 8 && (ts >> 3) % 2 ? "kick" : "stand", z: 0.2, x: HENX + 0.05 });
  if (id === "optB") fox({ z: 4.6, expr: "grin", pose: (f >> 2) % 2 ? ["run", "run2"] : ["run2", "run"], legs: "run", phase: f * 0.075 });
  if (id === "comment") hen({ expr: "nervous", pose: "shrug", look: (f >> 4) % 2 ? 1 : -1 });
  if (id === "sub" || id === "loop") hen({ expr: id === "sub" ? "nervous" : "shock", pose: id === "loop" ? ((f >> 3) % 2 ? "up" : "up2") : "cheeks", look: -1, shake: f * 0.4 });

  // ---------- overlays ----------
  if (!day && id !== "paper") rain(O, f);
  if (["cold", "loop", "roll", "sub", "comment"].includes(id)) trail(E, O, f, bx, bz, id === "roll" ? 0.8 : 1);
  const henTag = (txt = "YOU") => { const [x, y] = proj(E, HENX, 2.12, 0.16); tag(O, txt, Math.min(900, x), Math.max(330, y - 60), f); };
  if (id === "cold") { pill(O, "YOU CAN'T TOUCH IT!", 540, 165, "#e5322d", "#fff", 66, -0.02, 1 + 0.03 * Math.sin(f * 0.35)); henTag(); }
  if (id === "coldCU") pop(O, "MASCOTS = NOT ALLOWED", 540, 260, f - 48, "#e5322d", "#fff", 58, -0.02);
  if (id === "wide") henTag();
  if (id === "keeper") pop(O, "YOUR KEEPER", 540, 330, f - 170, "#b6e02c", "#17121c", 70, -0.03);
  if (id === "roll") pop(O, "NOBODY IN GOAL", 540, 260, f - 262, "#ffd60a", "#17121c", 66, 0.02);
  if (id === "jobs") { const n = Math.min(40, Math.round(40 * ease((f - 357) / 26))); pill(O, `${n} JOBS GONE`, 540, 330, "#e5322d", "#fff", 84, -0.02, f < 383 ? 1 : popS(f - 383 + 4)); }
  if (id === "evenyou") pop(O, "YOU TOO", 540, 330, f - 416, "#ffd60a", "#17121c", 84, 0.03);
  if (id === "kick") { if (f >= 449 && f < 458) { const [x, y] = proj(E, 2.1, 0.42, 0.5); burst(O, x, y, f - 449); } if (f < 465) pop(O, "CLUB SAVED!", 540, 330, f - 451, "#2fae5a", "#fff", 86, 0.02); stamp(O, "CHEAT!", 540, 380, f - 465, "#e5322d", 170, -0.1); }
  if (id === "paper") {
    const t = ts, sc = t < 10 ? lerp(0.2, 1, ease(t / 10)) : 1 + (t - 10) * 0.002; O.fillStyle = "rgba(10,10,30,.45)"; O.fillRect(0, 0, 1080, 1920); O.save(); O.translate(540, 800); O.rotate(t < 10 ? (1 - ease(t / 10)) * 5 - 0.04 : -0.04); O.scale(sc, sc);
    O.fillStyle = "#f6efdc"; O.strokeStyle = "#17121c"; O.lineWidth = 12; O.beginPath(); O.rect(-460, -560, 920, 1120); O.stroke(); O.fill(); O.fillStyle = "#17121c"; O.textAlign = "center"; O.textBaseline = "middle"; fit(O, "THE MORNING KICK", 0, -490, 820, 64); O.fillRect(-420, -444, 840, 8); fit(O, "BANNED", 0, -330, 840, 220); fit(O, "FOR LIFE!", 0, -190, 840, 120);
    O.fillStyle = "#9fb4d6"; O.fillRect(-420, -110, 500, 600); O.save(); O.beginPath(); O.rect(-420, -110, 500, 600); O.clip(); for (let i = 0; i < 6; i++) { O.fillStyle = "rgba(30,40,90,.35)"; O.fillRect(-420, -60 + i * 100, 500, 6); } O.translate(-570, -110); O.drawImage(W.mug ??= (() => { const c = document.createElement("canvas"); c.width = 800; c.height = 1000; drawMascot(c.getContext("2d"), { who: "hen", expr: "pained", pose: "hang" }); return c; })(), 0, 0, 800, 1000); O.restore(); O.strokeStyle = "#17121c"; O.lineWidth = 8; O.strokeRect(-420, -110, 500, 600);
    O.fillStyle = "#8a8478"; for (let i = 0; i < 13; i++) O.fillRect(112, -100 + i * 46, i % 4 === 3 ? 200 : 308, 18); O.restore();
  }
  if (id === "fans" || id === "fansCU") { const b = id === "fansCU"; if (!b) { [["KICK!", 250, 470, 80, -0.14], ["KICK!", 830, 400, 92, 0.1], ["KICK!", 560, 270, 74, -0.04]].forEach(([t, x, y, z, r], i) => pop(O, t, x + Math.sin(f * 0.9 + i) * 5, y, f - 513 - i * 8, "#ffffff", "#e5322d", z, r)); } else pop(O, "KICK IT, CHICKEN!", 540 + Math.sin(f * 1.1) * 5, 330, f - 553, "#ffffff", "#e5322d", 82, -0.04); }
  if (id === "sprint") { speedLines(O, f, f < 660 ? 12 : 30); if (f < 660) { const z = lerp(12, 8, (f - 625) / 35), [x, y] = proj(E, BX, 2.2, z); tag(O, "THEIR MASCOT", x, y - 110, f, "#ffffff", 60); } }
  if (id === "rule") { speedLines(O, f, 18); pop(O, "DOESN'T KNOW THE RULE", 540, 250, f - 704, "#1d1d24", "#ffd60a", 58, -0.02); }
  if (id === "touch" && f >= 757 && f < 766) { const [x, y] = proj(E, BX + 0.27, 0.24, 1.0); burst(O, x, y, f - 757); }
  if (id === "touch") { pop(O, "IF THE FOX TOUCHES IT…", 540, 260, ts, "#1d1d24", "#fff", 58); }
  if (id === "nogoal") stamp(O, "NO GOAL!", 540, 360, ts - 2, "#e5322d", 150, -0.08);
  if (id === "trip") { speedLines(O, f, f < 827 ? 18 : 0); pop(O, "SPLAT!", 560, 420, f - 835, "#6a4526", "#fff", 120, -0.08); }
  if (id === "lose" && f >= 862) stamp(O, "0–1", 380, 360, f - 862, "#22336e", 190, -0.06); if (id === "lose") pop(O, "FOXES WIN", 380, 560, f - 868, "#ee7a26", "#fff", 72, 0.02);
  if (id === "optA") choiceCard(O, "A", "KICK IT", 540, 190, "#e5322d", ts);
  if (id === "optB") choiceCard(O, "B", "TRUST THE FOX", 540, 190, "#ee7a26", ts);
  if (id === "comment" || id === "sub") { const t = id === "sub" ? 60 : 30 + ts; choiceCard(O, "A", "KICK IT", 540, 130, "#e5322d", t, 0.8); choiceCard(O, "B", "TRUST THE FOX", 540, 272, "#ee7a26", t + 9, 0.8); }
  if (id === "loop") { pill(O, "YOU CAN'T TOUCH IT!", 540, 165, "#e5322d", "#fff", 66, -0.02); henTag(); }
  const lastP = PH.phrases.filter((p) => p.start <= f / 30 + 0.03).pop(), stale = lastP && f / 30 > lastP.end && s.a / 30 >= lastP.end - 0.04;
  const cap = stale || !lastP ? null : captionsAt(ONE[PH.phrases.indexOf(lastP)], f / 30), subOn = f >= SUBF && id !== "loop";
  if (cap) drawCaption(O, cap, subOn ? 1440 : 1645);
  if (subOn) subscribeBar(O, f - SUBF, CLICK - SUBF, 1650);
};
