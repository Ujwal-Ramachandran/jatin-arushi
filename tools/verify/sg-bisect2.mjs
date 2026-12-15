import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
await p.goto("http://localhost:4173", { waitUntil: "networkidle" });
await p.waitForTimeout(1200);
await p.evaluate(() => scrollTo(0, (51.5 / 81) * (document.documentElement.scrollHeight - innerHeight)));
await p.waitForTimeout(1500);
const out = process.env.TEMP + "/";
await p.screenshot({ path: out + "b0.png" });
for (const [n, css] of [["nowc", ".s3 *{will-change:auto!important}"], ["nofol", ".s3 .fol{display:none!important}"], ["noglow", ".s3 .glow{display:none!important}"], ["nocard", ".s3 .cardbox{display:none!important}"]]) {
  await p.addStyleTag({ content: css }); await p.waitForTimeout(600); await p.screenshot({ path: out + n + ".png" });
}
await b.close();
