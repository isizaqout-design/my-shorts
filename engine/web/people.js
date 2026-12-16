// People cards: wraps toon.js bodyFront with arm poses and held props (phone, glass, mug).
import { Pen, bodyFront, INK, STYLE, mix, headBlob, BUILD } from "./toon.js";
import { card } from "./engine.js";

export const OUTFITS = {
  pajamas: { jacket: "#4f8fd0", pants: "#3a5d9a", boots: "#f4f1ea", hat: "hair", hair: "#3a2a22" },
  robe: { jacket: "#b05ab0", pants: "#7a3e7a", boots: "#f2c6d6", hat: "hair", hair: "#c9c2b8", dress: "#b05ab0" },
  hoodie: { jacket: "#e2a03a", pants: "#3b3f52", boots: "#2b2b33", hat: "hair", hair: "#1e1a18", skin: "#c99067" },
  meHoodie: { jacket: "#3b4f7a", pants: "#2f3542", boots: "#e9e4d8", hat: "hair", hair: "#3a2a22" },
  neighbor: { jacket: "#5a9a4a", pants: "#6b5a44", boots: "#3a2a22", hat: "cap", cap: "#d94f3d", skin: "#c99067", build: "stout" },
  carrier: { jacket: "#3d6fb0", pants: "#2c3e5c", boots: "#2b2b33", hat: "cap", cap: "#24365a", skin: "#ecd0b6" },
  delivery: { jacket: "#d63a2f", pants: "#2c2c38", boots: "#2b2b33", hat: "cap", cap: "#d63a2f", skin: "#e0b48f" },
  dave: { jacket: "#e9e4d8", pants: "#4a6a9a", boots: "#6b4a30", hat: "hair", hair: "#8a5a2a", skin: "#d9a47a", build: "stout" },
  lady: { jacket: "#b05ab0", pants: "#7a3e7a", boots: "#f2c6d6", hat: "hair", hair: "#e6e0d6", dress: "#b05ab0", skin: "#ecd0b6" },
  ginger: { jacket: "#4f9a5a", pants: "#3e7a4a", boots: "#f4f1ea", hat: "hair", hair: "#d2622a", skin: "#d9a47a", build: "stout" },
  sixc: { jacket: "#7a5ab0", pants: "#3b3f52", boots: "#2b2b33", hat: "hair", hair: "#1e1a18", skin: "#8a5a3c", moustache: "#1e1a18" },
  sixcWife: { jacket: "#e2a03a", pants: "#b07a2a", boots: "#6b4a30", hat: "hair", hair: "#2a1a14", dress: "#e2a03a", skin: "#8a5a3c" },
  sixcKid: { jacket: "#e45b4b", pants: "#3a5d9a", boots: "#f4f1ea", hat: "cap", cap: "#f2c14e", skin: "#8a5a3c" },
  oldMan: { jacket: "#b8b2a6", pants: "#5a4a3a", boots: "#3a2a22", hat: "hair", hair: "#e6e0d6", skin: "#ecd0b6", moustache: "#e6e0d6" },
  redJacket: { jacket: "#c8322e", pants: "#4a5a78", boots: "#f4f1ea", hat: "hair", hair: "#141012", skin: "#7a4a30" },
  guard: { jacket: "#2c3e5c", pants: "#23293a", boots: "#1e1a18", hat: "cap", cap: "#1f2a44", skin: "#ecd0b6", moustache: "#6b4a30", build: "stout" },
  commuterA: { jacket: "#3fa39a", pants: "#2f3542", boots: "#e9e4d8", hat: "hair", hair: "#e0b33a", dress: "#3fa39a", skin: "#f0c8a8" },
  commuterB: { jacket: "#6b6f7a", pants: "#2c2c38", boots: "#2b2b33", hat: "cap", cap: "#e2a03a", skin: "#a8704a" },
  commuterC: { jacket: "#8a5ab0", pants: "#3b3f52", boots: "#e9e4d8", hat: "hair", hair: "#5a3a22", skin: "#d9a47a" },
  commuterD: { jacket: "#e9e4d8", pants: "#5a6a3a", boots: "#6b4a30", hat: "hair", hair: "#2a1a14", dress: "#d9a03a", skin: "#8a5a3c" },
  commuterE: { jacket: "#3b6fb0", pants: "#2c3e5c", boots: "#f4f1ea", hat: "hair", hair: "#c9c2b8", skin: "#ecd0b6", moustache: "#c9c2b8", build: "stout" },
  hallNeighbor: { jacket: "#5ab08a", pants: "#3e7a5a", boots: "#f2c6d6", hat: "hair", hair: "#9a9a9a", dress: "#5ab08a", skin: "#e0b48f" },
  blondeSpecs: { jacket: "#2f9e9a", pants: "#c9a46a", boots: "#7a4a30", hat: "hair", hair: "#f0d27a", skin: "#f6d8c0", glasses: "#3a2418" },
  waiter: { jacket: "#f4f1ea", pants: "#1d1d24", boots: "#1d1d24", hat: "hair", hair: "#2a1a14", skin: "#c99067", moustache: "#2a1a14", apron: "#b8322e", buttons: "#9a948a" },
  diner1: { jacket: "#d9a03a", pants: "#3b3f52", boots: "#2b2b33", hat: "hair", hair: "#5a3a22", dress: "#e9a03a", skin: "#a8704a" },
  diner2: { jacket: "#5a7ab0", pants: "#2c2c38", boots: "#2b2b33", hat: "cap", cap: "#3fa39a", skin: "#ecd0b6" },
  diner3: { jacket: "#b05a7a", pants: "#3b3f52", boots: "#e9e4d8", hat: "hair", hair: "#141012", skin: "#7a4a30", dress: "#b05a7a" },
  robeMan: { jacket: "#7a6ab0", pants: "#5a4a8a", boots: "#e9e4d8", hat: "hair", hair: "#c9c2b8", skin: "#e0b48f", moustache: "#c9c2b8", build: "stout" },
  curlers: { jacket: "#e88aa8", pants: "#b05a7a", boots: "#f4f1ea", hat: "hair", hair: "#8a3a2a", dress: "#e88aa8", skin: "#f0c8a8" },
  kidPj: { jacket: "#f2c14e", pants: "#4a7bd0", boots: "#f4f1ea", hat: "hair", hair: "#2a1a14", skin: "#8a5a3c" },
  wifiMe: { jacket: "#8a2a4a", pants: "#5a6a3a", boots: "#e9e4d8", hat: "hair", hair: "#5a3418", skin: "#b07850", moustache: "#3a2010" },
  watcher: { jacket: "#c9a66a", pants: "#5a4a3a", boots: "#3a2a22", hat: "hair", hair: "#eeeae0", skin: "#ecd0b6", moustache: "#eeeae0", glasses: "#3a2418", build: "stout" },
  masked: { jacket: "#1d1d24", pants: "#24242c", boots: "#111116", hat: "cap", cap: "#1d1d24", skin: "#2a2a30" },
  cop: { jacket: "#22345a", pants: "#1b2640", boots: "#111116", hat: "cap", cap: "#1b2640", skin: "#e0b48f", buttons: "#e8d8a0" },
  cop2: { jacket: "#22345a", pants: "#1b2640", boots: "#111116", hat: "cap", cap: "#1b2640", skin: "#7a4a30", moustache: "#1e1a18", buttons: "#e8d8a0", build: "stout" },
  winA: { jacket: "#e88a3a", pants: "#5a4a8a", boots: "#2b2b33", hat: "hair", hair: "#2a1a14", dress: "#e88a3a", skin: "#a8704a" },
  winB: { jacket: "#4aa0d0", pants: "#2c3e5c", boots: "#2b2b33", hat: "hair", hair: "#d9b04a", skin: "#f0c8a8" },
  danPurple: { jacket: "#6a4ab0", pants: "#e8dcc0", boots: "#f4f1ea", hat: "hair", hair: "#121014", skin: "#c48a5a" },
  miaOrange: { jacket: "#e8643a", pants: "#7a3e2a", boots: "#2b2b33", hat: "hair", hair: "#2a1a14", dress: "#e8643a", skin: "#f0c8a8" },
  tomCap: { jacket: "#4a7bd0", pants: "#2c2c38", boots: "#e9e4d8", hat: "cap", cap: "#f2c14e", skin: "#8a5a3c" },
  zoeGreen: { jacket: "#4fae5a", pants: "#2f4a3a", boots: "#f4f1ea", hat: "hair", hair: "#e0b33a", dress: "#4fae5a", skin: "#ecd0b6", glasses: "#3a2418" },
  party1: { jacket: "#d6334a", pants: "#3b3f52", boots: "#2b2b33", hat: "hair", hair: "#5a3a22", skin: "#e0b48f", moustache: "#5a3a22", build: "stout" },
  party2: { jacket: "#f2c14e", pants: "#5a4a8a", boots: "#e9e4d8", hat: "hair", hair: "#141012", dress: "#f2c14e", skin: "#7a4a30" },
  party3: { jacket: "#3fa3c9", pants: "#2c3e5c", boots: "#2b2b33", hat: "hair", hair: "#c9c2b8", skin: "#f6d8c0" },
  party4: { jacket: "#b05ab0", pants: "#2f3542", boots: "#e9e4d8", hat: "hair", hair: "#d2622a", dress: "#b05ab0", skin: "#f0c8a8" },
  clawMe: { jacket: "#6a3fc0", pants: "#1d1d24", boots: "#f4f1ea", hat: "hair", hair: "#141012", skin: "#f0c8a8" },
  clawLady: { jacket: "#2fae7a", pants: "#2c3e5c", boots: "#2b2b33", hat: "hair", hair: "#2a1a14", dress: "#2fae7a", skin: "#a8704a" },
  clawLadyPale: { jacket: "#2fae7a", pants: "#2c3e5c", boots: "#2b2b33", hat: "hair", hair: "#2a1a14", dress: "#2fae7a", skin: "#d8c4b4" },
  attendant: { jacket: "#e5322d", pants: "#1d1d24", boots: "#1d1d24", hat: "hair", hair: "#141012", skin: "#e0b48f", moustache: "#141012", apron: "#1d1d24", buttons: "#f2c14e", build: "stout" },
  gamerA: { jacket: "#f2c14e", pants: "#2f5a8a", boots: "#f4f1ea", hat: "cap", cap: "#2f7de1", skin: "#c99067", build: "kid" },
  gamerB: { jacket: "#e88aa8", pants: "#3b3f52", boots: "#e9e4d8", hat: "hair", hair: "#d9b04a", dress: "#e88aa8", skin: "#f0c8a8" },
  gamerC: { jacket: "#3a8ad0", pants: "#2c2c38", boots: "#2b2b33", hat: "hair", hair: "#5a3a22", skin: "#7a4a30" },
  scaleMe: { jacket: "#e0a82a", pants: "#2f3a5a", boots: "#f4f1ea", hat: "hair", hair: "#6a3aa0", skin: "#c9a07a" },
  gusRobe: { jacket: "#1f3a6a", pants: "#1f3a6a", dress: "#1f3a6a", boots: "#e9e4d8", hat: "hair", hair: "#2a1e18", skin: "#e0b48f", moustache: "#2a1e18", build: "stout" },
  gusWork: { jacket: "#6f7f8f", pants: "#2c3e5c", boots: "#3a2a22", hat: "hair", hair: "#2a1e18", skin: "#e0b48f", moustache: "#2a1e18", build: "stout", buttons: "#e9e4d8" },
  gusWife: { jacket: "#e07ab0", pants: "#b05a8a", dress: "#e07ab0", boots: "#f4f1ea", hat: "hair", hair: "#c96a2a", skin: "#f0c8a8" },
  gusWifeDay: { jacket: "#3fa39a", pants: "#2f4a5a", dress: "#3fa39a", boots: "#6b4a30", hat: "hair", hair: "#c96a2a", skin: "#f0c8a8" },
  cinemaMe: { jacket: "#e8735a", pants: "#d9c8a8", boots: "#f4f1ea", hat: "hair", hair: "#dfe3e8", skin: "#6a4028" },
  capMan: { jacket: "#2f5a3e", pants: "#2c2c38", boots: "#1d1d24", hat: "cap", cap: "#f6c419", skin: "#e0b48f", moustache: "#4a2e1a" },
  dogMan: { jacket: "#7a7a3a", pants: "#5a4030", boots: "#3a2a22", hat: "cap", cap: "#6b5a44", skin: "#e8bc96", moustache: "#a0522d", build: "stout", buttons: "#3a2a22" },
  thief66: { jacket: "#3a3f52", pants: "#2a2a32", boots: "#141418", hat: "cap", cap: "#1d1d24", skin: "#e8c4a0" },
  guard66: { jacket: "#1f2a44", pants: "#1b2235", boots: "#111116", hat: "cap", cap: "#1f2a44", skin: "#ecd0b6", moustache: "#5a4030", buttons: "#e8c45a", build: "stout" },
  guard66b: { jacket: "#1f2a44", pants: "#1b2235", boots: "#111116", hat: "cap", cap: "#1f2a44", skin: "#a8704a", buttons: "#e8c45a" },
  official: { jacket: "#2c3550", pants: "#2c3550", boots: "#141418", hat: "hair", hair: "#b8b2a6", skin: "#f0c8a8", moustache: "#b8b2a6", glasses: "#2a2230", buttons: "#e9e4d8", build: "stout" },
  suspect: { jacket: "#8a7a5a", pants: "#4a4238", boots: "#2a2018", hat: "cap", cap: "#4a4238", skin: "#e0b48f" },
  visitorA: { jacket: "#b8564a", pants: "#3b3f52", boots: "#2b2b33", hat: "hair", hair: "#e0b33a", dress: "#b8564a", skin: "#f0c8a8" },
  visitorB: { jacket: "#4a8a7a", pants: "#3b3f52", boots: "#2b2b33", hat: "cap", cap: "#5a4a3a", skin: "#8a5a3c" },
  guestA: { jacket: "#24283a", pants: "#24283a", boots: "#141418", hat: "hair", hair: "#3a2a22", skin: "#f0c8a8", buttons: "#e9e4d8" },
  guestB: { jacket: "#e8e4da", pants: "#24283a", boots: "#141418", hat: "hair", hair: "#141012", skin: "#7a4a30", moustache: "#141012" },
  guestC: { jacket: "#c94a6a", pants: "#24283a", boots: "#141418", hat: "hair", hair: "#8a3a2a", dress: "#c94a6a", skin: "#f6d8c0" },
  guestD: { jacket: "#24283a", pants: "#24283a", boots: "#141418", hat: "hair", hair: "#c9c2b8", skin: "#e0b48f", moustache: "#c9c2b8", build: "stout" },
  robber: { jacket: "#34405a", pants: "#24242c", boots: "#111116", hat: "cap", cap: "#1d1d24", skin: "#6a6a78" },
  nowMan: { jacket: "#2f9e6a", pants: "#2c2c38", boots: "#e9e4d8", hat: "hair", hair: "#e6e0d6", skin: "#a8704a" },
  cookVest: { jacket: "#6a3e24", pants: "#3a6ab0", boots: "#5a3420", hat: "hair", hair: "#141012", skin: "#6a3e24", noButtons: true },
  diverY: { jacket: "#1d1d24", pants: "#24242c", boots: "#f2c14e", hat: "hair", hair: "#3a2a22", skin: "#e8c4a0", helmet: "#f2c14e", moustache: "#5a4030" },
  diverR: { jacket: "#1d1d24", pants: "#24242c", boots: "#e5322d", hat: "hair", hair: "#141012", skin: "#c99067", helmet: "#e5322d" },
  cookDiver: { jacket: "#1d1d24", pants: "#24242c", boots: "#3fa3c9", hat: "hair", hair: "#141012", skin: "#6a3e24", helmet: "#3fa3c9" },
  crewA: { jacket: "#e8643a", pants: "#e8643a", boots: "#2b2b33", hat: "cap", cap: "#fbf7ee", skin: "#8a5a3c", build: "stout" },
  crewB: { jacket: "#e8643a", pants: "#e8643a", boots: "#2b2b33", hat: "cap", cap: "#f2c14e", skin: "#e0b48f", moustache: "#6b4a30" },
  crewC: { jacket: "#2f5a8a", pants: "#2f5a8a", boots: "#2b2b33", hat: "cap", cap: "#fbf7ee", skin: "#5a3420" },
  boneMe: { jacket: "#ffc81e", pants: "#3f6b4a", boots: "#e5322d", hat: "hair", hair: "#8c1f3a", skin: "#e0a878", curls: "#8c1f3a", freckles: true, beanie: "#ff6a2b", noButtons: true, strings: true },
  boneTee: { jacket: "#fbf7ee", pants: "#3f6b4a", boots: "#e5322d", hat: "hair", hair: "#8c1f3a", skin: "#e0a878", curls: "#8c1f3a", freckles: true, noButtons: true, stripes: "#e5322d" },
  boneSuit: { jacket: "#26222e", pants: "#26222e", boots: "#26222e", hat: "hair", hair: "#8c1f3a", skin: "#f7f2e6", curls: "#8c1f3a", noButtons: true, ribs: "#fffaea", bonePaint: true },
  worker: { jacket: "#e8643a", pants: "#34435e", boots: "#4a3020", hat: "cap", cap: "#f2c14e", skin: "#ecd0b6", build: "stout" },
};

