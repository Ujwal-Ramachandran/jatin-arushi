// WCAG 2.3.1 flicker test. Renders the whole film deterministically at 30 fps (window.__film.frame), screenshots each frame,
// measures relative luminance on a 16x16 grid, and fails on (a) a full-frame mean jump > 0.02 between frames, or
// (b) more than 3 general flashes in any 1 s window over any sliding 4x4-cell window (~6% of the screen, stricter than the WCAG 25%-of-10-degrees area, ~11%).
// Usage: node tests/flicker.mjs [--width 390 --height 844] [--fps 30] [--speed 1] [--video recordings/film-390.webm] [--dev] [--selfcheck]
// Serves dist/ when it exists (run `npm run build` first; `npm test` does), else the dev server. --dev forces the dev server.
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { launch, serve, openFilm } from "../tools/browser.mjs";

const G = 16, WIN = 4, JUMP = 0.02, SWING = 0.1;

// ---------- analysis (pure) ----------
/** Count WCAG flashes (opposing swings >= 0.1, darker side < 0.8) per frame index: returns swing frame indices. */
export function swings(series) {
  const out = [];
  let ref = series[0], dir = 0;
  for (let i = 1; i < series.length; i++) {
    const v = series[i];
    if (dir === 0) {
      if (Math.abs(v - ref) >= SWING) { if (Math.min(v, ref) < 0.8) out.push(i); dir = Math.sign(v - ref); ref = v; }
    } else if (dir > 0) {
      if (v > ref) ref = v;
      else if (ref - v >= SWING) { if (v < 0.8) out.push(i); dir = -1; ref = v; }
    } else if (v < ref) ref = v;
    else if (v - ref >= SWING) { if (ref < 0.8) out.push(i); dir = 1; ref = v; }
  }
  return out;
}
/** Max swings inside any 1 s window; flashes = swings / 2. */
export function maxSwingsPerSecond(series, fps) {
  const s = swings(series);
  let best = 0, at = 0;
  for (let j = 0, i = 0; j < s.length; j++) {
    while (s[j] - s[i] >= fps) i++;
    if (j - i + 1 > best) { best = j - i + 1; at = s[i]; }
  }
  return { swings: best, flashes: best / 2, at };
}
/** frames: array of Float arrays (G*G cell luminances). */
export function analyse(frames, fps) {
  const mean = frames.map((f) => f.reduce((a, b) => a + b, 0) / f.length);
  let jump = 0, jumpAt = 0;
  for (let i = 1; i < mean.length; i++) { const d = Math.abs(mean[i] - mean[i - 1]); if (d > jump) { jump = d; jumpAt = i; } }
  const area = (fn) => frames.map(fn);
  let worst = { swings: 0, flashes: 0, at: 0, cell: "" };
  const consider = (series, label) => { const r = maxSwingsPerSecond(series, fps); if (r.swings > worst.swings) worst = { ...r, cell: label }; };
  consider(mean, "whole frame");
  for (let y = 0; y + WIN <= G; y++) for (let x = 0; x + WIN <= G; x++)
    consider(area((f) => { let s = 0; for (let j = 0; j < WIN; j++) for (let i = 0; i < WIN; i++) s += f[(y + j) * G + x + i]; return s / (WIN * WIN); }), `window@${x},${y}`);
  // info only: single cells (smaller than the WCAG area)
  let cellWorst = 0;
  for (let k = 0; k < G * G; k++) cellWorst = Math.max(cellWorst, maxSwingsPerSecond(area((f) => f[k]), fps).flashes);
  // saturated-red flashes: TODO (not measured)
  const ok = jump <= JUMP && worst.swings <= 6;
  return { frames: frames.length, jump, jumpAt, jumpT: jumpAt / fps, worst, cellWorstFlashes: cellWorst, ok, reasons: [jump > JUMP && `full-frame jump ${jump.toFixed(3)} at ${(jumpAt / fps).toFixed(2)}s`, worst.swings > 6 && `${worst.flashes} flashes/s in ${worst.cell} at ${(worst.at / fps).toFixed(2)}s`].filter(Boolean) };
}

