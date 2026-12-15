// Blessings / Countdown (scene 5, 9 s): ivory paper, botanical emblem, two doves settle on the branch.
import gsap from "gsap";
import { Layer, Art } from "../engine/art";
import * as dove from "../engine/dove";
import type { SceneCtx } from "../engine/types";
import { Countdown } from "../components/copy";
import "./blessings.css";

export function View() {
  return (
    <>
      <div className="world bl-world" aria-hidden="true">
        <div className="bl-cam">
          <Layer scene="blessings" name="sky" />
          <Layer scene="blessings" name="far" />
          <Layer scene="blessings" name="mid" />
          <Art path="props/blessings-emblem" className="bl-emblem" />
          <Art path="props/blessings-branch" className="bl-branch" />
          <Layer scene="blessings" name="fg" />
        </div>
        <Art path="props/foliage-left" className="bl-fol bl-fl" />
        <Art path="props/foliage-right" className="bl-fol bl-fr" />
        <div className="bl-still">
          <Art path="doves/perch" className="bl-sd bl-sd1" />
          <Art path="doves/perch" className="bl-sd bl-sd2" />
        </div>
      </div>
      <article className="bl-card">
        <Countdown />
      </article>
    </>
  );
}

export const holds: number[] = []; // nothing to hold: the final frame is the hold

export function build({ tl, duration: D, mobile, doves: [da, db], q }: SceneCtx) {
  const at = (f: number) => f * D;
  const L = (n: string) => q(`.layer.${n}`);
  const [cam] = q(".bl-cam"), [card] = q(".bl-card"), [emblem] = q(".bl-emblem"), [fl] = q(".bl-fl"), [fr] = q(".bl-fr");
  const head = q(".bl-card > small, .bl-card > h1, .bl-card > .clock, .bl-card > p");
  const sign = q(".bl-card > em, .bl-card > div:not(.clock)");

  // camera: very slow push all the way through, plus paper-layer drift (0.1/0.25/0.5/1x)
  tl.fromTo(cam, { scale: 1, transformOrigin: "50% 50%" }, { scale: 1.02, duration: D, ease: "none" }, 0);
  ([[L("sky"), 0.3], [L("far"), 0.75], [L("mid"), 1.5], [L("fg"), 3]] as [Element[], number][]).forEach(([t, y]) =>
    tl.fromTo(t, { yPercent: y }, { yPercent: -y, duration: D, ease: "none" }, 0));

  // foliage left over from Shaadi clears
  const cover = 100;
  tl.fromTo(fl, { xPercent: cover }, { xPercent: 0, duration: at(0.2), ease: "power2.inOut" }, 0)
    .fromTo(fr, { xPercent: -cover }, { xPercent: 0, duration: at(0.2), ease: "power2.inOut" }, 0.1);

  // 0-25%: emblem draws in, doves glide in from Shaadi's end points and settle facing each other
  gsap.set(emblem, { transformOrigin: "50% 100%" });
  tl.fromTo(emblem, { scale: 0.96, clipPath: "inset(100% 0% 0% 0%)" }, { scale: 1, clipPath: "inset(0% 0% 0% 0%)", duration: at(0.25), ease: "power2.out" }, 0);
  const pa: dove.Pt = mobile ? [0.36, 0.3] : [0.2, 0.5], pb: dove.Pt = mobile ? [0.64, 0.3] : [0.36, 0.5];
  dove.place(tl, da, [0.4, 0.3], 0, "glide", 0.8);
  dove.place(tl, db, [0.6, 0.3], 0, "glide", 0.8);
  dove.land(tl, da, [[0.4, 0.3], [0.3, 0.36], pa], 0.1, at(0.25) - 0.1, 0.6);
  dove.land(tl, db, [[0.6, 0.3], [0.5, 0.38], pb], 0.3, at(0.25) - 0.3, 0.6);

  // 25-55% timer + blessing, 55-80% sign-off
  tl.fromTo(card, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power1.out" }, at(0.25))
    .fromTo(head, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out", stagger: 0.35 }, at(0.25))
    .fromTo(sign, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out", stagger: 0.25 }, at(0.55));

  // idle: botanical sway +-1.5deg (sine), whole scene; ends before D
  tl.fromTo(emblem, { rotation: 0 }, { rotation: 1.5, duration: D / 4, ease: "sine.inOut", yoyo: true, repeat: 2, immediateRender: false }, at(0.25));
  tl.set({}, {}, D);
}
