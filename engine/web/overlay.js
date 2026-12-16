// 2D overlay helpers: easing, camera kicks, word captions, subscribe bar.
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (x) => { const u = clamp01(x); return u * u * u * (u * (u * 6 - 15) + 10); };
export const ease = (x) => 1 - (1 - clamp01(x)) ** 3;
/** 7-frame flip-shake after each kick frame, returns signed amount */
export const kick = (f, kicks) => { for (const k of kicks) { const d = f - k; if (d >= 0 && d < 7) return (d % 2 ? -1 : 1) * (1 - d / 7); } return 0; };

/** caption chunks (<= 3 words) timed by character share inside each phrase */
const chunkCache = new WeakMap();
const chunks = (PH) => {
  if (chunkCache.has(PH)) return chunkCache.get(PH);
  const out = [];
  for (const p of PH.phrases) {
    const words = p.text.replace(/[“”]/g, '"').split(/[ \n]+/).filter(Boolean);
    const groups = []; let cur = [];
    for (const w0 of words) { const brk = w0.endsWith("|"), w = brk ? w0.slice(0, -1) : w0; /* "word|" forces a chunk break */ cur.push(w); if (brk || cur.length === 3 || /[.,!?:;]["]?$/.test(w)) { groups.push(cur); cur = []; } }
    if (cur.length) groups.push(cur);
    const tot = words.join(" ").length, dur = p.end - p.start; let t = p.start;
    for (const g of groups) {
      const len = g.join(" ").length + 1, d = (dur * len) / (tot + groups.length);
      const ws = []; let tw = t; for (const w of g) { const dw = (d * (w.length + 1)) / (len + g.length - 1 || 1); ws.push({ w, a: tw }); tw += dw; }
      out.push({ a: t, b: t + d, words: ws }); t += d;
    }
    out[out.length - 1].b = p.end + 0.25;
  }
  chunkCache.set(PH, out); return out;
};
export const captionsAt = (PH, t) => { const c = chunks(PH).filter((c) => t >= c.a - 0.03 && t < c.b).pop(); /* newest chunk wins, so an old caption never covers the next line */ return c ? { ...c, t } : null; };
export const drawCaption = (g, c, y) => {
  const text = c.words.map((w) => w.w.replace(/"/g, "").toUpperCase());
  const age = c.t - c.a, pop = age < 0.12 ? 0.85 + 0.15 * (age / 0.12) : 1;
  g.save(); g.translate(540, y); g.scale(pop, pop);
  g.font = "86px 'Archivo Black'"; g.textAlign = "left"; g.textBaseline = "middle"; g.lineJoin = "round";
  const sp = g.measureText(" ").width, widths = text.map((w) => g.measureText(w).width);
  let total = widths.reduce((a, b) => a + b, 0) + sp * (text.length - 1), sc = total > 980 ? 980 / total : 1;
  g.scale(sc, sc);
  let x = -total / 2;
  text.forEach((w, i) => {
    const active = c.t >= c.words[i].a && (i === text.length - 1 || c.t < c.words[i + 1].a);
    g.lineWidth = 18; g.strokeStyle = "#000"; g.strokeText(w, x, 0);
    g.fillStyle = active ? "#ffe14a" : "#ffffff"; g.fillText(w, x, 0);
    x += widths[i] + sp;
  });
  g.restore();
};
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
/** white pill: blue thumbs-up, red SUBSCRIBE -> grey SUBSCRIBED (click at tc), bell; t = frames since start */
export const subscribeBar = (g, t, tc, y, cursor = true) => {
  const inK = ease(t / 9), s = 0.6 + 0.4 * inK;
  g.save(); g.globalAlpha = Math.min(1, t / 5); g.translate(540, y); g.scale(s, s);
  g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 24; g.shadowOffsetY = 8;
  g.fillStyle = "#ffffff"; rr(g, -460, -85, 920, 170, 85); g.fill(); g.shadowColor = "transparent";
  // thumbs up
  const liked = t >= tc + 10;
  g.save(); g.translate(-350, 0); const lk = liked ? 1 + 0.25 * Math.sin(Math.min(1, (t - tc - 10) / 8) * Math.PI) : 1; g.scale(lk, lk);
  g.fillStyle = liked ? "#2f7de1" : "#3d8bf0";
  rr(g, -46, -8, 26, 62, 6); g.fill();
  g.beginPath(); g.moveTo(-14, -6); g.lineTo(4, -50); g.quadraticCurveTo(16, -62, 22, -44); g.lineTo(16, -14); g.lineTo(46, -14); g.quadraticCurveTo(60, -12, 56, 4); g.lineTo(46, 46); g.quadraticCurveTo(42, 56, 30, 56); g.lineTo(-14, 56); g.closePath(); g.fill();
  g.restore();
  // button
  const done = t >= tc, press = t >= tc - 2 && t < tc + 3 ? 0.93 : 1;
  g.save(); g.translate(40, 0); g.scale(press, press);
  g.fillStyle = done ? "#d4d6da" : "#e5322d"; rr(g, -210, -56, 420, 112, 56); g.fill();
  g.fillStyle = done ? "#5b5f66" : "#ffffff"; g.font = "64px 'Archivo Black'"; g.textAlign = "center"; g.textBaseline = "middle";
  const label = done ? "SUBSCRIBED" : "SUBSCRIBE!"; const mw = g.measureText(label).width, k = Math.min(1, 370 / mw);
  g.save(); g.scale(k, k); g.fillText(label, 0, 4); g.restore();
  g.restore();
  // bell
  const ring = t >= tc + 6 && t < tc + 26 ? Math.sin((t - tc - 6) * 1.2) * 0.35 * (1 - (t - tc - 6) / 20) : 0;
  g.save(); g.translate(360, -6); g.rotate(ring); g.fillStyle = done ? "#1f2328" : "#6b7078";
  g.beginPath(); g.moveTo(-40, 34); g.quadraticCurveTo(-30, 24, -30, -6); g.quadraticCurveTo(-30, -44, 0, -46); g.quadraticCurveTo(30, -44, 30, -6); g.quadraticCurveTo(30, 24, 40, 34); g.closePath(); g.fill();
  g.beginPath(); g.arc(0, 44, 11, 0, 7); g.fill(); g.beginPath(); g.arc(0, -50, 7, 0, 7); g.fill();
  g.restore();
  // cursor hand
  const cx0 = 520, cy0 = 260, cx1 = 60, cy1 = 30, m = ease((t - (tc - 18)) / 14);
  if (cursor && t >= tc - 18 && t < tc + 16) {
    const x = cx0 + (cx1 - cx0) * m, yy = cy0 + (cy1 - cy0) * m, pr = t >= tc - 2 && t < tc + 3 ? 0.9 : 1;
    g.save(); g.translate(x, yy); g.scale(pr, pr); g.fillStyle = "#ffffff"; g.strokeStyle = "#111"; g.lineWidth = 6;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 70); g.lineTo(16, 56); g.lineTo(28, 84); g.lineTo(40, 78); g.lineTo(28, 52); g.lineTo(48, 50); g.closePath(); g.fill(); g.stroke();
    g.restore();
  }
  g.restore();
};