/** The analyser must catch real flicker and pass slow fades, or the test is meaningless. */
export function selfCheck(fps = 30) {
  const mk = (n, fn) => Array.from({ length: n }, (_, i) => new Array(G * G).fill(fn(i)));
  const flicker = analyse(mk(90, (i) => (Math.floor(i / 3) % 2 ? 1 : 0)), fps); // 5 Hz black/white
  const fade = analyse(mk(180, (i) => i / 179), fps); // 6 s black -> white
  const slow = analyse(mk(180, (i) => 0.5 + 0.15 * Math.sin((2 * Math.PI * i) / fps / 2)), fps); // 0.5 Hz sway
  const step = analyse(mk(60, (i) => (i < 30 ? 0.2 : 0.6)), fps); // sudden jump
  const localized = analyse(Array.from({ length: 90 }, (_, i) => Array.from({ length: G * G }, (_, k) => (k % G < 6 && Math.floor(k / G) < 6 && Math.floor(i / 3) % 2 ? 1 : 0))), fps); // 6x6 block strobing
  const fast = analyse(mk(90, (i) => 0.5 + 0.45 * Math.sin((2 * Math.PI * i) / fps / 0.25)), fps); // 4 Hz sine
  const ok = !flicker.ok && fade.ok && slow.ok && !step.ok && !localized.ok && !fast.ok;
  console.log(`self-check: 5Hz strobe fails=${!flicker.ok}, slow fade passes=${fade.ok}, 0.5Hz sway passes=${slow.ok}, step fails=${!step.ok}, local 6x6 strobe fails=${!localized.ok}, 4Hz sine fails=${!fast.ok}`);
  if (!ok) throw new Error("analyser self-check FAILED");
}

// ---------- capture ----------
function findFfmpeg() {
  if(process.env.FFMPEG_PATH) return process.env.FFMPEG_PATH;
  if(fs.existsSync("/usr/bin/ffmpeg"))return "/usr/bin/ffmpeg";
  const roots = [process.env.PLAYWRIGHT_BROWSERS_PATH, process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "ms-playwright"), process.env.HOME && path.join(process.env.HOME, ".cache/ms-playwright")];
  for (const r of roots) {
    if (!r || !fs.existsSync(r)) continue;
    for (const d of fs.readdirSync(r).filter((d) => d.startsWith("ffmpeg-")).sort().reverse())
      for (const f of ["ffmpeg-win64.exe", "ffmpeg-linux", "ffmpeg-mac"]) if (fs.existsSync(path.join(r, d, f))) return path.join(r, d, f);
  }
  if(fs.existsSync("/usr/bin/ffmpeg")) return "/usr/bin/ffmpeg";
  throw new Error("Playwright ffmpeg not found; run `npx playwright-core install ffmpeg`");
}

// Runs inside a blank page: decode JPEG natively, downsample to 128x128, linearise sRGB, average per 16x16 cell.
const CELLS = async (b64) => {
  const bmp = await createImageBitmap(await (await fetch("data:image/jpeg;base64," + b64)).blob());
  const N = 128, c = new OffscreenCanvas(N, N), x = c.getContext("2d", { willReadFrequently: true });
  x.imageSmoothingQuality = "high";
  x.drawImage(bmp, 0, 0, N, N);
  const d = x.getImageData(0, 0, N, N).data, lin = [];
  for (let i = 0; i < 256; i++) { const v = i / 255; lin[i] = v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }
  const cell = new Float64Array(256), k = N / 16;
  for (let y = 0; y < N; y++) for (let xx = 0; xx < N; xx++) {
    const p = (y * N + xx) * 4;
    cell[Math.floor(y / k) * 16 + Math.floor(xx / k)] += 0.2126 * lin[d[p]] + 0.7152 * lin[d[p + 1]] + 0.0722 * lin[d[p + 2]];
  }
  return Array.from(cell, (v) => v / (k * k));
};

