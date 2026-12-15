// Shaadi (scene 4, 16 s): temple daylight, Arushi walks the petal path, Jatin turns and folds his hands.
import gsap from "gsap";
import { Layer, Art, src } from "../engine/art";
import { poses } from "../engine/pose";
import * as dove from "../engine/dove";
import type { SceneCtx } from "../engine/types";
import { Card } from "../components/copy";
import "./shaadi.css";

// [left %, bottom %, size vh] of each diya along the path edges
const DIYAS = [[30, 10, 5.5], [70, 10, 5.5], [36, 26, 4], [64, 26, 4], [41, 38, 3], [59, 38, 3]];
const frames = (n: number) => Array.from({ length: n }, (_, k) => k);

export function View() {
  return (
    <>
      <div className="world sh-world" aria-hidden="true">
        <div className="sh-cam">
          <Layer scene="shaadi" name="sky" />
          <Layer scene="shaadi" name="far" />
          <Layer scene="shaadi" name="mid" />
          <div className="sh-stage">
            <div className="sh-path" />
            {DIYAS.map(([l, b, s], i) => (
              <div className="sh-diya" key={i} style={{ left: l + "%", bottom: b + "%", height: s + "vh" }}>
                <Art path="props/shaadi-diya" className="sh-diya-img" />
                <Art path="props/shaadi-flame" className="sh-flame" />
              </div>
            ))}
            <div className="sh-char sh-jatin"><div className="sh-rot"><div className="sh-breath">
              {frames(4).map((k) => <Art key={k} path={`chars/shaadi/jatin-${k}`} className="sh-pose jp" />)}
            </div></div></div>
            <div className="sh-char sh-arushi"><div className="sh-bob"><div className="sh-veil">
              {frames(6).map((k) => <Art key={k} path={`chars/shaadi/arushi-${k}`} className="sh-pose ap" />)}
            </div></div></div>
          </div>
          <Layer scene="shaadi" name="fg" />
        </div>
        <canvas className="sh-rose" />
        <Art path="props/foliage-left" className="sh-fol sh-fl" />
        <Art path="props/foliage-right" className="sh-fol sh-fr" />
        <div className="sh-still">
          <Art path="doves/perch" className="sh-sd sh-sd1" />
          <Art path="doves/perch" className="sh-sd sh-sd2" />
        </div>
      </div>
      <article className="sh-card">
        <Card i={2} />
      </article>
    </>
  );
}

// Deterministic falling rose petals: positions are a pure function of film time t, so scrubbing/reverse is exact.
function petals(tl: gsap.core.Timeline, canvas: HTMLCanvasElement, n: number, D: number) {
  const g = canvas.getContext("2d")!, img = new Image();
  img.src = src("fx/rose");
  let seed = 7;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const P = Array.from({ length: n }, () => ({ x: r(), y: r(), v: 0.05 + r() * 0.05, a: 0.015 + r() * 0.03, f: 0.5 + r() * 1.2, ph: r() * 6.28, s: 12 + r() * 14, rot: r() * 6.28, w: (r() - 0.5) * 3 }));
  let W = 0, H = 0, dpr = 1;
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  };
  const ro = new ResizeObserver(() => (canvas.isConnected ? size() : ro.disconnect()));
  ro.observe(canvas); // ponytail: observer lives until canvas is removed from DOM
  const st = { t: 0 };
  const clear = () => g.clearRect(0, 0, canvas.width, canvas.height);
  tl.fromTo(st, { t: 0 }, {
    t: D, duration: D, ease: "none",
    onUpdate() {
      if (!W) size();
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const ok = img.complete && img.naturalWidth > 0;
      for (const p of P) {
        const y = ((p.y + p.v * st.t) % 1.1) - 0.05, x = p.x + p.a * Math.sin(p.f * st.t + p.ph) + p.w * 0.004 * st.t;
        g.save(); g.translate(((x % 1) + 1) % 1 * W, y * H); g.rotate(p.rot + p.w * st.t);
        g.globalAlpha = 0.9 * Math.min(1, Math.min(y + 0.05, 1.05 - y) * 8);
        if (ok) g.drawImage(img, -p.s / 2, -p.s / 2, p.s, p.s * (img.naturalHeight / img.naturalWidth));
        else { g.fillStyle = "#b8283f"; g.beginPath(); g.ellipse(0, 0, p.s / 2, p.s / 3, 0, 0, 6.3); g.fill(); }
        g.restore();
      }
    },
    onComplete: clear, onReverseComplete: clear,
  }, 0);
}

