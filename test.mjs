// Interaction checks. Starts its own server (dist/ if built, else dev). Flicker is tests/flicker.mjs.
import assert from "node:assert/strict";
import fs from "node:fs";
import { launch, serve, openFilm } from "./tools/browser.mjs";

const srv = await serve({ built: fs.existsSync("dist/index.html") }), browser = await launch();
const check = (x, msg) => (assert.ok(x, msg), console.log("PASS", msg));
try {
  // ---------- full film (touch, portrait)
  let { page: p, errors } = await openFilm(browser, srv.url, 390, 844, { hasTouch: true, timezoneId: "America/Vancouver" });
  const wait = (t) => p.waitForTimeout(t);
  const play = () => p.getByLabel("Play", { exact: true });
  check(await p.locator("audio").evaluate((a) => a.paused), "silent before interaction");
  check((await p.locator("section, .calm").count()) === 0 && (await p.locator(".world").count()) === 1, "one world, no scene sections");
  await play().click();
  await wait(1400);
  check(await p.evaluate(() => scrollY > 0), "play advances");
  check(await p.locator("audio").evaluate((a) => !a.paused), "audio after click");
  await p.locator("footer button").nth(1).click();
  check((await p.locator("footer button").nth(1).innerText()) === "2×", "speed toggle");
  await p.keyboard.press("ArrowDown");
  await wait(150);
  check(await play().count(), "keyboard stops playback");
  await p.locator(".music").click();
  check(await p.locator("audio").evaluate((a) => a.paused), "mute");
  await play().click();
  await p.touchscreen.tap(103, 407);
  await wait(150);
  check(await play().count(), "touch stops playback");
  await play().click();
  await p.mouse.wheel(0, 300);
  await wait(150);
  check(await play().count(), "wheel stops playback");
  const nav = p.locator("nav button");
  for (const i of [3, 1, 5, 0]) {
    const toggle = p.locator("button[aria-controls]");
    if ((await toggle.getAttribute("aria-expanded")) !== "true") await toggle.click();
    await nav.nth(i).click();
    await wait(1900);
    check((await nav.nth(i).getAttribute("aria-current")) === "step", "navigate to chapter " + i + " via index");
  }
  // deterministic test hook
  const shot = async (t, s) => (await p.evaluate(([t, s]) => (window.__film.frame(t, s), 1), [t, s]), (await p.screenshot({ clip: { x: 20, y: 100, width: 350, height: 640 } })).toString("base64"));
  await shot(30, 1.5); // warm-up: lets the chapter UI (React) settle
  await wait(800);
  check((await shot(30, 1.5)) === (await shot(30, 1.5)), "frame(t, s) is deterministic");
  check(!errors.length, errors.join(",") || "no uncaught errors (film)");
  await p.close();

  // ---------- reduced motion: calm first, Play opts in
  const calm = await openFilm(browser, srv.url, 390, 844, { reducedMotion: "reduce", timezoneId: "America/Vancouver" });
  p = calm.page;
  check((await p.locator(".calm").count()) === 1 && (await p.locator(".world").count()) === 0, "reduced motion shows the calm page");
  check((await p.locator(".calm-note").innerText()) === "Animations are reduced on your device. Tap Play to watch the film.", "calm note text");
  check(await p.locator(".calm .play").isVisible(), "calm Play button");
  check((await p.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length)) === 0, "calm page has no running animations");
  const toggle = p.locator("button[aria-controls]");
  await toggle.click();
  await p.locator("nav button").nth(3).click();
  await wait(300);
  check(await p.evaluate(() => Math.abs(document.getElementById("calm-3").getBoundingClientRect().top) < 4), "index scrolls to the chapter still");
  const local = await p.locator("#calm-2 .local").textContent();
  check(local.includes("22 January"), "date rollover (Vancouver)");
  for (const [i, name, stamp] of [[2, "Haldi", "20270123T063000Z"], [3, "Sangeet", "20270123T130000Z"], [4, "Shaadi", "20270124T043000Z"]]) {
    const dl = p.waitForEvent("download");
    await p.locator(`#calm-${i} a[download="${name}.ics"]`).click();
    const data = fs.readFileSync(await (await dl).path(), "utf8");
    check(data.includes("DTSTART:" + stamp) && data.includes("DTEND:") === (name !== "Sangeet") && data.endsWith("END:VCALENDAR\r\n"), "ics " + name);
  }
  const clock = () => p.locator("#calm-5 .clock").textContent();
  const before = await clock();
  await wait(1300);
  check((await clock()) !== before, "countdown ticks");
  await p.locator(".calm .play").click();
  await p.waitForSelector("main .world");
  await wait(1200);
  check((await p.locator(".calm").count()) === 0 && (await p.evaluate(() => scrollY > 0)), "Play switches to the film and autoplays");
  check(await p.getByLabel("Pause", { exact: true }).count(), "film is playing after opt-in");
  check(!calm.errors.length, calm.errors.join(",") || "no uncaught errors (calm)");
  await p.close();

  // ---------- countdown clamps after the date
  const late = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  await late.addInitScript(() => {
    const o = Date.now, off = Date.parse("2027-01-24T00:00:00Z") - o();
    Date.now = () => o() + off;
  });
  await late.goto(srv.url);
  await late.waitForFunction(() => window.__film?.ready === true, null, { timeout: 120000 });
  check((await late.locator(".clock").textContent()).replace(/\D/g, "") === "00000000", "countdown clamps at zero");
} finally {
  await browser.close();
  await srv.close();
}
