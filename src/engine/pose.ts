import type gsap from "gsap";

export const XFADE = 0.15; // max crossfade between painted key poses (film seconds)

/**
 * Key-pose flipbook. frames = stacked absolutely-positioned images of one action.
 * Shows frames[seq[k]] at at + times[k] (default evenly spaced over duration).
 * Incoming pose fades in on top over XFADE, outgoing is hidden once covered: no opacity dip.
 * Combine with whole-body motion (bob, sway, head/torso rotation) on the parent.
 */
export function poses(
  tl: gsap.core.Timeline,
  frames: Element[],
  seq: number[],
  at: number,
  duration: number,
  times?: number[],
) {
  // Decode every pose up front so a hidden frame never pops in late the first time it shows.
  frames.forEach((f) => (f as HTMLImageElement).decode?.().catch(() => {}));
  const t = times ?? seq.map((_, k) => (k * duration) / seq.length);
  tl.set(frames, { autoAlpha: 0, zIndex: 0 }, at).set(frames[seq[0]], { autoAlpha: 1, zIndex: 1 }, at);
  for (let k = 1; k < seq.length; k++) {
    const a = frames[seq[k - 1]], b = frames[seq[k]];
    if (a === b) continue;
    const s = at + t[k] - XFADE;
    tl.set(b, { zIndex: k + 1 }, s)
      .to(b, { autoAlpha: 1, duration: XFADE, ease: "none" }, s)
      .set(a, { autoAlpha: 0 }, s + XFADE);
  }
}
