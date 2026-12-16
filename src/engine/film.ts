// Shell engine: ONE paused master timeline (the whole continuous shot), scrubbed by ONE ScrollTrigger (pinned <main>),
// Lenis smooth scroll, and autoplay that advances the same scroll position. Everything visual lives in src/film (Stage).
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { config as c } from "../../data";
import { B, CHAPTERS, HOLDS as PLAN_HOLDS, TOTAL } from "../film/plan";
import { buildStage } from "../film/Stage";
import { now } from "../film/clock";

gsap.registerPlugin(ScrollTrigger);

export { TOTAL };
const VH_PER_SECOND = 0.13; // scroll length per film second, in viewport heights
const HOLD = 3.5; // seconds (at 1x) autoplay lingers on each hold
const GLIDE = 1.2; // go(i) glide seconds
const HOLDS = PLAN_HOLDS.filter((t) => TOTAL - t >= 5); // ponytail: holds in the last 5 s are dropped (film is about to stop)

export type Film = {
  play(): void;
  pause(): void;
  toggle(): void;
  setSpeed(n: number): void;
  go(i: number): void;
  destroy(): void;
};
type Hooks = { chapter: (i: number) => void; playing: (p: boolean) => void };

const chapterAt = (t: number) => Math.max(0, CHAPTERS.findLastIndex((s) => s <= t));

/** Test hook (always present). frame(t, s) renders film time t with ambient clock s, deterministically and synchronously. */
declare global {
  interface Window {
    __film: { ready: boolean; total: number; frame: (t: number, s: number) => void };
  }
}
let current: { frame: (t: number, s: number) => void } | null = null;
window.__film = { ready: false, total: TOTAL, frame: (t, s) => current?.frame(t, s) };

export function createFilm(main: HTMLElement, hooks: Hooks): Film {
  const MOB = matchMedia("(max-aspect-ratio: 4/5)");
  const root = document.documentElement;
  let speed = 1,
    running = false,
    elapsed = 0,
    holdLeft = 0,
    lastChapter = -1,
    progress = 0,
    width = innerWidth,
    dead = false,
    timer = 0;
  let st: ScrollTrigger | undefined,
    lenis: Lenis | undefined,
    ctx: gsap.Context | undefined,
    stage: ReturnType<typeof buildStage> | undefined,
    master: gsap.core.Timeline | undefined,
    ui: (p: number) => void = () => {};
  let undo: (() => void)[] = [];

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
    const t = i === 0 ? 0 : CHAPTERS[i] + 0.6 * c.seconds[i];
    return st!.start + (t / TOTAL) * (st!.end - st!.start);
  };

  function teardown() {
    undo.forEach((f) => f());
    undo = [];
    ctx?.revert();
    ctx = undefined;
    st = undefined;
    stage = undefined;
    master = undefined;
    lenis?.destroy();
    lenis = undefined;
    current = null;
  }

  function build() {
    teardown();
    const mobile = MOB.matches;
    const world = main.querySelector<HTMLElement>(".world")!;
    const doves = ["#dove-a", "#dove-b"].map((s) => main.querySelector<HTMLElement>(s)!) as [HTMLElement, HTMLElement];
    const L = new Lenis({ lerp: 0.1 });
    lenis = L;
    gsap.ticker.lagSmoothing(0);

    ctx = gsap.context(() => {
      const tl = (master = gsap.timeline({ paused: true }));
      const landing = main.querySelector<HTMLElement>(".landing");
      const [a, b] = B.landingOut;
      if (landing) tl.fromTo(landing, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -48, duration: b - a, ease: "power2.inOut" }, a);

      stage = buildStage({
        tl,
        root: world,
        mobile,
        doves,
        q: <T extends Element = HTMLElement>(sel: string) => Array.from(main.querySelectorAll<T>(sel)),
      });
      if (tl.duration() < TOTAL) tl.set({}, {}, TOTAL);

      ui = (p: number) => {
        progress = p;
        root.style.setProperty("--film", p.toFixed(4));
        chapter(chapterAt(p * TOTAL));
      };
      // scrub: true; Lenis already smooths the scroll, and no catch-up tween means the test hook can seek exactly
      st = ScrollTrigger.create({
        animation: tl,
        trigger: main,
        start: "top top",
        end: () => "+=" + Math.round(TOTAL * VH_PER_SECOND * innerHeight),
        pin: true,
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => ui(self.progress),
        onRefresh: (self) => ui(self.progress),
      });
      L.on("scroll", ScrollTrigger.update);

      const S = st;
      const tick = (time: number, dt: number) => {
        if (document.hidden) return;
        L.raf(time * 1000);
        stage?.ambient(now()); // ambient life runs even when the user is not scrolling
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

    current = {
      frame(t, s) {
        const m = master!;
        window.__clock = s;
        document.getElementById("boot")?.remove();
        m.time(Math.max(0, Math.min(TOTAL, t)), false);
        stage!.render();
        stage!.ambient(s);
        ui(m.time() / TOTAL);
        document.getAnimations().forEach((an) => {
          try {
            an.currentTime = s * 1000;
          } catch {}
        });
      },
    };
  }

  function rebuild() {
    const keep = progress;
    build();
    if (keep > 0 && st && lenis) {
      ScrollTrigger.refresh();
      lenis.scrollTo(st.start + keep * (st.end - st.start), { immediate: true, force: true });
    }
    stage?.render();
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
  MOB.addEventListener("change", schedule);

  history.scrollRestoration = "manual";
  scrollTo(0, 0);
  build();

  const play = () => {
    if (!st) return;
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
      if (lenis && st) lenis.scrollTo(target(i), { duration: GLIDE, force: true });
    },
    destroy() {
      dead = true;
      clearTimeout(timer);
      setPlaying(false);
      inputs.forEach((n) => window.removeEventListener(n, onInput, { capture: true }));
      document.removeEventListener("visibilitychange", onHidden);
      removeEventListener("resize", onResize);
      MOB.removeEventListener("change", schedule);
      teardown();
      gsap.ticker.lagSmoothing(500, 33);
    },
  };
}
