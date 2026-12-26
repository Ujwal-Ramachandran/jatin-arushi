import "@fontsource/marcellus/latin-400.css";
import "@fontsource/pinyon-script/latin-400.css";
import "@fontsource/cormorant-garamond/latin-600-italic.css";
import "./style.css";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { events, calendar, config } from "./data";
import {
  render,
  ease,
  load,
  loadedTo,
  warm,
  quiet,
  url,
  playSec,
  playAt,
  storyAt,
  clamp,
  mix,
} from "./src/film";
const marks = [
    "Invitation",
    "Two cities",
    "Journey",
    "Delhi",
    "Haldi",
    "Engagement & Sangeet",
    "Wedding",
    "Countdown",
  ],
  // Moments of the story, in scene time.
  scenes = [0, 5, 15, 24, 32, 45, 60, 75],
  times = scenes.map(playAt);
// The narration. [from, to, where, words] in scene time; styles are in style.css.
const tale: [number, number, string, string][] = [
  [4.3, 9.1, "shore", "Two shores, two skies,\none sea between,"],
  [10.2, 13.1, "shore", "two birds took wing\nat the day’s last gleam,"],
  [14.1, 17.2, "globe", "past sleeping hills\nand silver foam,"],
  [17.6, 20.9, "globe", "each one certain\nthe other was home."],
  [23.7, 26, "sky", "In Delhi, at last,\ntheir wings came to rest."],
  [41.7, 44, "dusk", "The sun bowed low\nfor the moon to speak:"],
  [54.9, 57.4, "dusk", "and morning came\nin its wedding dress."],
];
const captions = [
  {
    line: "Gold on her fingers, gold on his cheek,",
    when: "Saturday, 23 January 2027 · 12 noon",
  },
  {
    line: "a ring, a dance, a whispered yes,",
    when: "Saturday, 23 January 2027 · 6 pm",
  },
  {
    line: "Two hands folded, one life begun.",
    when: "Sunday, 24 January 2027 · 10 am",
  },
];
const mapLink = (e: (typeof events)[number]) =>
  "https://www.google.com/maps/dir/?api=1&destination=" +
  encodeURIComponent(e.venue + ", " + e.address);
