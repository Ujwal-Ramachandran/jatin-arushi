import type gsap from "gsap";
import type { JSX } from "react";

/** Passed to every scene builder. Fill `tl` from 0 to exactly `duration` (film seconds at 1x). */
export type SceneCtx = {
  root: HTMLElement; // the scene's <section>
  tl: gsap.core.Timeline;
  duration: number;
  mobile: boolean; // portrait / phone layout (max-aspect-ratio 4/5)
  doves: [HTMLElement, HTMLElement]; // her dove, his dove (persistent, owned by Dove.tsx)
  q: <T extends HTMLElement = HTMLElement>(sel: string) => T[]; // query scoped to root
};

export type SceneModule = {
  /** Renders the scene's world (aria-hidden) and its <article> copy. Default CSS state = readable composed still (used for reduced motion). */
  View: () => JSX.Element;
  /** Builds the scroll-scrubbed timeline. Use from()/fromTo() so the static CSS state stays the readable one. */
  build: (ctx: SceneCtx) => void;
  /** Local seconds where autoplay holds ~3.5s for reading. */
  holds?: number[];
};
