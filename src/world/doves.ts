// The two story doves. Every pose is a PURE function of film time t (scrub-exact, resize-safe); only wingbeats,
// idle drift and breathing read the ambient clock s. A dove's route is a chain of segments between ANCHORS
// (screen points, globe points, stage-plane perches). An anchor is evaluated at the current t, so a perched dove rides the camera
// and every segment starts exactly where the previous one ended: no jumps by construction.
import { B, DEPTH, GLOBE, PERCH, PERCH_PLANE, camera, globeCam, globePoint, project } from "../film/plan";
import { now } from "../film/clock";
import type { FilmCtx } from "../film/types";

type Pt = [number, number];
type Anc = { p: (t: number) => Pt; s: (t: number) => number };
type Seg = {
  t0: number; t1: number; from: Anc; to: Anc;
  mode: "flap" | "glide"; // perched = pf 1
  pf: [number, number]; // perch factor at start / end of the segment
  idle: [number, number]; // ambient drift amount
  bulge: number; // upward bow, fraction of H
  ease: (u: number) => number;
  path?: (e: number, t: number) => Pt;
  face?: 1 | -1; // force facing (hovering segments); otherwise from travel direction
};
type Step = Partial<Omit<Seg, "t0" | "from">> & { t: number; to: Anc };

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (u: number) => u * u * (3 - 2 * u);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const easeOut = (u: number) => Math.pow(u * u * (3 - 2 * u), 0.65); // decelerating arrival that still starts from rest
const TAU = Math.PI * 2;

// ---- anchors ----
const scr = (fx: number, fy: number, s: number): Anc => ({ p: () => [fx * innerWidth, fy * innerHeight], s: () => s });
const scrF = (f: (t: number) => Pt, s: number): Anc => ({ p: (t) => { const [x, y] = f(t); return [x * innerWidth, y * innerHeight]; }, s: () => s });
const globeScale = (t: number) => 0.55 + 0.15 * clamp(Math.log(globeCam(t).z) / Math.log(2.6));
const glb = (n: readonly [number, number], off: Pt = [0, 0]): Anc => ({ p: (t) => globePoint([n[0] + off[0], n[1] + off[1]], t), s: globeScale });
const perch = (k: keyof typeof PERCH, i: 0 | 1): Anc => ({
  p: (t) => project(PERCH[k][i][0], PERCH[k][i][1], DEPTH[PERCH_PLANE[k]], camera(t)),
  s: () => 0.78,
});

/** Quadratic arc Vancouver/Singapore -> Delhi in normalized globe coords [p0, control, p1]. The World agent draws the gold arcs with this. */
export function globeArc(which: 0 | 1): [[number, number], [number, number], [number, number]] {
  return which === 0
    ? [[...GLOBE.vancouver], [0.34, 0.22], [...GLOBE.delhi]]
    : [[...GLOBE.singapore], [0.85, 0.3], [...GLOBE.delhi]];
}
const OFF: Pt[] = [[-0.018, -0.006], [0.018, -0.014]]; // where each dove hovers beside Delhi
const arcPath = (which: 0 | 1) => (e: number, t: number): Pt => {
  const [p0, c, p1] = globeArc(which), a = (1 - e) * (1 - e), b = 2 * (1 - e) * e, d = e * e;
  return globePoint([a * p0[0] + b * c[0] + d * p1[0] + OFF[which][0] * e, a * p0[1] + b * c[1] + d * p1[1] + OFF[which][1] * e], t);
};

// ---- routes ----
function chain(start: Anc, steps: Step[]): Seg[] {
  const out: Seg[] = [];
  let t0 = 0, from = start;
  for (const st of steps) {
    out.push({ mode: "glide", pf: [0, 0], idle: [0, 0], bulge: 0, ease: sm, ...st, t0, t1: st.t, from, to: st.to });
    t0 = st.t; from = st.to;
  }
  return out;
}
const hold = (t: number, to: Anc, o: Partial<Step> = {}): Step => ({ t, to, ...o });
const PERCHED: Partial<Step> = { pf: [1, 1] };

