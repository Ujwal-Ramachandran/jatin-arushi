import { useState, useLayoutEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { config as c } from "./data";
import "@fontsource/marcellus/latin-400.css";
import "@fontsource/pinyon-script/latin-400.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-600-italic.css";
import "./style.css";
import "./src/shell.css";
import { createFilm, type Film } from "./src/engine/film";
import { Doves } from "./src/components/Dove";
import { Landing } from "./src/components/Landing";
import { Controls } from "./src/components/Controls";
import { Calm } from "./src/components/Calm";
import { preloadAll, revealApp } from "./src/components/Loader";
import { World } from "./src/film/Stage";

const RM = "(prefers-reduced-motion: reduce)";

function App() {
  // reduced motion starts calm; Play opts in to the full film
  const [full, setFull] = useState(() => !matchMedia(RM).matches),
    [current, setCurrent] = useState(0),
    [playing, setPlaying] = useState(false),
    [speed, setSpeed] = useState(1),
    [music, setMusic] = useState(true);
  const main = useRef<HTMLElement>(null),
    audio = useRef<HTMLAudioElement>(null),
    film = useRef<Film | null>(null),
    optedIn = useRef(false);

  useLayoutEffect(() => {
    if (!full) return;
    const f = createFilm(main.current!, { chapter: setCurrent, playing: setPlaying });
    film.current = f;
    if (optedIn.current) f.play();
    return () => {
      f.destroy();
      film.current = null;
    };
  }, [full]);

  const start = () => {
    if (music && audio.current?.paused) audio.current.play().catch(() => setMusic(false));
  };
  const cycle = () => {
    const n = c.speeds[(c.speeds.indexOf(speed) + 1) % c.speeds.length];
    setSpeed(n);
    film.current?.setSpeed(n);
  };
  const toggle = () => film.current?.toggle();
  const goCalm = (i: number) => document.getElementById("calm-" + i)?.scrollIntoView();

  return (
    <div
      className={full ? "film" : "reduced"}
      onClick={(e) => {
        if (!(e.target as Element).closest(".music")) start();
      }}
    >
      <audio ref={audio} loop preload="none" src={c.music} />
      {full ? (
        <main ref={main}>
          <World />
          <Landing playing={playing} onPlay={toggle} />
          <Doves />
        </main>
      ) : (
        <Calm
          onChapter={setCurrent}
          onPlay={() => {
            optedIn.current = true;
            setCurrent(0);
            setFull(true);
          }}
        />
      )}
      <Controls
        current={current}
        playing={playing}
        speed={speed}
        quiet={!full}
        music={music}
        onToggle={toggle}
        onSpeed={cycle}
        onGo={(i) => (full ? film.current?.go(i) : goCalm(i))}
        onMusic={() => {
          if (music) audio.current?.pause();
          else audio.current?.play().catch(() => setMusic(false));
          setMusic(!music);
        }}
      />
    </div>
  );
}

// Preload + decode everything behind the #boot dove, then mount, then fade #boot out slowly.
(async () => {
  await preloadAll();
  flushSync(() => createRoot(document.getElementById("root")!).render(<App />));
  await revealApp();
  window.__film.ready = true;
})();
