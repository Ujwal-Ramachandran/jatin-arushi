// The one connected world. Composes every module's pieces into the shared planes and owns the camera transform.
// Plane rule (see plan.ts project()): on a plane of depth d, an element anchored at world point (X, Y) is placed at
// plane-local (X*d*100vw, Y*d*100vh) — use at() — and keeps its own size. The plane is then moved/zoomed by the camera.
import gsap from "gsap";
import type { CSSProperties } from "react";
import { camera, DEPTH, TOTAL } from "./plan";
import type { FilmCtx } from "./types";
import { Sky, Globe, Far, Mid, Props, Fg, buildWorld } from "../world/World";
import { Cast, Copy, buildCast } from "../world/Cast";
import { FxStage, FxOverlay, buildFx } from "../world/Fx";
import { buildDoves } from "../world/doves";
import "./stage.css";

export type Plane = keyof typeof DEPTH;

/** CSS position for world point (X, Y) on plane p. */
export const at = (X: number, Y: number, p: Plane = "stage"): CSSProperties => ({
  left: `${X * DEPTH[p] * 100}vw`,
  top: `${Y * DEPTH[p] * 100}vh`,
});

export function World() {
  return (
    <>
      <div className="world" aria-hidden="true">
        <div className="sky-plane"><Sky /></div>
        <div className="globe-plane"><Globe /></div>
        <div className="far-plane"><Far /></div>
        <div className="plane" data-plane="mid"><Mid /></div>
        <div className="plane" data-plane="stage"><Props /><Cast /><FxStage /></div>
        <div className="plane" data-plane="fg"><Fg /></div>
        <FxOverlay />
      </div>
      <Copy />
    </>
  );
}

/** Builds everything onto the master timeline. Returns render(t) for the test hook / resize. */
export function buildStage(base: Omit<FilmCtx, "frame" | "ambient">) {
  const frames: ((t: number) => void)[] = [];
  const ambients: ((s: number, t: number) => void)[] = [];
  const ctx: FilmCtx = { ...base, frame: (f) => frames.push(f), ambient: (f) => ambients.push(f) };

  // camera: one transform per plane, pure function of t
  const planes = ctx.q(".plane").map((el) => ({ el, d: DEPTH[el.dataset.plane as Plane] }));
  ctx.frame((t) => {
    const c = camera(t), W = innerWidth, H = innerHeight;
    for (const { el, d } of planes)
      gsap.set(el, { x: W * (0.5 - c.x * d * c.z), y: H * (0.5 - c.y * d * c.z), scale: c.z, transformOrigin: "0 0" });
  });

  buildWorld(ctx);
  buildCast(ctx);
  buildFx(ctx);
  buildDoves(ctx);

  const clock = { t: 0 };
  const render = () => frames.forEach((f) => f(clock.t));
  base.tl.to(clock, { t: TOTAL, duration: TOTAL, ease: "none", onUpdate: render }, 0);
  render();
  return {
    render,
    ambient: (s: number) => ambients.forEach((f) => f(s, clock.t)),
  };
}