export const holds = [10.8];

export function build({ root, tl, duration: D, mobile, doves: [da, db], q }: SceneCtx) {
  const at = (f: number) => f * D;
  const L = (n: string) => q(`.layer.${n}`);
  const [cam] = q(".sh-cam"), [stage] = q(".sh-stage"), [canvas] = q<HTMLCanvasElement>(".sh-rose");
  const [arushi] = q(".sh-arushi"), [bob] = q(".sh-bob"), [veil] = q(".sh-veil");
  const [jatin] = q(".sh-jatin"), [rot] = q(".sh-rot"), [breath] = q(".sh-breath");
  const [card] = q(".sh-card"), flames = q(".sh-flame");
  const [fl] = q(".sh-fl"), [fr] = q(".sh-fr");
  void root;

  // camera: crane down from the temple roof (0-25%), track her (25-80%), ease up as doves leave (80-100%)
  tl.fromTo(cam, { scale: 1.1, transformOrigin: "50% 18%" }, { scale: 1.03, duration: at(0.25), ease: "power2.inOut" }, 0)
    .to(cam, { scale: 1.06, transformOrigin: "50% 62%", duration: at(0.55), ease: "sine.inOut" }, at(0.25))
    .to(cam, { scale: 1.0, transformOrigin: "50% 50%", duration: at(0.2), ease: "sine.inOut" }, at(0.8));
  // parallax 0.1 / 0.25 / 0.5 / 1x of a 5.5% yPercent crane, then slow lateral tracking drift
  const crane: [Element[] | Element, number, number][] = [[L("sky"), 0.6, -0.3], [L("far"), 1.5, -0.8], [L("mid"), 3, -1.6], [L("fg"), 5.5, -3]];
  for (const [t, y, x] of crane) {
    tl.fromTo(t, { yPercent: y }, { yPercent: 0, duration: at(0.25), ease: "power2.inOut" }, 0)
      .fromTo(t, { xPercent: 0 }, { xPercent: x, duration: at(0.75), ease: "sine.inOut" }, at(0.25));
  }
  tl.fromTo(stage, { yPercent: 3.4 }, { yPercent: 0, duration: at(0.25), ease: "power2.inOut" }, 0)
    .fromTo(stage, { xPercent: 0 }, { xPercent: -1.6, duration: at(0.75), ease: "sine.inOut" }, at(0.25));

  // foliage clears 0-22%, returns 86-100%
  const cover = mobile ? 70 : 55;
  tl.fromTo(fl, { xPercent: cover }, { xPercent: 0, duration: at(0.22), ease: "power2.inOut" }, 0)
    .fromTo(fr, { xPercent: -cover }, { xPercent: 0, duration: at(0.22), ease: "power2.inOut" }, 0.1)
    .fromTo(fl, { xPercent: 0 }, { xPercent: cover, duration: at(0.14), ease: "power2.in", immediateRender: false }, at(0.86))
    .fromTo(fr, { xPercent: 0 }, { xPercent: -cover, duration: at(0.14), ease: "power2.in", immediateRender: false }, at(0.88));

  // diya flames: offset sine flicker; every tween ends <= D so the timeline length stays exact
  flames.forEach((f, i) => {
    const d = 0.32 + 0.06 * i, s = i * 0.13, rep = Math.floor((D - s) / d) - 1;
    gsap.set(f, { transformOrigin: "50% 100%" });
    tl.fromTo(f, { opacity: 0.72, scaleY: 0.86, scaleX: 1.04 }, { opacity: 1, scaleY: 1.1, scaleX: 0.95, duration: d, ease: "sine.inOut", yoyo: true, repeat: rep }, s);
  });

  petals(tl, canvas, mobile ? 36 : 64, D);

  // doves arrive from top-right, land on the temple roof edge; depart together to Blessings' start points
  const roofA: dove.Pt = mobile ? [0.36, 0.17] : [0.44, 0.17], roofB: dove.Pt = mobile ? [0.64, 0.19] : [0.56, 0.17];
  dove.place(tl, da, [1.15, 0.1], 0, "flap", 0.8);
  dove.place(tl, db, [1.2, 0.16], 0, "flap", 0.8);
  dove.land(tl, da, [[1.15, 0.1], [0.85, 0.08], [0.6, 0.12], roofA], 0.5, at(0.25) - 0.5, 0.6);
  dove.land(tl, db, [[1.2, 0.16], [0.9, 0.13], [0.7, 0.16], roofB], 0.9, at(0.25) - 0.9, 0.6);
  dove.takeoff(tl, da, [roofA, [0.3, 0.07], [0.36, 0.22], [0.4, 0.3]], at(0.8), at(0.2), { mode: "glide", scale: [0.6, 0.8] });
  dove.takeoff(tl, db, [roofB, [0.7, 0.06], [0.64, 0.22], [0.6, 0.3]], at(0.82), at(0.18), { mode: "glide", scale: [0.6, 0.8] });

  // Arushi walks the path: 13 steps x 0.36 s, 0.12 s per painted frame; she recedes (scale 1.2 -> 1)
  const W0 = at(0.25), STEP = 0.36, N = 13, WALK = N * STEP;
  const ap = q(".ap"), jp = q(".jp");
  const seq = Array.from({ length: Math.round(WALK / 0.12) }, (_, k) => k % 6).concat(0);
  poses(tl, ap, seq, W0, WALK, seq.map((_, k) => Math.min(k * 0.12, WALK)));
  gsap.set(arushi, { transformOrigin: "50% 100%" });
  tl.fromTo(arushi, { yPercent: 140, xPercent: -22, scale: 1.2 }, { yPercent: 0, xPercent: 0, scale: 1, duration: WALK, ease: "none" }, W0)
    .fromTo(bob, { yPercent: 0 }, { yPercent: -1.3, duration: STEP / 2, ease: "sine.out", yoyo: true, repeat: N * 2 - 1 }, W0)
    .fromTo(veil, { rotation: -1.6, transformOrigin: "50% 12%" }, { rotation: 1.6, duration: STEP, ease: "sine.inOut", yoyo: true, repeat: N - 1 }, W0 + 0.1)
    .to(veil, { rotation: 0, duration: 0.8, ease: "sine.out" }, W0 + WALK + 0.1)
    .fromTo(bob, { scaleY: 1, transformOrigin: "50% 100%" }, { scaleY: 1.008, duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: Math.floor((D - W0 - WALK) / 1.4) - 1, immediateRender: false }, W0 + WALK);
  // before she appears she is below the frame (yPercent 140), so nothing floats mid-air.

  // Jatin: turns toward her at the end of her walk (poses 0..3), then folds hands, small bow, idle breath
  const T = W0 + WALK - 1.1;
  poses(tl, jp, [0, 1, 2, 3], T, 3.2, [0, 0.9, 1.8, 2.7]);
  tl.fromTo(rot, { rotation: 0, transformOrigin: "50% 92%" }, { rotation: -2.5, duration: 0.9, ease: "power2.inOut", yoyo: true, repeat: 1 }, T + 0.5)
    .fromTo(rot, { rotation: 0 }, { rotation: 3, duration: 0.5, ease: "sine.inOut", yoyo: true, repeat: 1, immediateRender: false }, T + 2.8)
    .fromTo(breath, { scaleY: 1, transformOrigin: "50% 100%" }, { scaleY: 1.01, duration: 1.5, ease: "sine.inOut", yoyo: true, repeat: Math.floor(D / 1.5) - 1 }, 0);

  // card readable 55-65%, leaves before the foliage returns
  tl.fromTo(card, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: at(0.1), ease: "power2.out" }, at(0.55))
    .fromTo(card, { opacity: 1 }, { opacity: 0, duration: at(0.05), ease: "power1.in", immediateRender: false }, at(0.84));

  tl.set({}, {}, D); // pin exact duration
}