export async function runFlicker({ width = 1440, height = 900, fps = 30, speed = 1, video, dev = false } = {}) {
  selfCheck(fps);
  const started = Date.now();
  const srv = await serve({ built: !dev && fs.existsSync("dist/index.html") }), browser = await launch();
  let ff, ffDone;
  try {
    const { page, errors } = await openFilm(browser, srv.url, width, height);
    const lab = await browser.newPage();
    await lab.goto("about:blank");
    const total = await page.evaluate(() => window.__film.total);
    const n = Math.floor((total / speed) * fps) + 1;
    if (video) {
      fs.mkdirSync(path.dirname(video), { recursive: true });
      ff = spawn(findFfmpeg(), ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "mjpeg", "-i", "pipe:0", "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-threads", "3", "-pix_fmt", "yuv420p", video], { stdio: ["pipe", "inherit", "inherit"] });
      ff.on("close", (c) => { ffDone = c; });
      ff.stdin.on("error", () => {});
      ff.setMaxListeners(0);
      ff.stdin.setMaxListeners(0);
    }
    const frames = [], pending = []; const session = await page.context().newCDPSession(page);
    for (let k = 0; k < n; k++) {
      const t = Math.min(total, (k / fps) * speed);
      await page.evaluate(([t, s]) => window.__film.frame(t, s), [t, k / fps]);
      const buf = Buffer.from((await session.send("Page.captureScreenshot",{format:"jpeg",quality:86,optimizeForSpeed:true})).data,"base64");
      pending.push(lab.evaluate(CELLS, buf.toString("base64")).then((c) => (frames[k] = c)));
      if (pending.length > 3) await pending.shift();
      if (ffDone !== undefined) throw new Error("ffmpeg exited early (code " + ffDone + ")");
      if (ff && !ff.stdin.write(buf)) await Promise.race([once(ff.stdin, "drain"), once(ff, "close")]);
      if (k % 300 === 0) process.stdout.write(`  ${width}x${height}: frame ${k}/${n}\r`);
    }
    await Promise.all(pending);
    if (ff) { ff.stdin.end(); await once(ff, "close"); }
    const r = analyse(frames, fps);
    const secs = ((Date.now() - started) / 1000).toFixed(0);
    console.log(`\nflicker ${width}x${height} @${fps}fps x${speed}: ${r.frames} frames in ${secs}s`);
    console.log(`  worst full-frame mean jump: ${r.jump.toFixed(4)} (limit ${JUMP}) at ${r.jumpT.toFixed(2)}s`);
    console.log(`  max flashes/s (4x4-cell windows + whole frame): ${r.worst.flashes} in ${r.worst.cell || "-"} at ${(r.worst.at / fps).toFixed(2)}s (limit 3)`);
    console.log(`  info: max flashes/s in any single 1/16 cell: ${r.cellWorstFlashes}   (saturated-red flash check: TODO)`);
    if (errors.length) console.log("  page errors:\n  " + errors.join("\n  "));
    if (video) console.log("  video:", video);
    if (!r.ok) console.log("  FAIL: " + r.reasons.join("; "));
    else console.log("  PASS");
    return { ...r, errors };
  } finally {
    await browser.close();
    await srv.close();
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const a = process.argv.slice(2), arg = (k, d) => (a.includes("--" + k) ? a[a.indexOf("--" + k) + 1] : d);
  if (a.includes("--selfcheck")) { selfCheck(); process.exit(0); }
  const r = await runFlicker({ width: +arg("width", 1440), height: +arg("height", 900), fps: +arg("fps", 30), speed: +arg("speed", 1), video: arg("video"), dev: a.includes("--dev") });
  process.exit(r.ok && !r.errors.length ? 0 : 1);
}
