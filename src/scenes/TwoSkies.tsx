// STUB: owned by the TwoSkies scene agent.
import type { SceneCtx } from "../engine/types";
export function View() {
  return <article />;
}
export function build({ tl, duration }: SceneCtx) {
  tl.to({}, { duration });
}
/** Landing pre-roll (doves flying over the landing screen). Same contract, duration = LANDING. */
export function buildLanding({ tl, duration }: SceneCtx) {
  tl.to({}, { duration });
}
