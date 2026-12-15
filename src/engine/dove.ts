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
  const dir = Math.abs(dx) > 1e-3 ? Math.sign(dx) : +(dove.dataset.dir ?? 1);
  dove.dataset.dir = String(dir);
  const climb = (Math.atan2(-dy, Math.abs(dx) + 1e-6) * 180) / Math.PI;
  gsap.set(dove, { x, y, scale, rotation: clamp(-dir * climb * 0.5 * bank, -12, 12) });
  gsap.set(part(dove, ".flip"), { scaleX: dir });
}

/** Catmull-Rom through pts; returns position and tangent at u in 0..1 (fractions). */
export fun