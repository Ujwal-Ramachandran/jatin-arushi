// Doves must keep flapping when scroll is idle: same scroll position, frames 120 ms apart must differ in the dove's wing frame.
import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await p.goto("http://localhost:4173", { waitUntil: "networkidle" });
for (const t of [1, 8, 15, 30]) {
  await p.evaluate((f) => { scrollTo(0, f * (document.documentElement.scrollHeight - innerHeight)); }, t / 81);
  await p.waitForTimeout(1500);
  const seen = new Set();
  for (let k = 0; k < 8; k++) {
    seen.add(await p.evaluate(() => [...document.querySelectorAll("#dove-a img")].filter((i) => getComputedStyle(i).visibility !== "hidden" && +getComputedStyle(i).opacity > 0.5).map((i) => i.src.split("/").pop()).join("+") + " " + document.getElementById("dove-a").dataset.mode));
    await p.waitForTimeout(120);
  }
  console.log("t=" + t, [...seen].join(" | "));
}
await b.close();