const q = (v, s = 1) => Math.round(v * s) / s;
/** arm poses: each side gets [elbow, hand] in (HH units from tcx, chin). side -1 = screen left. */
const POSES = {
  hang: null,
  phone: { L: [[-0.38, 0.85], [-0.1, 0.62]], R: [[0.38, 0.85], [0.1, 0.62]], hold: [0, 0.6] },
  phoneHigh: { L: [[-0.42, 0.55], [-0.08, 0.2]], R: [[0.42, 0.55], [0.08, 0.2]], hold: [0, 0.17] },
  phoneOut: { L: [[-0.45, 0.95], [-0.5, 1.28]], R: [[0.42, 0.5], [0.62, 0.18]], hold: [0.62, 0.14], holdSide: 1 },
  throat: { L: [[-0.45, 0.95], [-0.5, 1.3]], R: [[0.3, 0.6], [0.02, 0.14]] },
  blanket: { L: [[-0.36, 0.6], [-0.1, 0.12]], R: [[0.36, 0.6], [0.1, 0.12]] },
  shrug: { L: [[-0.62, 0.62], [-0.78, 0.32]], R: [[0.62, 0.62], [0.78, 0.32]] },
  mouth: { L: [[-0.45, 0.95], [-0.5, 1.3]], R: [[0.3, 0.55], [0.03, -0.12]] },
  glass: { L: [[-0.45, 0.95], [-0.5, 1.3]], R: [[0.45, 0.85], [0.35, 0.62]], hold: [0.35, 0.58], holdSide: 1 },
  mugHold: { L: [[-0.4, 0.85], [-0.12, 0.7]], R: [[0.4, 0.85], [0.12, 0.7]], hold: [0, 0.66] },
  point: { L: [[-0.45, 0.95], [-0.5, 1.3]], R: [[0.55, 0.55], [0.5, 0.1]] },
  knock: { L: [[-0.45, 0.95], [-0.5, 1.3]], R: [[0.62, 0.42], [0.9, 0.08]] },
  knock2: { L: [[-0.45, 0.95], [-0.5, 1.3]], R: [[0.6, 0.45], [0.74, 0.16]] },
  boxOut: { L: [[-0.42, 0.9], [-0.2, 0.78]], R: [[0.42, 0.9], [0.2, 0.78]], hold: [0, 0.74] },
  pocket: { L: [[-0.45, 0.95], [-0.5, 1.3]], R: [[0.55, 0.9], [0.38, 1.42]], hold: [0.38, 1.4], holdSide: 1 },
  armOut: { L: [[-0.45, 0.95], [-0.5, 1.3]], R: [[0.62, 0.6], [0.95, 0.42]], hold: [0.98, 0.38], holdSide: 1 },
  carry: { L: [[-0.45, 0.95], [-0.5, 1.3]], R: [[0.62, 0.55], [0.5, 0.5]], hold: [0.5, 0.78], holdSide: 1 },
  wave: { L: [[-0.62, 0.3], [-0.8, -0.38]], R: [[0.62, 0.3], [0.8, -0.38]] },
  wave2: { L: [[-0.55, 0.2], [-0.48, -0.5]], R: [[0.55, 0.2], [0.48, -0.5]] },
  ear: { L: [[-0.45, 0.95], [-0.5, 1.3]], R: [[0.58, 0.42], [0.44, -0.02]], hold: [0.44, -0.04], holdSide: 1 },
  stiff: { L: [[-0.56, 0.62], [-0.6, 1.2]], R: [[0.56, 0.62], [0.6, 1.2]] },
  stiffHold: { L: [[-0.56, 0.62], [-0.6, 1.2]], R: [[0.56, 0.62], [0.6, 1.2]] },
  paperUp: { L: [[-0.56, 0.75], [-0.4, 0.5]], R: [[0.56, 0.75], [0.4, 0.5]], hold: [0, 0.52] },
  self: { L: [[-0.62, 0.62], [-0.16, 0.5]], R: [[0.62, 0.62], [0.16, 0.5]] },
  raise: { L: [[-0.45, 0.95], [-0.5, 1.3]], R: [[0.58, 0.45], [0.62, -0.08]], hold: [0.62, -0.1], holdSide: 1 },
  hi: { L: [[-0.45, 0.95], [-0.5, 1.3]], R: [[0.6, 0.3], [0.72, -0.42]] },
  hi2: { L: [[-0.45, 0.95], [-0.5, 1.3]], R: [[0.62, 0.3], [0.98, -0.3]] },
  binoc: { L: [[-0.42, 0.5], [-0.16, 0.02]], R: [[0.42, 0.5], [0.16, 0.02]], hold: [0, -0.02] },
  grab: { L: [[-0.5, 0.6], [-0.95, 0.5]], R: [[0.5, 0.6], [0.95, 0.4]] },
  umbPhone: { L: [[-0.5, 0.75], [-0.22, 0.36]], R: [[0.6, 0.5], [0.55, 0.02]], hold: [0.55, 0.0], holdSide: 1, hold2: [-0.22, 0.3] },
  headGrab: { L: [[-0.62, 0.3], [-0.42, -0.42]], R: [[0.45, 0.95], [0.5, 1.3]] },
  cheeks: { L: [[-0.55, 0.5], [-0.35, -0.2]], R: [[0.55, 0.5], [0.35, -0.2]] },
};

