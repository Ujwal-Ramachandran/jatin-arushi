// The connected world: sky, globe, far backdrops, mid garden, stage props, foreground foliage.
// Everything is a pure function of film time t (ctx.frame); only transforms + opacity change. Nothing is ever display:none.
import gsap from "gsap";
import type { CSSProperties, ReactNode } from "react";
import { B, camera, DEPTH, GLOBE, PANEL, PERCH, globeCam, globePoint, globeSize, night, ramp, sunMoon, warmth } from "../film/plan";
import type { FilmCtx } from "../film/types";
import { at } from "../film/Stage";
import { src } from "../engine/art";
import { globeArc } from "./doves";
import "./world.css";

const PHONE = "(max-aspect-ratio: 4/5)";
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const sm = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---------- art helpers ----------
/** Full-cover background picture (phone variant on portrait). */
function Pic({ s, n, cls = "" }: { s: string; n: string; cls?: string }) {
  return (
    <picture className={"w-pic " + cls}>
      <source media={PHONE} srcSet={src(`bg/${s}/${n}-phone`)} />
      <img src={src(`bg/${s}/${n}-desktop`)} alt="" draggable={false} decoding="async" />
    </picture>
  );
}
/** Day picture plus its night version (a painted night grade when `ns` is given, else a static darkened copy), crossfaded by night(t). */
function Bg({ s, n, ns, nn }: { s: string; n: string; ns?: string; nn?: string }) {
  return (
    <>
      <Pic s={s} n={n} />
      <Pic s={ns ?? s} n={nn ?? n} cls={"w-ntimg" + (ns ? "" : " w-nt")} />
    </>
  );
}
/** A prop with a night twin. Size comes from CSS (width/height on the className), the image fills it. */
function Prop({ path, np, cls, style }: { path: string; np?: string; cls: string; style?: CSSProperties }) {
  return (
    <div className={"w-prop " + cls} style={style}>
      <img src={src(path)} alt="" draggable={false} decoding="async" />
      <img className={"w-ntimg" + (np ? "" : " w-nt")} src={src(np ?? path)} alt="" draggable={false} decoding="async" />
    </div>
  );
}
const Panel = ({ x, y = 0.5, d, cls = "", children }: { x: number; y?: number; d: "mid" | "fg"; cls?: string; children: ReactNode }) => (
  <div className={"w-panel " + cls} data-p={x} style={at(x, y, d)}>{children}</div>
);

// ---------- Globe arcs (normalized globe coords, quadratic Bezier [p0, c, p1]) ----------
const arcD = (which: 0 | 1) => { const [a, c, b] = globeArc(which); return `M${a[0]} ${a[1]} Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`; };

// ---------- Sky (screen-fixed) ----------
export const Sky = () => (
  <>
    <Pic s="twoskies" n="sky" />
    <Pic s="twoskies" n="clouds" cls="w-clouds" />
    <div className="w-dusk" />
    <Pic s="sangeet" n="sky" cls="w-nightsky" />
    <div className="w-orb w-sunb" />
  </>
);

// ---------- Globe (screen-fixed) ----------
export const Globe = () => (
  <div className="w-globewrap">
    <div className="w-globe">
      <img src={src("props/globe")} alt="" draggable={false} decoding="async" />
      <svg viewBox="0 0 1 1" className="w-arcs">
        {[0, 1].map((i) => (
          <path key={i} className="w-arc" d={arcD(i as 0 | 1)} pathLength={1} fill="none" stroke="#d9a441" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1} />
        ))}
      </svg>
    </div>
    {(["vancouver", "singapore", "delhi-skyline"] as const).map((k) => (
      <img key={k} className="w-city" data-city={k} src={src("props/" + k)} alt="" draggable={false} decoding="async" />
    ))}
  </div>
);

// ---------- Far (screen-fixed backdrops, crossfaded by camera x) ----------
const FARS = [
  { k: "delhi", p: PANEL.delhi, el: <Bg s="delhi" n="far" /> },
  { k: "haldi", p: PANEL.haldi, el: <Bg s="haldi" n="far" ns="sangeet" /> },
  { k: "grove", p: PANEL.grove, el: <Bg s="blessings" n="far" /> },
  { k: "shaadi", p: PANEL.shaadi, el: <Bg s="shaadi" n="far" /> },
  { k: "blessings", p: PANEL.blessings, el: <Bg s="blessings" n="far" /> },
];
export const Far = () => (
  <>
    {FARS.map((f) => <div key={f.k} className={"w-far w-far-" + f.k} data-p={f.p}>{f.el}</div>)}
    <div className="w-warm" />
    <div className="w-orb w-sun" />
    <div className="w-orb w-moon" />
  </>
);

