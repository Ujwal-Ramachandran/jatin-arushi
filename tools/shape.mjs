// Reports any picture drawn out of its true shape by more than 12%.
import { launch, serve } from "./browser.mjs";
const free = /^(fx\/|02\/(Bay|Harbour)-Glints)/; // spinning petals, water light
const b = await launch(),
  srv = await serve({ built: true });
let bad = 0;
for (const [width, height] of [
  [1920, 930],
  [1536, 700],
  [1440, 900],
  [1024, 768],
  [820, 1180],
  [390, 760],
  [360, 640],
]) {
  const p = await b.newPage({ viewport: { width, height } });
  await p.goto(srv.url);
  await p.waitForFunction(() => window.__film?.ready);
  const log = await p.evaluate(() => {
    window.__shape = {};
    for (let t = 0; t <= 75; t += 0.5)
      window.__film.frame(window.__film.playAt(t), t);
    return window.__shape;
  });
  const list = Object.entries(log)
    .filter(([k, r]) => r > 1.12 && !free.test(k))
    .sort((a, b) => b[1] - a[1]);
  bad += list.length;
  console.log(
    width + "x" + height,
    list.length ? "" : "ok",
    list.map(([k, r]) => k + " " + r.toFixed(2)).join(", "),
  );
  await p.close();
}
await b.close();
await srv.close();
process.exit(bad ? 1 : 0);
