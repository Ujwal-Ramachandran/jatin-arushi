import { config as c } from "../../data";

/** Overlay over the start of the film. film.ts fades it out during the LANDING pre-roll. Doves fly above it (z-index in shell.css). */
export function Landing({ playing, onPlay }: { playing: boolean; onPlay: () => void }) {
  return (
    <div className="landing">
      <div className="landing-copy">
        <h1 className="landing-names">{c.names}</h1>
        <p className="landing-dates">23 – 24 January 2027 · New Delhi</p>
        <p className="landing-invite">{c.invite}</p>
        <button className="play" aria-label={playing ? "Pause the film" : "Play the film"} onClick={onPlay}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 4.5v15l12-7.5z" />}
          </svg>
          <span>{playing ? "Pause" : "Play"}</span>
        </button>
      </div>
      <div className="cue" aria-hidden="true">
        <span>Scroll to begin</span>
        <i />
      </div>
    </div>
  );
}