// ---------- Mid (world plane .75): one continuous garden ----------
export const Mid = () => (
  <>
    <Panel x={PANEL.delhi} d="mid" cls="w-first"><Pic s="delhi" n="mid" /></Panel>
    <Panel x={PANEL.haldi} d="mid"><Bg s="haldi" n="mid" ns="sangeet" /></Panel>
    <Panel x={PANEL.grove} d="mid" cls="w-flip"><Bg s="blessings" n="mid" /></Panel>
    <Panel x={PANEL.shaadi} d="mid"><Bg s="shaadi" n="mid" /></Panel>
    <Panel x={PANEL.blessings} d="mid"><Bg s="blessings" n="mid" /></Panel>
  </>
);

// ---------- Props (stage plane) ----------
const rail = PERCH.railing, cage = PERCH.cage, br = PERCH.branch;
const mid2 = (a: readonly (readonly number[])[]) => [(a[0][0] + a[1][0]) / 2, a[0][1]] as const;
const [railX, railY] = mid2(rail), [cageX, cageY] = mid2(cage), [brX, brY] = mid2(br);
export const Props = () => (
  <>
    <Prop path="props/haldi-garland" cls="w-bed" style={at(PANEL.haldi, 1.0)} />
    <Prop path="props/haldi-cage" cls="w-cage" style={at(cageX, cageY)} />
    <Prop path="props/blessings-branch" cls="w-branch" style={at(brX, brY)} />
  </>
);

// ---------- Fg (world plane 1.3): corner foliage that moves with the camera, never a curtain ----------
const TREES: [number, "left" | "right", number][] = [[1.95, "left", 0], [2.3, "right", 0.06], [2.7, "left", 0.02], [3.05, "right", 0.08], [3.35, "left", 0]];
export const Fg = () => (
  <>
    <Prop path="props/delhi-railing" cls="w-rail" style={at(railX, railY, "fg")} />
    <Panel x={PANEL.delhi} d="fg" cls="w-fgframe"><Pic s="delhi" n="fg" /></Panel>
    <Panel x={PANEL.haldi} d="fg" cls="w-fgframe"><Bg s="haldi" n="fg" ns="sangeet" /></Panel>
    <Panel x={PANEL.shaadi} d="fg" cls="w-fgframe"><Bg s="shaadi" n="fg" /></Panel>
    <Panel x={PANEL.blessings} d="fg" cls="w-fgframe"><Bg s="blessings" n="fg" /></Panel>
    {TREES.map(([x, side, y], i) => (
      <Prop key={i} path={"props/foliage-" + side} cls={"w-tree w-tree-" + side} style={at(x, y, "fg")} />
    ))}
  </>
);

