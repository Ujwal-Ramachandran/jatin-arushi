// The two persistent story doves (#dove-a her, #dove-b his). Markup only: world/doves.ts drives position, facing, wingbeats and breathing.
import { src } from "../engine/art";
import "./dove.css";

const FRAMES: [string, string][] = [["perch", "pe"], ["glide", "gl"], ["flap-0", "f0"], ["flap-1", "f1"], ["flap-2", "f2"], ["flap-3", "f3"]]; // stack order, bottom to top

export function Doves() {
  return (
    <div className="flock" aria-hidden="true">
      {["a", "b"].map((k) => (
        <div className={"dove d" + k} id={"dove-" + k} key={k} data-mode="glide">
          <div className="hop"><div className="flip"><div className="breathe">
            {FRAMES.map(([f, c]) => <img key={f} className={c} src={src("doves/" + f)} alt="" draggable={false} decoding="sync" />)}
          </div></div></div>
        </div>
      ))}
    </div>
  );
}
