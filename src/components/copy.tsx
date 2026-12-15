// Event card and countdown copy, moved unchanged from the old main.tsx. Scenes import these.
import { useState, useEffect } from "react";
import { config as c, events, timing, calendar } from "../../data";

export function Card({ i }: { i: number }) {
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
          href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(e.venue + ", " + e.address)}
          target="_blank"
          rel="noreferrer"
        >
          Directions ↗
        </a>
      </div>
    </>
  );
}

export function Countdown() {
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
            {String(Math.floor(s / [86400, 3600, 60, 1][i]) % (i === 0 ? Infinity : i === 1 ? 24 : 60)).padStart(2, "0")}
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
