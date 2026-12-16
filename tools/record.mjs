// Records the whole film at 390x844 and 1440x900 to recordings/film-{390,1440}.webm (30 fps), running the flicker analysis too.
import { runFlicker } from "../tests/flicker.mjs";
let bad = 0;
for (const [width, height] of [[390, 844], [1440, 900]]) {
  const r = await runFlicker({ width, height, video: `recordings/film-${width}.webm` });
  if (!r.ok) bad = 1;
}
process.exit(bad);
