// STUB: owned by the Haldi scene agent.
import type { SceneCtx } from "../engine/types";
export function View() {
  return <article />;
}
export function build({ tl, duration }: SceneCtx) {
  tl.to({}, { duration });
}
