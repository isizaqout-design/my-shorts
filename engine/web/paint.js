// Painted canvas textures in the flat-with-dark-seams style. Every painter is (g, r, w, h) => void.
import { tex } from "./engine.js";

export const hsl = (h, s, l) => `hsl(${h},${s}%,${l}%)`;
const jitter = (r, base, d = 0.06) => {
  const n = parseInt(base.slice(1), 16), k = 1 + (r() - 0.5) * 2 * d;
  const c = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`;
};
const speckle = (g, r, w, h, n, col, a = 0.06, s = 3) => {
  g.globalAlpha = a; g.fillStyle = col;
  for (let i = 0; i < n; i++) g.fillRect(r() * w, r() * h, 1 + r() * s, 1 + r() * s);
  g.globalAlpha = 1;
};
const brush = (g, r, w, h, cols, n = 120, len = 60) => {
  for (let i = 0; i < n; i++) {
    g.strokeStyle = cols[(r() * cols.length) | 0]; g.globalAlpha = 0.08 + r() * 0.08; g.lineWidth = 2 + r() * 6;
    const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * len, y + (r() - 0.5) * len * 0.3); g.stroke();
  }
  g.globalAlpha = 1;
};

export const planks = (col = "#b9814f", rx = 1, ry = 1) => tex("planks" + col, 512, 512, (g, r, w, h) => {
  g.fillStyle = col; g.fillRect(0, 0, w, h);
  const rows = 8, rh = h / rows;
  for (let i = 0; i < rows; i++) {
    let x = -r() * 200;
    while (x < w) {
      const L = 180 + r() * 220;
      g.fillStyle = jitter(r, col, 0.08); g.fillRect(x, i * rh, L, rh);
      g.strokeStyle = "rgba(60,30,10,.18)"; g.lineWidth = 1.5;
      for (let k = 0; k < 3; k++) { const y = i * rh + 6 + r() * (rh - 12); g.beginPath(); g.moveTo(x + 4, y); g.bezierCurveTo(x + L * 0.3, y + 3, x + L * 0.6, y - 3, x + L - 4, y); g.stroke(); }
      g.fillStyle = "rgba(40,20,8,.75)"; g.fillRect(x + L - 2, i * rh, 3, rh);
      x += L;
    }
    g.fillStyle = "rgba(40,20,8,.8)"; g.fillRect(0, i * rh, w, 3);
  }
}, rx, ry);

export const wallpaper = (col = "#9fb6c9", stripe = "#8fa6ba", rx = 1, ry = 1) => tex("wp" + col + stripe, 512, 512, (g, r, w, h) => {
  g.fillStyle = col; g.fillRect(0, 0, w, h);
  g.fillStyle = stripe; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 22, h);
  g.fillStyle = "rgba(255,255,255,.12)";
  for (let y = 32; y < h; y += 64) for (let x = 43; x < w; x += 64) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  g.globalAlpha=1;
}, rx, ry);

export const plaster = (col = "#e9e1d3", rx = 1, ry = 1) => tex("plaster" + col, 512, 512, (g, r, w, h) => {
  g.fillStyle = col; g.fillRect(0, 0, w, h);
  brush(g, r, w, h, ["#ffffff", "#bfb39f", "#d8cdb8"], 160, 90);
  speckle(g, r, w, h, 900, "#6b5d4a", 0.05);
}, rx, ry);

export const tiles = (a = "#f1efe8", b = "#d9e4e6", n = 8, rx = 1, ry = 1) => tex("tiles" + a + b + n, 512, 512, (g, r, w, h) => {
  const s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = jitter(r, (i + j) % 2 ? a : b, 0.03); g.fillRect(i * s, j * s, s, s); }
  g.strokeStyle = "rgba(70,70,80,.55)"; g.lineWidth = 3;
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
  speckle(g, r, w, h, 400, "#444", 0.05);
}, rx, ry);

export const subway = (col = "#eef1ee", rx = 1, ry = 1) => tex("subway" + col, 512, 512, (g, r, w, h) => {
  g.fillStyle = "#8d948f"; g.fillRect(0, 0, w, h);
  const bw = 128, bh = 64;
  for (let j = 0; j < h / bh; j++) for (let i = -1; i < w / bw + 1; i++) {
    const x = i * bw + (j % 2) * bw / 2;
    g.fillStyle = jitter(r, col, 0.03); g.fillRect(x + 3, j * bh + 3, bw - 6, bh - 6);
    g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(x + 8, j * bh + 7, bw - 30, 5);
  }
}, rx, ry);

export const fabric = (col = "#5d7fc4", pat = "#ffffff", kind = "check", rx = 1, ry = 1) => tex("fab" + col + pat + kind, 512, 512, (g, r, w, h) => {
  g.fillStyle = col; g.fillRect(0, 0, w, h);
  g.fillStyle = pat;
  if (kind === "check") { g.globalAlpha = 0.22; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 24, h); for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 24); }
  else if (kind === "stars") { g.globalAlpha = 0.5; for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * h; star(g, x, y, 10 + r() * 8); } }
  else if (kind === "stripe") { g.globalAlpha = 0.3; for (let x = 0; x < w; x += 48) g.fillRect(x, 0, 14, h); }
  g.globalAlpha = 1; brush(g, r, w, h, ["#ffffff", "#000000"], 80, 60);
}, rx, ry);
const star = (g, x, y, R) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, rr = i % 2 ? R * 0.45 : R; g.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); } g.fill(); };

export const carpet = (col = "#b0473f", rx = 1, ry = 1) => tex("carpet" + col, 512, 512, (g, r, w, h) => {
  g.fillStyle = col; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(255,230,180,.55)"; g.lineWidth = 14; g.strokeRect(30, 30, w - 60, h - 60);
  g.lineWidth = 5; g.strokeRect(60, 60, w - 120, h - 120);
  speckle(g, r, w, h, 3000, "#000", 0.08, 2);
}, rx, ry);

export const wood = (col = "#8a5a35", rx = 1, ry = 1) => tex("wood" + col, 256, 256, (g, r, w, h) => {
  g.fillStyle = col; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(40,20,5,.22)"; g.lineWidth = 2;
  for (let i = 0; i < 14; i++) { const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 6, w * 0.6, y - 6, w, y + (r() - 0.5) * 8); g.stroke(); }
}, rx, ry);

/** poster with original flat art: kind in mountain | planet | wave | game */
export const poster = (kind, seed = 1) => tex("poster" + kind + seed, 256, 360, (g, r, w, h) => {
  const pal = [["#f2c14e", "#f78154", "#4d9078", "#2b2d42"], ["#8ecae6", "#219ebc", "#023047", "#ffb703"], ["#e76f51", "#f4a261", "#2a9d8f", "#264653"]][seed % 3];
  g.fillStyle = pal[0]; g.fillRect(0, 0, w, h);
  if (kind === "mountain") { g.fillStyle = pal[1]; g.beginPath(); g.arc(w * 0.7, h * 0.3, 40, 0, 7); g.fill(); g.fillStyle = pal[2]; g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.4, h * 0.4); g.lineTo(w * 0.7, h * 0.75); g.lineTo(w, h * 0.5); g.lineTo(w, h); g.fill(); }
  if (kind === "planet") { g.fillStyle = pal[3]; g.fillRect(0, 0, w, h); g.fillStyle = pal[1]; g.beginPath(); g.arc(w / 2, h / 2, 70, 0, 7); g.fill(); g.strokeStyle = pal[0]; g.lineWidth = 8; g.beginPath(); g.ellipse(w / 2, h / 2, 115, 28, -0.3, 0, 7); g.stroke(); g.fillStyle = "#fff"; for (let i = 0; i < 30; i++) g.fillRect(r() * w, r() * h, 3, 3); }
  if (kind === "wave") { for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? pal[1] : pal[2]; g.beginPath(); g.moveTo(0, h * (0.35 + i * 0.12)); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * (0.35 + i * 0.12) + Math.sin(x / 25 + i) * 14); g.lineTo(w, h); g.lineTo(0, h); g.fill(); } }
  if (kind === "game") { g.fillStyle = pal[3]; g.fillRect(0, 0, w, h); g.fillStyle = pal[0]; g.font = "bold 46px sans-serif"; g.textAlign = "center"; g.fillText("LEVEL", w / 2, 80); g.fillText("UP", w / 2, 130); g.fillStyle = pal[1]; g.fillRect(70, 170, 116, 116); g.fillStyle = pal[2]; g.fillRect(100, 200, 56, 56); }
  g.strokeStyle = "#1b1b1f"; g.lineWidth = 10; g.strokeRect(0, 0, w, h);
});

/** window view: night city or day city */
export const view = (night) => tex("view" + night, 512, 640, (g, r, w, h) => {
  const sky = g.createLinearGradient(0, 0, 0, h);
  if (night) { sky.addColorStop(0, "#0d1b3e"); sky.addColorStop(1, "#2c3f75"); } else { sky.addColorStop(0, "#5e93d9"); sky.addColorStop(1, "#cfe2f5"); }
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  if (night) { g.fillStyle = "#fff"; for (let i = 0; i < 60; i++) g.fillRect(r() * w, r() * h * 0.5, 2, 2); g.fillStyle = "#f6f1c7"; g.beginPath(); g.arc(w * 0.72, h * 0.18, 42, 0, 7); g.fill(); g.fillStyle = "#0d1b3e"; g.beginPath(); g.arc(w * 0.68, h * 0.16, 38, 0, 7); g.fill(); }
  else { g.fillStyle = "#ffffff"; for (let i = 0; i < 4; i++) { const x = r() * w, y = 40 + r() * 160; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + k * 26, y + (k % 2) * -10, 26, 0, 7); g.fill(); } } }
  let x = 0;
  while (x < w) {
    const bw = 60 + r() * 90, bh = 180 + r() * 260;
    g.fillStyle = night ? jitter(r, "#1c2340", 0.15) : jitter(r, "#a9b7c9", 0.1); g.fillRect(x, h - bh, bw, bh);
    for (let yy = h - bh + 14; yy < h - 10; yy += 26) for (let xx = x + 8; xx < x + bw - 14; xx += 20) {
      g.fillStyle = night ? (r() < 0.25 ? "#ffd46b" : "#2a3358") : (r() < 0.5 ? "#dde8f3" : "#8796ab"); g.fillRect(xx, yy, 10, 14);
    }
    x += bw + 4;
  }
});

export const siding = (col = "#c9d6df", rx = 1, ry = 1) => tex("siding" + col, 512, 512, (g, r, w, h) => {
  const n = 12, bh = h / n;
  for (let i = 0; i < n; i++) { g.fillStyle = jitter(r, col, 0.03); g.fillRect(0, i * bh, w, bh); g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(0, i * bh + bh - 5, w, 5); g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(0, i * bh, w, 3); }
  speckle(g, r, w, h, 300, "#333", 0.05);
}, rx, ry);
export const grass = (col = "#5f9a46", rx = 1, ry = 1) => tex("grass" + col, 512, 512, (g, r, w, h) => {
  g.fillStyle = col; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { g.strokeStyle = jitter(r, col, 0.2); g.lineWidth = 2; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 6 - r() * 8); g.stroke(); }
}, rx, ry);
export const asphalt = (rx = 1, ry = 1) => tex("asphalt", 512, 512, (g, r, w, h) => {
  g.fillStyle = "#4a4d55"; g.fillRect(0, 0, w, h); speckle(g, r, w, h, 5000, "#000", 0.12, 2); speckle(g, r, w, h, 2000, "#fff", 0.06, 2);
}, rx, ry);
export const concrete = (rx = 1, ry = 1) => tex("concrete", 512, 512, (g, r, w, h) => {
  g.fillStyle = "#bdb8ae"; g.fillRect(0, 0, w, h); speckle(g, r, w, h, 2500, "#555", 0.08, 2);
  g.strokeStyle = "rgba(60,60,60,.5)"; g.lineWidth = 4; for (let y = 0; y <= h; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
}, rx, ry);
export const doormat = (word = "HOME") => tex("mat" + word, 512, 256, (g, r, w, h) => {
  g.fillStyle = "#a0673a"; g.fillRect(0, 0, w, h); speckle(g, r, w, h, 4000, "#3a2410", 0.15, 2);
  g.strokeStyle = "#3a2410"; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = "#2a1a0c"; g.font = "bold 110px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word, w / 2, h / 2 + 6);
});
