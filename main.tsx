import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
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
import * as TwoSkies from "./src/scenes/TwoSkies";
import * as Delhi from "./src/scenes/Delhi";
import * as Haldi from "./src/scenes/Haldi";
import * as Sangeet from "./src/scenes/Sangeet";
import * as Shaadi from "./src/scenes/Shaadi";
import * as Blessings from "./src/scenes/Blessings";

const VIEWS = [TwoSkies, Delhi, Haldi, Sangeet, Shaadi, Blessings].map((m) => m.View);
const RM = "(prefers-reduced-motion: reduce)";

function App() {
  const [current, setCurrent] = useState(0),
    [playing, setPlaying] = useState(false),
    [speed, setSpeed] = useState(1),
    [music, setMusic] = useState(true),
    [quiet, setQuiet] = useState(matchMedia(RM).matches);
  const main = useRef<HTMLElement>(null),
    audio = useRef<HTMLAudioElement>(null),
    film = useRef<Film | null>(null);

  useEffect(() => {
    const m = matchMedia(RM),
      f = () => setQuiet(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  useLayoutEffect(() => {
    const f = createFilm(main.current!, { chapter: setCurrent, playing: setPlaying });
    film.current = f;
    return f.destroy;
  }, []);

  const start = () => {
    if (music && audio.current?.paused) audio.current.play().catch(() => setMusic(false));
  };
  const cycle = () => {
    const n = c.speeds[(c.speeds.indexOf(speed) + 1) % c.speeds.length];
    setSpeed(n);
    film.current?.setSpeed(n);
  };
  const toggle = () => film.current?.toggle();

  return (
    <div
      className={quiet ? "reduced" : "film"}
      onClick={(e) => {
        if (!(e.target as Element).closest(".music")) start();
      }}
    >
      <audio ref={audio} loop preload="none" src={c.music} />
      <main ref={main}>
        {c.labels.map((label, i) => {
          const View = VIEWS[i];
          return (
            <section className={"s" + i} aria-label={label} key={label}>
              <View />
            </section>
          );
        })}
        <Landing playing={playing} onPlay={toggle} />
        <Doves />
      </main>
      <Controls
        current={current}
        playing={playing}
        speed={speed}
        quiet={quiet}
        music={music}
        onToggle={toggle}
        onSpeed={cycle}
        onGo={(i) => film.current?.go(i)}
        onMusic={() => {
          if (music) audio.current?.pause();
          else audio.current?.play().catch(() => setMusic(false));
          setMusic(!music);
        }}
      />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
