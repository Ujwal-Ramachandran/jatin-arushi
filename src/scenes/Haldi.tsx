import gsap from "gsap";
import "./haldi.css";
import { Layer, Art, src } from "../engine/art";
import { poses } from "../engine/pose";
import { place, fly, land, takeoff, type Pt } from "../engine/dove";
import { Card } from "../components/copy";
import type { SceneCtx } from "../engine/types";

const D = 15; // config.seconds for Haldi; build() scales everything from ctx.duration
export const holds = [D * 0.675]; // middle of the 55-80 % read
const PERCH_Y = 0.16; // where on the cage box the doves sit (fraction of its height); tune to the art
const DOVE_SCALE = 0.7;
const FRAMES = [0, 1, 2, 3, 4, 5];

export function View() {
  return (
    <div className="haldi">
      <div className="hc-cam">
        <Layer scene="haldi" name="sky" />
        <Layer scene="haldi" name="far" />
        <Layer scene="haldi" name="mid" />
        <div className="hc-garland hc-g1"><Art path="props/haldi-garland" /></div>
        <div className="hc-garland hc-g2"><Art path="props/haldi-garland" /></div>
        <div className="hc-cage">
          <div className="hc-kick">
            <Art path="props/haldi-cage" />
            <Art path="doves/perch" className="still a" />
            <Art path="doves/perch" className="still b" />
          </div>
        </div>
        <div className="hc-pair">
          <div className="hc-body">
            <div className="hc-frames">
              {FRAMES.map((n) => (
                <Art key={n} path={`chars/haldi/pair-${n}`} className={"hc-f" + (n === 2 ? " on" : "")} />
              ))}
              <Art path="chars/haldi/turmeric" className="hc-t" />
            </div>
          </div>
        </div>
        <Layer scene="haldi" name="fg" />
      </div>
      <canvas className="hc-fx" />
      <div className="hc-copy">
        <article className="hc-card"><Card i={0} /></article>
      </div>
      <div className="hc-fol hc-fl"><Art path="props/foliage-left" /></div>
      <div className="hc-fol hc-fr"><Art path="props/foliage-right" /></div>
      <div className="hc-dusk" />
    </div>
  );
}

