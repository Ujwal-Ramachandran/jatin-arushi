import fs from "node:fs";
import { execFileSync } from "node:child_process";
let layers = {
  background: ["l0", "l1", "l2", "l3", "l4", "l5", "sea", "bay", "cloud"],
  middle: ["g2", "g3", "g4", "g5", "lights", "rail", "branch"],
  cast: [
    "p0",
    "p1",
    "p2",
    ...Array.from({ length: 8 }, (_, i) => "d" + i),
    ...Array.from({ length: 6 }, (_, i) => "w" + i),
  ],
  front: ["g0", "g1", "flowers"],
  birds: ["body", "wing", "dove"],
  parts: fs.readdirSync("art/parts").map((f) => f.split(".")[0]),
};
let pivots = {
  armL: [0.37, 0.25],
  armR: [0.61, 0.25],
  lean: [0.57, 0.62],
  palms: [0.58, 0.42],
  hand: [0.55, 0.45],
  wing: [0, 1],
};
const list = Object.entries(layers).flatMap(([level, files], z) =>
  files.map((name) => {
    let src =
      level === "parts"
        ? "art/parts/" + name + ".png"
        : "public/" + name + ".webp";
    let [width, height] = execFileSync("identify", ["-format", "%w %h", src])
      .toString()
      .split(" ")
      .map(Number);
    return {
      src,
      width,
      height,
      level,
      z,
      anchor: pivots[name] || [0.5, 0.5],
      priority: [
        "bay",
        "sea",
        "g0",
        "g1",
        "dove",
        "wing",
        "body",
        "cloud",
      ].includes(name)
        ? "opening"
        : "deferred or source",
    };
  }),
);
fs.writeFileSync("docs/layers.json", JSON.stringify(list, null, 2));
