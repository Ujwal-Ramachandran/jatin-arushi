import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
const groups = [""];
for (const g of groups) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 })).newPage();
  await p.goto("http://localhost:4173", { waitUntil: "networkidle" });
  await p.waitForTimeout(1000);
  if (g) await p.addStyleTag({ content: `.s3 ${g}{display:none!important}` });
  await p.evaluate(() => scrollTo(0, (51.5 / 81) * (document.documentElement.scrollHeight - innerHeight)));
  await p.waitForTimeout(1500);
  const buf = await p.screenshot({ clip: { x: 150, y: 560, width: 200, height: 200 } });
  console.log(JSON.stringify(g), buf.length);
  await p.context().close();
}
await b.close();
