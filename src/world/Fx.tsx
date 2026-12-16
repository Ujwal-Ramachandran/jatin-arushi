// Fx: sangeet fairy lights + shaadi diyas (stage plane) and a screen canvas of night sparkles and falling petals.
// Everything is a pure function of film time t (deterministic PRNG); ambient s only adds gentle sway/wobble. Nothing flashes.
import { B, night, ramp } from "../film/plan";
import { now } from "../film/clock";
import { at } from "../film/Stage";
import { src } from "../engine/art";
import type { FilmCtx } from "../film/types";
import "./fx.css";

const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (u: number) => u * u * (3 - 2 * u);
const rnd = (a: number, b: number, c = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };

// two light strings; the first passes through PERCH.string (1.62..1.68, ~0.135)
type Str = { x0: number; x1: number; y0: number; sag: number; m: number; h: number; n: number };
const STRINGS: Str[] = [
  { x0: 1.02, x1: 1.98, y0: 0.04, sag: 0.095, m: 0.72, h: 0.17, n: 22 },
  { x0: 1.1, x1: 1.9, y0: -0.045, sag: 0.08, m: 0.4, h: 0.15, n: 16 },
];
const ropeY = (s: Str, u: number) => s.sag * (1 - Math.pow((u - s.m) / (u < s.m ? s.m : 1 - s.m), 2)); // 0 at the ends, sag at u = m
const mobileNow = () => matchMedia("(max-aspect-ratio: 4/5)").matches;

export function FxStage() {
  const mob = mobileNow();
  const bulbs: { s: number; u: number; rank: number }[] = [];
  STRINGS.forEach((s, si) => { const n = mob ? Math.round(s.n * 0.7) : s.n; for (let k = 0; k < n; k++) bulbs.push({ s: si, u: 0.04 + (0.92 * k) / (n - 1), rank: 0 }); });
  [...bulbs].sort((a, b) => STRINGS[a.s].x0 + a.u * (STRINGS[a.s].x1 - STRINGS[a.s].x0) - (STRINGS[b.s].x0 + b.u * (STRINGS[b.s].x1 - STRINGS[b.s].x0))).forEach((b, r, all) => (b.rank = r / (all.length - 1)));
  return (
    <>
      {STRINGS.map((s, si) => {
        const pts = Array.from({ length: 25 }, (_, k) => `${(k / 24) * 100},${((ropeY(s, k / 24) / s.h) * 100).toFixed(2)}`).join(" ");
        return (
          <div key={si} className="fx-string" data-fx="string" style={{ ...at(s.x0, s.y0), width: `${(s.x1 - s.x0) * 100}vw`, height: `${s.h * 100}vh` }}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline className="fx-rope" points={pts} /></svg>
            {bulbs.filter((b) => b.s === si).map((b, k) => (
              <span key={k} className="fx-bulb" data-rank={b.rank.toFixed(4)} style={{ left: `${b.u * 100}%`, top: `${(ropeY(s, b.u) / s.h) * 100}%` }} />
            ))}
          </div>
        );
      })}
      {STRINGS.flatMap((s, si) => [0.2, 0.5, 0.8].map((u, k) => (
        <img key={si + "g" + k} className="fx-glow" src={src("props/sangeet-glow")} alt="" draggable={false}
          style={{ ...at(s.x0 + u * (s.x1 - s.x0), s.y0 + ropeY(s, u) + 0.03) }} />
      )))}
      {[-0.34, 0.34].map((dx, k) => (
        <div key={k} className="fx-diya" style={at(3.5 + dx, 0.97)}>
          <img src={src("props/shaadi-diya")} alt="" draggable={false} />
          <img className="fx-flame" src={src("props/shaadi-flame")} alt="" draggable={false} />
        </div>
      ))}
    </>
  );
}

export const FxOverlay = () => <canvas className="fx-canvas" />;

