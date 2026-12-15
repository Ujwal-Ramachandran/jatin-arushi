// Shell engine: one paused master timeline scrubbed by ONE ScrollTrigger (pinned <main>), Lenis smooth scroll,
// autoplay that advances the same scroll position, and a static no-pin path for reduced motion.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { config as c } from "../../data";
import type { SceneCtx, SceneModule } from "./types";
import * as TwoSkies from "../scenes/TwoSkies";
import * as Delhi from "../scenes/Delhi";
import * as Haldi from "../scenes/Haldi";
import * as Sangeet from "../scenes/Sangeet";
import * as Shaadi from "../scenes/Shaadi";
import * as Blessings from "../scenes/Blessings";

gsap.registerPlugin(ScrollTrigger);

/** Landing pre-roll (film seconds) before scene 0's own timeline starts. */
export const LANDING = 3;
export const SCENE_START: number[] = c.seconds.map((_, i) => LANDING + c.seconds.slice(0, i).reduce((a, b) => a + b, 0));
export const TOTAL = LANDING + c.seconds.reduce((a, b) => a + b, 0);

const MODS: SceneModule[] = [TwoSkies, Delhi, Haldi, Sangeet, Shaadi, Blessings];
const VH_PER_SECOND = 0.13; // ≈ brief's 150/180/180/180/200/100 vh per scene
const HOLD = 3.5; // seconds (at 1x) autoplay lingers on each hold
const GLIDE = 1.2; // go(i) glide seconds
const OVERLAP = 0.5; // neighbouring scene stays visible this long around its range
// ponytail: holds in the last 5 film seconds are dropped (the film is about to stop anyway)
const HOLDS = MODS.flatMap((m, i) => (m.holds ?? []).map((h) => SCENE_START[i] + h))
  .filter((t) => TOTAL - t >= 5)
  .sort((a, b) => a - b);

export type Film = {
  play(): void;
  pause(): void;
  toggle(): void;
  setSpeed(n: number): void;
  go(i: number): void;
  destroy(): void;
};
type Hooks = { chapter: (i: number) => void; playing: (p: boolean) => void };

const pad = (tl: gsap.core.Timeline, d: number) => {
  if (tl.duration() < d) tl.set({}, {}, d);
};
const chapterAt = (t: number) => Math.max(0, SCENE_START.findLastIndex((s) => s <= t));