const FGX = [PANEL.delhi, PANEL.haldi, PANEL.shaadi, PANEL.blessings];
// ---------- build ----------
export function buildWorld(ctx: FilmCtx) {
  const { q, frame, ambient } = ctx;
  const one = (s: string) => q(s)[0];
  const set = gsap.set;

  const planes = q(".plane");
  const farPlane = one(".far-plane"), globeWrap = one(".w-globewrap"), globe = one(".w-globe");
  const clouds = one(".w-clouds"), dusk = one(".w-dusk"), nightSky = one(".w-nightsky");
  const fars = q(".w-far").map((el) => ({ el, p: +(el.dataset.p ?? 0) }));
  const warm = one(".w-warm"), sun = one(".w-sun"), sunb = one(".w-sunb"), moon = one(".w-moon");
  const nts = q(".w-ntimg");
  const frames = q(".w-fgframe");
  const mids = q(".w-panel:not(.w-fgframe)").map((el) => ({ el, p: +(el.dataset.p ?? 0), lastF: -1 }));
  const arcs = q<SVGPathElement>(".w-arc");
  const cities = q<HTMLImageElement>(".w-city");
  const cityPt = { vancouver: GLOBE.vancouver, singapore: GLOBE.singapore, "delhi-skyline": GLOBE.delhi } as const;
  const cityIn = { vancouver: [3, 4.2], singapore: [4.6, 6], "delhi-skyline": [9, 11] } as const;

  const cage_ = one(".w-cage"), bed = one(".w-bed"), branch = one(".w-branch"), rail_ = one(".w-rail");
  set(cage_, { xPercent: -50, yPercent: -15, transformOrigin: "50% 15%" });
  set(bed, { xPercent: -50, yPercent: -88, transformOrigin: "50% 100%" });
  set(branch, { xPercent: -42, yPercent: -28, transformOrigin: "42% 28%" });
  set(rail_, { xPercent: -50, yPercent: -31 });
  set(cities, { xPercent: -50, yPercent: -100 });
  set([sun, sunb, moon], { xPercent: -50, yPercent: -50 });

  let gSize = 0;
  const sw = (z: number, G: number) => 3 / (G * z);

  frame((t) => {
    const W = innerWidth, H = innerHeight;
    const n = night(t), wm = warmth(t), w = ramp(t, B.zoomThrough);
    const c = camera(t);

    // sky weights
    set(dusk, { opacity: wm * 0.95 });
    set(nightSky, { opacity: n });
    set(clouds, { opacity: (1 - n) * 0.9 });

    // world blends in while the globe blends out (same 2.6 s)
    for (const p of planes) set(p, { opacity: w });
    set(farPlane, { opacity: w });
    const fgY = sm(-0.05, 0.4, c.y);
    frames.forEach((f, i) => set(f, { opacity: fgY * (1 - sm(0.35, 1.0, Math.abs(c.x - FGX[i]))) }));
    for (const e of nts) set(e, { opacity: n });
    // mid panels: the neighbour only exists near the camera, and a panel's left feather only while the camera approaches it from the left
    for (const m of mids) {
      set(m.el, { opacity: 1 - sm(0.7, 1.0, Math.abs(c.x - m.p)) });
      const f = Math.round(25 * sm(0, 0.45, m.p - c.x) * 4) / 4;
      const fr = Math.round(25 * sm(0, 0.45, c.x - m.p) * 4) / 4;
      if (f + fr * 1000 !== m.lastF) { m.lastF = f + fr * 1000; m.el.style.setProperty("--f", f + "%"); m.el.style.setProperty("--fr", fr + "%"); }
    }

    // ---- globe ----
    const G = globeSize(W, H);
    if (G !== gSize) { gSize = G; set(globe, { width: G, height: G }); }
    const gc = globeCam(t);
    set(globe, { x: W / 2 - gc.fx * G * gc.z, y: H / 2 - gc.fy * G * gc.z, scale: gc.z, transformOrigin: "0 0" });
    set(globeWrap, { opacity: (0.45 + 0.55 * ramp(t, B.landingOut)) * (1 - w) });
    const prog = [ramp(t, [B.herLeaves, B.doveMeet]), ramp(t, [B.hisLeaves, B.doveMeet])];
    arcs.forEach((a, i) => { a.style.strokeDashoffset = String(1 - prog[i]); a.style.strokeWidth = String(sw(gc.z, G)); a.style.opacity = prog[i] > 0.002 ? "1" : "0"; });
    for (const el of cities) {
      const k = el.dataset.city as keyof typeof cityPt;
      const [x, y] = globePoint(cityPt[k], t, W, H);
      set(el, { x, y: y - 10, opacity: ramp(t, cityIn[k]) });
    }

    // ---- far layers: crossfade by camera x, parallax ----
    const fs = (ctx.mobile ? 1.4 : 1.06) * (1 + (c.z - 1) * 0.35), fy = ctx.mobile ? -0.08 * H : 0;
    for (const { el, p } of fars) {
      const dx = Math.abs(c.x - p);
      set(el, { opacity: sm(0, 1, clamp01(2 * (1 - dx))), x: -(c.x - p) * 0.35 * W, y: -(c.y - 0.5) * 0.35 * H + fy, scale: fs });
    }
    set(warm, { opacity: wm * 0.55 });

    // ---- sun + moon on one arc ----
    const sm_ = sunMoon(t);
    const vis = ramp(t, [40.5, 43.5]) * w, hand = ramp(t, [58.5, 60.5]); // sun in front of the far art until night, behind it for the dawn
    const orb = (el: HTMLElement, [fx, fy]: [number, number], v: number) => {
      const alt = clamp01((0.72 - fy) / 0.18); // fades below the horizon, spread over >1.5 s of the blend
      set(el, { x: fx * W, y: fy * H, opacity: alt * alt * (3 - 2 * alt) * v });
    };
    orb(sun, sm_.sun, vis * (1 - hand)); orb(sunb, sm_.sun, ramp(t, [40.5, 43.5]) * hand * (1 - ramp(t, [63, 66])) * w);
    orb(moon, sm_.moon, vis * (1 - ramp(t, [63, 66])));
  });

  // ambient life: gentle sways only (<=3 deg, period >= 3 s)
  ambient((s) => {
    const W = innerWidth;
    set(clouds, { x: Math.sin((s * Math.PI * 2) / 140) * W * 0.04, scale: 1.12 });
    set(cage_, { rotation: 2.4 * Math.sin((s * Math.PI * 2) / 4.4) });
    set(bed, { rotation: 0.7 * Math.sin((s * Math.PI * 2) / 5.1 + 1) });
    set(branch, { rotation: 0.5 * Math.sin((s * Math.PI * 2) / 6.3) });
  });
}
