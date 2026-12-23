import { launch, openFilm, serve } from "./tools/browser.mjs";
import fs from "node:fs";
let b = await launch(),
  srv = await serve({ built: true });
fs.mkdirSync("review", { recursive: true });
try {
  await Promise.all(
    [
      [390, 844],
      [1440, 900],
    ].map(async ([w, h]) => {
      const p = await b.newPage({ viewport: { width: w, height: h } });
      p.on("pageerror", (e) => console.error(e));
      p.on("console", (m) => {
        if (m.type() === "error") console.error(m.text());
      });
      await p.goto(srv.url);
      await p.waitForFunction(() => window.__film?.ready);
      for (let t of (
        process.argv[2] ||
        "0,5,8.9,10.5,12.7,15,17,19.6,21,23,24.6,27.8,29.6,32.5,35,37.7,39.8,42.7,45.3,46.85,48.8,50.5,52.5,56,59.8,62,64.9,66.3,68.8,71,74"
      )
        .split(",")
        .map(Number)) {
        await p.evaluate(
          (t) => window.__film.frame(window.__film.playAt(t), t * 1.3 + 3),
          t,
        );
        await p.screenshot({
          path: "review/" + w + "-" + t + ".jpg",
          quality: 90,
        });
      }
      await p.close();
    }),
  );
} finally {
  await b.close();
  await srv.close();
}