export function createFilm(main: HTMLElement, hooks: Hooks): Film {
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const MOB = matchMedia("(max-aspect-ratio: 4/5)");
  const root = document.documentElement;
  let speed = 1,
    running = false,
    elapsed = 0,
    holdLeft = 0,
    lastChapter = -1,
    progress = 0,
    width = innerWidth,
    reduced = false,
    dead = false,
    timer = 0;
  let st: ScrollTrigger | undefined,
    lenis: Lenis | undefined,
    ctx: gsap.Context | undefined;
  let undo: (() => void)[] = [];
  const sections = () => Array.from(main.querySelectorAll<HTMLElement>(":scope > section"));

  const chapter = (i: number) => {
    if (i !== lastChapter) {
      lastChapter = i;
      hooks.chapter(i);
    }
  };
  const setPlaying = (v: boolean) => {
    if (running !== v) {
      running = v;
      hooks.playing(v);
    }
  };
  const target = (i: number) => {
    const t = i === 0 ? 0 : SCENE_START[i] + 0.6 * c.seconds[i];
    return st!.start + (t / TOTAL) * (st!.end - st!.start);
  };

  function teardown() {
    undo.forEach((f) => f());
    undo = [];
    ctx?.revert();
    ctx = undefined;
    st = undefined;
    lenis?.destroy();
    lenis = undefined;
    sections().forEach((s) => {
      s.style.removeProperty("visibility");
      s.inert = false;
    });
  }

  function build() {
    teardown();
    reduced = RM.matches;
    const secs = sections();
    if (reduced) {
      const io = new IntersectionObserver(
        (es) => es.forEach((e) => e.isIntersecting && chapter(secs.indexOf(e.target as HTMLElement))),
        { threshold: 0.5 },
      );
      secs.forEach((s) => io.observe(s));
      undo.push(() => io.disconnect());
      return;
    }
    const mobile = MOB.matches;
    const doves = ["#dove-a", "#dove-b"].map((s) => main.querySelector<HTMLElement>(s)!) as [HTMLElement, HTMLElement];
    const L = new Lenis({ lerp: 0.1 });
    lenis = L;
    gsap.ticker.lagSmoothing(0);

    ctx = gsap.context(() => {
      const master = gsap.timeline({ paused: true });
      const landing = main.querySelector<HTMLElement>(".landing");
      if (landing)
        master.fromTo(landing, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -48, duration: 1.6, ease: "power2.in" }, 0.8);

      const make = (i: number, tl: gsap.core.Timeline, duration: number) => ({
        root: secs[i],
        tl,
        duration,
        mobile,
        doves,
        q: <T extends HTMLElement = HTMLElement>(sel: string) => Array.from(secs[i].querySelectorAll<T>(sel)),
      }) as SceneCtx;

      const lt = gsap.timeline();
      TwoSkies.buildLanding(make(0, lt, LANDING));
      pad(lt, LANDING);
      master.add(lt, 0);
      MODS.forEach((m, i) => {
        const tl = gsap.timeline();
        m.build(make(i, tl, c.seconds[i]));
        pad(tl, c.seconds[i]);
        master.add(tl, SCENE_START[i]);
      });
      pad(master, TOTAL);

      // visibility / inert follow the (scrubbed) master playhead
      const vis: boolean[] = [];
      let active = -1;
      const show = () => {
        const t = master.time(),
          a = chapterAt(t);
        secs.forEach((s, i) => {
          const on =
            (i === 0 || t >= SCENE_START[i] - OVERLAP) &&
            (i === secs.length - 1 || t <= SCENE_START[i] + c.seconds[i] + OVERLAP);
          if (on !== vis[i]) {
            vis[i] = on;
            s.style.visibility = on ? "visible" : "hidden";
          }
          if (a !== active) s.inert = i !== a;
        });
        active = a;
      };
      master.eventCallback("onUpdate", show);
      show();

      const ui = (p: number) => {
        progress = p;
        root.style.setProperty("--film", p.toFixed(4));
        chapter(chapterAt(p * TOTAL));
      };
      st = ScrollTrigger.create({
        animation: master,
        trigger: main,
        start: "top top",
        end: () => "+=" + Math.round(TOTAL * VH_PER_SECOND * innerHeight),
        pin: true,
        scrub: 0.5,
        invalidateOnRefresh: true,
        onUpdate: (self) => ui(self.progress),
        onRefresh: (self) => ui(self.progress),
      });
      L.on("scroll", ScrollTrigger.update);

      const S = st;
      const tick = (time: number, dt: number) => {
        if (document.hidden) return;
        L.raf(time * 1000);
        if (!running) return;
        const d = (Math.min(dt, 100) / 1000) * speed;
        if (holdLeft > 0) {
          holdLeft -= d;
          return;
        }
        const next = Math.min(TOTAL, elapsed + d);
        const h = HOLDS.find((x) => x > elapsed + 1e-3 && x <= next);
        if (h !== undefined) {
          elapsed = h;
          holdLeft = HOLD;
        } else elapsed = next;
        L.scrollTo(S.start + (elapsed / TOTAL) * (S.end - S.start), { immediate: true, force: true });
        if (elapsed >= TOTAL - 0.01) setPlaying(false);
      };
      gsap.ticker.add(tick);
      undo.push(() => gsap.ticker.remove(tick));
    }, main);
  }

  function seekProgress(p: number) {
    if (st && lenis) lenis.scrollTo(st.start + p * (st.end - st.start), { immediate: true, force: true });
  }
  function rebuild() {
    const keep = progress;
    build();
    if (!reduced && keep > 0) {
      ScrollTrigger.refresh();
      seekProgress(keep);
    }
  }
  const schedule = () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => !dead && rebuild(), 150);
  };

  // --- input handling
  const IGNORED = ["Tab", "Shift", "Control", "Alt", "Meta", "Escape"];
  const onInput = (e: Event) => {
    if (!running) return;
    const inCtl = !!(e.target as Element | null)?.closest?.("footer, .idx, .landing .play");
    if (e instanceof KeyboardEvent) {
      if (IGNORED.includes(e.key) || (inCtl && (e.key === "Enter" || e.key === " "))) return;
      setPlaying(false);
    } else if (e.type === "wheel" || !inCtl) setPlaying(false);
  };
  const inputs = ["wheel", "touchstart", "keydown", "pointerdown"];
  inputs.forEach((n) => window.addEventListener(n, onInput, { passive: true, capture: true }));
  const onHidden = () => document.hidden && setPlaying(false);
  document.addEventListener("visibilitychange", onHidden);
  const onResize = () => {
    if (innerWidth !== width) {
      width = innerWidth;
      schedule();
    }
  };
  addEventListener("resize", onResize);
  RM.addEventListener("change", schedule);
  MOB.addEventListener("change", schedule);
  const onLoad = () => !dead && !reduced && ScrollTrigger.refresh();
  addEventListener("load", onLoad);
  document.fonts?.ready.then(onLoad);

  history.scrollRestoration = "manual";
  scrollTo(0, 0);
  build();

  const play = () => {
    if (reduced || !st) return;
    elapsed = st.progress * TOTAL;
    if (elapsed >= TOTAL - 0.05) elapsed = 0;
    holdLeft = 0;
    setPlaying(true);
  };
  return {
    play,
    pause: () => setPlaying(false),
    toggle: () => (running ? setPlaying(false) : play()),
    setSpeed(n) {
      speed = n;
    },
    go(i) {
      setPlaying(false);
      if (reduced || !st || !lenis) {
        sections()[i]?.scrollIntoView();
        return;
      }
      lenis.scrollTo(target(i), { duration: GLIDE, force: true });
    },
    destroy() {
      dead = true;
      clearTimeout(timer);
      setPlaying(false);
      inputs.forEach((n) => window.removeEventListener(n, onInput, { capture: true }));
      document.removeEventListener("visibilitychange", onHidden);
      removeEventListener("resize", onResize);
      removeEventListener("load", onLoad);
      RM.removeEventListener("change", schedule);
      MOB.removeEventListener("change", schedule);
      teardown();
      gsap.ticker.lagSmoothing(500, 33);
    },
  };
}
