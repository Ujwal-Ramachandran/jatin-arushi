// Characters (one painting each, alive via transforms) and the screen-space copy. Contract: src/film/plan.ts.
import gsap from "gsap";
import { Art } from "../engine/art";
import { at } from "../film/Stage";
import { B, CAST, ramp } from "../film/plan";
import type { FilmCtx } from "../film/types";
import { Card, Countdown } from "../components/copy";
import { config as c } from "../../data";
import "./cast.css";

const TAU = Math.PI * 2;
type P = readonly [number, number];

/** nested wrappers: bob > lean > breathe > painting(s). `over` is stacked exactly on top (the one allowed blend). */
function Fig({ id, cls, pos, base, over, seat, hidden, children }: {
  id: string; cls: string; pos: P; base: string; over?: string; seat?: boolean; hidden?: boolean; children?: React.ReactNode;
}) {
  return (
    <div className={"cw " + cls} data-id={id} style={{ ...at(pos[0], pos[1], "stage"), opacity: hidden ? 0 : undefined }}>
      <div className={"fig" + (seat ? " seat" : "")}>
        <div className="bob"><div className="lean"><div className="breathe">
          <Art path={base} />
          {over && <Art path={over} className="over" />}
          {children}
        </div></div></div>
      </div>
    </div>
  );
}

export const Cast = () => (
  <>
    <Fig id="delhi" cls="cw-delhi" pos={CAST.delhiPair} seat base="chars/delhi/pair-0" over="chars/delhi/pair-3" />
    <Fig id="haldi" cls="cw-haldi" pos={CAST.haldiPair} seat base="chars/haldi/pair-2">
      <div className="turm"><Art path="chars/haldi/turmeric" /></div>
    </Fig>
    <Fig id="sj" cls="cw-sj" pos={CAST.sangeet.jatin} hidden base="chars/sangeet/jatin-2" />
    <Fig id="sa" cls="cw-sa" pos={CAST.sangeet.arushi} hidden base="chars/sangeet/arushi-0" />
    <Fig id="sg" cls="cw-sg" pos={CAST.shaadi.jatin} base="chars/shaadi/jatin-2" />
    <Fig id="sb" cls="cw-sb" pos={CAST.shaadi.brideFrom} base="chars/shaadi/arushi-2" />
  </>
);

const FADE = 1.2;
export function Copy() {
  return (
    <div className="cp">
      <div className="cp-b cp-dl" data-cp="delhi">
        <h2 className="cp-names">{c.names}</h2>
        <div className="cp-rest">
          <p className="cp-invite">{c.invite}</p>
          <p className="cp-date">23 – 24 January 2027 · New Delhi</p>
        </div>
      </div>
      <article className="cp-b cp-card cp-h" data-cp="haldi"><Card i={0} /></article>
      <article className="cp-b cp-card cp-s" data-cp="sangeet"><Card i={1} /></article>
      <article className="cp-b cp-card cp-sh" data-cp="shaadi"><Card i={2} /></article>
      <article className="cp-b cp-end" data-cp="end"><Countdown /></article>
    </div>
  );
}

