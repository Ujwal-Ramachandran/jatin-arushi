import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
for (const dpr of [2, 3]) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: dpr })).newPage();
  await p.goto("http://localhost:4173", { waitUntil: "networkidle" });
  await p.waitForTimeout(1200);
  const blank = [];
  for (let t = 41; t <= 56; t += 0.5) {
    await p.evaluate((t) => scrollTo(0, (t / 81) * (document.documentElement.scrollHeight - innerHeight)), t);
    await p.waitForTimeout(700);
    if (t < 55.5) { const n = (await p.screenshot({ clip: { x: 150, y: 560, width: 200, height: 200 } })).length; if (n < 20000) blank.push(t + ":" + n); }
    await p.screenshot({ path: `screenshots/sangeet-real/m${dpr}x-${t.toFixed(1)}.jpg`, quality: 60, scale: "css" });
  }
  console.log("dpr", dpr, "blank frames:", blank, "broken imgs:", await p.evaluate(() => [...document.images].filter(i => i.complete && !i.naturalWidth).length));
}
await b.close();
