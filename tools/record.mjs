// Record precisely the frames measured by the flicker analysis.
import { runFlicker } from "../tests/flicker.mjs";
let bad = false;
// One size at a time: both together can run out of memory.
for (const [width, height] of [
  [390, 844],
  [1440, 900],
]) {
  const r = await runFlicker({
    width,
    height,
    video: "recordings/final-" + width + ".mp4",
  });
  bad ||= !r.ok || r.errors.length > 0;
}
process.exit(bad ? 1 : 0);
