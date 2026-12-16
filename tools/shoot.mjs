// Screenshots of the film at given film times. Usage: node tools/shoot.mjs <width> <height> <t1,t2,...> [outdir]
// e.g. node tools/shoot.mjs 1440 900 0,5,12.5,20 shots/check   -> shots/check/1440-12.5.png
import fs from "node:fs";
import { launch, serve, openFilm } from "./browser.mjs";
const [w = 1440, h = 900, ts = "0", out = "shots/check"] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openFilm(browser, srv.url, +w, +h);
  for (const t of ts.split(",").map(Number)) {
    await page.evaluate((t) => window.__film.frame(t, t), t);
    await page.screenshot({ path: `${out}/${w}-${t}.png` });
  }
  if (errors.length) console.log("PAGE ERRORS:\n" + errors.join("\n"));
  console.log("saved to", out);
} finally {
  await browser.close();
  await srv.close();
}
