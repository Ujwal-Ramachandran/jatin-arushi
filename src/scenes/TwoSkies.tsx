/// <reference types="vite/client" />
// Landing pre-roll + Scene 1 "Two Skies": painted globe, two arcs, camera pull-out then push into Delhi.
// The camera and both doves are a pure function of scene progress p (one proxy tween), so forward/backward scrubbing and resize are always exact.
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { config } from "../../data";
import { Art, Layer } from "../engine/art";
import { fly, place, setMode, steer, type Pt } from "../engine/dove";
import type { SceneCtx } from "../engine/types";
import "./twoskies.css";

type N = [number, number];
// City positions on props/globe, normalized [x,y]. The art agent may write tools/art/globe-points.json {vancouver,singapore,delhi}; it overrides these.
const found = Object.values(import.meta.glob("../../tools/art/globe-points.json", { eager: true, import: "default" }))[0] as Record<string, N> | undefined;
export const GLOBE_POINTS: Record<"vancouver" | "singapore" | "delhi", N> = { vancouver: [0.22, 0.3], singapore: [0.74, 0.62], delhi: [0.57, 0.42], ...found };
const { vancouver: V, singapore: S, delhi: D } = GLOBE_POINTS;
const M: N = [(V[0] + S[0] + D[0]) / 3, (V[1] + S[1] + D[1]) / 3];
const DA: N = [D[0] - 0.02, D[1] - 0.012], DB: N = [D[0] + 0.02, D[1] + 0.004]; // where each arc lands (two doves, not one)
const CA: N = [(V[0] + DA[0]) / 2 - 0.16, (V[1] + DA[1]) / 2 - 0.04], CB: N = [(S[0] + DB[0]) / 2 + 0.12, (S[1] + DB[1]) / 2 - 0.1];
export const HANDOFF: [Pt, Pt] = [[0.62, 0.18], [0.7, 0.22]]; // both doves end here in glide mode, scale 1 (Delhi scene starts from these)

// phases (fractions of scene length)
const A_LAND = 0.07, A_GO = 0.12, B_GO = 0.32, ARRIVE = 0.62;
// camera keyframes: [p, focus x, focus y, zoom]; z=1 shows the whole globe
const KF: [number, number, number, number][] = [
  [0, V[0], V[1], 2.4], [0.17, V[0] + 0.01, V[1], 2.55], [0.31, S[0], S[1], 2.4], [0.36, S[0], S[1], 2.45],
  [0.58, M[0], M[1], 1], [0.63, M[0], M[1], 1.03], [0.84, D[0], D[1], 3.2], [1, D[0], D[1], 3.6],
];
const inout = gsap.parseEase("power2.inOut"), out2 = gsap.parseEase("power2.out"), inout1 = gsap.parseEase("power1.inOut");
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const quad = (a: N, c: N, b: N, u: number): N => [0, 1].map((k) => (1 - u) ** 2 * a[k] + 2 * (1 - u) * u * c[k] + u * u * b[k]) as N;
const dquad = (a: N, c: N, b: N, u: number): N => [0, 1].map((k) => 2 * (1 - u) * (c[k] - a[k]) + 2 * u * (b[k] - c[k])) as N;

function cam(p: number) {
  let i = 0;
  while (i < KF.length - 2 && p > KF[i + 1][0]) i++;
  const a = KF[i], b = KF[i + 1], t = inout(clamp01((p - a[0]) / (b[0] - a[0])));
  return { fx: lerp(a[1], b[1], t), fy: lerp(a[2], b[2], t), z: lerp(a[3], b[3], t) };
}

