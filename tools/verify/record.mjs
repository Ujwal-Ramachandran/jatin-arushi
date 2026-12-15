// End-to-end check: stepped scroll-through video (10 fps of film time), a frame every 0.5 s, upscale audit.
// Needs `npx vite preview --port 4173`. Encodes with Playwright's bundled ffmpeg (no download).
// Usage: node tools/verify/record.mjs [outDir]
import { chromium } from "playwright-core";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
const out = process.argv[2] || "docs/verify";
const FILM = 81, FPS = 10; // ponytail: film length hard-coded (LANDING 3 + config.seconds 78)
const exe = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const ffmpeg = process.env.FFMPEG || process.env.LOCALAPPDATA + "/ms-playwright/ffmpeg-1011/ffmpeg-win64.exe";
const b = await chromium.launch({ executablePath: exe });
const report = {};
for (const [w, h, dpr] of [[390, 844, 3], [1440, 900, 1]]) {
  const dir = `${out}/${w}`;
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(`${dir}/frames`, { recursive: true });
  fs.mkdirSync(`${dir}/video`, { recursive: true });
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
  const p = await ctx.newPage();
  const errors = [], upscaled = new Map();
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("http://localhost:4173", { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  for (let i = 0; i <= FILM * FPS; i++) {
    const t = i / FPS;
    await p.evaluate((f) => { scrollTo(0, f * (document.documentElement.scrollHeight - innerHeight)); }, t / FILM);
    await p.waitForTimeout(i % 5 ? 90 : 450); // let scrub settle on the 0.5 s check frames
    const shot = await p.screenshot({ type: "jpeg", quality: 75, scale: "css" });
    fs.writeFileSync(`${dir}/video/${String(i).padStart(4, "0")}.jpg`, shot);
    if (i % 5) continue;
    fs.writeFileSync(`${dir}/frames/${String(i / 5).padStart(3, "0")}-t${t.toFixed(1)}.jpg`, shot);
    const bad = await p.evaluate(() => Array.from(document.images).flatMap((im) => {
      const r = im.getBoundingClientRect(), s = getComputedStyle(im);
      if (!im.naturalWidth || r.width < 2 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth || s.visibility === "hidden") return [];
      let o = 1; for (let e = im; e; e = e.parentElement) o *= +getComputedStyle(e).opacity;
      if (o < 0.05) return [];
      const fit = s.objectFit === "cover" ? Math.max(r.width / im.naturalWidth, r.height / im.naturalHeight) : r.width / im.naturalWidth;
      const k = fit * devicePixelRatio;
      return k > 1.05 ? [[im.currentSrc.split("/assets/")[1] || im.currentSrc, +k.toFixed(2)]] : [];
    }));
    for (const [s, f] of bad) upscaled.set(s, Math.max(f, upscaled.get(s) || 0));
  }
  await ctx.close();
  const mjpeg = `${dir}/video.mjpeg`; // this ffmpeg build has no pipe protocol: concatenate JPEGs into a file
  fs.writeFileSync(mjpeg, Buffer.concat(fs.readdirSync(`${dir}/video`).sort().map((f) => fs.readFileSync(`${dir}/video/${f}`))));
  const r = spawnSync(ffmpeg, ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS), "-i", mjpeg,
    "-c:v", "libvpx", "-b:v", w > 500 ? "6M" : "3M", "-pix_fmt", "yuv420p", `${out}/scroll-${w}.webm`], { maxBuffer: 1 << 30 });
  if (r.status) console.error(String(r.stderr));
  else fs.rmSync(`${dir}/video`, { recursive: true, force: true }), fs.rmSync(mjpeg);
  report[w] = { errors, upscaled: Object.fromEntries([...upscaled].sort((a, b) => b[1] - a[1])) };
}
await b.close();
fs.writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
