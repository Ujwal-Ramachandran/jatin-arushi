import { execFileSync } from "node:child_process";
for (const [width, name] of [
  [390, "Mobile"],
  [1440, "Desktop"],
]) {
  execFileSync(process.env.FFMPEG_PATH || "ffmpeg", [
    "-v",
    "error",
    "-y",
    "-i",
    "recordings/final-" + width + ".mp4",
    "-stream_loop",
    "-1",
    "-i",
    "public/melody.mp3",
    "-map",
    "0:v",
    "-map",
    "1:a",
    "-t",
    "75",
    "-c:v",
    "copy",
    "-c:a",
    "aac",
    "-af",
    "afade=t=out:st=73:d=2",
    "-movflags",
    "+faststart",
    "recordings/Jatin-Arushi-" + name + ".mp4",
  ]);
}