const LA = scr(0.27, 0.19, 0.9), LB = scr(0.73, 0.16, 0.9);
const GV = glb(GLOBE.vancouver), GS = glb(GLOBE.singapore);
const GD = [glb(GLOBE.delhi, OFF[0]), glb(GLOBE.delhi, OFF[1])];
const H1 = scr(0.4, 0.22, 0.8), H2 = scr(0.6, 0.2, 0.8);
const rail = [perch("railing", 0), perch("railing", 1)], cage = [perch("cage", 0), perch("cage", 1)];
const str = [perch("string", 0), perch("string", 1)], br = [perch("branch", 0), perch("branch", 1)];
// the lead pair of the grove pan: a little right of centre, gently weaving
const lead = (i: 0 | 1) => scrF((t) => [0.57 + 0.11 * i + 0.03 * Math.sin((TAU * t) / (6.5 + i) + i * 2), 0.24 + 0.07 * i + 0.035 * Math.sin((TAU * t) / (4.7 + i) + i)], 0.8);
// hover above the temple gate while the bride walks (idle drift gives it life)
const hover = (i: 0 | 1) => scr(0.62 + 0.1 * i, 0.2 + 0.05 * i, 0.8);

const hers = chain(LA, [
  hold(2.0, LA, { idle: [1, 1] }),
  hold(3.9, GV, { mode: "flap", pf: [0, 1], idle: [1, 0], bulge: 0.05 }),
  hold(B.herLeaves, GV, PERCHED),
  hold(B.doveMeet, GD[0], { mode: "flap", pf: [1, 0], path: arcPath(0) }),
  hold(14.8, GD[0], { idle: [0.5, 0.5] }),
  hold(B.railLand[0], H1, { idle: [0.6, 1], bulge: 0.04 }),
  hold(B.railLand[1], rail[0], { pf: [0, 1], idle: [1, 0], ease: easeOut }),
  hold(28.3, rail[0], PERCHED),
  hold(29.9, scr(0.5, 0.22, 0.8), { mode: "flap", pf: [1, 0], bulge: 0.04 }),
  hold(B.cageLand, cage[0], { mode: "flap", pf: [0, 1], ease: easeOut }),
  hold(42.0, cage[0], PERCHED),
  hold(44.5, scr(0.3, 0.27, 0.8), { mode: "flap", pf: [1, 0], idle: [0, 1] }),
  hold(49.0, scr(0.3, 0.27, 0.8), { idle: [1, 1], face: 1 }),
  hold(B.stringLand, str[0], { mode: "flap", pf: [0, 1], idle: [1, 0], ease: easeOut }),
  hold(B.grovePan[0], str[0], PERCHED),
  hold(60.0, lead(0), { mode: "flap", pf: [1, 0], face: 1 }),
  hold(66.0, lead(0), { mode: "flap", face: 1 }),
  hold(69.0, hover(0), { idle: [0, 1] }),
  hold(73.2, hover(0), { idle: [1, 1], face: 1 }),
  hold(B.branchLand, br[0], { face: 1, mode: "flap", pf: [0, 1], idle: [1, 0], ease: easeOut }),
  hold(99, br[0], PERCHED),
]);
const his = chain(LB, [
  hold(3.4, LB, { idle: [1, 1] }),
  hold(5.8, GS, { mode: "flap", pf: [0, 1], idle: [1, 0], bulge: 0.05 }),
  hold(B.hisLeaves, GS, PERCHED),
  hold(B.doveMeet, GD[1], { mode: "flap", pf: [1, 0], path: arcPath(1) }),
  hold(14.8, GD[1], { idle: [0.5, 0.5] }),
  hold(B.railLand[0] + 0.2, H2, { idle: [0.6, 1], bulge: 0.04 }),
  hold(B.railLand[1], rail[1], { pf: [0, 1], idle: [1, 0], ease: easeOut }),
  hold(28.5, rail[1], PERCHED),
  hold(30.1, scr(0.62, 0.17, 0.8), { mode: "flap", pf: [1, 0], bulge: 0.04 }),
  hold(B.cageLand + 0.2, cage[1], { mode: "flap", pf: [0, 1], ease: easeOut }),
  hold(42.2, cage[1], PERCHED),
  hold(44.7, scr(0.42, 0.22, 0.8), { mode: "flap", pf: [1, 0], idle: [0, 1] }),
  hold(49.2, scr(0.42, 0.22, 0.8), { idle: [1, 1], face: 1 }),
  hold(B.stringLand + 0.2, str[1], { mode: "flap", pf: [0, 1], idle: [1, 0], ease: easeOut }),
  hold(B.grovePan[0] + 0.2, str[1], PERCHED),
  hold(60.2, lead(1), { mode: "flap", pf: [1, 0], face: 1 }),
  hold(66.0, lead(1), { mode: "flap", face: 1 }),
  hold(69.2, hover(1), { idle: [0, 1] }),
  hold(73.7, hover(1), { idle: [1, 1], face: 1 }),
  hold(B.branchLand, br[1], { face: -1, mode: "flap", pf: [0, 1], idle: [1, 0], ease: easeOut }),
  hold(99, br[1], { ...PERCHED, face: -1 }),
]);
const ROUTES = [hers, his];

