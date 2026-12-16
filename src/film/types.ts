import type gsap from "gsap";

/** Passed to every build function. */
export type FilmCtx = {
  /** The paused master timeline, in ABSOLUTE film seconds (0..TOTAL). Scrubbed by scroll. Add tweens at absolute times. */
  tl: gsap.core.Timeline;
  /** The .world element (everything rendered by Stage.tsx). */
  root: HTMLElement;
  /** Portrait layout (max-aspect-ratio: 4/5): phone art variants + phone framing. */
  mobile: boolean;
  /** Her dove, his dove (fixed overlay, owned by components/Dove.tsx). */
  doves: [HTMLElement, HTMLElement];
  q: <T extends Element = HTMLElement>(sel: string) => T[];
  /**
   * Register a pure renderer of film time t (called on every master update, forward or backward, and after resize).
   * Prefer this over many tweens for anything camera-dependent: same t => same pixels.
   */
  frame: (fn: (t: number) => void) => void;
  /**
   * Register ambient life (breathing, sway, wingbeats, drifting sparkles), called every animation frame with
   * s = now() (src/film/clock.ts, seconds) and the current film time t. Must be smooth sines/drifts:
   * no opacity pulsing, no flashing, nothing faster than 3 cycles per second.
   */
  ambient: (fn: (s: number, t: number) => void) => void;
};
