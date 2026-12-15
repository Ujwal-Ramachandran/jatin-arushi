import "./delhi.css";
import gsap from "gsap";
import { config } from "../../data";
import { Art, Layer } from "../engine/art";
import { poses } from "../engine/pose";
import { fly, land, place, takeoff, type Pt } from "../engine/dove";
import type { SceneCtx } from "../engine/types";

const FRAMES = [0, 1, 2, 3, 4, 5];
const [date] = ["New Delhi · 23 – 24 January 2027"];
export const holds = [8.8];

export function View() {
  return (
    <>
      <div className="dl-world" aria-hidden="true">
        <div className="dl-w w-sky"><Layer scene="delhi" name="sky" /></div>
        <div className="dl-w w-far"><Layer scene="delhi" name="far" /></div>
        <div className="dl-w w-mid"><Layer scene="delhi" name="mid" /></div>
        <div className="dl-w w-rail">
          <Art path="props/delhi-railing" className="dl-railing" />
          <div className="still">
            <Art path="doves/perch" className="sd sd-a" />
            <Art path="doves/perch" className="sd sd-b" />
          </div>
        </div>
        <div className="dl-w w-pair">
          <div className="dl-pairbox">
            <div className="breath"><div className="lean"><div className="turn">
              {FRAMES.map((i) => <Art key={i} path={`chars/delhi/pair-${i}`} className="dl-frame" />)}
            </div></div></div>
          </div>
        </div>
        <div className="dl-w w-fg"><Layer scene="delhi" name="fg" /></div>
        <Art path="props/foliage-left" className="sweep sweep-l" />
        <Art path="props/foliage-right" className="sweep sweep-r" />
      </div>
      <article className="dl-copy">
        <h1 className="dl-names">{config.names}</h1>
        <p className="dl-invite">{config.invite}</p>
        <p className="dl-date">{date}</p>
      </article>
    </>
  );
}

export function build({ tl, duration: D, q, doves: [a, b], mobile }: SceneCtx) {
  const one = (s: string) => q(s)[0];
  const T = (f: number) => f * D; // fraction -> seconds
  const RAIL1 = mobile ? 0.4 : 0.63, RAIL0 = RAIL1 + 0.3, PERCH = 0.03; // visible rail line (viewport frac) settled / at start
  const pa: Pt = [mobile ? 0.3 : 0.6, RAIL0 - PERCH], pb: Pt = [mobile ? 0.72 : 0.74, RAIL0 - PERCH];
  const pa1: Pt = [pa[0], RAIL1 - PERCH], pb1: Pt = [pb[0], RAIL1 - PERCH];
  const pan = [T(0.28), T(0.55) - T(0.28)] as const; // start, length of camera pan
  const ease = "power2.inOut";

  /* foliage sweep clears the arrival, covers the cut */
  const sw = q(".sweep");
  tl.set(sw, { autoAlpha: 1 }, 0);
  tl.fromTo(one(".sweep-l"), { xPercent: 0, rotation: 0 }, { xPercent: -105, rotation: -4, duration: T(0.12), ease: "power2.in" }, 0.1)
    .fromTo(one(".sweep-r"), { xPercent: 0, rotation: 0 }, { xPercent: 105, rotation: 4, duration: T(0.12), ease: "power2.in" }, 0.3)
    .fromTo(one(".sweep-l"), { xPercent: -105, rotation: -4 }, { xPercent: 0, rotation: 0, duration: T(0.14), ease: "power2.out" }, T(0.86))
    .fromTo(one(".sweep-r"), { xPercent: 105, rotation: 4 }, { xPercent: 0, rotation: 0, duration: T(0.135), ease: "power2.out" }, T(0.865));

  /* camera: high on the temple -> down to the couple. parallax sky .1 / far .25 / mid .5 / rail,pair,fg 1 */
  const cam = (s: string, y0: number, z0?: number) =>
    tl.from(one(s), { yPercent: y0, scale: z0 ?? 1, transformOrigin: "50% 100%", duration: pan[1], ease }, pan[0]);
  cam(".w-sky", 3, 1);
  cam(".w-far", 7.5, 1);
  cam(".w-mid", 15, 1);
  cam(".w-rail", (RAIL0 - RAIL1) * 100);
  cam(".w-pair", 125);
  cam(".w-fg", 30);
  // continuous camera push-in from t=0 through the pan (no still stretch during arrival); ends on the CSS default scale
  for (const [sel, z] of [[".w-sky", 1.0], [".w-far", 1.0], [".w-mid", 1.0], [".w-fg", 1.0]] as const)
    tl.from(one(sel + " .layer"), { scale: z, transformOrigin: "50% 100%", duration: T(0.55), ease: "none" }, 0);
  // temple is already framed at t=0 (start high): slow settle-in before the pan, then drift down/out at the end
  tl.to(q(".w-far, .w-mid, .w-fg"), { yPercent: (i) => [-1.5, -3, -5][i], duration: T(0.2), ease: "sine.inOut" }, T(0.8));

  /* doves arrive, land on the railing, ride it down with the camera */
  place(tl, a, [0.62, 0.18], 0, "flap");
  place(tl, b, [0.7, 0.22], 0, "flap");
  land(tl, a, [[0.62, 0.18], [0.5, 0.42], [0.36, 0.56], pa], 0.4, 2.8);
  land(tl, b, [[0.7, 0.22], [0.88, 0.45], [0.84, 0.66], pb], 0.9, 2.5);
  for (const [d, p0, p1] of [[a, pa, pa1], [b, pb, pb1]] as const)
    tl.fromTo(d, { y: () => p0[1] * innerHeight }, { y: () => p1[1] * innerHeight, duration: pan[1], ease }, pan[0]);

  /* couple: painted poses + whole-body motion */
  const frames = q(".dl-frame");
  poses(tl, frames, FRAMES, 0, 0, [0, T(0.3), T(0.355), T(0.41), T(0.465), T(0.52)]);
  const br = 1.4;
  tl.to(one(".breath"), { scaleY: 1.016, y: -3, transformOrigin: "50% 100%", duration: br, ease: "sine.inOut", yoyo: true, repeat: Math.floor(D / br) - 1 }, 0)
    .fromTo(one(".lean"), { rotation: -1 }, { rotation: 1, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: 3, transformOrigin: "50% 100%" }, 0)
    // she leans toward him, he turns toward her: overlapping, counter-rotating
    .to(one(".turn"), { rotation: -5, transformOrigin: "72% 90%", duration: T(0.1), ease }, T(0.3))
    .to(one(".turn"), { rotation: -3, transformOrigin: "72% 90%", duration: T(0.1), ease }, T(0.46))
    .to(one(".lean"), { x: -6, duration: T(0.1), ease }, T(0.34));

  /* names write in, then invite + date rise */
  tl.fromTo(one(".dl-names"), { "--p": -12 }, { "--p": 112, duration: 2.2, ease: "power1.inOut" }, T(0.57))
    .fromTo(one(".dl-invite"), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power2.out" }, T(0.57) + 2.1)
    .fromTo(one(".dl-date"), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power2.out" }, T(0.57) + 2.6);

  /* depart: doves lift off to the upper right (Haldi picks them up there) */
  takeoff(tl, a, [pa1, [0.82, 0.3], [1.15, 0.1]], T(0.8), T(0.2));
  takeoff(tl, b, [pb1, [0.95, 0.38], [1.2, 0.16]], T(0.82), T(0.18));
  void fly; void gsap;
}
