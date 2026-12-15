import gsap from "gsap";

export type Pt = [number, number]; // viewport fractions [x, y]
export type FlyOpts = { scale?: [number, number]; mode?: "flap" | "glide" };
export type Mode = "flap" | "glide" | "perch";

// Dove DOM (see Dove.tsx): .dove (x,y,scale,bank) > .flip (scaleX) > .hop (crouch/bounce) > .breathe > frames.
// Mode lives in data-mode and is set with tl.set, so scrubbing backwards restores it. Frames are cycled by the ambient ticker in Dove.tsx.
const part = (d: HTMLElement, s: string) => d.querySelector<HTMLElement>(s)!;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Reversibly set flap/glide/perch at time `at`. */
export function setMode(tl: gsap.core.Timeline, dove: HTMLElement, mode: Mode, at: number) {
  tl.set(dove, { attr: { "data-mode": mode } }, at);
}

/** Direct placement from inside an onUpdate: px position, facing from travel (dx,dy), bank clamped to +-12deg. */
export function steer(dove: HTMLElement, x: number, y: number, dx: number, dy: number, scale = 1, bank = 1) {
  const dir = dx < 0 ? -1 : 1; // stateless on purpose: same input, same pose, whichever way the timeline arrived
  const climb = (Math.atan2(-dy, Math.abs(dx) + 1e-6) * 180) / Math.PI;
  gsap.set(dove, { x, y, scale, rotation: clamp(-dir * climb * 0.5 * bank, -12, 12) });
  gsap.set(part(dove, ".flip"), { scaleX: dir });
}

/** Catmull-Rom through pts; returns position and tangent at u in 0..1 (fractions). */
export function curve(pts: Pt[]) {
  const n = pts.length - 1;
  return (u: number) => {
    const s = clamp(u, 0, 1) * n, i = Math.min(Math.floor(s), n - 1), t = s - i;
    const a = pts[Math.max(i - 1, 0)], b = pts[i], c = pts[i + 1], d = pts[Math.min(i + 2, n)];
    const f = (k: 0 | 1) => {
      const [p0, p1, p2, p3] = [a[k], b[k], c[k], d[k]];
      const q1 = p2 - p0, q2 = 2 * p0 - 5 * p1 + 4 * p2 - p3, q3 = -p0 + 3 * p1 - 3 * p2 + p3;
      return [0.5 * (2 * p1 + q1 * t + q2 * t * t + q3 * t * t * t), 0.5 * (q1 + 2 * q2 * t + 3 * q3 * t * t)];
    };
    const [x, dx] = f(0), [y, dy] = f(1);
    return { x, y, dx, dy };
  };
}

/** Instantly put a dove at pt (e.g. offscreen entry) in a mode, at time `at`. */
export function place(tl: gsap.core.Timeline, dove: HTMLElement, pt: Pt, at: number, mode: Mode = "flap", scale = 1) {
  tl.set(dove, { x: () => pt[0] * innerWidth, y: () => pt[1] * innerHeight, scale, rotation: 0 }, at);
  setMode(tl, dove, mode, at);
}

function run(tl: gsap.core.Timeline, dove: HTMLElement, pts: Pt[], at: number, duration: number, ease: string, scale: [number, number], _landing = false) {
  const c = curve(pts), st = { u: 0 }, flip = part(dove, ".flip");
  // Reversibility: every rendered state is a pure function of u (bank ramps to 0 at both ends, scale = s0..s1), and the ends are
  // also anchored with tl.set, so any seek from either direction lands on the same transform. Consecutive segments must share scale at the joint.
  const end = (u: 0 | 1) => { const q = c(u); return { x: () => q.x * innerWidth, y: () => q.y * innerHeight, scale: scale[u], rotation: 0 }; };
  const face = (u: 0 | 1) => ({ scaleX: Math.abs(c(u).dx) > 1e-4 ? Math.sign(c(u).dx) : 1 });
  tl.set(dove, end(0), at).set(flip, face(0), at);
  // Hand-rolled Catmull-Rom instead of MotionPathPlugin: viewport fractions are re-read on every render, so resize needs no refresh.
  tl.to(st, {
    u: 1, duration, ease,
    onUpdate: () => {
      const q = c(st.u), ramp = Math.min(1, st.u * 6, (1 - st.u) * 6);
      steer(dove, q.x * innerWidth, q.y * innerHeight, q.dx * innerWidth, q.dy * innerHeight, scale[0] + (scale[1] - scale[0]) * st.u, ramp);
    },
  }, at);
  tl.set(dove, end(1), at + duration).set(flip, face(1), at + duration);
}

/** Fly a smooth curve through pts, tangent-oriented, banking +-12deg. */
export function fly(tl: gsap.core.Timeline, dove: HTMLElement, pts: Pt[], at: number, duration: number, opts: FlyOpts = {}) {
  if (opts.mode) setMode(tl, dove, opts.mode, at);
  run(tl, dove, pts, at, duration, "sine.inOut", opts.scale ?? [1, 1], false);
}

/** Final approach with spread-wing glide, decelerating, settle with a small bounce; ends perched at the last point. */
export function land(tl: gsap.core.Timeline, dove: HTMLElement, pts: Pt[], at: number, duration: number, scale = 1) {
  setMode(tl, dove, "glide", at);
  run(tl, dove, pts, at, duration, "power2.out", [scale, scale], true);
  setMode(tl, dove, "perch", at + duration);
  tl.to(part(dove, ".hop"), { y: -7, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.out" }, at + duration);
}

/** Crouch (0.28s), fast flaps (~4/s), climb away along pts. */
export function takeoff(tl: gsap.core.Timeline, dove: HTMLElement, pts: Pt[], at: number, duration: number, opts: FlyOpts = {}) {
  const crouch = 0.28, hop = part(dove, ".hop");
  tl.to(hop, { scaleY: 0.86, y: 5, duration: crouch / 2, yoyo: true, repeat: 1, ease: "power1.inOut" }, at);
  setMode(tl, dove, "flap", at + crouch / 2);
  run(tl, dove, pts, at + crouch, duration - crouch, "power2.in", opts.scale ?? [1, 1], false);
  if (opts.mode) setMode(tl, dove, opts.mode, at + duration);
}
