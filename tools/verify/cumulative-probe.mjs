// Does Sangeet blank only after scrolling through earlier scenes? Then: does hiding far scenes fix it?
import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 })).newPage();
await p.goto("http://localhost:4173", { waitUntil: "networkidle" });
const go = async (t, ms = 300) => { await p.evaluate((f) => { scrollTo(0, f * (document.documentElement.scrollHeight - innerHeight)); }, t / 81); await p.waitForTimeout(ms); };
const blankish = async (name) => { const buf = await p.screenshot({ scale: "css", path: `docs/verify/${name}.png`, clip: { x: 0, y: 560, width: 390, height: 180 } }); console.log(name, buf.length); };
await go(51.5, 1500); await blankish("direct");
for (let t = 0; t <= 51.5; t += 1) await go(t, 120);
await go(51.5, 1500); await blankish("after-walk");
await p.evaluate(() => document.querySelectorAll("main > section:not(.s3)").forEach((s) => (s.style.display = "none")));
await p.waitForTimeout(1200); await blankish("others-hidden");
await b.close();
