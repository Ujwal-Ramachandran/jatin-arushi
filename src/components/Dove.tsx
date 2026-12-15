// STUB: the Doves agent owns this file. Renders the two persistent story doves.
import { Art } from "../engine/art";
export function Doves() {
  return (
    <div className="flock" aria-hidden="true">
      {["a", "b"].map((k) => (
        <div className="dove" id={"dove-" + k} key={k}>
          <Art path="doves/glide" />
        </div>
      ))}
    </div>
  );
}
