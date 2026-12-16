// usage: node render.mjs <story> <outDir> <frames: "a-b" | "1,2,3"> [step]
// renders frames with headless Chrome (SwiftShader WebGL) to <outDir>/f0000.jpg; RESUME=1 skips existing frames
import { chromium } from "playwright-core";
import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const [story, outDir, spec, step = "1"] = process.argv.slice(2);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "web");
const types = { ".js": "text/javascript", ".html": "text/html", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg" };
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "Content-Type": types[path.extname(p)] || "application/octet-stream" }); r.end(d); }); });
await new Promise((ok) => srv.listen(0, ok));
const port = srv.address().port;
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--use-gl=angle", "--disable-gpu-sandbox", "--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") console.log("[page]", m.text().slice(0, 300)); });
page.on("pageerror", (e) => console.log("[pageerror]", e.message));
await page.goto(`http://localhost:${port}/index.html?story=${story}`);
await page.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
const total = await page.evaluate(() => window.TOTAL);
let frames = [];
if (spec.includes("-")) { const [a, b] = spec.split("-").map(Number); for (let f = a; f <= Math.min(b, total - 1); f += Number(step)) frames.push(f); }
else frames = spec.split(",").map(Number);
fs.mkdirSync(outDir, { recursive: true });
const t0 = Date.now(); let n = 0;
for (const f of frames) {
  const file = path.join(outDir, `f${String(f).padStart(4, "0")}.jpg`);
  if (process.env.RESUME && fs.existsSync(file)) continue;
  const url = await page.evaluate((f) => { window.renderFrame(f); return window.snap(); }, f);
  const jpg = Buffer.from(url.split(",")[1], "base64");
  if (jpg.length < 40000) { console.log(`frame ${f} is blank (${jpg.length} bytes): WebGL context lost, stopping; run again with RESUME=1`); process.exit(3); } // never save black frames
  fs.writeFileSync(file, jpg);
  n++;
  if (n % 10 === 0 || frames.length < 30) console.log(`frame ${f} (${n}/${frames.length}) ${((Date.now() - t0) / 1000 / n).toFixed(2)} s/frame`);
}
await browser.close(); srv.close();
console.log("done", n, "frames");
