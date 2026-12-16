// Reduced-motion version: a normal scrolling page of composed stills (existing art only). No motion at all.
import { useEffect } from "react";
import { config as c } from "../../data";
import { Art, Layer } from "../engine/art";
import { Card, Countdown } from "./copy";
import "./calm.css";

type Still = { scene: string; layers?: boolean; chars: [string, number][]; props?: string[] };
// per chapter: bg scene, characters [path, left %], props
const STILLS: Still[] = [
  { scene: "twoskies", layers: false, chars: [], props: ["props/globe"] },
  { scene: "delhi", chars: [["chars/delhi/pair-0", 50]] },
  { scene: "haldi", chars: [["chars/haldi/pair-2", 50]] },
  { scene: "sangeet", chars: [["chars/sangeet/jatin-2", 38], ["chars/sangeet/arushi-0", 62]] },
  { scene: "shaadi", chars: [["chars/shaadi/jatin-2", 40], ["chars/shaadi/arushi-2", 60]] },
  { scene: "blessings", chars: [], props: ["props/blessings-branch"] },
];

function Copy({ i }: { i: number }) {
  if (i === 0) return <>{c.intro.map((l) => <p key={l}>{l}</p>)}</>;
  if (i === 1)
    return (
      <>
        <small>23 – 24 January 2027 · New Delhi</small>
        <h1>{c.names}</h1>
        <p>{c.invite}</p>
      </>
    );
  if (i === 5) return <Countdown />;
  return <Card i={i - 2} />;
}

export function Calm({ onPlay, onChapter }: { onPlay: () => void; onChapter: (i: number) => void }) {
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && onChapter(+(e.target as HTMLElement).dataset.i!)),
      { threshold: 0.5 },
    );
    document.querySelectorAll(".calm-ch").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [onChapter]);

  return (
    <div className="calm">
      <header className="calm-top">
        <h1 className="landing-names">{c.names}</h1>
        <p className="landing-dates">23 – 24 January 2027 · New Delhi</p>
        <p className="calm-note">Animations are reduced on your device. Tap Play to watch the film.</p>
        <button className="play" aria-label="Play the film" onClick={onPlay}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 4.5v15l12-7.5z" />
          </svg>
          <span>Play</span>
        </button>
      </header>
      {STILLS.map((s, i) => (
        <section className="calm-ch" id={"calm-" + i} data-i={i} aria-label={c.labels[i]} key={i}>
          <div className="calm-still" aria-hidden="true">
            {s.layers === false ? <Layer scene={s.scene} name="sky" /> : (["sky", "far", "mid"] as const).map((n) => <Layer key={n} scene={s.scene} name={n} />)}
            {s.props?.map((p) => <Art key={p} path={p} className={"calm-prop " + p.split("/")[1]} />)}
            {s.chars.map(([p, x]) => <div key={p} className="calm-char" style={{ left: x + "%" }}><Art path={p} /></div>)}
            {s.scene !== "twoskies" && <Layer scene={s.scene} name="fg" />}
            {i > 0 && <Art path="doves/perch" className="calm-dove" />}
          </div>
          <article className="calm-copy">
            <Copy i={i} />
          </article>
        </section>
      ))}
    </div>
  );
}