const paths = {
  play: "M6 3L21 12L6 21Z",
  pause: "M5 4H10V20H5ZM14 4H19V20H14Z",
  replay: "M4 11a8 8 0 1 1 2 7M4 4v7h7",
  music: "M9 18V5l11-2v13M9 17c0 4-7 5-7 1s7-5 7-1M20 15c0 4-7 5-7 1s7-5 7-1",
  silent:
    "M9 18V5l11-2v13M9 17c0 4-7 5-7 1s7-5 7-1M20 15c0 4-7 5-7 1s7-5 7-1M2 2l20 20",
  list: "M3 6h18M3 12h18M3 18h13",
  close: "M5 5l14 14M19 5L5 19",
  down: "M4 8l8 8 8-8",
  pin: "M12 21C6 14 5 12 5 9a7 7 0 0 1 14 0c0 3-1 5-7 12ZM12 6.5a2.6 2.6 0 1 0 .01 0",
  cal: "M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21M8 15H10M14 15H16",
};
function Icon({ id }: { id: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path
        d={paths[id]}
        fill={id === "play" || id === "pause" ? "currentColor" : "none"}
      />
    </svg>
  );
}
function Fleur() {
  return (
    <svg aria-hidden="true" className="fleur" viewBox="0 0 240 24">
      <path
        d="M0 12H92Q108 12 116 16Q88 1 89 12M240 12H148Q132 12 124 16Q152 1 151 12M120 20Q108 10 120 2Q132 10 120 20ZM120 20Q102 22 106 9Q119 9 120 20Q122 9 134 9Q138 22 120 20Z"
        fill="none"
        stroke="currentColor"
      />
    </svg>
  );
}
function Programme() {
  return (
    <dialog id="schedule" aria-label="Wedding programme">
      <button
        aria-label="Close programme"
        className="round"
        onClick={() => schedule.close()}
      >
        <Icon id="close" />
      </button>
      <span className="over">January 2027 · New Delhi</span>
      <h2>Programme</h2>
      <Fleur />
      {events.map((e, i) => (
        <section key={e.day + e.title} id={"e" + i}>
          <small>
            {["Thursday", "Saturday", "Saturday", "Sunday", "Tuesday"][i]} ·{" "}
            {e.day} January · IST
          </small>
          <h3>{e.title}</h3>
          {e.sub.split("|").map((line) => (
            <div key={line}>{line}</div>
          ))}
          <p>
            <strong>{e.venue}</strong>
            <br />
            {e.address}
          </p>
          <div className="links">
            <a href={calendar(e)} download={e.title + ".ics"}>
              Add to calendar
            </a>
            <a href={mapLink(e)} target="_blank" rel="noopener noreferrer">
              Directions ↗
            </a>
          </div>
        </section>
      ))}
    </dialog>
  );
}
function App() {
  return (
    <>
      <canvas
        id="world"
        role="img"
        aria-label="Two doves travel from Vancouver and Singapore to Delhi for Jatin and Arushi’s wedding."
      ></canvas>
      <main>
        <div id="home" className="copy">
          <div className="over">Together with our families</div>
          <h1>
            Jatin <em>&amp;</em> Arushi
          </h1>
          <Fleur />
          <div className="date">23–24 January 2027</div>
          <div className="over city">New Delhi</div>
        </div>
        <div id="start" className="copy">
          <button onClick={startFilm} aria-label="Play invitation">
            <Icon id="play" /> Play
          </button>
          <div className="hint">
            Scroll to explore
            <Icon id="down" />
          </div>
        </div>
        {tale.map(([, , where, words], i) => (
          <p className={"copy tale " + where} id={"tale" + i} key={i}>
            {words}
          </p>
        ))}
        <div className="copy" id="delhi">
          <h2>Jatin &amp; Arushi</h2>
          <i>
            Together with our families,
            <br />
            we invite you to celebrate our wedding
          </i>
        </div>
        {[1, 2, 3].map((i) => (
          <div className="copy event" key={i} id={"event" + i}>
            <i>{captions[i - 1].line}</i>
            <h2>{events[i].title}</h2>
            <div className="when">{captions[i - 1].when}</div>
            <button className="venue" onClick={() => openProgramme(i)}>
              {events[i].venue}
            </button>
            <div className="acts">
              <a
                href={calendar(events[i])}
                download={events[i].title + ".ics"}
                onClick={() => play(false)}
              >
                <Icon id="cal" /> Add to calendar
              </a>
              <a
                href={mapLink(events[i])}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => play(false)}
              >
                <Icon id="pin" /> Directions
              </a>
            </div>
          </div>
        ))}
        <div className="copy" id="end">
          <h2>
            The lamps are lit, the garlands too,
            <br />
            and all that’s missing is you.
          </h2>
          <Fleur />
          <time aria-label="Time until 23 January 2027, midnight IST"></time>
          <i>
            Come, bless us with your presence,
            <br />
            and be part of our forever.
          </i>
          <div className="parents">
            With love,
            <br />
            Smt. Bharti Goswami &amp; Sh. Shashi Bhushan
            <br />
            Smt. Sangeeta Gupta &amp; Sh. Rajesh Gupta
          </div>
        </div>
      </main>
      <div id="veil"></div>
      <div id="wait" hidden role="status">
        Loading the next scene
      </div>
      <button
        id="menu"
        className="round"
        aria-controls="chapters"
        aria-label="Chapters"
        aria-expanded="false"
        onClick={() => menu(nav.hidden)}
      >
        <Icon id="list" />
      </button>
      <nav hidden id="chapters" aria-label="Chapters">
        {marks.map((label, i) => (
          <button key={label} onClick={() => go(i)}>
            <small>0{i + 1}</small>
            {label}
          </button>
        ))}
      </nav>
      <button id="programme" onClick={() => openProgramme(-1)}>
        <Icon id="cal" />
        Programme
      </button>
      <footer>
        <button aria-label="Play" id="play" onClick={toggle}>
          <Icon id="play" />
        </button>
        <label id="speed">
          <input
            type="range"
            min="1"
            max="3"
            step="0.25"
            defaultValue="1"
            aria-label="Playback speed"
            onInput={(e) => speedChange(+e.currentTarget.value)}
          />
          <output>1×</output>
        </label>
        <button
          aria-label="Music"
          aria-pressed="true"
          id="music"
          onClick={musicChange}
        >
          <Icon id="music" />
        </button>
      </footer>
      <div id="progress" />
      <Programme />
      <audio loop preload="auto" src={url("melody.mp3")} />
    </>
  );
}
flushSync(() => createRoot(document.querySelector("#app")!).render(<App />));
const $ = (q: string) => document.querySelector(q) as HTMLElement;
const canvas = $("#world") as HTMLCanvasElement,
  c = canvas.getContext("2d", { alpha: false })!,
  schedule = $("dialog") as HTMLDialogElement,
  nav = $("nav"),
  audio = $("audio") as HTMLAudioElement;
