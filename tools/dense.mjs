// Saves a frame every STEP seconds: node tools/dense.mjs OUT STEP FROM TO [WxH ...]
import fs from "node:fs";
import { launch, serve } from "./browser.mjs";
const [out = "frames", step = "0.2", from = "0", to = "75", ...sizes] =
  process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await launch(),
  srv = await serve({ built: true });
for (const size of sizes.length ? sizes : ["1440x900", "390x844"]) {
  const [width, height] = size.split("x").map(Number);
  const p = await b.newPage({ viewport: { width, height } });
  p.on("pageerror", (e) => console.error(String(e)));
  await p.goto(srv.url);
  await p.waitForFunction(() => window.__film?.ready);
  for (let t = +from; t <= +to + 1e-6; t += +step) {
    await p.evaluate(
      (t) => window.__film.frame(window.__film.playAt(t), t * 1.3 + 3),
      t,
    );
    await p.screenshot({
      path: `${out}/${width}-${t.toFixed(2).padStart(5, "0")}.jpg`,
      quality: 85,
    });
  }
  await p.close();
}
await b.close();
await srv.close();
