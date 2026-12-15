import { chromium } from "playwright-core";
const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const page = await b.newPage({ timezoneId: "Asia/Singapore" });
page.on("pageerror", console.error);
for (let width of [390, 1440, 360, 430]) {
  await page.setViewportSize({
    width,
    height: { 390: 844, 1440: 900, 360: 740, 430: 932 }[width],
  });
  await page.goto("http://localhost:4173");
  await page.waitForTimeout(400);
  for (let [i, t] of [3, 17, 30, 46, 62, 75].entries()) {
    await page.evaluate(
      (t) =>
        window.scrollTo(
          0,
          (t / 78) * (document.documentElement.scrollHeight - innerHeight),
        ),
      t,
    );
    await page.waitForTimeout(200);
    await page.screenshot({ path: "/tmp/v" + width + "-" + i + ".jpg" });
  }
}
await b.close();
