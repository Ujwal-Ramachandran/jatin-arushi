import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    timezoneId: "America/Vancouver",
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("http://localhost:4173");
  const wait = (t) => p.waitForTimeout(t);
  const check = (x, msg) => {
    assert.ok(x, msg);
    console.log("PASS", msg);
  };
  const nav = p.locator("nav button");
  const click = async (i) => {
    const toggle = p.locator("button[aria-controls]");
    if ((await toggle.getAttribute("aria-expanded")) !== "true") await toggle.click();
    await nav.nth(i).click();
    await wait(1650);
    check(
      (await nav.nth(i).getAttribute("aria-current")) === "step",
      "navigate " + i,
    );
  };
  await wait(600);
  check(
    await p.locator("audio").evaluate((a) => a.paused),
    "silent before interaction",
  );
  await p.getByLabel("Play", { exact: true }).click();
  await wait(1400);
  console.log("position", await p.evaluate(() => scrollY));
  check(await p.evaluate(() => scrollY > 0), "play advances");
  check(
    await p.locator("audio").evaluate((a) => !a.paused),
    "audio after click",
  );
  await p.locator("footer button").nth(1).click();
  check(
    (await p.locator("footer button").nth(1).innerText()) === "2×",
    "speed",
  );
  await p.keyboard.press("ArrowDown");
  await wait(120);
  check(
    await p.getByLabel("Play", { exact: true }).count(),
    "keyboard stops playback",
  );
  await p.locator(".music").click();
  check(await p.locator("audio").evaluate((a) => a.paused), "mute");
  await p.getByLabel("Play", { exact: true }).click();
  await p.touchscreen.tap(103, 407);
  await wait(120);
  check(
    await p.getByLabel("Play", { exact: true }).count(),
    "touch stops playback",
  );
  await p.getByLabel("Play", { exact: true }).click();
  await p.mouse.wheel(0, 300);
  await wait(120);
  check(
    await p.getByLabel("Play", { exact: true }).count(),
    "wheel stops playback",
  );
  for (let i of [2, 3, 4]) {
    await click(i);
    const scene = p.locator(".s" + i);
    console.log(await scene.locator(".local").textContent());
    if (i === 2)
      check(
        (await scene.locator(".local").textContent()).includes("22 January"),
        "date rollover",
      );
    const dl = p.waitForEvent("download");
    await scene.locator("a").first().click();
    const data = fs.readFileSync(await (await dl).path(), "utf8");
    check(
      data.includes(
        "DTSTART:" +
          ["20270123T063000Z", "20270123T130000Z", "20270124T043000Z"][i - 2],
      ) &&
        data.includes("DTEND:") === (i !== 3) &&
        data.endsWith("END:VCALENDAR\r\n"),
      "ics " + i,
    );
    check(
      decodeURIComponent(
        await scene.locator("a").last().getAttribute("href"),
      ).includes(i === 4 ? "The Ashok" : "Hotel Samrat"),
      "directions URL",
    );
  }
  await click(5);
  let clock = () => p.locator(".clock").textContent();
  let before = await clock();
  await wait(1200);
  check((await clock()) !== before, "clock ticks");
  await p.getByLabel("Play", { exact: true }).click();
  await wait(3300);
  check(
    await p.getByLabel("Play", { exact: true }).count(),
    "autoplay finishes",
  );
  await p.locator("footer button").nth(1).click();
  await p.getByLabel("Play", { exact: true }).click();
  await wait(1000);
  check(
    await p.evaluate(() => scrollY > 2 && scrollY < 200),
    "half speed replay",
  );
  await p.getByLabel("Pause", { exact: true }).click();
  await click(1);
  await p.setViewportSize({ width: 844, height: 390 });
  await wait(650);
  await p.emulateMedia({ reducedMotion: "reduce" });
  await wait(400);
  check(
    (await p.locator("section:visible").count()) === 6 &&
      (await p.locator(".pin-spacer").count()) === 0,
    "reduced motion",
  );
  await p.clock.install({ time: new Date("2027-01-24T00:00:00Z") });
  await p.reload();
  await p.clock.fastForward(2000);
  check((await clock()).replace(/\D/g, "") === "00000000", "countdown clamps");
  check(!errors.length, errors.join(",") || "no uncaught errors");
} finally {
  await browser.close();
}