const drawHeld = (p, kind, x, y, u, glow) => {
  const g = p.g;
  if (kind === "phone") {
    p.poly([[x - 9 * u, y - 16 * u], [x + 9 * u, y - 16 * u], [x + 9 * u, y + 16 * u], [x - 9 * u, y + 16 * u]], "#1d1d24", 2.2 * u);
    if (glow) { g.save(); g.globalAlpha = 0.9; p.poly([[x - 7 * u, y - 13 * u], [x + 7 * u, y - 13 * u], [x + 7 * u, y + 13 * u], [x - 7 * u, y + 13 * u]], "#bfe6ff", 0); g.restore(); }
  } else if (kind === "glass") {
    p.poly([[x - 7 * u, y - 12 * u], [x + 7 * u, y - 12 * u], [x + 6 * u, y + 12 * u], [x - 6 * u, y + 12 * u]], "rgba(210,236,250,0.85)", 1.8 * u);
  } else if (kind === "pizza") {
    p.poly([[x - 44 * u, y - 20 * u], [x + 44 * u, y - 20 * u], [x + 50 * u, y - 4 * u], [x - 50 * u, y - 4 * u]], "#e8cf9a", 2.4 * u);
    p.poly([[x - 50 * u, y - 4 * u], [x + 50 * u, y - 4 * u], [x + 50 * u, y + 8 * u], [x - 50 * u, y + 8 * u]], "#c9a66a", 2.4 * u);
    p.ell(x, y - 12 * u, 16 * u, 5 * u, "#d63a2f", 1.4 * u);
    for (const dx of [-38, 38]) p.ell(x + dx * u, y + 6 * u, 9 * u, 7 * u, "#ecd0b6", 2 * u);
  } else if (kind === "key") {
    // ring held in the fist, shaft up, tag "6C" hanging to the side
    p.poly([[x - 34 * u, y - 4 * u], [x - 8 * u, y - 4 * u], [x - 8 * u, y + 16 * u], [x - 34 * u, y + 16 * u], [x - 42 * u, y + 6 * u]], "#f4efe0", 1.6 * u);
    g.save(); g.fillStyle = "#c0302a"; g.font = `bold ${13 * u}px 'Archivo Black'`; g.textAlign = "center"; g.textBaseline = "middle"; const [tx, ty] = p.P ? p.P(x - 21 * u, y + 6 * u) : [x - 21 * u, y + 6 * u]; g.fillText("6C", tx, ty); g.restore();
    p.poly([[x - 2.5 * u, y - 34 * u], [x + 2.5 * u, y - 34 * u], [x + 2.5 * u, y - 6 * u], [x - 2.5 * u, y - 6 * u]], "#e0b33a", 1.6 * u);
    p.poly([[x + 2.5 * u, y - 30 * u], [x + 8 * u, y - 30 * u], [x + 8 * u, y - 25 * u], [x + 2.5 * u, y - 25 * u]], "#e0b33a", 1.4 * u);
    p.ell(x, y, 8 * u, 8 * u, "#e0b33a", 2 * u); p.ell(x, y, 3 * u, 3 * u, "#5a4a2a", 0);
  } else if (kind === "newkey" || kind === "mykeys") {
    const nk = kind === "newkey", gold = nk ? "#ffd84a" : "#b89a52";
    p.ell(x, y, 9 * u, 9 * u, null, 2.6 * u);
    p.poly([[x - 3 * u, y - 40 * u], [x + 3 * u, y - 40 * u], [x + 3 * u, y - 8 * u], [x - 3 * u, y - 8 * u]], gold, 1.6 * u);
    p.poly([[x + 3 * u, y - 36 * u], [x + 9 * u, y - 36 * u], [x + 9 * u, y - 30 * u], [x + 3 * u, y - 30 * u]], gold, 1.2 * u);
    p.ell(x, y - 44 * u, 8 * u, 8 * u, gold, 2 * u);
    if (nk) p.poly([[x + 8 * u, y - 4 * u], [x + 34 * u, y - 4 * u], [x + 34 * u, y + 14 * u], [x + 8 * u, y + 14 * u]], "#e5322d", 1.6 * u);
    else { p.poly([[x - 6 * u, y + 2 * u], [x - 3 * u, y + 30 * u], [x + 3 * u, y + 30 * u], [x + 2 * u, y + 2 * u]], "#c6ccd3", 1.4 * u); p.ell(x + 12 * u, y + 12 * u, 8 * u, 6 * u, "#6a3fc0", 1.6 * u); }
  } else if (kind === "sparekey") {
    // big gold key gripped by the bow, red tag "SPARE" hanging below the fist
    p.poly([[x - 3.5 * u, y - 52 * u], [x + 3.5 * u, y - 52 * u], [x + 3.5 * u, y - 10 * u], [x - 3.5 * u, y - 10 * u]], "#ffd84a", 1.8 * u);
    p.poly([[x + 3.5 * u, y - 46 * u], [x + 11 * u, y - 46 * u], [x + 11 * u, y - 39 * u], [x + 3.5 * u, y - 39 * u]], "#ffd84a", 1.4 * u);
    p.poly([[x + 3.5 * u, y - 34 * u], [x + 9 * u, y - 34 * u], [x + 9 * u, y - 28 * u], [x + 3.5 * u, y - 28 * u]], "#ffd84a", 1.4 * u);
    p.ell(x, y - 4 * u, 10 * u, 10 * u, "#ffd84a", 2 * u);
    p.stroke([[x, y + 4 * u], [x + 6 * u, y + 18 * u]], 1.6 * u);
    p.poly([[x - 12 * u, y + 18 * u], [x + 30 * u, y + 18 * u], [x + 30 * u, y + 40 * u], [x - 12 * u, y + 40 * u]], "#e5322d", 1.8 * u);
    g.save(); g.fillStyle = "#ffffff"; g.font = `bold ${9.5 * u}px 'Archivo Black'`; g.textAlign = "center"; g.textBaseline = "middle"; const [tx, ty] = p.P ? p.P(x + 9 * u, y + 29.5 * u) : [x + 9 * u, y + 29.5 * u]; g.fillText("SPARE", tx, ty); g.restore();
  } else if (kind === "card") {
    p.poly([[x - 14 * u, y - 9 * u], [x + 14 * u, y - 9 * u], [x + 14 * u, y + 9 * u], [x - 14 * u, y + 9 * u]], "#2f7de1", 1.8 * u);
    p.poly([[x - 14 * u, y - 3 * u], [x + 14 * u, y - 3 * u], [x + 14 * u, y + 1 * u], [x - 14 * u, y + 1 * u]], "#ffffff", 0);
  } else if (kind === "redcard") {
    p.poly([[x - 17 * u, y - 46 * u], [x + 17 * u, y - 46 * u], [x + 17 * u, y + 2 * u], [x - 17 * u, y + 2 * u]], "#ff2a1f", 2.6 * u);
  } else if (kind === "pager") {
    p.poly([[x - 16 * u, y - 16 * u], [x + 16 * u, y - 16 * u], [x + 16 * u, y + 16 * u], [x - 16 * u, y + 16 * u]], "#1d1d24", 2.2 * u);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.ell(x + Math.cos(a) * 11 * u, y + Math.sin(a) * 11 * u, 2.6 * u, 2.6 * u, glow ? "#ff3b30" : "#6a2a2a", 0); }
    p.poly([[x - 6 * u, y - 4 * u], [x + 6 * u, y - 4 * u], [x + 6 * u, y + 4 * u], [x - 6 * u, y + 4 * u]], glow ? "#ff8a80" : "#3a1a1a", 0);
  } else if (kind === "base") {
    p.poly([[x - 30 * u, y - 20 * u], [x + 30 * u, y - 20 * u], [x + 30 * u, y + 20 * u], [x - 30 * u, y + 20 * u]], "#2b2b33", 2.4 * u);
    p.poly([[x - 24 * u, y - 15 * u], [x + 24 * u, y - 15 * u], [x + 24 * u, y - 4 * u], [x - 24 * u, y - 4 * u]], "#7fe08a", 1.2 * u);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) p.ell(x - 18 * u + c * 12 * u, y + 4 * u + r * 9 * u, 3.6 * u, 3 * u, c === 3 && r === 1 ? "#e5322d" : "#e9e4d8", 1 * u);
  } else if (kind === "bill") {
    p.poly([[x - 22 * u, y - 34 * u], [x + 22 * u, y - 34 * u], [x + 22 * u, y + 30 * u], [x - 22 * u, y + 30 * u]], "#fbf7ee", 2 * u);
    for (let i = 0; i < 6; i++) p.poly([[x - 16 * u, y - 24 * u + i * 8 * u], [x + (i % 2 ? 8 : 14) * u, y - 24 * u + i * 8 * u], [x + (i % 2 ? 8 : 14) * u, y - 22 * u + i * 8 * u], [x - 16 * u, y - 22 * u + i * 8 * u]], "#8a8478", 0);
    p.poly([[x - 16 * u, y + 20 * u], [x + 16 * u, y + 20 * u], [x + 16 * u, y + 24 * u], [x - 16 * u, y + 24 * u]], "#e5322d", 0);
  } else if (kind === "binoc") {
    for (const sd of [-1, 1]) { p.ell(x + sd * 15 * u, y, 13 * u, 13 * u, "#2b2b33", 2.4 * u); p.ell(x + sd * 15 * u, y, 8 * u, 8 * u, "#6a8ab0", 1.2 * u); }
    p.poly([[x - 4 * u, y - 5 * u], [x + 4 * u, y - 5 * u], [x + 4 * u, y + 5 * u], [x - 4 * u, y + 5 * u]], "#2b2b33", 1.2 * u);
  } else if (kind === "crowbar") {
    p.poly([[x - 3 * u, y + 30 * u], [x + 3 * u, y + 30 * u], [x + 9 * u, y - 70 * u], [x + 3 * u, y - 70 * u]], "#c0c6cf", 2 * u);
    p.poly([[x + 3 * u, y - 70 * u], [x + 9 * u, y - 70 * u], [x - 6 * u, y - 86 * u], [x - 10 * u, y - 80 * u]], "#c0c6cf", 2 * u);
  } else if (kind === "cake") {
    p.poly([[x - 38 * u, y - 30 * u], [x + 38 * u, y - 30 * u], [x + 38 * u, y + 10 * u], [x - 38 * u, y + 10 * u]], "#f6b8c8", 2.4 * u);
    p.poly([[x - 5 * u, y - 30 * u], [x + 5 * u, y - 30 * u], [x + 5 * u, y + 10 * u], [x - 5 * u, y + 10 * u]], "#d6334a", 0);
    p.ell(x - 10 * u, y - 36 * u, 10 * u, 7 * u, "#d6334a", 1.6 * u); p.ell(x + 10 * u, y - 36 * u, 10 * u, 7 * u, "#d6334a", 1.6 * u);
  } else if (kind === "popcorn") {
    for (let i = 0; i < 5; i++) p.ell(x - 20 * u + i * 10 * u, y - 24 * u - (i % 2) * 6 * u, 9 * u, 8 * u, "#fff3c4", 1.4 * u);
    p.poly([[x - 26 * u, y - 20 * u], [x + 26 * u, y - 20 * u], [x + 20 * u, y + 22 * u], [x - 20 * u, y + 22 * u]], "#e5322d", 2.2 * u);
    for (const dx of [-12, 0, 12]) p.poly([[x + dx * u - 3 * u, y - 20 * u], [x + dx * u + 3 * u, y - 20 * u], [x + dx * u * 0.8 + 3 * u, y + 22 * u], [x + dx * u * 0.8 - 3 * u, y + 22 * u]], "#ffffff", 0);
  } else if (kind === "keyboard") {
    g.save(); g.strokeStyle = "#1d1d24"; g.lineWidth = 4 * u; g.lineCap = "round"; g.beginPath();
    const [a0, b0] = p.P ? p.P(x - 52 * u, y) : [x - 52 * u, y], [a1, b1] = p.P ? p.P(x - 150 * u, y + 40 * u) : [x - 150 * u, y + 40 * u], [a2, b2] = p.P ? p.P(x - 230 * u, y - 20 * u) : [x - 230 * u, y - 20 * u];
    g.moveTo(a0, b0); g.quadraticCurveTo(a1, b1 + 60 * u, a2, b2); g.stroke(); g.restore();
    p.poly([[x - 56 * u, y - 14 * u], [x + 56 * u, y - 14 * u], [x + 60 * u, y + 14 * u], [x - 60 * u, y + 14 * u]], "#3a3d48", 2.4 * u);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) p.poly([[x - 50 * u + c * 11.2 * u, y - 10 * u + r * 7.5 * u], [x - 42 * u + c * 11.2 * u, y - 10 * u + r * 7.5 * u], [x - 42 * u + c * 11.2 * u, y - 5 * u + r * 7.5 * u], [x - 50 * u + c * 11.2 * u, y - 5 * u + r * 7.5 * u]], "#e9e4d8", 0);
  } else if (kind === "keyring") {
    p.ell(x, y, 16 * u, 16 * u, null, 3 * u);
    const sw = (p.keySwing ?? 0);
    for (let i = 0; i < 6; i++) { const a = 0.9 + i * 0.32 + sw * 0.4; const kx = x + Math.cos(a) * 16 * u, ky = y + Math.sin(a) * 16 * u, ex = x + Math.cos(a) * 46 * u, ey = y + Math.sin(a) * 46 * u;
      g.save(); g.strokeStyle = ["#e0b33a", "#c0c6cf", "#e0b33a", "#c0c6cf", "#d98a3a", "#c0c6cf"][i]; g.lineWidth = 7 * u; g.lineCap = "round"; g.beginPath(); const [A, B] = p.P ? p.P(kx, ky) : [kx, ky], [C, D] = p.P ? p.P(ex, ey) : [ex, ey]; g.moveTo(A, B); g.lineTo(C, D); g.stroke(); g.restore();
      p.ell(kx, ky, 6 * u, 6 * u, ["#e0b33a", "#c0c6cf", "#e0b33a", "#c0c6cf", "#d98a3a", "#c0c6cf"][i], 1.6 * u); }
  } else if (kind === "scale") {
    p.poly([[x - 50 * u, y - 50 * u], [x + 50 * u, y - 50 * u], [x + 50 * u, y + 50 * u], [x - 50 * u, y + 50 * u]], "#a9b6c2", 3.4 * u);
    p.poly([[x - 22 * u, y - 40 * u], [x + 22 * u, y - 40 * u], [x + 22 * u, y - 22 * u], [x - 22 * u, y - 22 * u]], "#06141c", 1.4 * u);
    g.save(); g.fillStyle = "#bff0ff"; g.font = `bold ${13 * u}px 'DejaVu Sans Mono'`; g.textAlign = "center"; g.textBaseline = "middle"; const [tx, ty] = p.P ? p.P(x, y - 31 * u) : [x, y - 31 * u]; g.fillText("0.0", tx, ty); g.restore();
    for (const sd of [-1, 1]) p.poly([[x + sd * 30 * u - 13 * u, y - 6 * u], [x + sd * 30 * u + 13 * u, y - 6 * u], [x + sd * 30 * u + 13 * u, y + 36 * u], [x + sd * 30 * u - 13 * u, y + 36 * u]], "#eef2f5", 1.6 * u);
  } else if (kind === "cup") {
    const U = u * 2.1; y += 46 * u;
    p.poly([[x - 16 * U, y + 6 * U], [x + 16 * U, y + 6 * U], [x + 14 * U, y + 20 * U], [x - 14 * U, y + 20 * U]], "#2a4aa0", 2 * U);
    p.poly([[x - 5 * U, y + 6 * U], [x + 5 * U, y + 6 * U], [x + 3 * U, y - 14 * U], [x - 3 * U, y - 14 * U]], "#e8b830", 1.8 * U);
    for (const sd of [-1, 1]) p.poly([[x, y - 12 * U], [x + sd * 16 * U, y - 30 * U], [x + sd * 12 * U, y - 16 * U]], "#f2c84a", 1.6 * U);
    p.poly([[x - 13 * U, y - 40 * U], [x + 13 * U, y - 40 * U], [x + 6 * U, y - 26 * U], [x - 6 * U, y - 26 * U]], "#ffd84a", 1.8 * U);
    p.ell(x, y - 18 * U, 5 * U, 7 * U, "#e8b830", 1.4 * U);
  } else if (kind === "note") {
    p.poly([[x - 26 * u, y - 34 * u], [x + 26 * u, y - 34 * u], [x + 26 * u, y + 30 * u], [x - 26 * u, y + 30 * u]], "#fbf7ee", 2 * u);
    const cs = ["#e5322d", "#2b2b33", "#2f7de1", "#2b2b33", "#e0a82a"];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) p.poly([[x - 20 * u + c * 10 * u, y - 26 * u + r * 13 * u], [x - 12 * u + c * 10 * u, y - 26 * u + r * 13 * u], [x - 12 * u + c * 10 * u, y - 17 * u + r * 13 * u], [x - 20 * u + c * 10 * u, y - 17 * u + r * 13 * u]], cs[(r * 4 + c) % 5], 0);
  } else if (kind === "case") {
    p.poly([[x - 34 * u, y - 22 * u], [x + 34 * u, y - 22 * u], [x + 34 * u, y + 22 * u], [x - 34 * u, y + 22 * u]], "#6b4a30", 2.4 * u);
    p.poly([[x - 34 * u, y - 22 * u], [x + 34 * u, y - 22 * u], [x + 30 * u, y - 44 * u], [x - 30 * u, y - 44 * u]], "#3a2618", 2.2 * u);
    p.poly([[x - 30 * u, y - 18 * u], [x + 30 * u, y - 18 * u], [x + 30 * u, y + 18 * u], [x - 30 * u, y + 18 * u]], "#1a120c", 0);
  } else if (kind === "umbrella") {
    const ux = x; x = x - 34 * u;
    p.stroke([[ux, y + 30 * u], [x, y - 150 * u]], 3 * u);
    p.arc(ux + 8 * u, y + 30 * u, 8 * u, 8 * u, 0, 180, 3 * u);
    const top = y - 150 * u, R = 88 * u, pts = [];
    for (let i = 0; i <= 20; i++) { const a = Math.PI + (i / 20) * Math.PI; pts.push([x + Math.cos(a) * R, top + 40 * u + Math.sin(a) * 70 * u]); }
    for (let i = 4; i >= 0; i--) { const x0 = x - R + (i / 4) * 2 * R; pts.push([x0 + 0.5 * R / 2, top + 48 * u]); pts.push([x0, top + 40 * u]); }
    p.poly(pts.slice(0, 21).concat([[x + R, top + 40 * u], [x + R / 2, top + 52 * u], [x, top + 40 * u], [x - R / 2, top + 52 * u], [x - R, top + 40 * u]]), "#f2c14e", 3 * u);
    for (const k of [-0.5, 0.5]) p.stroke([[x, top - 30 * u], [x + k * R * 1.0, top + 50 * u]], 2 * u);
    p.ell(x, top - 32 * u, 5 * u, 5 * u, "#2b2b33", 1.4 * u);
  } else if (kind === "clippers") {
    p.poly([[x - 9 * u, y - 30 * u], [x + 9 * u, y - 30 * u], [x + 11 * u, y + 14 * u], [x - 11 * u, y + 14 * u]], "#2b2b33", 2.2 * u);
    p.poly([[x - 11 * u, y - 38 * u], [x + 11 * u, y - 38 * u], [x + 9 * u, y - 30 * u], [x - 9 * u, y - 30 * u]], "#c0c6cf", 1.6 * u);
    p.poly([[x - 4 * u, y - 18 * u], [x + 4 * u, y - 18 * u], [x + 4 * u, y - 8 * u], [x - 4 * u, y - 8 * u]], "#e5322d", 0);
  } else if (kind === "cheat") {
    // small creased paper held up by a corner: scribbled formula lines in pencil, red circle
    x += 40 * u; y -= 14 * u; const R = (a, b) => [x + a * u, y + b * u];
    p.poly([R(-30, -78), R(34, -74), R(30, 6), R(-34, 2)], "#fbf7ee", 2.4 * u);
    p.stroke([R(-28, -36), R(32, -33)], 1 * u, "#d8d2c4");
    g.save(); g.fillStyle = "#2a3266"; g.textAlign = "center"; g.textBaseline = "middle";
    [["a²+b²=c²", -62, 11], ["x=−b±√…", -46, 10], ["A=πr²", -31, 11], ["Q10: 2, 3", -14, 11]].forEach(([tx, dy, fs], i) => { g.font = `bold ${fs * u}px 'Comic Relief'`; g.fillStyle = i === 3 ? "#c0302a" : "#2a3266"; const [X, Y] = p.P ? p.P(x, y + dy * u) : [x, y + dy * u]; g.fillText(tx, X, Y); });
    g.restore();
  } else if (kind === "carton") {
    y += 30 * u; const R = (a, b) => [x + a * 0.62 * u, y + b * 0.62 * u];
    p.poly([R(-62, -40), R(62, -40), R(58, 46), R(-58, 46)], "#c9925a", 3 * u);
    p.poly([R(-62, -40), R(-30, -64), R(-8, -40)], "#b07a44", 2.4 * u);
    p.poly([R(62, -40), R(34, -62), R(10, -40)], "#b07a44", 2.4 * u);
    p.ell(x - 16 * u, y - 32 * u, 7 * u, 6 * u, "#e5322d", 1.4 * u); // red apple poking out
    p.poly([R(4, -58), R(20, -58), R(20, -40), R(4, -40)], "#2f7de1", 1.6 * u); // book
    p.stroke([R(-20, 6), R(20, 6)], 2 * u, "#8a5a2a");
  } else if (kind === "duffel" || kind === "duffelOpen") {
    // bulging money bag hugged under one arm, a banknote corner sticking out of the zip
    const R = (a, b) => [x + a * u, y + b * u];
    if (kind === "duffelOpen") for (const [a, b] of [[-14, 0], [8, -6]]) { p.poly([R(a - 8, -28 + b), R(a + 14, -34 + b), R(a + 18, -8), R(a - 4, -6)], "#7fce8a", 1.8 * u); p.ell(x + (a + 5) * u, y + (b - 20) * u, 4 * u, 4 * u, "#3f8f52", 0); }
    if (kind === "duffelOpen") { // a green cap stuffed in beside the cash (he is the green cap's partner)
      const c = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI; c.push([x + 27 * u + Math.cos(a) * 17 * u, y - 9 * u + Math.sin(a) * 17 * u]); }
      p.poly(c, "#22b04a", 2.2 * u); p.poly([R(24, -13), R(50, -16), R(52, -10), R(24, -7)], "#1a1420", 1.4 * u);
    }
    p.ell(x, y + 10 * u, 44 * u, 26 * u, "#3a4a6a", 3 * u);
    p.stroke([R(-30, -8), R(30, -8)], 2 * u, "#c0c6cf");
    p.arc(x, y - 6 * u, 18 * u, 16 * u, 180, 360, 3 * u);
    p.ell(x, y - 22 * u, 6 * u, 6 * u, INK, 0);
  } else if (kind === "toolbox") {
    const R = (a, b) => [x + a * u, y + b * u];
    p.arc(x, y + 4 * u, 14 * u, 10 * u, 180, 360, 3.4 * u);
    p.poly([R(-34, 6), R(34, 6), R(34, 36), R(-34, 36)], "#e5322d", 2.8 * u); p.stroke([R(-34, 17), R(34, 17)], 2 * u);
    p.poly([R(-6, 12), R(6, 12), R(6, 22), R(-6, 22)], "#f2c14e", 1.6 * u);
  } else if (kind === "torch") {
    p.poly([[x - 7 * u, y - 4 * u], [x + 7 * u, y - 4 * u], [x + 7 * u, y + 30 * u], [x - 7 * u, y + 30 * u]], "#f2c14e", 2 * u);
    p.poly([[x - 11 * u, y - 16 * u], [x + 11 * u, y - 16 * u], [x + 7 * u, y - 4 * u], [x - 7 * u, y - 4 * u]], "#2b2b33", 2 * u);
    p.ell(x, y - 16 * u, 10 * u, 4 * u, glow ? "#fffbe0" : "#cfd6dc", 1.4 * u);
  } else if (kind === "score31" || kind === "score94") { const S9 = kind === "score94";
    const R = (a, b) => [x + a * u, y + b * u];
    p.poly([R(-42, -38), R(42, -38), R(42, 44), R(-42, 44)], "#ffffff", 3.4 * u);
    g.save(); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = S9 ? "#17a34a" : "#e5263a"; g.font = `bold ${45 * u}px 'Archivo Black'`; g.fillText(S9 ? "94" : "31", x, y - 1 * u); g.font = `bold ${15 * u}px 'Archivo Black'`; g.fillStyle = "#3a3550"; g.fillText("OUT OF 100", x, y + 33 * u, 74 * u); g.restore();
    for (const sd of [-1, 1]) p.ell(x + sd * 43 * u, y + 6 * u, 9 * u, 8 * u, S9 ? "#f0c8a8" : "#e0a878", 2.4 * u);
  } else if (kind === "pointer") {
    p.poly([[x - 3 * u, y + 30 * u], [x + 3 * u, y + 30 * u], [x + 2 * u, y - 100 * u], [x - 2 * u, y - 100 * u]], "#c9925a", 2 * u); p.ell(x, y - 102 * u, 5 * u, 5 * u, "#e5263a", 2 * u);
  } else if (kind === "clip") {
    const R = (a, b) => [x + a * u, y + b * u];
    p.poly([R(-30, -36), R(30, -36), R(30, 38), R(-30, 38)], "#a8623a", 3 * u); p.poly([R(-24, -28), R(24, -28), R(24, 32), R(-24, 32)], "#ffffff", 1.6 * u); p.poly([R(-10, -42), R(10, -42), R(10, -30), R(-10, -30)], "#c0c6cf", 2 * u);
    for (let i = 0; i < 4; i++) p.stroke([R(-17, -16 + i * 12), R(15, -16 + i * 12)], 2.4 * u, "#8a93a8");
  } else if (kind === "mug") {
    p.poly([[x - 9 * u, y - 10 * u], [x + 9 * u, y - 10 * u], [x + 9 * u, y + 11 * u], [x - 9 * u, y + 11 * u]], "#e45b4b", 2 * u);
    p.ell(x + 12 * u, y, 5 * u, 6 * u, null, 2 * u);
  }
};