export function buildCast(ctx: FilmCtx) {
  const root = ctx.root;
  const g = (id: string) => {
    const w = root.querySelector<HTMLElement>(`[data-id=${id}]`)!;
    const f = (s: string) => w.querySelector<HTMLElement>(s)!;
    return { w, fig: f(".fig"), bob: f(".bob"), lean: f(".lean"), br: f(".breathe"), over: w.querySelector<HTMLElement>(".over"), turm: w.querySelector<HTMLElement>(".turm") };
  };
  const delhi = g("delhi"), haldi = g("haldi"), sj = g("sj"), sa = g("sa"), sg = g("sg"), sb = g("sb");
  const tl = ctx.tl;

  // ---- scroll-driven acting (absolute film seconds) ----
  tl.to(delhi.over, { opacity: 1, duration: 1.0, ease: "sine.inOut" }, B.delhiBlend); // pair-0 stays opaque underneath
  tl.fromTo(delhi.lean, { rotation: 0 }, { rotation: 1.2, duration: 2.4, ease: "sine.inOut", immediateRender: false }, B.namesWrite[0]);
  tl.to(haldi.lean, { rotation: 1.5, duration: 3, ease: "sine.inOut" }, 32);
  tl.to(haldi.turm, { opacity: 1, duration: 1.6, ease: "sine.inOut" }, 35);
  // swap haldi pair -> dancers while the camera is tilted up (couple is below the frame between ~44.5 and ~50)
  tl.to(haldi.w, { opacity: 0, duration: 1.6, ease: "sine.inOut" }, 45.2);
  tl.to([sj.w, sa.w], { opacity: 1, duration: 1.6, ease: "sine.inOut" }, 47.6);
  // shaadi: groom bows slightly as she arrives, then rests
  tl.to(sg.lean, { rotation: 2.5, duration: 2, ease: "sine.inOut" }, B.brideGlide[1] - 2.2);
  tl.to(sg.lean, { rotation: 0.8, duration: 2.5, ease: "sine.inOut" }, B.brideGlide[1] + 0.8);

  // bride glides brideFrom -> brideTo (pure function of t), shrinking a touch as she walks up the path
  const [fx, fy] = CAST.shaadi.brideFrom, [tx, ty] = CAST.shaadi.brideTo;
  const glide = (t: number) => ramp(t, B.brideGlide);
  ctx.frame((t) => {
    const u = glide(t);
    sb.w.style.left = `${(fx + (tx - fx) * u) * 100}vw`;
    sb.w.style.top = `${(fy + (ty - fy) * u) * 100}vh`;
    gsap.set(sb.w, { scale: 1 - 0.1 * u, transformOrigin: "0 0" });
  });

  // ---- ambient life: smooth sines only, counter-phased ----
  const set = gsap.set;
  ctx.ambient((s, t) => {
    // Delhi + Haldi couples (seated): slow breathing, sway, a small head-tilt
    set(delhi.br, { scaleY: 1 + 0.012 * Math.sin(TAU * 0.25 * s) });
    set(delhi.bob, { rotation: 0.6 * Math.sin(TAU * 0.12 * s), y: 1.5 * Math.sin(TAU * 0.2 * s + 1) });
    set(haldi.br, { scaleY: 1 + 0.011 * Math.sin(TAU * 0.22 * s + 1) });
    set(haldi.bob, { rotation: 0.9 * Math.sin(TAU * 0.15 * s), y: 2 * Math.sin(TAU * 0.25 * s) });
    // Sangeet: counter-phase dance sway + bob + skirt flare from the hem, slow
    const d = (o: ReturnType<typeof g>, ph: number, flare: number) => {
      set(o.bob, { y: -5 * Math.abs(Math.sin(TAU * 0.5 * s + ph)), rotation: 2.2 * Math.sin(TAU * 0.5 * s + ph) });
      set(o.lean, { rotation: 1.4 * Math.sin(TAU * 0.25 * s + ph + 1) });
      set(o.br, { scaleY: 1 + 0.012 * Math.sin(TAU * 0.3 * s + ph), scaleX: 1 + flare * (0.5 + 0.5 * Math.sin(TAU * 0.5 * s + ph + 0.8)) });
    };
    d(sj, 0, 0.012);
    d(sa, Math.PI, 0.04);
    // Shaadi: groom breathes; bride bobs (<= 1.1 Hz, only while walking) and her veil sways from the hips
    set(sg.br, { scaleY: 1 + 0.012 * Math.sin(TAU * 0.24 * s + 2) });
    set(sg.bob, { rotation: 0.5 * Math.sin(TAU * 0.13 * s) });
    const u = glide(t), walk = Math.sin(Math.PI * Math.min(1, u)) ** 0.5 * (u > 0 && u < 1 ? 1 : 0);
    set(sb.bob, { y: -4 * walk * (0.5 + 0.5 * Math.sin(TAU * 1.0 * s)) - 1.5 * (1 - walk) * Math.sin(TAU * 0.22 * s), rotation: 0.6 * Math.sin(TAU * 0.13 * s + 1) });
    set(sb.lean, { rotation: 1.6 * Math.sin(TAU * 0.4 * s), skewX: 1.2 * Math.sin(TAU * 0.4 * s + 0.6) });
    set(sb.br, { scaleY: 1 + 0.01 * Math.sin(TAU * 0.24 * s) });
  });

  // ---- copy ----
  const cp = (k: string) => document.querySelector<HTMLElement>(`[data-cp=${k}]`)!;
  const names = cp("delhi").querySelector<HTMLElement>(".cp-names")!;
  const rest = cp("delhi").querySelector<HTMLElement>(".cp-rest")!;
  const blocks: [HTMLElement, number, number | null][] = [
    [cp("haldi"), B.haldiCard[0], B.haldiCard[1]],
    [cp("sangeet"), B.sangeetCard[0], B.sangeetCard[1]],
    [cp("shaadi"), B.shaadiCard[0], B.shaadiCard[1]],
    [cp("end"), B.countdown[0], null],
  ];
  const show = (el: HTMLElement, o: number) => {
    el.style.opacity = String(o);
    el.style.transform = `translateY(${((1 - o) * 14).toFixed(2)}px)`;
    const off = o < 0.02;
    if (el.inert !== off) el.inert = off;
  };
  ctx.frame((t) => {
    // names write in, then invite + date rise; whole block leaves as the camera drifts to Haldi
    const w = ramp(t, [B.namesWrite[0], B.namesWrite[1]]), out = 1 - ramp(t, [B.driftToHaldi[0], B.driftToHaldi[0] + 2]);
    names.style.setProperty("--p", String(-10 + 122 * w));
    const r = ramp(t, [B.namesWrite[1], B.namesWrite[1] + 1.4]);
    rest.style.opacity = String(r);
    rest.style.transform = `translateY(${((1 - r) * 12).toFixed(2)}px)`;
    const dl = cp("delhi");
    const o = ramp(t, [B.namesWrite[0] - 1.2, B.namesWrite[0]]) * out;
    dl.style.opacity = String(o);
    if (dl.inert !== o < 0.02) dl.inert = o < 0.02;
    for (const [el, a, b] of blocks)
      show(el, ramp(t, [a, a + FADE]) * (b === null ? 1 : 1 - ramp(t, [b - FADE, b])));
  });
}
