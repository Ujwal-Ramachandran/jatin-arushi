import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
for (const dpr of [1, 2, 3]) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: dpr })).newPage();
  const bad = [];
  p.on("console", (m) => m.type() === "error" && bad.push(m.text()));
  p.on("requestfailed", (r) => bad.push("FAIL " + r.url()));
  await p.goto("http://localhost:4173", { waitUntil: "networkidle" });
  await p.waitForTimeout(1200);
  await p.evaluate(() => { scrollTo(0, (51.5 / 81) * (document.documentElement.scrollHeight - innerHeight)); });
  await p.waitForTimeout(1500);
  const info = await p.evaluate(() => {
    const s = document.querySelector(".s3"), r = [];
    for (const im of s.querySelectorAll("img")) { const c = im.getBoundingClientRect(); r.push([im.currentSrc.split("assets/")[1], im.complete, im.naturalWidth, Math.round(c.width), Math.round(c.height), getComputedStyle(im).visibility]); }
    const broken = [...document.images].filter((i) => i.complete && !i.naturalWidth && getComputedStyle(i).visibility !== "hidden").map((i) => i.getAttribute("src") + " in ." + i.closest("[class]")?.className);
    const at = (x, y) => document.elementsFromPoint(x, y).slice(0, 8).map((e) => e.tagName + '.' + String(e.className).slice(0, 40) + ' o=' + getComputedStyle(e).opacity + ' bg=' + getComputedStyle(e).backgroundColor);
    return { p50: at(50, 50), p650: at(200, 650), broken, cam: s.querySelector(".cam, [class*=cam]")?.getAttribute("style"), imgs: r.slice(0, 12) };
  });
  await p.screenshot({ path: `${process.env.TEMP}/sg-${dpr}.jpg`, scale: "css" });
  console.log("DPR", dpr, JSON.stringify({ bad, ...info }));
}
await b.close();