/** draw a person onto a 2D context (design space 600 x 1000, soles at 975) */
export const drawPerson = (g, o, s) => {
  const p = new Pen(g);
  const pose = POSES[s.pose ?? "hang"];
  const out = {};
  const opts = { mode: s.mode ?? "stand", expr: s.expr ?? "neutral", blink: s.blink ?? 0, look: s.look ?? 0, tilt: s.tilt ?? 0, headTilt: s.headTilt ?? 0,
    phase: s.phase ?? 0, seed: s.seed ?? 3, facing: s.facing ?? 0, light: s.light, lift: s.lift ?? 60, noLegs: !!s.noStub };
  if (pose) opts.armFn = ({ sh, tcx, HH, u, chin }) => {
    const shake = s.shake ? [Math.sin(s.shake * 7.1) * 3 * u, Math.cos(s.shake * 9.3) * 3 * u] : [0, 0];
    const pt = ([dx, dy]) => [tcx + dx * HH + shake[0], chin + dy * HH + shake[1]];
    out.u = u; out.rot = p.rot ? [...p.rot] : null; out.body = { tcx, chin, HH }; out.armPts = pose.L ? [[sh(-1), pt(pose.L[0]), pt(pose.L[1])], [sh(1), pt(pose.R[0]), pt(pose.R[1])]] : null;
    if (pose.hold) out.hold = pt(pose.hold);
    if (pose.hold2) out.hold2 = pt(pose.hold2);
    return [[-1, pose.L], [1, pose.R]].map(([side, [e, h]]) => ({ pts: [sh(side), pt(e), pt(h)], front: true }));
  };
  STYLE.eyeGlow = !!s.eyeGlow; STYLE.faceShadow = s.faceShadow ?? 0; STYLE.lastFace = null;
  bodyFront(p, o, opts);
  const F = STYLE.lastFace;
  if (s.hood && F) {
    p.rot = F.rot; const u = F.W / 100, col = o.jacket;
    const outer = [], inner = [];
    for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2; outer.push([F.cx + Math.cos(a) * 66 * u, F.cy - 8 * u + Math.sin(a) * (a > 0 && a < Math.PI ? 64 : 74) * u]); inner.push([F.cx + Math.cos(a) * 44 * u, F.cy + 2 * u + Math.sin(a) * 50 * u]); }
    const g = p.g; g.beginPath();
    [outer, inner.reverse()].forEach((ring) => ring.forEach(([x, y], i) => { const [X, Y] = p.P(x, y); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }));
    g.fillStyle = col; g.fill("evenodd"); g.lineWidth = 4 * u; g.strokeStyle = INK; g.stroke();
    g.save(); g.globalAlpha = 0.35; g.beginPath(); inner.forEach(([x, y], i) => { const [X, Y] = p.P(x, y); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.lineWidth = 9 * u; g.strokeStyle = "#000"; g.stroke(); g.restore();
  }
  if (o.longHair && F) {
    // shoulder-length hair: two locks hanging beside the face (drawn over the shoulders, never over the face)
    p.rot = F.rot; const u = F.W / 100, cx = F.cx, cy = F.cy;
    for (const sd of [-1, 1]) p.poly([[cx + sd * 40 * u, cy - 44 * u], [cx + sd * 60 * u, cy - 20 * u], [cx + sd * 66 * u, cy + 40 * u], [cx + sd * 62 * u, cy + 108 * u], [cx + sd * 36 * u, cy + 104 * u], [cx + sd * 42 * u, cy + 40 * u], [cx + sd * 44 * u, cy - 10 * u]], o.hair, 3.4 * u);
  }
  if (o.stripes && F) { // ringer tee: two chest stripes
    p.rot = F.rot; const u = F.W / 100; for (const d of [76, 90]) p.poly([[F.cx - 31 * u, F.cy + d * u], [F.cx + 31 * u, F.cy + d * u], [F.cx + 32 * u, F.cy + (d + 7) * u], [F.cx - 32 * u, F.cy + (d + 7) * u]], o.stripes, 0);
  }
  if (o.strings && F) { p.rot = F.rot; const u = F.W / 100; for (const sd of [-1, 1]) { p.stroke([[F.cx + sd * 9 * u, F.cy + 58 * u], [F.cx + sd * 11 * u, F.cy + 82 * u]], 5 * u); p.stroke([[F.cx + sd * 9 * u, F.cy + 58 * u], [F.cx + sd * 11 * u, F.cy + 81 * u]], 2.4 * u, "#fffaea"); } }
  if (o.ribs && out.body) { // skeleton costume: white bones painted on the black suit (torso, arms, legs)
    p.rot = null; const { tcx, chin, HH } = out.body, u = out.u, w = o.ribs, S = (a, t) => p.stroke(a, t * u, w);
    S([[tcx, chin + 0.12 * HH], [tcx, chin + 0.98 * HH]], 5);
    for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) { const y = chin + (0.28 + i * 0.145) * HH, ww = [25, 28, 27, 22][i] * u; S([[tcx + sd * 2 * u, y], [tcx + sd * ww * 0.75, y + 1.5 * u], [tcx + sd * ww, y + 7 * u], [tcx + sd * ww * 0.8, y + 11 * u]], 5.2); }
    S([[tcx - 20 * u, chin + 0.93 * HH], [tcx, chin + 1.0 * HH], [tcx + 20 * u, chin + 0.93 * HH]], 6);
    for (const A of out.armPts ?? []) { S([[A[0][0] * 0.75 + A[1][0] * 0.25, A[0][1] * 0.75 + A[1][1] * 0.25], [A[0][0] * 0.15 + A[1][0] * 0.85, A[0][1] * 0.15 + A[1][1] * 0.85]], 3.4); S([[A[1][0] * 0.85 + A[2][0] * 0.15, A[1][1] * 0.85 + A[2][1] * 0.15], [A[1][0] * 0.1 + A[2][0] * 0.9, A[1][1] * 0.1 + A[2][1] * 0.9]], 3.4); }
    for (const sd of [-1, 1]) { const x0 = 300 + sd * 15 * u, x1 = 300 + sd * 21 * u, ym = 800; S([[x0 + sd * 2 * u, 690], [(x0 + x1) / 2 + sd * 1.5 * u, ym - 12]], 3.2); S([[(x0 + x1) / 2 + sd * 2 * u, ym + 12], [x1, 940]], 3.2); }
  }
  if (o.apron && F) {
    p.rot = F.rot; const u = F.W / 100, cx = F.cx, top = F.cy + 118 * u, bot = F.cy + (s.mode === "sit" ? 200 : 290) * u;
    p.poly([[cx - 34 * u, top], [cx + 34 * u, top], [cx + 40 * u, bot], [cx - 40 * u, bot]], o.apron, 3 * u);
    p.poly([[cx - 16 * u, top + 30 * u], [cx + 16 * u, top + 30 * u], [cx + 16 * u, top + 52 * u], [cx - 16 * u, top + 52 * u]], mix(o.apron, "#000000", 0.25), 2 * u);
  }
  if (o.hivis && F) {
    // reflective work-vest stripes: two verticals + one belt stripe over the torso
    p.rot = F.rot; const u = F.W / 100, cx = F.cx, cy = F.cy;
    for (const sd of [-1, 1]) p.poly([[cx + sd * 15 * u, cy + 60 * u], [cx + sd * 24 * u, cy + 62 * u], [cx + sd * 26 * u, cy + 122 * u], [cx + sd * 16 * u, cy + 122 * u]], o.hivis, 1.6 * u);
    p.poly([[cx - 35 * u, cy + 100 * u], [cx + 35 * u, cy + 100 * u], [cx + 36 * u, cy + 111 * u], [cx - 36 * u, cy + 111 * u]], o.hivis, 1.6 * u);
  }
  if (o.headset && F) {
    // headphones: band over the hair, ear cups, optional mic arm (o.mic)
    p.rot = F.rot; const u = F.W / 100, cx = F.cx, cy = F.cy, band = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * (1 + i / 24); band.push([cx + Math.cos(a) * 55 * u, cy - 4 * u + Math.sin(a) * 58 * u]); }
    p.stroke(band, 13 * u); p.stroke(band, 7 * u, o.headset);
    for (const sd of [-1, 1]) p.ell(cx + sd * 53 * u, cy + 3 * u, 9 * u, 15 * u, o.headset, 3.2 * u);
    if (o.mic) { p.stroke([[cx - 53 * u, cy + 14 * u], [cx - 44 * u, cy + 36 * u], [cx - 24 * u, cy + 38 * u]], 4 * u); p.ell(cx - 22 * u, cy + 38 * u, 6 * u, 5 * u, INK, 0); }
  }
  if (o.kerchief && F) {
    p.rot = F.rot; const u = F.W / 100, cx = F.cx, ny = F.cy + 56 * u;
    p.poly([[cx - 24 * u, ny - 5 * u], [cx, ny + 4 * u], [cx + 24 * u, ny - 5 * u], [cx + 20 * u, ny + 9 * u], [cx + 3 * u, ny + 16 * u], [cx + 12 * u, ny + 30 * u], [cx, ny + 24 * u], [cx - 12 * u, ny + 30 * u], [cx - 3 * u, ny + 16 * u], [cx - 20 * u, ny + 9 * u]], o.kerchief, 2.4 * u);
  }
  if (o.toque && F) {
    // tall puffy chef hat sitting on the hair line
    p.rot = F.rot; const u = F.W / 100, cx = F.cx, cy = F.cy, w = "#fffdf6";
    const pf = []; for (let i = 0; i <= 40; i++) { const a = Math.PI + (i / 40) * Math.PI; const r = 1 + 0.07 * Math.abs(Math.sin(a * 3.5)); pf.push([cx + Math.cos(a) * 52 * u * r, cy - 66 * u + Math.sin(a) * 42 * u * r]); }
    p.poly([...pf, [cx + 42 * u, cy - 50 * u], [cx - 42 * u, cy - 50 * u]], w, 3.4 * u);
    for (const k of [-0.5, 0, 0.5]) p.stroke([[cx + k * 46 * u, cy - 54 * u], [cx + k * 56 * u, cy - 80 * u]], 1.8 * u, "#cfc6bb");
    p.poly([[cx - 42 * u, cy - 54 * u], [cx + 42 * u, cy - 54 * u], [cx + 44 * u, cy - 30 * u], [cx, cy - 25 * u], [cx - 44 * u, cy - 30 * u]], w, 3 * u);
  }
  if (o.halfCut && F) {
    // fresh fade on the screen-left half of the head: stubble skin over the hair, ragged edge down the middle
    p.rot = F.rot; const u = F.W / 100, cx = F.cx, cy = F.cy + (o.halfDY ?? 0) * u, g2 = p.g, sk = o.skin ?? "#e0b48f", R = (o.halfR ?? 40) * u;
    const pts = []; for (let i = 0; i <= 20; i++) { const a = Math.PI + 0.12 + (i / 20) * (Math.PI / 2 - 0.12); pts.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R * 1.05]); }
    for (let i = 1; i <= 6; i++) pts.push([cx + (i % 2 ? 6 : 0) * u, cy - R * 1.05 + i * (R * 1.05 - 18 * u) / 6]);
    pts.push([cx - R * 0.6, cy - 16 * u]);
    for (const q of pts) q[1] = Math.min(q[1], F.cy - 21 * u);
    p.poly(pts, mix(sk, "#8a8f98", 0.3), 2.2 * u);
    g2.save(); g2.globalAlpha = 0.45; for (let i = 0; i < 22; i++) { const a = Math.PI * (1.08 + 0.38 * ((i * 37) % 22) / 22), r = R * (0.35 + 0.55 * ((i * 53) % 22) / 22); p.ell(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.4 * u, 1.4 * u, "#3a3a40", 0); } g2.restore();
  }
  if (o.cape && F) {
    // barber cape: neck band + wide striped gown over the body (hands poke out underneath)
    p.rot = F.rot; const u = F.W / 100, cx = F.cx, top = F.cy + 72 * u, bot = F.cy + (s.mode === "sit" ? 215 : 205) * u, g2 = p.g;
    const shape = [[cx - 26 * u, top], [cx + 26 * u, top], [cx + 78 * u, top + 50 * u], [cx + 86 * u, bot - 8 * u], [cx + 50 * u, bot + 6 * u], [cx, bot - 4 * u], [cx - 50 * u, bot + 6 * u], [cx - 86 * u, bot - 8 * u], [cx - 78 * u, top + 50 * u]];
    p.poly(shape, o.cape, 3.4 * u);
    g2.save(); g2.globalAlpha = 0.9; for (let k = -3; k <= 3; k++) p.poly([[cx + k * 26 * u - 4 * u, top + 30 * u], [cx + k * 26 * u + 4 * u, top + 30 * u], [cx + k * 30 * u + 5 * u, bot - 4 * u], [cx + k * 30 * u - 5 * u, bot - 4 * u]], o.capeStripe ?? "#ffffff", 0); g2.restore();
    p.poly([[cx - 30 * u, top - 6 * u], [cx + 30 * u, top - 6 * u], [cx + 30 * u, top + 10 * u], [cx - 30 * u, top + 10 * u]], "#f4f1ea", 2.4 * u);
    if (out.hold && s.held) { const [hx, hy] = out.hold; for (const sd of [-1, 1]) p.ell(hx + sd * 11 * out.u, hy + 12 * out.u, 9 * out.u, 8 * out.u, o.skin ?? "#e0b48f", 2 * out.u); }
  }
  if (o.curls && F) { // big mop of curls round the top of the head
    p.rot = F.rot; const u = F.W / 100, cx = F.cx, cy = F.cy, C = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.98 + (i / 8) * 1.04); C.push([cx + Math.cos(a) * 46 * u, cy - 14 * u + Math.sin(a) * 43 * u, 15 + (i % 2) * 3]); }
    for (const k of [-24, -8, 8, 24]) C.push([cx + k * u, cy - (40 - Math.abs(k) * 0.15) * u, 13]);
    for (const [x, y, r] of C) p.ell(x, y, (r + 1) * u, (r + 1) * u, INK, 3 * u); for (const [x, y, r] of C) p.ell(x, y, r * u, r * u, o.curls, 0);
    for (const [x, y, r] of C.slice(0, 9)) p.arc(x, y, r * 0.5 * u, r * 0.5 * u, 200, 400, 2 * u, mix(o.curls, "#000000", 0.35));
  }
  if (o.beanie && F) {
    p.rot = F.rot; const u = F.W / 100, cx = F.cx, cy = F.cy, b = []; for (let i = 0; i <= 24; i++) { const a = Math.PI + (i / 24) * Math.PI; b.push([cx + Math.cos(a) * 54 * u, cy - 30 * u + Math.sin(a) * 42 * u]); }
    p.poly(b, o.beanie, 4 * u); for (const k of [-0.6, -0.2, 0.2, 0.6]) p.stroke([[cx + k * 50 * u, cy - 32 * u], [cx + k * 35 * u, cy - 62 * u]], 2 * u, "#c9451a");
    p.poly([[cx - 57 * u, cy - 37 * u], [cx - 25 * u, cy - 42 * u], [cx + 25 * u, cy - 42 * u], [cx + 57 * u, cy - 37 * u], [cx + 58 * u, cy - 21 * u], [cx + 25 * u, cy - 26 * u], [cx - 25 * u, cy - 26 * u], [cx - 58 * u, cy - 21 * u]], "#fff3dc", 4 * u); p.ell(cx, cy - 74 * u, 12 * u, 12 * u, "#fff3dc", 4 * u);
  }
  if (o.bun && F) { p.rot = F.rot; const u = F.W / 100; p.ell(F.cx, F.cy - 66 * u, 19 * u, 16 * u, o.bun, 4 * u); p.arc(F.cx, F.cy - 66 * u, 10 * u, 8 * u, 200, 400, 2 * u); p.stroke([[F.cx - 26 * u, F.cy - 76 * u], [F.cx + 26 * u, F.cy - 58 * u]], 5 * u); p.stroke([[F.cx - 25 * u, F.cy - 75.5 * u], [F.cx + 25 * u, F.cy - 58.5 * u]], 2 * u, "#ffcf3a"); }
  if (o.freckles && F) { p.rot = F.rot; const u = F.W / 100; for (const sd of [-1, 1]) for (const [a, b] of [[25, 13], [31, 16], [28, 20]]) p.ell(F.cx + sd * a * u, F.cy + b * u, 1.5 * u, 1.5 * u, "#b0703f", 0); }
  if (o.bonePaint && F) { p.rot = F.rot; const u = F.W / 100; p.poly([[F.cx, F.cy + 7 * u], [F.cx - 5 * u, F.cy + 15 * u], [F.cx + 5 * u, F.cy + 15 * u]], "#26222e", 0); }
  if (o.beard && F) {
    // full beard: a thick crescent along the jaw and chin, open around the mouth (mouth at cy + 20u)
    p.rot = F.rot; const u = F.W / 100, cx = F.cx, cy = F.cy, pts = [];
    for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI; pts.push([cx + Math.cos(a) * 50 * u, cy + 2 * u + Math.sin(a) * 64 * u]); }
    for (let i = 24; i >= 0; i--) { const a = (i / 24) * Math.PI; pts.push([cx + Math.cos(a) * 34 * u, cy + 8 * u + Math.sin(a) * 36 * u]); }
    p.poly(pts, o.beard, 3.2 * u);
    const g2 = p.g; g2.save(); g2.globalAlpha = 0.35; for (let i = 0; i < 18; i++) { const a = 0.25 + (i / 17) * (Math.PI - 0.5), r = 44 + (i % 3) * 4; p.stroke([[cx + Math.cos(a) * r * u, cy + 4 * u + Math.sin(a) * (r + 10) * u], [cx + Math.cos(a) * (r - 6) * u, cy + 4 * u + Math.sin(a) * (r + 2) * u]], 1.6 * u, mix(o.beard, "#000000", 0.4)); } g2.restore();
  }
  if (o.glasses && F) {
    p.rot = F.rot; const u = F.W / 100, fx = F.cx + 7 * u * (s.facing ?? 0), g2 = p.g;
    for (const sd of [-1, 1]) { g2.save(); g2.globalAlpha = 0.22; p.ell(fx + sd * 14 * u, F.cy, 12 * u, 10 * u, "#cfe9ff", 0); g2.restore(); p.ell(fx + sd * 14 * u, F.cy, 12 * u, 10 * u, null, 3.2 * u); }
    p.stroke([[fx - 3 * u, F.cy - 2 * u], [fx + 3 * u, F.cy - 2 * u]], 3 * u);
  }
  if (o.helmet && F) {
    // commercial diving helmet: shell ring around the face, tinted face window, lamp on top, side valve
    p.rot = F.rot; const u = F.W / 100, cx = F.cx, cy = F.cy - 6 * u, g2 = p.g;
    const outer = [], inner = [];
    for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2; outer.push([cx + Math.cos(a) * 76 * u, cy + Math.sin(a) * 84 * u]); inner.push([cx + Math.cos(a) * 46 * u, cy + 10 * u + Math.sin(a) * 52 * u]); }
    g2.save(); g2.globalAlpha = 0.28; p.poly(inner.slice(0, 48), "#9fd8ff", 0); g2.restore();
    g2.beginPath(); [outer, inner.slice().reverse()].forEach((ring) => ring.forEach(([x, y], i) => { const [X, Y] = p.P(x, y); i ? g2.lineTo(X, Y) : g2.moveTo(X, Y); }));
    g2.fillStyle = o.helmet; g2.fill("evenodd"); g2.lineWidth = 4 * u; g2.strokeStyle = INK; g2.stroke();
    p.ell(cx, cy + 10 * u, 46 * u, 52 * u, null, 5 * u);
    g2.save(); g2.globalAlpha = 0.5; p.poly([[cx - 30 * u, cy - 26 * u], [cx - 14 * u, cy - 34 * u], [cx - 22 * u, cy - 6 * u]], "#ffffff", 0); g2.restore();
    p.poly([[cx - 20 * u, cy - 96 * u], [cx + 20 * u, cy - 96 * u], [cx + 16 * u, cy - 80 * u], [cx - 16 * u, cy - 80 * u]], "#2b2b33", 2.4 * u);
    p.ell(cx, cy - 96 * u, 16 * u, 7 * u, s.glow === false ? "#cfd6dc" : "#fffbe0", 2 * u);
    p.ell(cx + 78 * u, cy + 30 * u, 12 * u, 16 * u, "#c0c6cf", 2.4 * u);
    p.poly([[cx - 40 * u, cy + 70 * u], [cx + 40 * u, cy + 70 * u], [cx + 48 * u, cy + 94 * u], [cx - 48 * u, cy + 94 * u]], "#c0c6cf", 2.6 * u);
  }
  if (s.partyHat && F) {
    p.rot = F.rot; const u = F.W / 100, hx = F.cx + 6 * u, hy = F.cy - 44 * u, g2 = p.g;
    p.poly([[hx - 30 * u, hy], [hx + 30 * u, hy], [hx + 8 * u, hy - 92 * u]], s.partyHat, 3.2 * u);
    for (const k of [0.3, 0.62]) p.stroke([[hx - 30 * u * (1 - k) + 8 * u * k * 0.9, hy - 92 * u * k + 2 * u], [hx + 30 * u * (1 - k) + 8 * u * k * 0.9, hy - 92 * u * k - 6 * u]], 7 * u, "#ffffff");
    p.ell(hx + 8 * u, hy - 96 * u, 10 * u, 10 * u, "#ffe14a", 2.4 * u);
    p.ell(hx, hy, 34 * u, 6 * u, null, 0);
  }
  STYLE.eyeGlow = false; STYLE.faceShadow = 0;
  if (s.held2 && out.hold2) { p.rot = out.rot; drawHeld(p, s.held2, out.hold2[0], out.hold2[1], out.u, s.glow); }
  if (s.held && out.hold) { p.rot = out.rot; p.keySwing = Math.sin((s.shake ?? 0) * 5); drawHeld(p, s.held, out.hold[0], out.hold[1], out.u, s.glow); }
};