// ---- evaluation ----
function segAt(segs: Seg[], t: number) {
  let k = 0;
  while (k < segs.length - 1 && t >= segs[k].t1) k++;
  return k;
}
const segPos = (g: Seg, u: number, t: number): Pt => {
  const e = g.ease(u);
  const [x, y] = g.path ? g.path(e, t) : (() => { const a = g.from.p(t), b = g.to.p(t); return [lerp(a[0], b[0], e), lerp(a[1], b[1], e)] as Pt; })();
  return [x, y - g.bulge * innerHeight * Math.sin(Math.PI * u)];
};
const uOf = (g: Seg, t: number) => clamp((t - g.t0) / (g.t1 - g.t0));
const pfOf = (g: Seg, u: number) => (g.pf[0] === g.pf[1] ? g.pf[0] : g.pf[1] > g.pf[0] ? sm(clamp((u - 0.72) / 0.28)) : 1 - sm(clamp(u / 0.28)));

// facing per segment from travel direction at the segment ends; holds inherit. Cached per viewport size.
const faceCache = new Map<string, number[]>();
function faces(i: number) {
  const key = i + ":" + innerWidth + "x" + innerHeight;
  let f = faceCache.get(key);
  if (!f) {
    f = [];
    ROUTES[i].forEach((g, k) => {
      const dx = segPos(g, 1, g.t1)[0] - segPos(g, 0, g.t0)[0];
      f!.push(g.face ?? (g.from === g.to || Math.abs(dx) < 0.04 * innerWidth || g.pf[0] + g.pf[1] === 2 ? (k ? f![k - 1] : 1) : dx < 0 ? -1 : 1));
    });
    faceCache.set(key, f);
  }
  return f;
}

type Pose = { x: number; y: number; s: number; pf: number; idle: number; fw: number; sx: number };
export function pose(i: 0 | 1, t: number): Pose {
  const segs = ROUTES[i], k = segAt(segs, t), g = segs[k], u = uOf(g, t);
  const [x, y] = segPos(g, u, t), pf = pfOf(g, u);
  const fc = faces(i), prev = k ? segs[k - 1] : g;
  const fw = lerp(prev.mode === "flap" ? 1 : 0, g.mode === "flap" ? 1 : 0, sm(clamp((t - g.t0) / 0.8)));
  const sx = lerp(k ? fc[k - 1] : fc[0], fc[k], sm(clamp((t - g.t0) / 0.7)));
  return { x, y, s: lerp(g.from.s(t), g.to.s(t), g.ease(u)), pf, idle: lerp(g.idle[0], g.idle[1], g.ease(u)) * (1 - pf), fw, sx };
}

