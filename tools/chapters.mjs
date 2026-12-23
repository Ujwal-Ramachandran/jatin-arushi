import { launch, serve, openFilm } from "./browser.mjs";
import assert from "node:assert/strict";
const b = await launch(),
  srv = await serve({ built: true });
try {
  const { page: p, errors } = await openFilm(b, srv.url, 360, 740, {
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const times = await p.evaluate(() =>
    [0, 5, 15, 24, 32, 45, 60, 75].map(window.__film.playAt),
  );
  for (let i of [1, 2, 3, 4, 5, 6, 7, 0]) {
    await p.tap("#menu");
    await p.locator("nav button").nth(i).tap();
    await p.waitForFunction(
      (t) => Math.abs(window.__film.time - t) < 0.015,
      times[i],
    );
    await p.waitForTimeout(900);
    assert.equal(
      await p.getAttribute(
        "nav button:nth-child(" + (i + 1) + ")",
        "aria-current",
      ),
      "step",
    );
    assert.equal(
      await p.locator("#veil").evaluate((e) => +getComputedStyle(e).opacity),
      0,
    );
    if (i === 7) {
      let diff = await p.evaluate(() => {
        const v = [...document.querySelectorAll("time span")].map((e) =>
          parseInt(e.innerText, 10),
        );
        return (
          v[0] * 86400 +
          v[1] * 3600 +
          v[2] * 60 +
          v[3] -
          Math.max(
            0,
            Math.floor((Date.UTC(2027, 0, 22, 18, 30) - Date.now()) / 1000),
          )
        );
      });
      assert(Math.abs(diff) <= 1);
    }
  }
  assert(await p.isVisible("#start button"));
  assert.deepEqual(errors, []);
  console.log(
    "All chapter targets and the countdown passed at 360 × 740, 2× pixel density.",
  );
} finally {
  await b.close();
  await srv.close();
}