/** place a person card in the world. s: {id, outfit, x,y,z, h, pose, expr, blink, mode, held, glow, shake, tilt, headTilt, look, flip, tint, lit} */
/** height (metres) from the card's bottom edge to the seat contact (bottom of the torso) for mode "sit" */
export const seatOffset = (o, h = 1.8, seed = 3) => { const B = BUILD[o.build ?? "adult"]; const HH = 2 * headBlob(seed, B.a, 0).b; return ((25 + 0.2 * HH) / 1000) * h; };
/** Standard seat heights (top surface, metres) of the props in props.js */
export const SEAT = { chair: 0.46, bed: 0.58, couch: 0.54, bench: 0.45, floor: 0.0 };
export const person = (s) => {
  const o = typeof s.outfit === "string" ? OUTFITS[s.outfit] : s.outfit;
  if (s.mode === "sit") {
    if (s.seat === undefined) console.warn("person(): mode 'sit' without seat — pass seat: <seat top y in metres> (see SEAT) so the character sits ON the furniture");
    else {
      s = { ...s, y: s.seat - seatOffset(o, s.h ?? 1.8, s.seed ?? 3) + 0.02 };
      if (s.seat - (s.floor ?? 0) > 0.15 && s.legs !== false) {
        // legs hanging from the seat edge to the floor, drawn as their own card just in front of the seat
        const lh = s.seat - (s.floor ?? 0) + 0.02 + (s.legsUp ?? 0), pants = o.pants ?? "#3a3f52", boots = o.boots ?? "#2b2b33";
        card({ key: "legs|" + pants + boots + Math.round(lh * 100), cw: 300, ch: 600, h: lh, x: s.x, y: (s.floor ?? 0), z: s.z + (s.legsZ ?? 0.24), shadow: false, flip: s.flip, tint: s.tint, lit: s.lit, yaw: s.yaw,
          draw: (g) => {
            g.lineJoin = "round"; g.lineCap = "round";
            for (const x of [100, 200]) {
              g.strokeStyle = INK; g.lineWidth = 62; g.beginPath(); g.moveTo(x, 10); g.lineTo(x, 545); g.stroke();
              g.strokeStyle = pants; g.lineWidth = 48; g.beginPath(); g.moveTo(x, 10); g.lineTo(x, 545); g.stroke();
              g.fillStyle = boots; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(x + (x < 150 ? -10 : 10), 560, 42, 24, 0, 0, 7); g.fill(); g.stroke();
            }
          } });
      }
    }
  }
  const k = ["P", s.outfit, s.pose, s.expr, q(s.blink ?? 0, 4), s.mode, s.held, s.held2 ?? "", s.glow ? 1 : 0, s.eyeGlow ? 1 : 0, s.hood ? 1 : 0, q(s.faceShadow ?? 0, 10), q(s.shake ?? 0, 3), q(s.tilt ?? 0, 100), q(s.headTilt ?? 0, 100), q(s.look ?? 0, 10), q(s.phase ?? 0, 20), s.seed, s.partyHat ?? "", s.noStub ? 1 : 0].join("|");
  return card({ key: k, draw: (g) => drawPerson(g, o, s), h: s.h ?? 1.8, x: s.x, y: s.y ?? 0, z: s.z, flip: s.flip, tint: s.tint, lit: s.lit, yaw: s.yaw, rx: s.rx, rz: s.rz, shadow: s.shadow, opacity: s.opacity });
};

/** blink amount at frame f for a seed: quick 4-frame blinks every ~0.6-2.3 s */
export const blinkAt = (f, seed = 1) => {
  seed = Math.abs(Math.round(seed)); // a negative or fractional seed could loop forever
  let t = 7 + (seed * 13) % 23;
  while (t < f) { const ph = f - t; if (ph < 4) return [0.6, 1, 1, 0.5][ph]; t += 18 + ((t * 7 + seed * 31) % 52); }
  return 0;
};