const RATE = [2.2, 2.0], PH = [0, 0.43];
const FEET = 0.27; // perch frame: feet sit ~0.27 dw below the image centre

export function buildDoves(ctx: FilmCtx) {
  const m = ctx.mobile ? 1.3 : 1;
  const parts = ctx.doves.map((el) => ({
    el,
    hop: el.querySelector<HTMLElement>(".hop")!,
    flip: el.querySelector<HTMLElement>(".flip")!,
    br: el.querySelector<HTMLElement>(".breathe")!,
    im: ["pe", "gl", "f0", "f1", "f2", "f3"].map((c) => el.querySelector<HTMLElement>("img." + c)!),
  }));

  const render = (s: number, t: number) => {
    parts.forEach((d, i) => {
      const a = i as 0 | 1, P = pose(a, t), P2 = pose(a, t + 0.08), P1 = pose(a, t - 0.08);
      const size = d.el.offsetWidth * P.s * m;
      // bank with climb, only in flight
      const vx = P2.x - P1.x, vy = P2.y - P1.y;
      const rot = clamp(Math.sign(P.sx || 1) * 0.35 * (Math.atan2(vy, Math.abs(vx) + 4) * 180) / Math.PI, -12, 12) * (1 - P.pf);
      const x = P.x - P.pf * 0.1 * size * P.sx, y = P.y - P.pf * FEET * size;
      d.el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${rot.toFixed(2)}deg) scale(${(P.s * m).toFixed(4)})`;
      d.el.dataset.mode = P.pf > 0.5 ? "perch" : P.fw > 0.5 ? "flap" : "glide";
      d.flip.style.transform = `scaleX(${P.sx.toFixed(3)})`;

      // wing layers: alpha-over stack pe < gl < f0 < f1 < f2 < f3; upper layer fades in over the lower, so no hard swaps
      const L = 3.4 + 0.5 * i, c = (s + 1.3 * i) % L, burst = c < 1.3 ? Math.sin((Math.PI * c) / 1.3) ** 2 : 0;
      const A = (P.fw + (1 - P.fw) * burst) * (1 - P.pf);
      const ph = (s * RATE[i] + PH[i]) % 1, x2 = ph * 2, pos = (x2 < 1 ? x2 : 2 - x2) * 3;
      const lo = Math.min(2, Math.floor(pos)), fr = pos - lo;
      d.im[0].style.opacity = "1";
      d.im[1].style.opacity = (1 - P.pf).toFixed(3);
      for (let n = 0; n < 4; n++) d.im[2 + n].style.opacity = (n === lo ? A : n === lo + 1 ? A * fr : 0).toFixed(3);

      // ambient drift + gentle wingbeat bob + perched breathing / head tilt (all <= 0.5 Hz except the bob, which follows the wingbeat <= 2.5 Hz at 3px)
      const ix = P.idle * innerWidth * 0.025 * Math.sin((TAU * s) / 7.3 + i * 2.1);
      const iy = P.idle * innerHeight * 0.02 * Math.sin((TAU * s) / 5.1 + i) + 3 * A * Math.sin(TAU * (s * RATE[i] + PH[i]));
      d.hop.style.transform = `translate3d(${ix.toFixed(2)}px,${iy.toFixed(2)}px,0)`;
      d.br.style.transform = `rotate(${(P.pf * 2 * Math.sin((TAU * s) / 5.3 + i)).toFixed(2)}deg) scale(${(1 + P.pf * 0.012 * Math.sin((TAU * s) / 3.4 + i)).toFixed(4)})`;
    });
  };
  ctx.frame((t) => render(now(), t));
  ctx.ambient((s, t) => render(s, t));
}
