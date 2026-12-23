// Finds a Chromium for playwright-core and serves the app with Vite. Shared by shoot.mjs and the flicker test.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { createServer, preview } from "vite";

function findChrome() {
  const c = [process.env.CHROME_PATH];
  try {
    c.push(chromium.executablePath());
  } catch {}
  for (const root of [
    process.env.PLAYWRIGHT_BROWSERS_PATH,
    process.env.LOCALAPPDATA &&
      path.join(process.env.LOCALAPPDATA, "ms-playwright"),
    process.env.HOME && path.join(process.env.HOME, ".cache/ms-playwright"),
  ]) {
    if (!root || !fs.existsSync(root)) continue;
    for (const d of fs
      .readdirSync(root)
      .filter((d) => /^chromium-\d+$/.test(d))
      .sort()
      .reverse())
      c.push(
        path.join(root, d, "chrome-win64/chrome.exe"),
        path.join(root, d, "chrome-linux/chrome"),
        path.join(root, d, "chrome-linux64/chrome"),
        path.join(root, d, "chrome-mac/Chromium.app/Contents/MacOS/Chromium"),
      );
  }
  c.push(
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  );
  const hit = c.find((p) => p && fs.existsSync(p));
  if (!hit)
    throw new Error(
      "No Chromium found: set CHROME_PATH or run `npx playwright-core install chromium`",
    );
  return hit;
}

export const launch = (opts = {}) =>
  chromium.launch({
    executablePath: findChrome(),
    args: ["--no-sandbox", "--force-color-profile=srgb"],
    ...opts,
  });

/** Serve the app: built dist/ via vite preview when built=true, else the dev server. Returns { url, close }. */
export async function serve({ built = false } = {}) {
  // port 0-ish: let Vite pick the next free port, then read the one it actually bound
  const port = 5100 + Math.floor(Math.random() * 800);
  const s = built
    ? await preview({ preview: { port, strictPort: false }, logLevel: "error" })
    : await createServer({
        server: { port, strictPort: false },
        logLevel: "error",
      });
  if (!built) await s.listen();
  const url =
    s.resolvedUrls?.local?.[0] ??
    `http://localhost:${s.httpServer.address().port}/`;
  return {
    url,
    close: () =>
      built ? new Promise((r) => s.httpServer.close(r)) : s.close(),
  };
}

/** Open the film at a viewport, wait for the loader to finish (window.__film.ready). */
export async function openFilm(browser, url, width, height, extra = {}) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
    ...extra,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url);
  await page.waitForFunction(() => window.__film?.ready === true, null, {
    timeout: 120000,
  });
  return { page, errors };
}
