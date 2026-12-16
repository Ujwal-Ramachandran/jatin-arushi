import { launch, serve, openFilm } from "../tools/browser.mjs";
const [w, h] = process.argv.slice(2).map(Number);
const srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openFilm(browser, srv.url, w, h);
  const r = await page.evaluate(async () => {
    const A = ["dove-a", "dove-b"].map((id) => document.getElementById(id));
    const out = [[], []], face = [[], []], f3 = [];
    for (let k = 0; k <= 83 * 30; k++) {
      const t = k / 30; window.__clock = t;
      window.__film.frame(t, t);
      A.forEach((el, i) => {
        const b = el.getBoundingClientRect();
        out[i].push([b.x + b.width / 2, b.y + b.height / 2]);
        face[i].push(Math.sign(+el.querySelector(".flip").style.transform.match(/scaleX\(([-\d.]+)/)[1]));
      });
      if (t >= 58 && t < 66) f3.push(+A[0].querySelector("img.f3").style.opacity);
    }
    return { out, face, f3 };
  });
  const diag = Math.hypot(w, h);
  r.out.forEach((p, i) => {
    let max = 0, at = 0;
    for (let k = 1; k < p.length; k++) { const d = Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]) / diag; if (d > max) { max = d; at = k / 30; } }
    const flips = []; for (let k = 1; k < r.face[i].length; k++) if (r.face[i][k] !== r.face[i][k - 1]) flips.push((k / 30).toFixed(1));
    console.log(`dove ${i}: max jump ${(max * 100).toFixed(2)}% of diag at t=${at.toFixed(2)}; facing sign changes at`, flips.join(","));
  });
  let peaks = 0; for (let k = 1; k < r.f3.length - 1; k++) if (r.f3[k] > 0.4 && r.f3[k - 1] <= 0.4 && r.f3[k] > 0.4) peaks++;
  console.log("a@49", r.out[0].slice(1465,1480).map(p=>p.map(Math.round).join(":")).join(" "));
  console.log("dove a wingbeats/s over t58-66 (flap):", (peaks / 8).toFixed(2));
  if (errors.length) console.log(errors.join("\n"));
} finally { await browser.close(); await srv.close(); }