let t = 0,
  s = 0,
  playing = false,
  started = false,
  speed = 1,
  music = true,
  hush = false,
  ready = false,
  last = 0,
  w = 0,
  h = 0,
  limit = 1,
  chapter = -1,
  frozen = false,
  external = false,
  replayAt = 0,
  recorded = false;
let jump: { to: number; start: number; swapped: boolean } | undefined;
const total = playSec;
function size() {
  w = innerWidth;
  h = innerHeight;
  const d = Math.min(devicePixelRatio, 2, Math.max(1, 1920 / Math.max(w, h)));
  canvas.width = Math.round(w * d);
  canvas.height = Math.round(h * d);
  c.setTransform(d, 0, 0, d, 0, 0);
  document.documentElement.style.setProperty("--vh", h / 100 + "px");
  limit = document.documentElement.scrollHeight - h;
  quiet.length = 0;
  for (const id of [
    "#delhi",
    "#event1",
    "#event2",
    "#event3",
    ...tale.map((_, i) => "#tale" + i),
  ]) {
    // Measure the words, not the full-width block around them.
    const r = document.createRange();
    r.selectNodeContents($(id));
    const boxes = [...$(id).childNodes].map((el) => {
      r.selectNodeContents(el);
      return r.getBoundingClientRect();
    });
    const x = Math.min(...boxes.map((b) => b.left)),
      y = Math.min(...boxes.map((b) => b.top));
    quiet.push({
      x,
      y,
      w: Math.max(...boxes.map((b) => b.right)) - x,
      h: Math.max(...boxes.map((b) => b.bottom)) - y,
      a: 0,
    });
  }
}
function show(id: string, a: number, y = 0) {
  let el = $(id);
  el.style.opacity = String(a);
  el.style.visibility = a <= 0 ? "hidden" : "visible";
  el.inert = a < 0.55;
  if (y) el.style.translate = "0 " + y * (1 - a) + "px";
  else el.style.translate = "";
}
const pad = (n: number) => ("0" + n).slice(-2);
const recordStart = Date.now();
let clockValue = "";
function clock() {
  let ts = recorded ? recordStart + t * 1000 : Date.now();
  let n = Math.max(0, Math.floor((config.target - ts) / 1000));
  if (String(n) === clockValue) return;
  clockValue = String(n);
  $("time").innerHTML = [
    Math.floor(n / 86400),
    Math.floor(n / 3600) % 24,
    Math.floor(n / 60) % 60,
    n % 60,
  ]
    .map(
      (v, i) =>
        "<span>" +
        (v >= 100 ? v : pad(v)) +
        "<small>" +
        ["Days", "Hours", "Min", "Sec"][i] +
        "</small></span>",
    )
    .join("");
}
function draw() {
  const at = storyAt(t);
  let E = (a: number, b: number) => ease(at, a, b),
    vis = (a: number, b: number, d: number, e: number) =>
      E(a, b) * (1 - E(d, e));
  const text = [
    vis(27.6, 28.6, 29.8, 30.4),
    vis(36.7, 37.7, 40.1, 41),
    vis(51.3, 52, 53.2, 53.9),
    vis(65.6, 66.6, 69.3, 70.1),
    ...tale.map(([a, b]) => vis(a, a + 0.7, b - 0.7, b)),
  ];
  text.forEach((a, i) => {
    if (quiet[i]) quiet[i].a = a;
  });
  warm(at);
  render(c, w, h, at, s);
  show("#home", 1 - E(1.82, 3.4), -12);
  const bar = playing || started ? 1 : recorded ? E(1.12, 1.5) : E(0, 0.11);
  show("#start", 1 - bar);
  tale.forEach((_, i) => show("#tale" + i, text[i + 4]));
  show("#delhi", text[0], 9);
  show("#event1", text[1], 10);
  show("#event2", text[2], 10);
  show("#event3", text[3], 10);
  show("#end", E(71.85, 73.29), 8);
  show("footer", bar);
  $("#progress").style.transform = "scaleX(" + t / total + ")";
  let i = scenes.filter((k) => at > (k === 75 ? 71.5 : k) - 0.002).length - 1;
  if (i !== chapter) {
    chapter = i;
    nav
      .querySelectorAll("button")
      .forEach((b, n) =>
        b.setAttribute("aria-current", n === i ? "step" : "false"),
      );
  }
  clock();
}
function controls() {
  const id = playing ? "pause" : t >= total - 0.005 ? "replay" : "play";
  $("#play").setAttribute("aria-label", id[0].toUpperCase() + id.slice(1));
  const p = $("#play path");
  p.setAttribute("d", paths[id]);
  p.setAttribute("fill", id === "replay" ? "none" : "currentColor");
  $("#music").setAttribute("aria-pressed", String(music));
  $("#music path").setAttribute("d", music ? paths.music : paths.silent);
  $("#speed output").textContent = speed + "×";
}
/** The song runs on its own, from the moment the page opens. Only the Music and
 * Pause buttons stop it, or leaving the page. */
