import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { config as c } from "./data";
const clamp = (x: number) => Math.max(0, Math.min(1, x)),
  ease = gsap.parseEase("power2.inOut");
export function motion(
  quiet: boolean,
  select: (i: number) => void,
  state: (v: boolean) => void,
) {
  const main = document.querySelector("main")!,
    scenes = Array.from(document.querySelectorAll("section")),
    birds = Array.from(document.querySelectorAll<HTMLElement>(".bird")),
    canvas = document.querySelector("canvas")!,
    ctx = canvas.getContext("2d")!;
  function load(node: Element | null) {
    node
      ?.querySelectorAll<HTMLImageElement>("img[data-file]:not([src])")
      .forEach((a) => {
        if (quiet || !a.classList.contains("l2")) a.src = a.dataset.file!;
      });
  }
  load(main.querySelector(".flock"));
  load(main.querySelector(".wipe"));
  let elapsed = 0,
    active = -1,
    p = 0,
    run = false,
    pos = 0,
    w = 0,
    h = 0,
    lenis: Lenis | undefined,
    trigger: ScrollTrigger | undefined;
  const total = c.seconds.reduce((a, b) => a + b),
    starts = c.seconds.map((_, i) =>
      c.seconds.slice(0, i).reduce((a, b) => a + b, 0),
    );
  function paint(s: HTMLElement, i: number, t: number) {
    const prop = (k: string, x: number) =>
      s.style.setProperty("--" + k, String(x));
    prop("p", t);
    prop("show", quiet ? 1 : clamp((t - 0.08) * 5));
    prop("reveal", quiet ? 1 : clamp((t - 0.24) * 3));
    prop("dab", ease(clamp((t - 0.24) * 7)) - ease(clamp((t - 0.55) * 9)));
    prop("turn", ease(clamp((t - 0.16) * 2.4)));
    if (i === 0)
      s.querySelectorAll<HTMLElement>(".line").forEach(
        (a, k) =>
          (a.style.opacity = String(quiet ? 1 : clamp(1 + (t - k * 0.14) * 9))),
      );
    if (i === 3 || i === 4) {
      let n = Math.floor(clamp((t - 0.22) * 2.4) * 7);
      const poses =
        i === 3
          ? [+(t > 0.22 && t < 0.78), n % 6]
          : [
              t < 0.3 ? 0 : t < 0.52 ? 1 : 2,
              t < 0.57 ? Math.floor(t * 17) % 2 : 2,
            ];
      s.querySelectorAll(".duet>div").forEach((d, j) =>
        d
          .querySelectorAll<HTMLElement>(".pose")
          .forEach(
            (a, k) =>
              (a.style.visibility = k === poses[j] ? "visible" : "hidden"),
          ),
      );
    }
  }
  function draw(v: number) {
    pos = v * total;
    const i = starts.findLastIndex((a) => a <= pos),
      t = clamp((pos - starts[i]) / c.seconds[i]);
    p = t;
    if (active !== i) {
      load(scenes[i]);
      active = i;
      select(i);
      scenes.forEach((s, j) => {
        s.inert = j !== i;
        s.style.visibility = j === i ? "visible" : "hidden";
      });
    }
    if (t > 0.18) {
      load(scenes[i + 1]);
      if (!i) {
        const city = scenes[0].querySelector<HTMLImageElement>(".l2")!;
        if (!city.hasAttribute("src")) city.src = "./l2.webp";
      }
    }
    paint(scenes[i], i, t);
    const cover = Math.max(
      i ? clamp(1 - t / 0.13) : 0,
      i < 5 ? clamp((t - 0.82) / 0.155) : 0,
    );
    main.style.setProperty("--cover", String(ease(cover)));
    main.style.setProperty("--progress", String(v));
  }
  function stop() {
    run = false;
    state(false);
  }
  function seek(seconds: number, instant = false) {
    lenis?.scrollTo((seconds / total) * (trigger?.end || 1), {
      immediate: instant,
      duration: instant ? undefined : 1.25,
    });
  }
  function size() {
    w = innerWidth;
    h = main.clientHeight;
    const d = Math.min(devicePixelRatio, 1.5);
    canvas.width = w * d;
    canvas.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  const api = {
    speed: 1,
    go(i: number) {
      stop();
      if (quiet) scenes[i].scrollIntoView();
      else seek(starts[i] + c.seconds[i] * (i === 0 ? 0 : 0.6));
    },
    toggle() {
      if (run) stop();
      else {
        elapsed = pos >= total - 0.1 ? 0 : pos;
        run = true;
        state(true);
      }
    },
    destroy() {
      stop();
      observer?.disconnect();
      trigger?.kill();
      lenis?.destroy();
      gsap.ticker.remove(tick);
      removeEventListener("resize", size);
      inputs.forEach((n) => window.removeEventListener(n, input));
      document.removeEventListener("visibilitychange", stop);
    },
  };
  const inputs = ["wheel", "touchstart", "keydown", "pointerdown"];
  function input(e: Event) {
    if (
      !(e.target as Element)?.closest?.("footer") ||
      e.type === "wheel" ||
      (e instanceof KeyboardEvent && !["Enter", " "].includes(e.key))
    )
      stop();
  }
  let observer: IntersectionObserver | undefined;
  if (quiet) {
    observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) select(scenes.indexOf(e.target as HTMLElement));
        }),
      { threshold: 0.5 },
    );
    scenes.forEach((s, i) => {
      load(s);
      s.inert = false;
      s.style.visibility = "visible";
      paint(s, i, 0.6);
      observer!.observe(s);
      if (!s.querySelector(".still"))
        s.insertAdjacentHTML(
          "beforeend",
          '<div class="still"><img alt="" src="./dove.webp"><img alt="" src="./dove.webp"></div>',
        );
    });
    return api;
  }
  scenes.forEach((s) => s.querySelector(".still")?.remove());
  size();
  addEventListener("resize", size);
  inputs.forEach((n) => window.addEventListener(n, input, { passive: true }));
  document.addEventListener("visibilitychange", stop);
  lenis = new Lenis({ lerp: 0.105 });
  lenis.on("scroll", ScrollTrigger.update);
  trigger = ScrollTrigger.create({
    trigger: main,
    pin: true,
    start: "top top",
    end: () => "+=" + innerHeight * 11,
    scrub: true,
    onUpdate: (a) => draw(a.progress),
    onRefresh: (a) => draw(a.progress),
  });
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  let last = -1;
  function tick(time: number, dt: number) {
    if (document.hidden) return;
    lenis!.raf(time * 1000);
    if (run) {
      const next = Math.min(total, elapsed + dt * 0.001 * api.speed);
      elapsed = next;
      seek(next, true);
      if (next >= total - 0.01) stop();
    }
    const i = active;
    if (i < 0) return;
    const land =
      i === 0
        ? 0
        : ease(clamp(p / 0.28)) *
          (1 - ease(clamp((p - 0.74) * 9)) * (i === 5 ? 0 : 1));
    birds.forEach((b, j) => {
      const sign = j ? -1 : 1;
      const x =
        i === 0
          ? (j ? 0.78 : 0.22) +
            sign * (0.23 * p + 0.038 * Math.sin(Math.PI * p))
          : 0.5 -
            sign *
              ((1 - land) * (0.32 - 0.24 * p) +
                land * (i === 5 ? 0.083 : i === 2 ? 0.375 : 0.325));
      const y =
        i === 0
          ? 0.53 + 0.045 * Math.sin(5 * p + j) - 0.11 * p
          : (1 - land) * (0.12 + 0.06 * j) +
            land *
              (i === 5
                ? 0.74
                : i === 2
                  ? 0.58
                  : i === 3
                    ? 0.551
                    : i === 4
                      ? 0.62
                      : 0.636);
      b.style.transform =
        "translate(" +
        x * w +
        "px," +
        y * h +
        "px) translate(-50%,-50%) scaleX(" +
        sign +
        ") rotate(" +
        Math.sin(p * 6 + j) * 11 * (1 - land) +
        "deg)";
      b.classList.toggle("perched", land > 0.95);
      b.style.setProperty(
        "--flap",
        String(
          0.12 +
            0.88 * Math.sin(time * (p < 0.2 || p > 0.75 ? 24 : 13) + j * 2),
        ),
      );
    });
    if (i !== last) {
      ctx.clearRect(0, 0, w, h);
      last = i;
    }
    if (i < 2 || i > 4) return;
    ctx.clearRect(0, 0, w, h);
    for (let k = 0; k < (w < 600 ? 32 : 64); k++) {
      let x = ((k * 0.61803) % 1) * w,
        y = ((k * 0.371 + time * 0.067) % 1) * h;
      ctx.save();
      if (i === 3) {
        if (k < 28) {
          x = (k * w) / 27;
          y = h * (0.52 + 0.05 * Math.sin((x / w) * Math.PI * 3) ** 2);
        }
        ctx.globalAlpha =
          clamp(p * 6 - k / 35) * (0.76 + 0.24 * Math.sin(k + 3 * time));
        ctx.fillStyle = k % 4 ? "#ffda85" : "white";
        ctx.shadowColor = "#ffc143";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(x, y, 2.3, 0, 7);
        ctx.fill();
      } else {
        ctx.translate(x + 15 * Math.sin(time + k), i === 2 ? h - y : y);
        ctx.rotate(k + time);
        ctx.globalAlpha = 0.63;
        ctx.fillStyle = i === 2 ? "#e9a212" : "#bc3542";
        ctx.beginPath();
        ctx.ellipse(0, 0, 2, 4 * Math.cos(k + time) ** 2 + 1, 0, 0, 7);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  gsap.ticker.add(tick);
  return api;
}
