// Sangeet: same garden, dusk to night. Fairy lights switch on, doves land on a string, Arushi spins, couple sways, foliage wipes to daylight.
import { Layer, Art } from "../engine/art";
import { Card } from "../components/copy";
import { poses } from "../engine/pose";
import { land, takeoff, place, type Pt } from "../engine/dove";
import type { SceneCtx } from "../engine/types";
import "./sangeet.css";

// String geometry: y(x) = b + 4*s*x*(1-x), as a fraction of the .strings box (box height in sangeet.css must match BOX).
const BOX = { d: 0.42, m: 0.21 };
const STR = [
  { b: 0.16, s: 0.12, n: 9 },
  { b: 0.38, s: 0.16, n: 9 },
  { b: 0.6, s: 0.1, n: 7 },
];
const sy = (k: number, x: number) => STR[k].b + 4 * STR[k].s * x * (1 - x);
const LANT = [
  { k: 1, x: 0.3 },
  { k: 1, x: 0.64 },
  { k: 2, x: 0.18 },
  { k: 2, x: 0.8 },
];
const PERCH = { d: [0.7, 0.8], m: [0.6, 0.8] };
const perch = (mobile: boolean, i: number): Pt => {
  const x = PERCH[mobile ? "m" : "d"][i];
  return [x, sy(0, x) * BOX[mobile ? "m" : "d"]];
};
const pct = (n: number) => n * 100 + "%";
const POSES = (dir: string, n: number) => Array.from({ length: n }, (_, i) => `chars/sangeet/${dir}-${i}`);