// deterministic PRNG so particles are identical on every scrub
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function build({ root, tl, duration, mobile, doves, q }: SceneCtx) {
  const d = duration, T = (f: number) => f * d; // fractions of the scene
  const one = <T extends HTMLElement = HTMLElement>(s: string) => q<T>(s)[0];
  const cam = one(".hc-cam"), pair = one(".hc-pair"), body = one(".hc-body"), frames = one(".hc-frames");
  const cage = one(".hc-cage"), kick = one(".hc-kick");
  const [a, b] = doves;

  // geometry first, before any tween moves things
  const W = innerWidth, H = innerHeight, r = cage.getBoundingClientRect();
  const fx = r.width ? (r.left + r.width / 2) / W : 0.5, fy = r.width ? (r.top + r.height * PERCH_Y) / H : 0.2;
  gsap.set(cam, { transformOrigin: `${fx * 100}% ${fy * 100}%` }); // the perch is the camera's fixed point, so perched doves never slide

  // --- camera: wide -> in -> couple push -> ease out; parallax truck across sky/far/mid/pair/fg
  tl.fromTo(cam, { scale: 1.08 }, { scale: 1, duration: T(0.25), ease: "power2.out" }, 0)
    .to(cam, { scale: 1.04, duration: T(0.25), ease: "sine.inOut" }, T(0.25))
    .to(cam, { scale: 1.015, duration: T(0.25), ease: "sine.inOut" }, T(0.55))
    .to(cam, { scale: 1, duration: T(0.2), ease: "sine.inOut" }, T(0.8));
  const truck = 2.5; // vw, must stay under the 3 % layer overscan
  ([[".layer.sky", 0.1], [".layer.far", 0.25], [".layer.mid", 0.5], [".hc-pair", 0.8], [".layer.fg", 1]] as const).forEach(([s, k]) =>
    tl.fromTo(one(s), { x: `${k * truck}vw` }, { x: `${-k * truck}vw`, duration: d, ease: "power1.inOut" }, 0),
  );
  // couple push-in during contact, settle after
  tl.to(pair, { scale: 1.07, duration: T(0.2), ease: "power2.inOut" }, T(0.27))
    .to(pair, { scale: 1.02, duration: T(0.3), ease: "sine.inOut" }, T(0.58));

  // --- sway: pivot at top, offset phases
  tl.fromTo(one(".hc-g1"), { rotation: -2.5 }, { rotation: 2.5, duration: d / 5, ease: "sine.inOut", repeat: 4, yoyo: true }, 0)
    .fromTo(one(".hc-g2"), { rotation: 3 }, { rotation: -3, duration: d / 6, ease: "sine.inOut", repeat: 5, yoyo: true }, 0)
    .fromTo(cage, { rotation: -2 }, { rotation: 3, duration: d / 6, ease: "sine.inOut", repeat: 5, yoyo: true }, 0);
  const swing = (at: number, amps: number[]) => {
    amps.forEach((v, k) => tl.to(kick, { rotation: v, duration: 0.22 + k * 0.04, ease: k ? "sine.inOut" : "power2.out" }, k ? ">" : at));
  };
  swing(T(0.23), [5, -3, 4, -2.5, 1, 0]); // landing (both doves touch down ~3.5-3.8 s)
  swing(T(0.8), [-4, 3, -3, 2, 0]); // takeoff

  // --- doves: enter top-right, land on the cage, lift off to top-right
  const A: Pt = [fx - 0.022, fy], B: Pt = [fx + 0.028, fy + 0.004];
  place(tl, a, [1.15, 0.1], 0, "flap", DOVE_SCALE);
  place(tl, b, [1.2, 0.16], 0, "flap", DOVE_SCALE);
  fly(tl, a, [[1.15, 0.1], [0.98, 0.05], [fx + 0.16, 0.07]], 0.1, T(0.1), { scale: [DOVE_SCALE, DOVE_SCALE] });
  land(tl, a, [[fx + 0.16, 0.07], [fx + 0.07, fy - 0.09], A], 0.1 + T(0.1), T(0.13), DOVE_SCALE);
  fly(tl, b, [[1.2, 0.16], [1.0, 0.1], [fx + 0.2, 0.1]], 0.4, T(0.1), { scale: [DOVE_SCALE, DOVE_SCALE] });
  land(tl, b, [[fx + 0.2, 0.1], [fx + 0.1, fy - 0.08], B], 0.4 + T(0.1), T(0.13), DOVE_SCALE);
  takeoff(tl, a, [A, [fx + 0.12, fy - 0.1], [1.15, 0.12]], T(0.8), T(0.16), { scale: [DOVE_SCALE, DOVE_SCALE] });
  takeoff(tl, b, [B, [fx + 0.16, fy - 0.08], [1.2, 0.18]], T(0.8) + 0.3, T(0.16), { scale: [DOVE_SCALE, DOVE_SCALE] });

  // --- action: reach -> contact (6.0 s) -> laugh -> retract. Key poses + whole-body motion.
  const contact = T(0.4);
  poses(tl, Array.from(frames.querySelectorAll(".hc-f")), [0, 1, 2, 3, 4, 5], 0, T(0.55), [0, T(0.25) + 1, contact, contact + 0.65, contact + 1.25, T(0.55)]);
  tl.fromTo(one(".hc-t"), { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power1.out" }, contact);
  tl.to(body, { rotation: 4, duration: contact - T(0.25), ease: "power2.inOut" }, T(0.25)) // she leans in (origin hips)
    .to(body, { rotation: -4, duration: 0.5, ease: "power3.out" }, contact) // he recoils
    .to(body, { rotation: 0, duration: T(0.55) - contact - 1, ease: "power2.inOut" }, contact + 1);
  for (let k = 0; k < 3; k++) // laughter bobs
    tl.to(body, { y: -10 + k * 2, duration: 0.12, ease: "power2.out" }, contact + 0.2 + k * 0.32)
      .to(body, { y: 0, duration: 0.14, ease: "power2.in" }, ">");
  tl.fromTo(frames, { scaleY: 1 }, { scaleY: 1.012, duration: 2.5, ease: "sine.inOut", repeat: Math.ceil(d / 2.5) - 1, yoyo: true }, 0); // breathing

  // --- card
  const card = one(".hc-card");
  tl.fromTo(card, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.9, ease: "power2.out" }, T(0.56))
    .to(card, { opacity: 0, y: -8, duration: 0.6, ease: "power1.in" }, T(0.82));

  // --- foliage: clears at the start, sweeps back across (and dusk tint) at the end
  const fl = one(".hc-fl"), fr = one(".hc-fr");
  tl.fromTo(fl, { xPercent: 100, rotation: 0 }, { xPercent: 0, rotation: -7, duration: T(0.18), ease: "power2.inOut" }, 0)
    .fromTo(fr, { xPercent: -100, rotation: 0 }, { xPercent: 0, rotation: 7, duration: T(0.18), ease: "power2.inOut" }, 0.15)
    .fromTo(fl, { xPercent: 0, rotation: 7 }, { xPercent: 100, rotation: 0, duration: T(0.14), ease: "power2.inOut", immediateRender: false }, T(0.85))
    .fromTo(fr, { xPercent: 0, rotation: -7 }, { xPercent: -100, rotation: 0, duration: T(0.14), ease: "power2.inOut", immediateRender: false }, T(0.85) + 0.15)
    .to(one(".hc-dusk"), { opacity: 1, duration: T(0.15), ease: "sine.in" }, T(0.85));

  // --- particles: marigold petals + gold sparks rise 55-80 %, positions are pure functions of progress
  const cv = one<HTMLCanvasElement>(".hc-fx"), g = cv.getContext("2d");
  if (!g) return;
  const load = (p: string) => { const i = new Image(); i.src = src(p); return i; };
  const petal = load("fx/marigold"), spark = load("fx/spark");
  const ok = (i: HTMLImageElement) => i.complete && i.naturalWidth > 0;
  const rnd = rng(7), N = mobile ? 30 : 60;
  const ps = Array.from({ length: N }, (_, i) => ({
    spark: i % 3 === 0, b: 0.55 + rnd() * 0.15, life: 0.2 + rnd() * 0.1,
    x: mobile ? 0.08 + rnd() * 0.84 : 0.05 + rnd() * 0.6, y: 0.88 + rnd() * 0.1, rise: 0.45 + rnd() * 0.4,
    amp: 0.02 + rnd() * 0.04, ph: rnd() * 6.28, sz: 14 + rnd() * 12, rot: rnd() * 6.28, spin: (rnd() - 0.5) * 6,
  }));
  let cw = 0, ch = 0, dpr = 1;
  const prog = { p: 0 };
  tl.to(prog, {
    p: 1, duration: d, ease: "none",
    onUpdate() {
      if (innerWidth !== cw || innerHeight !== ch) {
        cw = innerWidth; ch = innerHeight; dpr = Math.min(devicePixelRatio || 1, 1.5);
        cv.width = cw * dpr; cv.height = ch * dpr;
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, cw, ch);
      if (prog.p < 0.54) return;
      for (const s of ps) {
        const u = (prog.p - s.b) / s.life;
        if (u <= 0 || u >= 1) continue;
        const x = (s.x + Math.sin(u * 5 + s.ph) * s.amp) * cw, y = (s.y - u * s.rise) * ch;
        const sz = s.spark ? s.sz * 0.6 * (0.7 + 0.3 * Math.sin(u * 30 + s.ph)) : s.sz;
        g.globalAlpha = Math.sin(Math.PI * u) ** 0.8;
        const img = s.spark ? spark : petal;
        g.save();
        g.translate(x, y);
        g.rotate(s.rot + u * s.spin);
        if (ok(img)) g.drawImage(img, -sz / 2, -sz / 2, sz, sz);
        else { // art missing: plain shapes keep the scene readable
          g.fillStyle = s.spark ? "#ffd95a" : "#f08a1c";
          g.beginPath(); g.ellipse(0, 0, sz / 2, s.spark ? sz / 2 : sz / 3, 0, 0, 6.283); g.fill();
        }
        g.restore();
      }
      g.globalAlpha = 1;
    },
  }, 0);
  void root;
}
