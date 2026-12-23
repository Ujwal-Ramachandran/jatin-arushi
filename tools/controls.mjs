import { launch, openFilm, serve } from "./browser.mjs";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const b = await launch(),
  srv = await serve({ built: true });
const total = 75;
async function test(width, height, offline = false) {
  const mobile = width < 500;
  const { page: p, errors } = await openFilm(
    b,
    offline ? pathToFileURL("Preview.html").href : srv.url,
    width,
    height,
    { isMobile: mobile, hasTouch: mobile },
  );
  p.setDefaultTimeout(15000);
  const wake = (fn, x) => p.waitForFunction(fn, x);
  const click = (sel) => (mobile ? p.tap(sel) : p.click(sel));
  const time = () => p.evaluate(() => window.__film.time);
  assert.equal(await time(), 0);
  assert.equal(await p.locator("#schedule section").count(), 5);
  assert.equal(await p.locator("a[download]").count(), 5);
  assert.equal(
    await p.locator('a[href^="https://www.google.com/maps/dir/"]').count(),
    5,
  );
  const links = await p
    .locator("a[download]")
    .evaluateAll((a) => a.map((s) => decodeURIComponent(s.href)));
  for (const [i, dt] of [
    "21T133000",
    "23T063000",
    "23T123000",
    "24T043000",
    "26T143000",
  ].entries())
    assert(links[i].includes("DTSTART:202701" + dt + "Z"));
  await click("#start button");
  await wake(
    () =>
      window.__film.playing &&
      window.__film.time > 0.18 &&
      !document.querySelector("audio").paused,
  );
  await click("#speed");
  assert.equal(await p.innerText("#speed"), "2×");
  await click("#speed");
  assert.equal(await p.innerText("#speed"), "0.5×");
  await click("#speed");
  assert.equal(await p.innerText("#speed"), "1×");
  await click("#music");
  await wake(() => document.querySelector("audio").paused);
  await click("#music");
  await wake(() => !document.querySelector("audio").paused);
  await click("#play");
  const t = await time();
  await p.waitForTimeout(310);
  assert.equal(t, await time());
  await click("#play");
  await wake((t) => window.__film.time > t + 0.1, t);
  if (mobile) {
    const session = await p.context().newCDPSession(p);
    for (let i = 0; i <= 12; i++) {
      await session.send("Input.dispatchTouchEvent", {
        type: i ? "touchMove" : "touchStart",
        touchPoints: [{ x: 135, y: 600 - i * 33 }],
      });
      await p.waitForTimeout(27);
    }
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
  } else await p.mouse.wheel(0, 540);
  await wake((t) => !window.__film.playing && window.__film.time > t + 0.9, t);
  await p.waitForTimeout(920);
  await p.evaluate(() => scrollTo(0, 0));
  await wake(() => window.__film.time === 0);
  await click("#programme");
  await p.waitForSelector("dialog[open]");
  await click("#schedule button");
  await click("#menu");
  assert.equal(await p.locator("nav button").count(), 8);
  await click("nav button:nth-child(5)");
  await wake(() => window.__film.time === 32);
  await p.waitForTimeout(680);
  const seek = async (t) => {
    await p.evaluate(
      (t) =>
        scrollTo(
          0,
          ((document.documentElement.scrollHeight - innerHeight) * t) / 75,
        ),
      t,
    );
    await wake((t) => Math.abs(window.__film.time - t) < 0.012, t);
  };
  for (let i = 0; i < 3; i++) {
    await seek([39, 52, 68][i]);
    const sel = "#event" + (i + 1);
    assert(await p.isVisible(sel + " button"));
    const box = await p.locator(sel + " h2").boundingBox();
    assert(box.x >= 0 && box.y >= 0 && box.x + box.width <= width + 0.1);
    await click(sel + " button");
    await p.waitForSelector("dialog[open]");
    assert(
      await p.locator("#e" + (i + 1) + " h3").evaluate((el) => {
        const r = el.getBoundingClientRect();
        return r.top > 0 && r.bottom < innerHeight;
      }),
    );
    await click("dialog button");
  }
  await seek(75);
  await wake(
    () =>
      document.querySelector("#play").getAttribute("aria-label") === "Replay",
  );
  assert.equal(await p.locator("time span").count(), 4);
  if (!mobile) {
    await p.setViewportSize({ width: 820, height: 1080 });
    await wake(() => document.querySelector("canvas").width === 820);
    await p.setViewportSize({ width, height });
    await wake(() => document.querySelector("canvas").width === 1440);
  }
  await click("#play");
  await wake(
    () =>
      window.__film.playing &&
      window.__film.time > 0 &&
      window.__film.time < 1.8,
  );
  await p.close();
  assert.deepEqual(errors, []);
  console.log(
    "PASS controls, programme, scrolling, resize/replay",
    width,
    offline ? "offline" : "dist",
  );
}
try {
  await Promise.all([test(390, 844), test(1440, 900)]);
  await test(390, 844, true);
} finally {
  await b.close();
  await srv.close();
}