export function View() {
  const ref = useRef<HTMLDivElement>(null);
  // Art is swapped in by file name and may be missing for a while: hide failed images instead of showing the broken-image icon.
  useEffect(() => {
    const el = ref.current!, hide = (i: HTMLImageElement) => { i.style.visibility = "hidden"; };
    const on = (e: Event) => e.target instanceof HTMLImageElement && hide(e.target);
    el.addEventListener("error", on, true);
    el.querySelectorAll("img").forEach((i) => i.complete && !i.naturalWidth && hide(i));
    return () => el.removeEventListener("error", on, true);
  }, []);
  return (
    <>
      <div className="ts-world" aria-hidden="true" ref={ref}>
        <Layer scene="twoskies" name="sky" className="ts-sky" />
        <Layer scene="twoskies" name="clouds" className="ts-clouds" />
        <div className="ts-globe">
          <Art path="props/globe" className="ts-globe-img" />
          <svg className="ts-arcs" viewBox="0 0 1000 1000">
            {[[V, CA, DA], [S, CB, DB]].map(([a, c, b], k) => {
              const d = `M${a[0] * 1000} ${a[1] * 1000}Q${c[0] * 1000} ${c[1] * 1000} ${b[0] * 1000} ${b[1] * 1000}`;
              return (
                <g key={k}>
                  <path className="ts-guide" d={d} />
                  <path className={"ts-arc ts-arc" + k} d={d} pathLength={1} />
                </g>
              );
            })}
          </svg>
          {([["vancouver", V], ["singapore", S], ["delhi-skyline", D]] as [string, N][]).map(([n, q]) => (
            <span key={n} className="ts-pin" style={{ left: q[0] * 100 + "%", top: q[1] * 100 + "%" }}><Art path={"props/" + n} className={"ts-city ts-" + n} /></span>
          ))}
        </div>
        <Art path="props/foliage-left" className="ts-fol ts-fol-l" />
        <Art path="props/foliage-right" className="ts-fol ts-fol-r" />
        <div className="ts-still">
          {["a", "b"].map((k) => <img key={k} className={"ts-pd ts-pd" + k} src="./assets/doves/perch.webp" alt="" onError={(e) => { e.currentTarget.src = "./dove.webp"; }} />)}
        </div>
      </div>
      <article className="ts-copy">
        {config.intro.map((l) => <p key={l}>{l}</p>)}
      </article>
    </>
  );
}

