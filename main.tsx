import { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { config as c, events, timing, calendar } from "./data";
import "@fontsource/marcellus/latin-400.css";
import "@fontsource/pinyon-script/latin-400.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-600-italic.css";
import "./style.css";
import { motion } from "./motion";
gsap.registerPlugin(ScrollTrigger);
const img = (n: string, k = n) => (
  <img
    draggable="false"
    className={k}
    key={n + k}
    data-file={"./" + n + ".webp"}
    alt=""
  />
);
function Dove() {
  return (
    <div className="bird">
      {img("dove")}
      <div className="fly">
        {img("wing", "back wing")}
        {img("body")}
        {img("wing")}
      </div>
    </div>
  );
}
function Skies() {
  return (
    <>
      <small>Vancouver &nbsp; · &nbsp; Singapore</small>
      <h1>Two Skies</h1>
      {c.intro.map((l) => (
        <div className="line" key={l}>
          {l}
        </div>
      ))}
    </>
  );
}
function Delhi() {
  return (
    <>
      <small>New Delhi &nbsp; · &nbsp; 23 – 24 January 2027</small>
      <h1>{c.names}</h1>
      <p>{c.invite}</p>
    </>
  );
}
function Card({ i }: { i: number }) {
  const e = events[i],
    [day, hours] = timing(e, "Asia/Kolkata"),
    zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return (
    <>
      <h1>{e.title}</h1>
      <em>{e.sub}</em>
      <small>{day}</small>
      <strong>{hours} IST</strong>
      <div className="local">
        {timing(e).join(" · ")} ({zone.replaceAll("_", " ")})
      </div>
      <b>{e.venue}</b>
      <div>{e.address}</div>
      <div className="actions">
        <a href={calendar(e)} download={e.title + ".ics"}>
          Add to calendar
        </a>
        <a
          href={
            "https://www.google.com/maps/search/?api=1&query=" +
            encodeURIComponent(e.venue + ", " + e.address)
          }
          target="_blank"
          rel="noreferrer"
        >
          Directions ↗
        </a>
      </div>
    </>
  );
}
function Haldi() {
  return <Card i={0} />;
}
function Sangeet() {
  return <Card i={1} />;
}
function Shaadi() {
  return <Card i={2} />;
}
function Countdown() {
  const [now, set] = useState(Date.now);
  useEffect(() => {
    const id = setInterval(() => set(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const s = Math.max(0, Math.floor((c.target - now) / 1000));
  return (
    <>
      <small>23 January 2027 &nbsp; · &nbsp; New Delhi</small>
      <h1>{c.names}</h1>
      <div className="clock">
        {["Days", "Hours", "Mins", "Secs"].map((x, i) => (
          <div key={x}>
            {String(
              Math.floor(s / [86400, 3600, 60, 1][i]) %
                (i === 0 ? Infinity : i === 1 ? 24 : 60),
            ).padStart(2, "0")}
            <small>{x}</small>
          </div>
        ))}
      </div>
      <p>{c.blessing}</p>
      <em>With love,</em>
      {c.parents.map((x) => (
        <div key={x}>{x}</div>
      ))}
    </>
  );
}
function Cast({ i }: { i: number }) {
  if (i === 1 || i === 2)
    return (
      <div className="pair">
        {img(i === 1 ? "g2" : "g3", "seat")}
        <div className="sitting">
          {i === 1 ? (
            <>
              {img("p0", "base")}
              {img("p0", "lean")}
            </>
          ) : (
            <>
              {img("p1", "rest")}
              <div className="reach">
                {img("p2", "dabBase")}
                {img("p2", "hand")}
              </div>
            </>
          )}
        </div>
      </div>
    );
  if (i === 3 || i === 4)
    return (
      <div className="duet">
        {[0, 1].map((j) => (
          <div key={j} className={j ? "bride" : "groom"}>
            {(i === 3
              ? j
                ? [2, 3, 4, 5, 6, 7]
                : [0, 1]
              : j
                ? [3, 4, 5]
                : [0, 1, 2]
            ).map((n, k) =>
              i === 3 && n === 1 ? (
                <div key={k} className="pose raised">
                  {img("d1", "coat")}
                  {img("d1", "armL")}
                  {img("d1", "armR")}
                </div>
              ) : i === 4 && n === 2 ? (
                <div key={k} className="pose namaste">
                  {img("w2", "chest")}
                  {img("w2", "palms")}
                </div>
              ) : (
                img((i === 3 ? "d" : "w") + n, "pose pose" + k)
              ),
            )}
          </div>
        ))}
      </div>
    );
  return null;
}
function Scene({ i }: { i: number }) {
  const Copy = [Skies, Delhi, Haldi, Sangeet, Shaadi, Countdown][i];
  return (
    <section className={"s" + i} aria-label={c.labels[i]}>
      <div className="world" aria-hidden="true">
        {img("cloud")}
        {i === 0 ? (
          <div className="cities">
            <picture>
              <source media="(max-width: 760px)" srcSet="./bay.webp" />
              <img className="sea" src="./sea.webp" alt="" />
            </picture>
            {img("l2")}
          </div>
        ) : (
          img("l" + [0, 2, 3, 3, 4, 5][i], "vista")
        )}
        {[0, 1].map((j) => (
          <div className={"side side" + j} key={j}>
            {img("g0")}
            {img("g1")}
            {i === 2 && img("g4")}
            {i === 4 && img("g5")}
          </div>
        ))}
        {i > 0 &&
          i !== 4 &&
          img(["", "rail", "flowers", "lights", "", "branch"][i], "perch")}
        <Cast i={i} />
      </div>
      <article>
        <Copy />
      </article>
    </section>
  );
}
function App() {
  const [current, set] = useState(0),
    [play, playing] = useState(false),
    [speed, rate] = useState(1),
    [music, sound] = useState(true),
    [quiet, reduce] = useState(
      matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  const engine = useRef<ReturnType<typeof motion> | null>(null),
    audio = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)"),
      change = () => reduce(m.matches);
    m.addEventListener("change", change);
    return () => m.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    const e = motion(quiet, set, playing);
    engine.current = e;
    return e.destroy;
  }, [quiet]);
  useEffect(() => {
    if (engine.current) engine.current.speed = speed;
  }, [speed, quiet]);
  function start() {
    if (music && audio.current?.paused)
      audio.current.play().catch(() => sound(false));
  }
  return (
    <div
      onClick={(e) => {
        if (!(e.target as Element).closest(".music")) start();
      }}
    >
      <audio ref={audio} loop preload="none" src={c.music} />
      <main>
        {c.labels.map((_, i) => (
          <Scene i={i} key={i} />
        ))}
        <canvas />
        {!quiet && (
          <div className="flock">
            <Dove />
            <Dove />
          </div>
        )}
        <div className="wipe">
          {img("g1", "left")}
          {img("g1", "right")}
        </div>
      </main>
      <nav aria-label="Chapters">
        {c.labels.map((x, i) => (
          <button
            key={x}
            aria-label={x}
            aria-current={i === current ? "step" : undefined}
            onClick={() => engine.current?.go(i)}
          >
            <span>0{i + 1}</span>
            <span>{x}</span>
          </button>
        ))}
      </nav>
      <footer>
        {!quiet && (
          <>
            <button
              onClick={() => engine.current?.toggle()}
              aria-label={play ? "Pause" : "Play"}
            >
              {play ? "Ⅱ  Pause" : "▷  Play"}
            </button>
            <button
              aria-label={speed + "× playback speed"}
              onClick={() => rate(c.speeds[(c.speeds.indexOf(speed) + 1) % 3])}
            >
              {speed}×
            </button>
          </>
        )}
        <button
          className="music"
          aria-pressed={music}
          onClick={() => {
            if (music) audio.current?.pause();
            else audio.current?.play().catch(() => sound(false));
            sound(!music);
          }}
        >
          Music {music ? "on" : "off"}
        </button>
      </footer>
      {!quiet && current === 0 && !play && (
        <button className="hint" onClick={() => engine.current?.go(1)}>
          Scroll to explore ↓
        </button>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