function sound() {
  if (music && !hush && !document.hidden) audio.play().catch(() => {});
  else audio.pause();
}
// Most browsers hold sound back until the guest touches the page, so if the
// first try is refused, the first tap, click or key anywhere starts it.
const touches = ["pointerdown", "pointerup", "touchend", "click", "keydown"];
const firstTouch = () => {
  if (audio.paused) sound();
};
touches.forEach((k) => addEventListener(k, firstTouch, true));
audio.addEventListener(
  "playing",
  () => touches.forEach((k) => removeEventListener(k, firstTouch, true)),
  { once: true },
);
sound();
function play(on: boolean) {
  // Avoid compositor drift on mobile. Hand off the playhead to the native
  // scrollbar once, at the instant playback yields to a gesture or pause.
  if (!on && playing) scrollTo(0, (t / total) * limit);
  if (on) {
    started = true;
    hush = false;
  }
  playing = on;
  controls();
  if (on) sound();
}
function seek(to: number) {
  t = to;
  scrollTo(0, (t / total) * limit);
  draw();
}
function startFilm() {
  if (!ready) return;
  cancel();
  frozen = false;
  // A replay starts the song again; the first play lets it carry on.
  if (t > 0) audio.currentTime = 0;
  seek(0);
  replayAt = performance.now();
  play(true);
}
function toggle() {
  if (!ready) return;
  if (!playing && t >= total - 0.005) return startFilm();
  frozen = false;
  cancel();
  hush = playing;
  play(!playing);
  sound();
  draw();
}
function speedChange(to: number) {
  speed = to;
  controls();
}
function musicChange() {
  music = !music;
  hush = false;
  controls();
  sound();
}
function menu(on: boolean) {
  nav.hidden = !on;
  $("#menu").setAttribute("aria-expanded", String(on));
  $("#menu path").setAttribute("d", on ? paths.close : paths.list);
  if (on) play(false);
}
function openProgramme(n: number) {
  menu(false);
  play(false);
  schedule.showModal();
  document.body.classList.add("locked");
  schedule.scrollTop = n < 0 ? 0 : Math.max(0, $("#e" + n).offsetTop - 45);
}
schedule.onclose = () => document.body.classList.remove("locked");
schedule.onclick = (e) => {
  if (e.target === schedule) {
    const r = schedule.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      schedule.close();
  }
};
function go(i: number) {
  menu(false);
  play(false);
  frozen = false;
  external = false;
  jump = { to: times[i], start: performance.now(), swapped: false };
}
function cancel() {
  jump = undefined;
  $("#veil").style.opacity = "0";
  external = false;
}
function stop() {
  if (!ready || schedule.open) return;
  frozen = false;
  cancel();
  if (playing) play(false);
  external = true;
}
document.addEventListener("pointerdown", (e) => {
  let el = e.target as Element;
  if (!el.closest("#menu,nav")) menu(false);
  if (!el.closest("button,dialog,a,label")) stop();
});
addEventListener(
  "wheel",
  (e) => {
    if (schedule.open || e.ctrlKey || !nav.hidden) return;
    if (!playing || !e.cancelable) return stop();
    // Start the first wheel delta at the current playhead even if the browser
    // already queued a scroll at the previous native position.
    e.preventDefault();
    const units = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? h : 1;
    stop();
    scrollTo(0, (t / total) * limit + e.deltaY * units);
  },
  { passive: false },
);
addEventListener(
  "touchmove",
  (e) => {
    if (!(e.target as Element).closest("label,a")) stop();
  },
  { passive: true },
);
addEventListener(
  "scroll",
  () => {
    if (
      !playing &&
      !jump &&
      !schedule.open &&
      !frozen &&
      Math.abs(scrollY - (t * limit) / total) > 0.55
    )
      external = true;
  },
  { passive: true },
);
addEventListener("keydown", (e) => {
  if (e.key === "Escape") menu(false);
  if (schedule.open) return;
  if (e.key === " " && !(e.target as Element).closest("button,a")) {
    e.preventDefault();
    toggle();
  }
  if (
    ["ArrowDown", "ArrowUp", "Home", "End", "PageUp", "PageDown"].includes(
      e.key,
    )
  )
    stop();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && playing) play(false);
  sound();
  last = performance.now();
});
// The furthest point whose pictures have arrived.
const reach = () => {
  const to = loadedTo();
  return to >= 75 ? total : playAt(to) - 0.05;
};
let drawn = 0;
function loop(now: number) {
  const dt = Math.min(0.15, (now - last) / 1000);
  last = now;
  let waiting = false;
  if (!frozen && !document.hidden && ready) {
    if (innerWidth !== w || innerHeight !== h) {
      size();
      seek(t);
      external = false;
    }
    s += dt;
    if (jump) {
      let v = (now - jump.start) / 1200;
      $("#veil").style.opacity = String(
        v < 0.5 ? ease(v, 0, 0.49) : 1 - ease(v, 0.51, 1),
      );
      if (v >= 0.5 && !jump.swapped && jump.to > reach()) {
        waiting = true;
        jump.start = now - 600;
        v = 0.5;
      } else if (v >= 0.5 && !jump.swapped) {
        jump.swapped = true;
        started = jump.to > 0;
        seek(jump.to);
        controls();
      }
      if (v >= 1) cancel();
    } else if (playing) {
      if (now >= replayAt) {
        const next = Math.min(total, t + dt * speed),
          edge = reach();
        waiting = next > edge;
        t = waiting ? Math.max(t, edge) : next;
        if (t === total) play(false);
        draw();
      }
    } else if (external) {
      const want = total * clamp(scrollY / limit);
      waiting = want > reach();
      let dest = Math.min(want, reach()),
        gap = dest - t;
      if (Math.abs(gap) < 0.006) {
        t = dest;
        if (t === 0) started = false;
        external = waiting;
      } else t = mix(t, dest, 1 - Math.exp(-dt * 14));
      controls();
      draw();
    } else if (!schedule.open && now - drawn > 24) {
      // Standing still: petals, birds and light carry on.
      drawn = now;
      draw();
    }
  }
  $("#wait").hidden = !waiting;
  requestAnimationFrame(loop);
}
history.scrollRestoration = "manual";
Promise.all([
  load((f) => {
    const bar = document.querySelector("progress");
    if (bar) bar.value = f;
  }),
  Promise.all(
    [
      "400 20px Marcellus",
      '400 20px "Pinyon Script"',
      'italic 600 20px "Cormorant Garamond"',
    ].map((f) => document.fonts.load(f)),
  ),
])
  .then(([{ rest }]) => {
    size();
    scrollTo(0, 0);
    draw();
    ready = true;
    $("#loader").remove();
    // Test hook: available once every scene has loaded.
    rest.then(() =>
      Object.assign(window, {
        __film: {
          ready: true,
          total,
          get time() {
            return t;
          },
          get playing() {
            return playing;
          },
          playAt,
          storyAt,
          frame(a: number, b: number) {
            frozen = true;
            recorded = true;
            t = a;
            s = b;
            playing = a > 1.5 && a < total;
            controls();
            draw();
          },
        },
      }),
    );
    last = performance.now();
    requestAnimationFrame(loop);
  })
  .catch((e) => {
    console.error(e);
    $("#loader span").innerHTML =
      'The invitation could not load. <button onclick="location.reload()">Retry</button>';
  });