export function View() {
  let bi = 0;
  const pd = [0, 1].map((i) => perch(false, i)),
    pm = [0, 1].map((i) => perch(true, i));
  return (
    <>
      <div className="sg" aria-hidden="true">
        <div className="cam">
          <div className="par sky"><Layer scene="sangeet" name="sky" /></div>
          <div className="par far"><Layer scene="sangeet" name="far" /></div>
          <div className="par mid"><Layer scene="sangeet" name="mid" /></div>
          <div className="dusk" />
          <div className="par st">
            <div className="stage">
              {(["jatin", "arushi"] as const).map((who) => (
                <div className={"slot " + who} key={who}>
                  <div className="fig">
                    <div className="bob">
                      <div className="flare">
                        {POSES(who, who === "jatin" ? 4 : 6).map((p, i, a) => (
                          <Art key={p} path={p} className={"pose" + (i === (who === "jatin" ? a.length - 1 : 0) ? " rest" : "")} />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="par fg"><Layer scene="sangeet" name="fg" /></div>
        </div>
        <div className="glow"><Art path="props/sangeet-glow" /></div>
        <div className="strings">
          <div className="sgrp">
            <Art path="props/sangeet-lights" className="lt" />
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              {STR.map((s, k) => (
                <path key={k} d={`M0 ${s.b * 100} Q50 ${(s.b + 2 * s.s) * 100} 100 ${s.b * 100}`} vectorEffect="non-scaling-stroke" />
              ))}
            </svg>
            {STR.map((s, k) =>
              Array.from({ length: s.n }, (_, j) => {
                const x = 0.04 + (0.92 * j) / (s.n - 1);
                return <i className="bulb" key={bi++} style={{ left: pct(x), top: pct(sy(k, x)) }} />;
              }),
            )}
            {LANT.map((l, i) => (
              <i className="lantern" key={i} style={{ left: pct(l.x), top: pct(sy(l.k, l.x)) }} />
            ))}
          </div>
        </div>
        <canvas className="tw" />
        <div className="daylight" />
        {(["l", "r"] as const).map((s) => (
          <div className={"fol " + s} key={s}>
            <Art path={"props/foliage-" + (s === "l" ? "left" : "right")} className="dk" />
            <Art path={"props/foliage-" + (s === "l" ? "left" : "right")} className="wm" />
          </div>
        ))}
        {[0, 1].map((i) => (
          <Art
            key={i}
            path="doves/perch"
            className="still"
            // desktop/phone perch points, picked in CSS
          />
        ))}
        <style>{`.s3 .still:nth-of-type(1){--dx:${pct(PERCH.d[0])};--dy:${pct(pd[0][1])};--mx:${pct(PERCH.m[0])};--my:${pct(pm[0][1])}}.s3 .still:nth-of-type(2){--dx:${pct(PERCH.d[1])};--dy:${pct(pd[1][1])};--mx:${pct(PERCH.m[1])};--my:${pct(pm[1][1])}}`}</style>
      </div>
      <div className="cardbox">
        <article>
          <Card i={1} />
        </article>
      </div>
    </>
  );
}

// Deterministic twinkle field: everything is a pure function of progress p (0..1), drawn only on timeline updates.
function twinkler(cv: HTMLCanvasElement, n: number) {
  let s = 7;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const pts = Array.from({ length: n }, () => ({ x: rnd(), y: rnd(), ph: rnd(), sp: 3 + rnd() * 4, gold: rnd() < 0.6, r: 1.4 + rnd() * 2.4, vy: 0.04 + rnd() * 0.08 }));
  const g = cv.getContext("2d")!;
  return (p: number) => {
    const dpr = Math.min(devicePixelRatio || 1, 1), w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    if (p <= 0 || p >= 1) return;
    const env = Math.sin(Math.PI * p);
    for (const q of pts) {
      const a = env * Math.max(0, Math.sin(2 * Math.PI * (q.ph + p * q.sp))) ** 2;
      if (a < 0.02) continue;
      const x = q.x * w, y = (((q.y - q.vy * p * 3) % 1) + 1) % 1 * h, r = q.r * (0.6 + a);
      g.fillStyle = q.gold ? `rgba(255,214,120,${a})` : `rgba(235,240,255,${a})`;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.fillRect(x - r * 3, y - 0.5, r * 6, 1); g.fillRect(x - 0.5, y - r * 3, 1, r * 6);
    }
  };
}

export const holds = [9.9];

export function build({ tl, duration: d, mobile, doves, q }: SceneCtx) {
  const u = (p: number) => p * d;
  const [dA, dB] = doves;
  const $ = (s: string) => q(s);
  const fig = (w: string) => $(`.${w} .fig`), bob = (w: string) => $(`.${w} .bob`), flare = (w: string) => $(`.${w} .flare`);
  const frames = (w: string) => $(`.${w} .pose`);

  // ---- camera + 4-layer parallax (sky .1, far .25, mid .5, fg 1), continuous truck over the whole scene
  const trk = mobile ? 4 : 5;
  for (const [sel, f] of [[".par.sky", 0.1], [".par.far", 0.25], [".par.mid", 0.5], [".par.st", 0.6], [".par.fg", 1]] as const)
    tl.fromTo($(sel), { xPercent: trk * f }, { xPercent: -trk * f, duration: d, ease: "none" }, 0);
  const cam = $(".cam");
  tl.set(cam, { transformOrigin: mobile ? "50% 82%" : "68% 80%" }, 0)
    .fromTo(cam, { scale: 1 }, { scale: mobile ? 1.12 : 1.09, duration: u(0.3), ease: "power2.inOut" }, u(0.25))
    .to(cam, { scale: mobile ? 1.2 : 1.15, duration: d - u(0.55), ease: "none" }, u(0.55));

  // ---- dusk to night: warm tint fades off sky/far/mid
  tl.from($(".dusk"), { opacity: 0.66, duration: u(0.25), ease: "power1.inOut" }, 0);

  // ---- foliage clears at start, wipes across to daylight at end (cool to warm)
  const [fl, fr] = [$(".fol.l"), $(".fol.r")];
  tl.set(fl, { transformOrigin: "0% 60%" }, 0).set(fr, { transformOrigin: "100% 60%" }, 0);
  const cover = { xPercent: 70, scale: 1.6, rotation: 4 };
  tl.from(fl, { ...cover, duration: u(0.22), ease: "power2.out" }, 0)
    .from(fr, { xPercent: -70, scale: 1.6, rotation: -4, duration: u(0.22), ease: "power2.out" }, 0.1)
    .to(fl, { ...cover, duration: u(0.17), ease: "power2.in" }, u(0.83))
    .to(fr, { xPercent: -70, scale: 1.6, rotation: -4, duration: u(0.17), ease: "power2.in" }, u(0.83))
    .fromTo($(".fol .wm"), { opacity: 0 }, { opacity: 1, duration: u(0.14), ease: "none", immediateRender: false }, u(0.85))
    .fromTo($(".daylight"), { opacity: 0 }, { opacity: 0.92, duration: u(0.1), ease: "power1.in", immediateRender: false }, u(0.9));
  // ---- fairy lights: staggered groups, then warm glow, then gentle breathing
  const lights = $(".sgrp");
  tl.from(lights, { xPercent: 2.5, duration: u(0.2), ease: "power2.out" }, 0)
    .from($(".bulb"), { opacity: 0, scale: 0.2, duration: 0.4, ease: "power2.out", stagger: (i) => Math.floor(i / 3) * 0.28 }, u(0.06))
    .from($(".glow"), { opacity: 0, duration: u(0.1), ease: "sine.inOut" }, u(0.19))
    .to($(".glow"), { opacity: 0.8, duration: 2.2, ease: "sine.inOut", yoyo: true, repeat: 3 }, u(0.3));
  const lant = $(".lantern");
  tl.fromTo(lant, { rotation: -3 }, { rotation: 3, duration: 1.8, ease: "sine.inOut", yoyo: true, repeat: 4, stagger: 0.25 }, 0);

  // ---- doves land on string 0, string dips; leave at 80 %
  const pA = perch(mobile, 0), pB = perch(mobile, 1), sc = mobile ? 0.5 : 0.6;
  place(tl, dA, [1.15, 0.12], 0, "glide", sc);
  place(tl, dB, [1.2, 0.18], 0, "glide", sc);
  land(tl, dA, [[1.15, 0.12], [0.95, 0.08], [pA[0] + 0.12, pA[1] - 0.06], pA], u(0.09), u(0.13), sc);
  land(tl, dB, [[1.2, 0.18], [1.0, 0.14], [pB[0] + 0.1, pB[1] - 0.05], pB], u(0.11), u(0.13), sc);
  tl.to(lights, { y: 5, duration: 0.25, ease: "power2.out" }, u(0.24))
    .to(lights, { y: 0, duration: 0.9, ease: "back.out(3)" }, u(0.24) + 0.25);
  takeoff(tl, dA, [pA, [pA[0] + 0.08, pA[1] - 0.07], [1.0, 0.05], [1.15, 0.1]], u(0.8), u(0.18), { scale: [sc, sc] });
  takeoff(tl, dB, [pB, [pB[0] + 0.06, pB[1] - 0.06], [1.05, 0.1], [1.2, 0.16]], u(0.82), u(0.16), { scale: [sc, sc] });
  tl.to(lights, { y: 3, duration: 0.15 }, u(0.8)).to(lights, { y: 0, duration: 0.8, ease: "elastic.out(1,0.3)" }, u(0.8) + 0.15);

  // ---- characters
  for (const w of ["jatin", "arushi"]) tl.set(frames(w), { autoAlpha: 0, immediateRender: true }, 0).set(frames(w)[0], { autoAlpha: 1 }, 0);
  const idle = (w: string, s: number) =>
    tl.to(fig(w), { rotation: 1.2 * s, duration: 0.9, ease: "sine.inOut" }, 0)
      .to(fig(w), { rotation: -1.2 * s, duration: 1.8, ease: "sine.inOut" }, ">")
      .to(fig(w), { rotation: 0, duration: 0.9, ease: "sine.inOut" }, ">");
  idle("arushi", 1); idle("jatin", -1);

  // Jatin raises his arms (25-45 %): 4 key poses + rise and torso sway
  const t1 = u(0.27);
  poses(tl, frames("jatin"), [0, 1, 2, 3], t1, 1.2, [0, 0.4, 0.8, 1.2]);
  tl.to(bob("jatin"), { yPercent: -2, duration: 0.6, ease: "power2.out" }, t1)
    .to(fig("jatin"), { rotation: -1.5, duration: 0.4, ease: "sine.inOut" }, t1)
    .to(fig("jatin"), { rotation: 1.5, duration: 0.8, ease: "sine.inOut" }, ">")
    .to(fig("jatin"), { rotation: 0, duration: 0.5, ease: "sine.inOut" }, ">")
    .to(bob("jatin"), { yPercent: 0, duration: 0.9, ease: "power2.inOut" }, u(0.46));

  // Arushi spins twice (each pose 0.3 s), rise on the spin, skirt flare with delayed settle
  const sq = [0, 1, 2, 3, 4, 5, 1, 2, 3, 4, 5], t2 = u(0.27), sd = sq.length * 0.3;
  poses(tl, frames("arushi"), sq, t2, sd, sq.map((_, k) => k * 0.3));
  tl.set(flare("arushi"), { transformOrigin: "50% 100%" }, 0)
    .to(bob("arushi"), { yPercent: -3, duration: 0.5, ease: "power2.out" }, t2 + 0.1)
    .to(flare("arushi"), { scaleX: 1.06, duration: 0.6, ease: "power2.out" }, t2 + 0.2)
    .to(bob("arushi"), { yPercent: 0, duration: 0.8, ease: "back.out(2)" }, t2 + sd - 0.1)
    .to(flare("arushi"), { scaleX: 1, duration: 0.9, ease: "back.out(2.5)" }, t2 + sd + 0.1);

  // Dance sway (55-95 %): counter-phase rotation and bob
  const t3 = u(0.55), a = 2.6;
  const sway = (w: string, s: number, bobPhase: number) => {
    tl.to(fig(w), { rotation: -a * s, duration: 0.75, ease: "sine.inOut" }, t3)
      .to(fig(w), { rotation: a * s, duration: 1.5, ease: "sine.inOut" }, ">")
      .to(fig(w), { rotation: -a * s, duration: 1.5, ease: "sine.inOut" }, ">")
      .to(fig(w), { rotation: a * s * 0.6, duration: 1.5, ease: "sine.inOut" }, ">")
      .to(fig(w), { rotation: 0, duration: 0.75, ease: "sine.inOut" }, ">");
    tl.fromTo(bob(w), { yPercent: 0 }, { yPercent: -1.4, duration: 0.75, ease: "sine.inOut", yoyo: true, repeat: 7, immediateRender: false }, t3 + bobPhase);
  };
  sway("jatin", 1, 0);
  sway("arushi", -1, 0.375);

  // ---- event card: opacity 0 -> 1, rise 16 px, settled before the hold
  tl.from($("article"), { opacity: 0, y: 16, duration: 0.9, ease: "power2.out" }, u(0.55));

  // ---- twinkles
  const cv = $("canvas.tw")[0] as HTMLCanvasElement | undefined;
  if (cv) {
    const draw = twinkler(cv, mobile ? 36 : 64), P = { v: 0 }, clear = () => draw(0);
    tl.fromTo(P, { v: 0 }, { v: 1, duration: u(0.4), ease: "none", onUpdate: () => draw(P.v), onComplete: clear, onReverseComplete: clear, immediateRender: false }, u(0.55));
  }

  tl.set({}, {}, d); // pin timeline length to the scene duration
}