export function buildFx(ctx: FilmCtx) {
  const bulbs = ctx.q(".fx-bulb"), glows = ctx.q(".fx-glow"), flames = ctx.q(".fx-flame"), strings = ctx.q(".fx-string"), ropes = ctx.q(".fx-rope");
  const ranks = bulbs.map((b) => +b.dataset.rank!);
  const [l0, l1] = B.lightsOn, last = new Array(bulbs.length).fill(-1);

  // lights: each bulb fades in over 1.2 s (staggered across lightsOn) and out over 3 s (staggered across dawn)
  ctx.frame((t) => {
    bulbs.forEach((b, i) => {
      const on = sm(clamp((t - (l0 + ranks[i] * (l1 - l0 - 1.2))) / 1.2));
      const off = 1 - ramp(t, [B.dawn[0] + ranks[i] * 2.5, B.dawn[0] + ranks[i] * 2.5 + 3]);
      const o = +(on * off).toFixed(3);
      if (o !== last[i]) { last[i] = o; b.style.opacity = String(o); }
    });
    const nf = sm(clamp((night(t) - 0.1) / 0.8)), g = (0.7 * nf).toFixed(3);
    glows.forEach((el) => (el.style.opacity = g));
    ropes.forEach((el) => (el.style.opacity = nf.toFixed(3)));
  });

  // canvas fx
  const cv = ctx.root.querySelector<HTMLCanvasElement>(".fx-canvas")!, c2 = cv.getContext("2d")!;
  const img = (p: string) => { const i = new Image(); i.src = src(p); return i; };
  const spark = img("fx/spark"), petals = ["fx/rose", "fx/petal-white", "fx/marigold"].map(img);
  const NS = ctx.mobile ? 14 : 28, R = ctx.mobile ? 2.4 : 4;
  const spawn: number[] = []; // petal spawn times: rate eases in over 2 s
  for (let t = B.petals[0], acc = 0; t < 90; t += 0.01) { acc += R * sm(clamp((t - B.petals[0]) / 2)) * 0.01; while (acc >= 1) { spawn.push(t); acc -= 1; } }
  let cw = 0, ch = 0, dpr = 1, cleared = false;

  const draw = (s: number, t: number) => {
    const W = innerWidth, H = innerHeight, d = Math.min(devicePixelRatio || 1, 1.5);
    if (cw !== W || ch !== H || dpr !== d) { cw = W; ch = H; dpr = d; cv.width = Math.round(W * d); cv.height = Math.round(H * d); cleared = false; }
    const vis = sm(clamp((night(t) - 0.3) / 0.3)), showP = t > B.petals[0];
    if (!vis && !showP) { if (!cleared) { c2.clearRect(0, 0, cv.width, cv.height); cleared = true; } return; }
    cleared = false;
    c2.setTransform(d, 0, 0, d, 0, 0);
    c2.clearRect(0, 0, W, H);
    const k = ctx.mobile ? 0.8 : 1;
    if (vis > 0 && spark.complete && spark.naturalWidth) {
      for (let i = 0; i < NS; i++) {
        const L = 8 + 6 * rnd(i, 1), q = (t + L * rnd(i, 2)) / L, c = Math.floor(q), u = q - c;
        const env = sm(clamp((u * L) / 1.5)) * sm(clamp(((1 - u) * L) / 1.5)); // fades only at the ends of its life, >= 1.5 s
        const x = (0.05 + 0.9 * rnd(i, 3, c) + (rnd(i, 4, c) - 0.5) * 0.12 * u) * W + 14 * Math.sin((TAU * s) / 6 + i);
        const y = (0.45 + 0.5 * rnd(i, 5, c) - 0.22 * u) * H + 8 * Math.sin((TAU * s) / 8 + i * 1.7);
        const sz = (12 + 14 * rnd(i, 6)) * k;
        c2.globalAlpha = 0.85 * env * vis;
        c2.drawImage(spark, x - sz / 2, y - sz / 2, sz, sz);
      }
    }
    if (showP) {
      for (let j = 0; j < spawn.length; j++) {
        const age = t - spawn[j], life = 8 + 4 * rnd(j, 7);
        if (age < 0) break;
        if (age > life) continue;
        const im = petals[Math.floor(rnd(j, 8) * 3)];
        if (!im.complete || !im.naturalWidth) continue;
        const v = age / life, ph = rnd(j, 9) * TAU, dir = rnd(j, 10) < 0.5 ? -1 : 1;
        const x = (rnd(j, 11) * 1.1 - 0.05) * W + 0.035 * W * Math.sin(TAU * (age * 0.17) + ph) + (rnd(j, 12) - 0.5) * 0.12 * W * v + 6 * Math.sin((TAU * s) / 5 + j);
        const y = (-0.06 + 1.14 * v) * H;
        const sz = (18 + 16 * rnd(j, 13)) * k;
        c2.globalAlpha = sm(clamp(age)) * sm(clamp(life - age));
        c2.setTransform(d, 0, 0, d, x * d, y * d);
        c2.rotate(ph + dir * TAU * (0.1 + 0.3 * rnd(j, 14)) * age); // <= 0.4 rev/s
        c2.scale(0.55 + 0.45 * Math.abs(Math.cos(TAU * 0.2 * age + ph)), 1); // slow flutter, 0.4 Hz
        c2.drawImage(im, -sz / 2, -sz / 2, sz, sz);
      }
    }
    c2.globalAlpha = 1;
  };

  // gentle sway only: glows drift, flames lean <= 3.5 deg at 0.6 Hz, light strings swing <= 0.5 deg
  ctx.ambient((s, t) => {
    glows.forEach((el, i) => (el.style.transform = `translate(calc(-50% + ${(10 * Math.sin((TAU * s) / 9 + i)).toFixed(2)}px), calc(-50% + ${(5 * Math.sin((TAU * s) / 7 + i * 1.3)).toFixed(2)}px))`));
    strings.forEach((el, i) => (el.style.transform = `rotate(${(0.5 * Math.sin((TAU * s) / 8 + i * 2)).toFixed(3)}deg)`));
    flames.forEach((el, i) => (el.style.transform = `translateX(-50%) rotate(${(3.5 * Math.sin(TAU * 0.6 * s + i * 1.7)).toFixed(2)}deg) skewX(${(2 * Math.sin(TAU * 0.45 * s + i)).toFixed(2)}deg)`));
    draw(s, t);
  });
  ctx.frame((t) => draw(now(), t));
}