export function build({ root, tl, duration: d, doves, q }: SceneCtx) {
  const [da, db] = doves;
  const globe = q(".ts-globe")[0], sky = q(".ts-sky")[0], clouds = q(".ts-clouds")[0], svg = q(".ts-arcs")[0] as unknown as SVGElement;
  const arcs = q(".ts-arc") as unknown as SVGElement[];
  const hop = (dv: HTMLElement) => dv.querySelector<HTMLElement>(".hop")!;
  gsap.set(globe, { transformOrigin: "0 0" });

  // screen position of a normalized globe point
  const scr = (W: number, H: number, G: number, c: ReturnType<typeof cam>, n: N): N => [W / 2 + (n[0] - c.fx) * G * c.z, H * 0.46 + (n[1] - c.fy) * G * c.z];
  const ua = (p: number) => inout1(clamp01((p - A_GO) / (ARRIVE - A_GO)));
  const ub = (p: number) => inout1(clamp01((p - B_GO) / (ARRIVE - B_GO)));

  function apply(p: number) {
    const W = innerWidth, H = innerHeight, G = globe.offsetWidth, c = cam(p);
    // camera: globe group (1x), clouds 0.3x, sky 0.1x, soft-clamped inside their overscan
    const gx = W / 2 - c.fx * G * c.z, gy = H * 0.46 - c.fy * G * c.z;
    gsap.set(globe, { x: gx, y: gy, scale: c.z });
    const ox = gx - (W / 2 - 0.5 * G), oy = gy - (H * 0.46 - 0.5 * G) - 0; // displacement vs. rest framing
    gsap.set(clouds, { x: 0.12 * W * Math.tanh((ox * 0.3) / (0.12 * W)) - p * 0.05 * W, y: 0.05 * H * Math.tanh((oy * 0.3) / (0.05 * H)), scale: 1 + (c.z - 1) * 0.06 });
    gsap.set(sky, { x: 0.05 * W * Math.tanh((ox * 0.1) / (0.05 * W)), y: 0.05 * H * Math.tanh((oy * 0.1) / (0.05 * H)), scale: 1 + (c.z - 1) * 0.02 });
    const px = (G * c.z) / 1000; // viewBox unit -> screen px
    svg.style.setProperty("--sw", String(3 / px));
    arcs[0].style.strokeDashoffset = String(1 - ua(p));
    arcs[1].style.strokeDashoffset = String(1 - ub(p));

    const sc = Math.min(1, 0.45 + 0.25 * c.z), off = 0.045 * G * c.z; // perch just above the city marker
    const final = (h: Pt, n: number) => { // after arrival: glide from the live Delhi point toward the handoff point, weaving slightly
      const s = inout(clamp01((p - ARRIVE) / (1 - ARRIVE))), dd = scr(W, H, G, c, n === 0 ? DA : DB);
      const wob = Math.sin(s * 9 + n * 2) * 0.012 * (1 - s) * H;
      return [lerp(dd[0], h[0] * W, s), lerp(dd[1], h[1] * H, s) + wob, h[0] * W - dd[0] || 1, h[1] * H - dd[1]] as const; // heading = overall travel direction (stable, no flip at the end)
    };
    // her dove: swoop in, perch on Vancouver, launch, arc to Delhi, glide to handoff
    {
      let x: number, y: number, dx: number, dy: number;
      const pv = scr(W, H, G, c, V);
      if (p < A_LAND) {
        const e = out2(p / A_LAND), a: N = [0.2 * W, -0.12 * H], b: N = [pv[0], pv[1] - off], k: N = [0.18 * W, 0.2 * H];
        [x, y] = quad(a, k, b, e); [dx, dy] = dquad(a, k, b, e);
      } else if (p < A_GO) { x = pv[0]; y = pv[1] - off; dx = 1; dy = 0; }
      else if (p < ARRIVE) {
        const u = ua(p), n = quad(V, CA, DA, u), t = dquad(V, CA, DA, u), s = scr(W, H, G, c, [n[0], n[1] + Math.sin(p * 70) * 0.004]);
        [x, y, dx, dy] = [s[0], s[1], t[0], t[1]];
      } else {
        [x, y, dx, dy] = final(HANDOFF[0], 0);
      }
      steer(da, x, y, dx, dy, p >= ARRIVE ? lerp(sc, 1, inout(clamp01((p - ARRIVE) / 0.2))) : sc, p < A_GO && p >= A_LAND ? 0 : 1);
    }
    // his dove: waits perched on Singapore, launches during the pan, arcs to Delhi, glides to handoff
    {
      let x: number, y: number, dx: number, dy: number;
      const ps = scr(W, H, G, c, S);
      if (p < B_GO) { x = ps[0]; y = ps[1] - off; dx = -1; dy = 0; }
      else if (p < ARRIVE) {
        const u = ub(p), n = quad(S, CB, DB, u), t = dquad(S, CB, DB, u), s = scr(W, H, G, c, [n[0], n[1] + Math.sin(p * 63 + 1) * 0.004]);
        [x, y, dx, dy] = [s[0], s[1], t[0], t[1]];
      } else {
        [x, y, dx, dy] = final(HANDOFF[1], 1);
      }
      steer(db, x, y, dx, dy, p >= ARRIVE ? lerp(sc, 1, inout(clamp01((p - ARRIVE) / 0.2))) : sc, p < B_GO ? 0 : 1);
    }
  }

  // one clock: everything above is a function of this proxy's progress
  const st = { p: 0 };
  apply(0);
  tl.to(st, { p: 1, duration: d, ease: "none", onUpdate: () => apply(st.p) }, 0);

  // dove modes (reversible) and wing/crouch/landing beats
  const at = (p: number) => p * d;
  setMode(tl, da, "flap", 0); setMode(tl, da, "glide", at(A_LAND - 0.025)); setMode(tl, da, "perch", at(A_LAND));
  tl.to(hop(da), { y: -7, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.out" }, at(A_LAND));
  tl.to(hop(da), { scaleY: 0.86, y: 5, duration: 0.14, yoyo: true, repeat: 1, ease: "power1.inOut" }, at(A_GO) - 0.05);
  setMode(tl, da, "flap", at(A_GO)); setMode(tl, da, "glide", at(0.24)); setMode(tl, da, "glide", at(ARRIVE));
  setMode(tl, db, "perch", 0);
  tl.to(hop(db), { scaleY: 0.86, y: 5, duration: 0.14, yoyo: true, repeat: 1, ease: "power1.inOut" }, at(B_GO) - 0.05);
  setMode(tl, db, "flap", at(B_GO)); setMode(tl, db, "glide", at(0.45)); setMode(tl, db, "glide", at(ARRIVE));

  // Delhi skyline grows in, markers settle, intro lines follow the arcs, foliage sweeps in at the end
  tl.fromTo(q(".ts-delhi-skyline"), { scale: 0.45, autoAlpha: 0, transformOrigin: "50% 100%" }, { scale: 1, autoAlpha: 1, duration: at(0.24), ease: "power2.out" }, at(0.58));
  q(".ts-vancouver, .ts-singapore").forEach((m, k) => tl.from(m, { y: 14, autoAlpha: 0, duration: 0.7, ease: "power2.out" }, k * at(0.2)));
  const lines = q(".ts-copy p");
  [0.2, 0.4, 0.52].forEach((p, k) => tl.from(lines[k], { y: 16, autoAlpha: 0, duration: 0.8, ease: "power2.out" }, at(p)));
  tl.to(q(".ts-copy"), { autoAlpha: 0, y: -10, duration: at(0.08), ease: "power1.in" }, at(0.8));
  tl.fromTo(q(".ts-fol-l"), { xPercent: -120, scale: 0.9 }, { xPercent: 0, scale: 1.18, transformOrigin: "0% 60%", duration: at(0.2), ease: "power2.inOut" }, at(0.8));
  tl.fromTo(q(".ts-fol-r"), { xPercent: 120, scale: 0.9 }, { xPercent: 0, scale: 1.18, transformOrigin: "100% 40%", duration: at(0.2), ease: "power2.inOut" }, at(0.8));
  void root;
}

/** Landing pre-roll: both doves drift and circle in the upper third (globe softly behind), then lift out the top. */
export function buildLanding({ tl, duration: d, doves, q }: SceneCtx) {
  const [da, db] = doves, loop = d * 0.6, rest = d - loop;
  const A: Pt[] = [[0.3, 0.2], [0.42, 0.11], [0.54, 0.19], [0.42, 0.26], [0.28, 0.14]];
  const B: Pt[] = A.map(([x, y]) => [1 - x, y - 0.03 + (x - 0.3) * 0.12] as Pt);
  place(tl, da, A[0], 0, "glide"); place(tl, db, B[0], 0, "glide");
  fly(tl, da, A, 0, loop, { mode: "glide" }); fly(tl, db, B, 0.2, loop - 0.2, { mode: "glide" });
  setMode(tl, db, "flap", loop);
  fly(tl, da, [A[4], [0.2, 0.0], [0.14, -0.16]], loop, rest, { mode: "flap" });
  fly(tl, db, [B[4], [0.8, 0.0], [0.88, -0.16]], loop, rest, { mode: "flap" });
  // landing shows only sky, clouds and a soft globe: hide the scene-only pieces, restore them when the film moves on
  const only = q(".ts-pin, .ts-arcs, .ts-copy, .ts-fol");
  tl.set(only, { autoAlpha: 0 }, 0).set(only, { autoAlpha: 1 }, d);
  tl.fromTo(q(".ts-globe"), { x: () => innerWidth * 0.5 - (q(".ts-globe")[0]?.offsetWidth ?? 0) / 2, y: () => innerHeight * 0.62, scale: 0.9, transformOrigin: "50% 50%" }, { y: () => innerHeight * 0.58, scale: 1, duration: d, ease: "none" }, 0);
  tl.fromTo(q(".ts-clouds"), { x: 0 }, { x: () => -innerWidth * 0.03, duration: d, ease: "none" }, 0);
}
