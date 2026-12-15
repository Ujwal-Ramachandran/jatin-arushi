import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { config as c } from "../../data";

const Dove = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M2 14c4 1 7-1 9-5 .6 2 2 3.500 4 4 2-.5 4-2 7-6-1 5-4 10-9 10-4 0-8-1-11-3z" />
  </svg>
);

type P = {
  current: number;
  playing: boolean;
  speed: number;
  quiet: boolean;
  music: boolean;
  onToggle: () => void;
  onSpeed: () => void;
  onMusic: () => void;
  onGo: (i: number) => void;
};

export function Controls({ current, playing, speed, quiet, music, onToggle, onSpeed, onMusic, onGo }: P) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null),
    nav = useRef<HTMLElement>(null),
    wrap = useRef<HTMLDivElement>(null),
    first = useRef(true);

  // expand from the round button's corner, items staggered
  useEffect(() => {
    const el = nav.current!;
    const mobile = matchMedia("(max-aspect-ratio: 4/5)").matches;
    const origin = mobile ? "100% 0%" : "0% 0%";
    const items = el.querySelectorAll("button");
    const instant = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.001 : 1;
    if (first.current) {
      first.current = false;
      gsap.set(el, { autoAlpha: 0, scale: 0.2, transformOrigin: origin });
      return;
    }
    gsap.killTweensOf([el, items]);
    if (open) {
      gsap.set(el, { transformOrigin: origin });
      gsap.to(el, { autoAlpha: 1, scale: 1, duration: 0.5 * instant, ease: "back.out(1.5)" });
      gsap.fromTo(items, { autoAlpha: 0, x: mobile ? 14 : -14 }, { autoAlpha: 1, x: 0, duration: 0.35 * instant, stagger: 0.05 * instant, delay: 0.12 * instant, ease: "power2.out" });
      (el.querySelector('[aria-current="step"]') as HTMLElement | null)?.focus({ preventScroll: true });
    } else gsap.to(el, { autoAlpha: 0, scale: 0.2, duration: 0.28 * instant, ease: "power2.in" });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    const down = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", down);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", down);
    };
  }, [open]);

  return (
    <>
      <div className="idx" ref={wrap}>
        <button
          ref={btn}
          className="idx-toggle"
          aria-expanded={open}
          aria-controls="chapters"
          aria-label={open ? "Close chapter index" : "Open chapter index"}
          onClick={() => setOpen(!open)}
        >
          <svg className="ring" viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="21" pathLength="100" />
          </svg>
          <span>0{current + 1}</span>
        </button>
        <nav id="chapters" ref={nav} aria-label="Chapters" inert={!open} style={{ "--cur": current } as React.CSSProperties}>
          <div className="idx-line" aria-hidden="true">
            <i />
            <b>
              <Dove />
            </b>
          </div>
          {c.labels.map((x, i) => (
            <button
              key={x}
              aria-label={x}
              aria-current={i === current ? "step" : undefined}
              onClick={() => {
                onGo(i);
                setOpen(false);
                btn.current?.focus();
              }}
            >
              <span>0{i + 1}</span>
              <span>{x}</span>
            </button>
          ))}
        </nav>
      </div>
      <div className="film-progress" aria-hidden="true">
        <i />
      </div>
      <footer>
        {!quiet && (
          <>
            <button className="transport" aria-label={playing ? "Pause" : "Play"} onClick={onToggle}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {playing ? <path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z" /> : <path d="M8 4.500v15l12-7.500z" />}
              </svg>
              <span>{playing ? "Pause" : "Play"}</span>
            </button>
            <button className="speed" aria-label={speed + "× playback speed"} onClick={onSpeed}>
              {speed}×
            </button>
          </>
        )}
        <button className="music" aria-pressed={music} onClick={onMusic}>
          Music {music ? "on" : "off"}
        </button>
      </footer>
    </>
  );
}
