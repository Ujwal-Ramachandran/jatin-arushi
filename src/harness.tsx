// Dev-only: render ONE scene full-screen with its timeline paused. /harness.html?scene=Delhi&t=4
// window.tl.time(t) seeks; ?play=1 plays. Not part of the production build.
import { useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import gsap from "gsap";
import "@fontsource/marcellus/latin-400.css";
import "@fontsource/pinyon-script/latin-400.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-600-italic.css";
import "../style.css";
import { config } from "../data";
import { Doves } from "./components/Dove";
import type { SceneModule } from "./engine/types";
import * as TwoSkies from "./scenes/TwoSkies";
import * as Delhi from "./scenes/Delhi";
import * as Haldi from "./scenes/Haldi";
import * as Sangeet from "./scenes/Sangeet";
import * as Shaadi from "./scenes/Shaadi";
import * as Blessings from "./scenes/Blessings";

const order: Record<string, SceneModule> = { TwoSkies, Delhi, Haldi, Sangeet, Shaadi, Blessings };
const qs = new URLSearchParams(location.search),
  name = qs.get("scene") ?? "Delhi",
  landing = name === "Landing",
  i = landing ? 0 : Object.keys(order).indexOf(name),
  m = order[landing ? "TwoSkies" : name],
  duration = landing ? 3 : config.seconds[i];

function App() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = ref.current!,
      tl = gsap.timeline({ paused: true }),
      doves = [document.getElementById("dove-a")!, document.getElementById("dove-b")!] as [HTMLElement, HTMLElement];
    const ctx = { root, tl, duration, doves, mobile: matchMedia("(max-aspect-ratio: 4/5)").matches, q: (s: string) => Array.from(root.querySelectorAll(s)) as any };
    if (landing) (TwoSkies as any).buildLanding(ctx);
    else m.build(ctx);
    tl.time(+(qs.get("t") ?? 0));
    if (qs.get("play")) tl.play();
    (window as any).tl = tl;
    return () => { tl.kill(); };
  }, []);
  return (
    <main style={{ position: "fixed", inset: 0, overflow: "hidden" }}>
      <section ref={ref} className={"s" + i} aria-label={config.labels[i]} style={{ position: "absolute", inset: 0, visibility: "visible" }}>
        <m.View />
      </section>
      <Doves />
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
