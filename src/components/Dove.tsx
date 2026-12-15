// The two persistent story doves. Flapping is AMBIENT (ticker, independent of scroll); position/mode come from scene timelines (engine/dove.ts).
import { useEffect } from "react";
import gsap from "gsap";
import { src } from "../engine/art";
import "./dove.css";

const FRAMES = ["flap-0", "flap-1", "flap-2", "flap-3", "glide", "perch"];
const CLS = ["f0", "f1", "f2", "f3", "gl", "pe"];
const CYCLE = [0, 1, 2, 3, 2, 1]; // flap-0 -> 3 -> 0
const flapAt = (t: number, rate: number) => String(CYCLE[Math.floor(t * rate * 6) % 6]); // rate = flaps per second

// Missing art falls back to the old single dove so the film still reads.
const fallback = (e: React.SyntheticEvent<HTMLImageElement>) => {
  const i = e.currentTarget;
  if (!i.dataset.fb) { i.dataset.fb = "1"; i.src = "./dove.webp"; }
};

export function Doves() {
  useEffect(() => {
    const ds = ["dove-a", "dove-b"].map((id) => document.getElementById(id)!);
    const tick = (time: number) => ds.forEach((d, i) => {
      const t = time + i * 0.37, mode = d.dataset.mode;
      // per-dove phase and rate so the pair is never in sync
      const f = mode === "flap" ? flapAt(t, 4 + i * 0.4)
        : mode === "glide" ? ((t + i * 0.9) % (2.6 + i * 0.5) < 0.6 ? flapAt(t, 3) : "g")
        : "p";
      if (d.dataset.f !== f) d.dataset.f = f;
    });
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);
  return (
    <div className="flock" aria-hidden="true">
      {["a", "b"].map((k) => (
        <div className={"dove d" + k} id={"dove-" + k} key={k} data-mode="glide" data-f="g">
          <div className="flip"><div className="hop"><div className="breathe">
            {FRAMES.map((f, n) => <img key={f} className={CLS[n]} src={src("doves/" + f)} alt="" draggable={false} onError={fallback} />)}
          </div></div></div>
        </div>
      ))}
    </div>
  );
}
