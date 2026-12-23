import { geoOrthographic, geoPath, geoInterpolate } from "d3-geo";
import { feature } from "topojson-client";
import inventory from "./images.json";
export const lengthSec = 75;
/** Seconds of extra playing time around these moments, so guests can read. The
 * story slows almost to a stop there while petals and light keep moving. */
const holds: [number, number, number?][] = [
  [11.9, 1], // two birds take flight
  [24.9, 1.2], // they land in Delhi
  [29.4, 2.5], // the invitation
  [39.2, 4], // Haldi details
  [42.8, 0.8], // sun gives way to moon
  [46.68, 5.6, 0.5], // the ring exchange
  [50.4, 0.9, 0.85], // her turn
  [52.6, 4.8], // Engagement details
  [56, 0.6], // morning
  [68.95, 3.5], // Wedding details
];
const ramp = 0.35;
/** Playing time for a moment of the story. */
export function playAt(t: number) {
  return holds.reduce(
    (T, [at, len, r = ramp]) => T + len * ease(t, at - r, at + r),
    t,
  );
}
/** Moment of the story for a playing time. */
export function storyAt(T: number) {
  let a = 0,
    b = lengthSec;
  if (T <= 0) return 0;
  if (T >= playSec) return lengthSec;
  for (let i = 0; i < 40; i++) {
    const mid = (a + b) / 2;
    if (playAt(mid) < T) a = mid;
    else b = mid;
  }
  return (a + b) / 2;
}
export const playSec = lengthSec + holds.reduce((n, v) => n + v[1], 0);
export const clamp = (p: number) => Math.max(0, Math.min(p, 1));
export const mix = (a: number, b: number, x: number) => a + (b - a) * x;
export function ease(t: number, a: number, b: number) {
  let p = clamp((t - a) / (b - a));
  return p * p * (3 - 2 * p);
}
const { sin, cos, min, max, PI, abs } = Math,
  num = (v: number) => String(v).padStart(2, "0");
const seed = (i: number) => {
  let v = sin(i * 128.32 + 22.7) * 4568.74;
  return v - Math.floor(v);
};
const cities: [number, number][] = [
    [-123.12, 49.28],
    [103.85, 1.29],
  ],
  dest: [number, number] = [77.21, 28.61];
const routes = cities.map((o) => geoInterpolate(o, dest));
let land: any, india: any;
export const url = (path: string) =>
  (window as any).bundle?.[path] || "./" + path;
const images: Record<string, HTMLImageElement> = {};
type Size = number[]; // width, height, then the drawn area inside it: x, y, w, h
const sizes = inventory as Record<string, Size>;
// Images load in story order. The film opens once the first two scenes are in
// memory and never plays past the last scene that is ready.
const scenes: [number, RegExp][] = [
  [0, /^(prior|D|fx)\/|^11\/Vine|^Sh\/Roses/],
  [2.6, /^02\//],
  [21.4, /^(07|Sh)\//],
  [30.4, /^08\//],
  [40.4, /^06\//],
  [43, /^(09|M)\/|^T\/ring|^Motion/],
  [57.2, /^(05|10|N)\/|^T\/greet/],
  [69.1, /^11\//],
];
const sceneOf = (k: string) => scenes.findIndex((g) => g[1].test(k));
const groups = scenes.map((_, i) =>
  Object.keys(sizes).filter((k) => sceneOf(k) === i),
);
const left = groups.map((g) => g.length);
const warmed = new Set<number>();
export function loadedTo() {
  const i = left.findIndex((n) => n > 0);
  return i < 0 ? lengthSec : scenes[i][0];
}
// Decode a scene shortly before it is needed, not all of them at the start.
export function warm(t: number) {
  scenes.forEach(([at], i) => {
    if (left[i] || warmed.has(i) || t < at - 7) return;
    warmed.add(i);
    for (const k of groups[i]) images[k].decode().catch(() => {});
  });
}
async function fetchImage(key: string) {
  for (let wait = 500; ; wait = Math.min(8000, wait * 2)) {
    const im = new Image();
    const ok = await new Promise<boolean>((done) => {
      im.onload = () => done(true);
      im.onerror = () => done(false);
      im.src = url("paint/" + key + ".webp");
    });
    if (ok) {
      images[key] = im;
      left[sceneOf(key)]--;
      return;
    }
    await new Promise((r) => setTimeout(r, wait));
  }
}
export async function load(progress: (fraction: number) => void) {
  const topo = await (await fetch(url("map/world-india-view.json"))).json();
  land = feature(topo, topo.objects.ne_10m_admin_0_countries_ind);
  india = land.features.find((f: any) => f.properties.ADM0_A3 === "IND");
  const files = groups.flat(),
    first = groups[0].length + groups[1].length;
  let i = 0,
    count = 0;
  const all = Promise.all(
    Array.from({ length: 8 }, async () => {
      while (i < files.length) {
        await fetchImage(files[i++]);
        progress(Math.min(1, ++count / first));
      }
    }),
  );
  await new Promise<void>((done) => {
    const check = () => (left[0] || left[1] ? setTimeout(check, 40) : done());
    check();
  });
  await Promise.all(
    [...groups[0], ...groups[1]].map((k) => images[k].decode().catch(() => {})),
  );
  warmed.add(0).add(1);
  return { rest: all };
}
// In-between drawings: "08/Jatin/2-3/1" sits between poses 2 and 3.
const between: Record<string, number> = {};
for (const k of Object.keys(sizes)) {
  const m =
    k.match(/^(.*\d-\d+)\/\d+$/) ||
    k.match(
      /^(T\/\w+|02\/(?:Walk|Settle)|07\/Smile[AJ]|08\/Joy[AJ]|M\/(?:turn|end)|N\/\w+)\/\d+$/,
    );
  if (m) between[m[1]] = (between[m[1]] || 0) + 1;
}
/** Event text on screen. Petals stay clear of it. */
export const quiet: {
  x: number;
  y: number;
  w: number;
  h: number;
  a: number;
}[] = [];
const layer = document.createElement("canvas"),
  blurA = document.createElement("canvas"),
  blurB = document.createElement("canvas"),
  castC = document.createElement("canvas");
export function render(
  screen: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  s: number,
) {
  let c = screen;
  const m = min(w, h),
    x = w / 2,
    y = h / 2,
    tall = w / h < 0.91,
    wide = !tall;
  const E = (a: number, b: number) => ease(t, a, b),
    pulse = (a: number, b: number, l: number, r: number) =>
      E(a, b) * (1 - E(l, r));
  function alpha(a: number, f: () => void) {
    if (a <= 0) return;
    c.save();
    c.globalAlpha *= clamp(a);
    f();
    c.restore();
  }
  function put(
    key: string,
    cx: number,
    cy: number,
    W: number,
    H = 0,
    anchor = 0.5,
    flip = false,
    angle = 0,
  ) {
    const im = images[key];
    if (!im) throw Error(key);
    const z = sizes[key];
    H = H || (W * z[1]) / z[0];
    // tools/shape.mjs switches this on to report anything drawn out of shape.
    const log = (window as any).__shape;
    if (log) {
      const r = W / H / (z[0] / z[1]);
      log[key] = max(log[key] || 1, r, 1 / r);
    }
    const at = (X: number, Y: number) =>
      z.length > 2
        ? c.drawImage(
            im,
            X + (z[2] / z[0]) * W,
            Y + (z[3] / z[1]) * H,
            (z[4] / z[0]) * W,
            (z[5] / z[1]) * H,
          )
        : c.drawImage(im, X, Y, W, H);
    if (!angle && !flip) {
      at(cx - W * 0.5, cy - H * anchor);
      return;
    }
    c.save();
    c.translate(cx, cy);
    if (flip) c.scale(-1, 1);
    if (angle) c.rotate(angle);
    at(-W * 0.5, -H * anchor);
    c.restore();
  }
  // Fill a box at the picture's true shape: scale to cover, crop the rest.
  function cover(
    key: string,
    left: number,
    top: number,
    W: number,
    H: number,
    keep = 0.5,
    drift = 0,
  ) {
    // drift (-1 to 1) slides the picture sideways, for slow clouds
    const im = images[key],
      z = max(W / im.width, H / im.height) * (drift ? 1.09 : 1),
      sw = W / z,
      sh = H / z;
    c.drawImage(
      im,
      ((im.width - sw) / 2) * (1 + drift),
      (im.height - sh) * keep,
      sw,
      sh,
      left,
      top,
      W,
      H,
    );
  }
  // Repeat wide scenery sideways, mirrored, as far as the screen needs.
  // `cut` trims the painted end caps so the copies join.
  function band(
    key: string,
    cx: number,
    y: number,
    H: number,
    anchor: number,
    cut = 0,
  ) {
    const im = images[key],
      W = (H * im.width * (1 - 2 * cut)) / im.height,
      n = Math.ceil((max(cx, w - cx) + 0.1 * w) / W + 0.5);
    for (let i = -n; i <= n; i++) {
      const mid = cx + i * W;
      if (mid + W / 2 < -0.05 * w || mid - W / 2 > 1.05 * w) continue;
      c.save();
      c.translate(mid, y);
      if (i % 2) c.scale(-1, 1);
      c.drawImage(
        im,
        im.width * cut,
        0,
        im.width * (1 - 2 * cut),
        im.height,
        -W / 2 - 0.6,
        -H * anchor,
        W + 1.2,
        H,
      );
      c.restore();
    }
  }
  // A pillar of any height: capital and foot keep their shape, the shaft repeats.
  function pillar(
    key: string,
    cx: number,
    top: number,
    W: number,
    H: number,
    a: number,
    b: number,
    flip = false,
    crop: [number, number, number, number] = [0, 0, 1, 1],
  ) {
    const im = images[key],
      sx = crop[0] * im.width,
      sy = crop[1] * im.height,
      sw = crop[2] * im.width,
      sh = crop[3] * im.height,
      z = W / sw;
    c.save();
    c.translate(cx, top);
    if (flip) c.scale(-1, 1);
    const cap = a * sh * z,
      foot = (1 - b) * sh * z,
      shaft = (b - a) * sh * z,
      room = H - cap - foot,
      n = max(1, Math.round(room / shaft)),
      each = room / n;
    for (let i = 0; i < n; i++) {
      c.save();
      c.translate(0, cap + each * (i + 0.5));
      if (i % 2) c.scale(1, -1);
      c.drawImage(
        im,
        sx,
        sy + a * sh,
        sw,
        (b - a) * sh,
        -W / 2,
        -each / 2 - 0.6,
        W,
        each + 1.2,
      );
      c.restore();
    }
    c.drawImage(im, sx, sy, sw, a * sh, -W / 2, 0, W, cap + 0.6);
    c.drawImage(
      im,
      sx,
      sy + b * sh,
      sw,
      (1 - b) * sh,
      -W / 2,
      H - foot,
      W,
      foot,
    );
    c.restore();
  }
  function base(k: string, z = 1, dy = 0, dx = 0) {
    let im = images[k];
    put(k, x + dx, y + dy, max(w, (h * im.width) / im.height) * z);
  }
  function fill(color: string | CanvasGradient) {
    c.fillStyle = color;
    c.fillRect(0, 0, w, h);
  }
  function glow(a: number, b: number, r: number, color: string, opaque = 1) {
    const g = c.createRadialGradient(a, b, 0, a, b, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    c.save();
    c.globalAlpha *= opaque;
    c.fillStyle = g;
    c.fillRect(a - r, b - r, 2 * r, 2 * r);
    c.restore();
  }
  function shadow(a: number, b: number, r: number, opacity = 0.48) {
    c.save();
    c.translate(a, b);
    c.scale(1, 0.135);
    glow(0, 0, r, "#491905", opacity);
    c.restore();
  }
  function point(a: number, b: number, r: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(a, b, r, 0, 7);
    c.fill();
  }
  function wash(a: number, b: number, color: string, opacity: number) {
    alpha(opacity, () => {
      let g = c.createLinearGradient(0, a, 0, b);
      g.addColorStop(0, color);
      g.addColorStop(1, color + "00");
      fill(g);
    });
  }
  function spark(n: number, color: string, span = 1, offset = 0, down = false) {
    for (let i = 0; i < n; i++) {
      let a = (seed(i) + s * (0.024 + seed(i + 3) * 0.04)) % 1;
      point(
        w * (offset + seed(2 * i + 9) * span) + sin(s + i) * m * 0.018,
        h * (down ? a : 1 - a),
        (0.0012 + seed(i - 6) * 0.0026) * m,
        color,
      );
    }
  }
  function ripple(level: number, ext: number, amount: number) {
    alpha(amount, () => {
      for (let i = 0; i < 75; i++) {
        c.fillStyle = "#fff0c2";
        c.fillRect(
          (seed(i * 2) + sin(i + s * 0.66) * 0.005) * w,
          level + seed(i * 4 + 3) * ext,
          m * (0.002 + 0.015 * (0.5 + 0.5 * cos(i + s * 2))),
          max(1, h * 0.0012),
        );
      }
    });
  }
  // Where the couple's faces are, so petals pass beside them.
  let faceX = x;
  const beside = (X: number, Y: number) =>
    max(
      ease(abs(X - faceX), 0.19 * m, 0.29 * m),
      1 - ease(Y / h, 0.2, 0.3) * (1 - ease(Y / h, 0.66, 0.74)),
    );
  const clouds = sin(s * 0.05) || 0.001;
  /** Grounds whatever `draw` paints: a soft shadow falling away from the light
   * behind it, and a faint reflection where the floor is polished. */
  function grounded(
    draw: () => void,
    footY: number,
    o: {
      len?: number;
      skew?: number;
      dark?: number;
      tone?: string;
      shine?: number;
    },
  ) {
    const k = 5,
      { len = 0.24, skew = 0, dark = 0.3, tone = "#3b1608", shine = 0 } = o;
    castC.width = Math.ceil(w / k);
    castC.height = Math.ceil(h / k);
    const g = castC.getContext("2d")!,
      keep = c;
    g.setTransform(1 / k, 0, 0, 1 / k, 0, 0);
    c = g;
    draw();
    c = keep;
    const flip = (l: number, sk: number, a: number) => {
      c.save();
      c.beginPath();
      c.rect(-w, footY - 0.004 * h, 3 * w, h);
      c.clip();
      c.globalAlpha *= a;
      c.transform(1, 0, -sk, -l, sk * footY, footY * (1 + l));
      c.imageSmoothingQuality = "high";
      c.drawImage(castC, 0, 0, w, h);
      c.restore();
    };
    // both fade with distance from the feet
    const fade = g.createLinearGradient(0, footY, 0, footY - 0.42 * h);
    fade.addColorStop(0, "#000");
    fade.addColorStop(1, "#0000");
    g.globalCompositeOperation = "destination-in";
    g.fillStyle = fade;
    g.fillRect(0, 0, w, h);
    if (shine) flip(0.9, 0, shine);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = tone;
    g.fillRect(0, 0, w, h);
    flip(len, skew, dark);
  }
  function petal(
    type: string,
    i: number,
    X: number,
    Y: number,
    size: number,
    ang: number,
    tip: number,
    a = 1,
  ) {
    for (const q of quiet) {
      const gap = max(q.x - X, X - q.x - q.w, q.y - Y, Y - q.y - q.h);
      a = min(a, 1 - q.a * (1 - ease(gap, 0.02 * m, 0.07 * m)));
    }
    alpha(a, () =>
      put(
        "fx/" + type + "/" + (1 + (i % 3)),
        X,
        Y,
        size * (0.38 + 0.62 * abs(cos(tip))),
        size,
        0.5,
        false,
        ang,
      ),
    );
  }
  // Loose petals rock from side to side as they fall, slower at each turn.
  function petals(n: number, phase: number, kind: string) {
    for (let i = 0; i < n; i++) {
      const q = (seed(i) + phase * (0.07 + 0.06 * seed(i + 22))) % 1,
        rock = 2 * PI * q * (2.2 + 1.6 * seed(i + 9)) + i;
      const size = m * (0.02 + 0.021 * seed(i + 55)),
        X =
          w * (1.1 * seed(i * 3) - 0.05) +
          m * 0.055 * sin(rock) +
          m * 0.03 * sin(0.31 * s + i),
        Y = (q * 1.22 - 0.11) * h - 0.012 * m * cos(2 * rock);
      petal(
        i % 5 ? kind : "petal-white",
        i,
        X,
        Y,
        size,
        0.85 * cos(rock) + i * 2.4,
        rock * 0.5 + i,
        beside(X, Y),
      );
    }
  }
  // One sun and one moon for the whole second half. Haldi has the sun overhead;
  // it sets on the left as the moon rises on the right. The moon stays over the
  // engagement, sets on the left, and the same sun rises again for the wedding.
  const orbLine = 0.6 * h,
    orbTop = h * (tall ? 0.07 : 0.15),
    orbWide = w * (tall ? 0.42 : 0.34);
  const sunTurn = t < 48 ? -1.95 * E(40.2, 44.3) : 1.95 * (1 - E(54.4, 58.4)),
    moonTurn = t < 50 ? 1.95 * (1 - E(41.2, 45.2)) : -1.95 * E(53.5, 57.2);
  const orbAt = (a: number) => [
    x + orbWide * sin(a),
    orbLine - (orbLine - orbTop) * cos(a),
  ];
  function orb(sun: boolean, soft = 1) {
    const [a, b] = orbAt(sun ? sunTurn : moonTurn),
      size = m * (sun ? (tall ? 0.2 : 0.215) : tall ? 0.15 : 0.135);
    const low = ease(b, 0.32 * h, 0.58 * h);
    glow(
      a,
      b,
      size * (1.25 + 0.9 * low),
      sun ? "#ffe39a" : "#dfe6ff",
      (sun ? 0.55 : 0.3) * soft,
    );
    if (sun && low > 0) glow(a, b, size * 2.6, "#ff8a45", 0.42 * low * soft);
    put(sun ? "06/Sun" : "06/Moon", a, b, size);
  }
  /** A path of light on the water, under the light that makes it. */
  function lightPath(
    a: number,
    top: number,
    H: number,
    sun: boolean,
    on: number,
  ) {
    if (on <= 0) return;
    const tone = sun ? "#ffcf7d" : "#f3f1ff";
    c.save();
    c.beginPath();
    c.rect(0, top, w, H);
    c.clip();
    c.save();
    c.translate(a, top);
    c.scale(0.42, 1);
    glow(0, 0.1 * H, H * 0.95, tone, 0.34 * on);
    c.restore();
    c.fillStyle = tone;
    const n = 54;
    for (let j = 0; j < n; j++) {
      const f = (j + 0.5) / n,
        d = f ** 1.35,
        wave = 0.5 + 0.5 * sin(s * (1.1 + seed(j)) + j * 2.3),
        r = m * (0.012 + 0.11 * d) * (0.35 + 0.65 * wave);
      c.globalAlpha = on * (0.62 - 0.45 * d) * (0.45 + 0.55 * wave);
      c.beginPath();
      c.ellipse(
        a + m * (0.006 + 0.035 * d) * sin(j * 5.1 + 0.5 * s),
        top + d * H * 0.92 + 1,
        r,
        max(0.7, H * (0.0025 + 0.006 * d)),
        0,
        0,
        7,
      );
      c.fill();
    }
    c.restore();
  }
  // One drawing at a time. Between two poses the in-between drawings play.
  function morph(
    k: string,
    from: string,
    to: string,
    p: number,
    ...at: [number, number, number, number?, number?]
  ) {
    const strip = (n: string) => String(+n);
    const fwd = k + "/" + strip(from) + "-" + strip(to),
      back = k + "/" + strip(to) + "-" + strip(from);
    const path = between[fwd] ? fwd : back,
      n = between[path] || 0;
    let i = Math.round(clamp(p) * (n + 1));
    if (i === 0) return put(k + "/" + from, ...at);
    if (i === n + 1) return put(k + "/" + to, ...at);
    put(path + "/" + (path === fwd ? i : n + 1 - i), ...at);
  }
  /** One numbered drawing out of a folder. */
  function cel(
    k: string,
    i: number,
    ...at: [number, number, number, number?, number?, boolean?, number?]
  ) {
    put(k + "/" + i, ...at);
  }
  function pose(
    k: string,
    f: number,
    X: number,
    Y: number,
    W: number,
    H = 0,
    anchor = 1,
  ) {
    let a = Math.floor(f + 1e-6),
      p = max(0, f - a);
    const next = k.startsWith("10/") && a === 8 ? 1 : a + 1;
    if (p < 0.001) return put(k + "/" + num(a), X, Y, W, H, anchor);
    morph(k, num(a), num(next), p, X, Y, W, H, anchor);
  }
  function strip(
    k: string,
    p: number,
    X: number,
    Y: number,
    W: number,
    an = 1,
  ) {
    const n = between[k];
    put(k + "/" + (1 + min(n - 1, Math.floor(clamp(p) * n))), X, Y, W, 0, an);
  }
  function title() {
    const z = 1 + 0.032 * E(0, 4) + 0.005 * sin(0.54 * s);
    base(tall ? "prior/158" : "prior/159", z * 1.03, h * 0.018);
    wash(h * 0.22, h * 0.77, "#fff0ce", 0.36);
    const scale = min(0.42 * w, 0.55 * h) * z;
    for (let j of [-1, 1]) {
      put(
        "11/Vine",
        x + j * (x - 0.05 * scale),
        -0.25 * scale,
        scale,
        0,
        0,
        j > 0,
        0.055 * sin(0.6 * s + j),
      );
      put(
        "Sh/Roses",
        x + j * (x - 0.09 * scale),
        h + 0.19 * scale,
        scale * 0.92,
        0,
        1,
        j < 0,
        0.032 * sin(0.6 * s + j),
      );
    }
    glow(x, h * 0.36, 0.59 * m, "#ffefd0", 0.47);
    spark(28, "#fff3bdaf");
    alpha(1 - E(2.34, 3.44), () => {
      for (let j of [-1, 1]) {
        c.save();
        c.translate(x, h * 0.233);
        c.scale(j * m, m);
        c.strokeStyle = "#935129";
        c.lineWidth = 0.0019;
        c.beginPath();
        c.moveTo(0, 0.009);
        c.bezierCurveTo(0.084, 0.014, 0.114, -0.026, 0.182, 0.007);
        c.bezierCurveTo(0.21, 0.023, 0.21, -0.014, 0.193, -0.005);
        c.stroke();
        c.fillStyle = "#ae6a32";
        for (let l = 0; l < 4; l++) {
          c.beginPath();
          c.ellipse(
            0.139 + 0.012 * l,
            -0.011 + 0.003 * l,
            0.009,
            0.003,
            0.86,
            0,
            7,
          );
          c.fill();
        }
        c.beginPath();
        c.ellipse(0.014, 0.004, 0.016, 0.004, -0.49, 0, 7);
        c.fill();
        c.restore();
      }
    });
  }
  // One coastal panorama. Pull back from each shore to see both departures.
  const apart = E(8.9, 10.85),
    lift = E(11.35, 14.9),
    pan = E(6.05, 8.65);
  const world = tall ? w * mix(2.28, 1, apart) : w * (1.09 - 0.09 * E(4, 10));
  const center =
    x +
    (tall
      ? (0.5 - pan) * 0.524 * (world - w * apart) * (1 - apart)
      : 0.023 * w * cos(PI * pan));
  const cx = (u: number) => center + world * (u - 0.5);
  const horizon = h * ((tall ? 0.505 : 0.49) + lift * 0.52),
    floor = h * (0.793 + lift * 0.55);
  const railH = min(world * 0.07, h * 0.125),
    rail = floor - railH * 0.78;
  function coast() {
    const k = (n: string) => "02/" + n;
    fill("#f9b493");
    cover(k("Sky"), 0, 0, w, horizon + 1, 1);
    put(k("Sun"), cx(0.5), horizon - 0.044 * h, m * 0.115);
    // Scenery grows outward from the bay at its true shape, repeating if needed.
    const shore = (n: string, edge: number, H: number, base: number) => {
      const im = images[k(n)],
        dir = edge < 0.6 ? -1 : 1,
        W = (H * im.width) / im.height;
      for (let i = 0; i < 9; i++) {
        const mid = cx(edge) + dir * W * (i + 0.5);
        if (mid + W / 2 < -9 || mid - W / 2 > w + 9) break;
        put(k(n), mid, base, W + 1, H, 1, i % 2 === 1);
      }
    };
    shore(
      "North-Shore-Mountains",
      0.555 - 0.06 * +wide,
      min(h * 0.245, world * 0.12),
      horizon + 0.006 * h,
    );
    cover(k("Water"), 0, horizon - 1, w, h * 0.56, 0);
    for (let j of [0, 1]) {
      alpha(0.65, () =>
        put(
          k(j ? "Bay-Glints" : "Harbour-Glints"),
          cx(j ? 0.803 : 0.196) + sin(s + j) * m * 0.005,
          horizon,
          world * 0.47,
          h * 0.19,
          0,
        ),
      );
    }
    ripple(horizon, h * 0.21, 0.46);
    const building = (name: string, a: number, W: number, H?: number) =>
      put(k(name), cx(a), horizon + 0.006 * h, world * W, H || 0, 1);
    const low = horizon + 0.006 * h;
    shore("Vancouver-Skyline", 0.41, min(0.125 * h, 0.115 * world), low);
    building("Canada-Place", 0.3, min(0.3, (0.4 * h) / world));
    shore("Downtown-Core", 0.64, min(0.18 * h, 0.14 * world), low);
    building("Singapore-Flyer", 0.623, min(0.085, (0.122 * h) / world));
    let mw = min(world * 0.272, h * 0.415);
    building("Marina-Bay-Sands", 0.795, mw / world);
    building("ArtScience-Museum", 0.7, (mw * 0.34) / world);
    for (let i = 0; i < 15; i++) {
      const a = cx(0.795) + mw * (((i % 3) - 1) * 0.265 + 0.025 * sin(i)),
        b = horizon - mw * (0.1 + seed(i + 17) * 0.318);
      glow(a, b, mw * 0.026, "#ffdf78", 0.38 + 0.31 * sin(s * 2 + i));
    }
    // Two distinct decks separated by an inlet of water.
    for (let j of [0, 1]) {
      c.save();
      c.beginPath();
      const a = j ? w : 0,
        b = cx(j ? 0.595 : 0.405);
      c.moveTo(a, floor - 2);
      c.lineTo(b, floor - 2);
      c.lineTo(b + (j ? -1 : 1) * world * 0.067, h + lift * h);
      c.lineTo(a, h + lift * h);
      c.closePath();
      c.clip();
      cover(k("Terrace"), 0, floor - 3, w, h * 0.42, 0);
      c.restore();
      shore("Promenade-Rail", j ? 0.6 : 0.405, railH, floor + 0.012 * h);
    }
    const ch = min(0.48 * h, world * 0.655) * (1 - 0.13 * apart);
    for (let j of [0, 1]) {
      // Each step covers exactly the ground between two footfalls, so a planted
      // foot stays where it lands. On a phone he walks as the camera reaches him.
      const from = j ? (tall ? 5.7 : 3.1) : 3.1,
        until = from + 3,
        go = 1 - (1 - clamp((t - from) / 3)) ** 1.3;
      const root = floor + h * (tall ? 0.097 : 0.137),
        sc = ch * (j ? 1.034 : 1),
        px = sc / 680;
      const reachOf = j ? 520 : 3 * 173 + 82,
        d = go * reachOf,
        a = cx(j ? 0.822 : 0.184) + (j ? 1 : -1) * (reachOf - d) * px;
      const spot = [a, root, (sc * 416) / 680, sc, 0.963] as const,
        up = max(until + 0.6, 8.7),
        look = 10 + 2 * E(up, up + 1.1);
      const at = (table: number[], v: number) => {
        let i = 0;
        while (i < table.length - 2 && v >= table[i + 1]) i++;
        return i + clamp((v - table[i]) / (table[i + 1] - table[i]));
      };
      const draw = () => {
        if (go >= 1) pose(k(j ? "Jatin" : "Arushi"), look, ...spot);
        else if (j)
          pose(
            k("Jatin"),
            1 + at([0, 45, 90, 200, 206, 255, 290, 415, 430, 520], d),
            ...spot,
          );
        else if (d < 3 * 173) {
          const step = Math.floor(d / 173),
            f = Math.round(3 * at([0, 52, 102, 130, 173], d % 173));
          cel(k("Walk"), (((step + 1) % 2) * 12 + f) % 24, ...spot);
        } else {
          const f = Math.round((5 * (d - 3 * 173)) / 82);
          if (f === 0) cel(k("Walk"), 0, ...spot);
          else if (f > 4) pose(k("Arushi"), 10, ...spot);
          else cel(k("Settle"), f, ...spot);
        }
      };
      shadow(a, root, 0.15 * sc, 0.42);
      grounded(draw, root, {
        skew: ((a - cx(0.5)) / world) * 1.1,
        len: 0.34,
        dark: 0.34,
        tone: "#3b1a2c",
      });
      draw();
    }
    const sc = min(world * 0.26, h * 0.355);
    put(
      k("Western-Cedar"),
      cx(-0.042),
      floor + 0.085 * h,
      sc,
      0,
      1,
      false,
      0.009 * sin(s),
    );
    put(
      k("Coconut-Palm"),
      cx(1.047),
      floor + 0.075 * h,
      sc * 1.17,
      0,
      1,
      false,
      0.01 * sin(s * 0.92),
    );
    put(
      k("Wild-Roses"),
      cx(0.017),
      floor + 0.235 * h,
      sc * 0.86,
      0,
      1,
      false,
      0.032 * sin(s),
    );
    put(
      k("Hibiscus"),
      cx(0.991),
      floor + 0.229 * h,
      sc * 0.72,
      0,
      1,
      true,
      0.028 * cos(s),
    );
    put(
      k("Palm-Frond"),
      cx(0.911),
      h * (0.006 + lift * 0.66),
      sc * 2.1,
      0,
      0,
      false,
      0.022 * cos(s),
    );
    alpha(1 - lift, () => {
      c.save();
      c.beginPath();
      c.rect(0, 0, cx(0.45), h);
      c.clip();
      spark(74, "#ffffffba", 0.9, 0, true);
      c.restore();
    });
    const labels = pulse(4.2, 5.25, 11.6, 12.7);
    for (let j of [0, 1])
      alpha(labels, () => {
        let font = min(h * 0.036, world * 0.044, w * 0.055);
        let u = cx(j ? 0.754 : 0.246),
          v = horizon - (tall ? 0.288 : 0.31) * h;
        c.textAlign = "center";
        c.fillStyle = "#fffbec";
        c.shadowBlur = 4;
        c.shadowColor = "#171021";
        c.shadowOffsetY = 1;
        c.font = font + "px Marcellus";
        c.fillText(j ? "Singapore" : "Vancouver", u, v);
        c.fillText(j ? "Singapore" : "Vancouver", u, v);
        c.font = font * 0.53 + "px Marcellus";
        c.fillText(
          j ? "M A R I N A   B A Y" : "C A N A D A",
          u,
          v + font * 0.86,
        );
      });
  }
  // All pins, trails and bird locations share one rotating globe projection.
  const f = E(15.15, 20.68),
    z = E(20.82, 23.67);
  const R = m * (0.37 + 0.047 * E(13, 17) + 1.77 * z),
    gy = h * 0.515 + 0.065 * h * (1 - f);
  const proj = geoOrthographic()
    .translate([x, gy])
    .scale(R)
    .rotate([-157 + 79.79 * f, -46 + 17.39 * f, 102 * (1 - f)]);
  const F = (_: number) => ease(t, 15.02, 20.6);
  const routePoint = (j: number, u: number) => {
    const [a, b] = proj(routes[j](u))!;
    return [a, b - R * 0.098 * sin(PI * u)];
  };
  // The doves settle on either side of Delhi, clear of the map of India.
  const birdPoint = (j: number, u: number) => {
    const [a, b] = routePoint(j, u),
      near = ease(u, 0.5, 1);
    return [a + (j ? 1 : -1) * R * 0.27 * near, b - R * 0.13 * near];
  };
  function globe() {
    let sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#102934");
    sky.addColorStop(0.59, "#235766");
    sky.addColorStop(1, "#c88565");
    fill(sky);
    spark(99, "#fff3c991");
    glow(x, gy, R * 1.24, "#82d1d4", 0.82);
    let g = c.createRadialGradient(x - 0.36 * R, gy - 0.44 * R, 0, x, gy, R);
    g.addColorStop(0, "#91dcce");
    g.addColorStop(0.8, "#217780");
    g.addColorStop(1, "#19444f");
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, gy, R, 0, PI * 2);
    c.fill();
    const path = geoPath(proj, c);
    for (let shape of [land, india]) {
      c.beginPath();
      path(shape);
      c.fillStyle = shape === india ? "#ef962a" : "#f9dfac";
      c.fill();
    }
    let shade = c.createRadialGradient(
      x - 0.12 * R,
      gy - 0.16 * R,
      0.47 * R,
      x,
      gy,
      R,
    );
    shade.addColorStop(0, "#062a3700");
    shade.addColorStop(0.94, "#071d335e");
    shade.addColorStop(1, "#a6e9e995");
    c.fillStyle = shade;
    c.beginPath();
    c.arc(x, gy, R, 0, PI * 2);
    c.fill();
    c.strokeStyle = "#ffebbd";
    c.lineWidth = m * 0.002;
    c.stroke();
    const target = proj(dest)!;
    alpha(1 - z, () => {
      for (let j of [0, 1]) {
        c.beginPath();
        for (let i = 0; i <= 80; i++) {
          let [a, b] = routePoint(j, (F(j) * i) / 80);
          c.lineTo(a, b);
        }
        c.lineWidth = m * 0.006;
        c.strokeStyle = "#8c481c90";
        c.stroke();
        c.save();
        c.setLineDash([m * 0.008, m * 0.008]);
        c.strokeStyle = "#ffedaf";
        c.lineWidth = m * 0.003;
        c.stroke();
        c.restore();
        let [u, v] = proj(cities[j])!;
        alpha(1 - E(16.2, 17.9), () => {
          point(u, v, m * 0.012, "#fff6db");
          point(u, v, m * 0.007, "#a4381e");
          const font = m * 0.031;
          c.font = font + "px Marcellus";
          c.textAlign = "center";
          const label = j ? "Singapore" : "Vancouver";
          let bx = max(
              font * 3.2,
              min(w - font * 3.2, u + (j ? 1 : -1) * font * 3.4),
            ),
            by = v + (j ? 1 : -1) * font * 2.34;
          c.fillStyle = "#112e35e6";
          c.beginPath();
          c.roundRect(
            bx - font * 3.1,
            by - font * 0.88,
            font * 6.2,
            font * 1.67,
            font,
          );
          c.fill();
          c.fillStyle = "#fff4d4";
          c.fillText(label, bx, by + 0.28 * font);
        });
      }
      glow(target[0], target[1], m * 0.063, "#ffcf57");
      point(target[0], target[1], m * 0.01, "#a33719");
      alpha(E(17.6, 19.7), () => {
        // Label in the open ocean with a line to the pin, so India stays visible.
        const [lx, ly] = proj([63, 4])!,
          size = m * 0.031;
        c.strokeStyle = "#63281e";
        c.lineWidth = m * 0.0025;
        c.beginPath();
        c.moveTo(target[0], target[1]);
        c.lineTo(lx, ly);
        c.stroke();
        c.font = size + "px Marcellus";
        c.textAlign = "center";
        c.fillStyle = "#63281e";
        c.beginPath();
        c.roundRect(
          lx - size * 3,
          ly - size * 0.4,
          size * 6,
          1.62 * size,
          size,
        );
        c.fill();
        c.fillStyle = "#fff4da";
        c.fillText("New Delhi", lx, ly + 0.76 * size);
      });
    });
  }
  const reveal = E(23.4, 28.2),
    slide = E(29.95, 31.75),
    railY = h * mix(0.56, tall ? 0.465 : 0.43, reveal) + h * 0.042 * slide;
  const bx = x - slide * w * 1.02;
  function delhi() {
    const q = 1 - reveal;
    const k = (v: string) => "07/" + v;
    const lake = h * (0.52 + 0.29 * q);
    cover("Sh/Dusk", 0, 0, w, lake + 1, 1, clouds);
    wash(0, lake, "#fff0cd", 0.79);
    cover("Sh/Lake", 0, lake - 2, w, h * 0.34, 0);
    ripple(lake, h * 0.24, 0.55);
    band("Sh/Shore", x - w * slide * 0.06, lake + 0.005 * h, h * 0.154, 1);
    let tw = min(w * (tall ? 0.82 : 0.88), h * (tall ? 0.44 : 0.86)) * (1 + 0.28 * q),
      // Phone: the temple stands left of centre, so its steps lead into open sky.
      ex = x + (tall ? -0.115 : 0.19) * w * reveal - 0.3 * w * slide;
    c.save();
    c.beginPath();
    c.rect(0, 0, w, railY + h * 0.081);
    c.clip();
    put(
      k("Temple"),
      ex,
      railY + (tall ? 0.019 : 0.05) * h + 0.46 * h * q,
      tw,
      0,
      1,
    );
    c.restore();
    // Evening haze gathers at the foot of the temple and sets it back.
    wash(railY + 0.02 * h, railY - 0.16 * h, "#ffd3b4", 0.5);
    band("Sh/Rose-hedge", x - 0.05 * w * slide, lake + h * 0.02, h * 0.07, 1);
    const bw = max(w, h * 0.98) * (0.972 + 1.31 * q) * 1.12;
    put(k("Bridge"), bx, railY - 0.036 * bw, bw, 0, 0);
    const fy = h * (0.734 + q * 0.55);
    cover("Sh/Sunlit-marble", 0, fy, w, h * 0.41, 0);
    let lx = bx + sin(s * 0.6) * m * 0.008;
    band(k("Lotus"), lx, fy + 0.023 * h, 0.091 * h, 1, 0.01);
    const pair = min(w * 0.92, h * 0.647) * (1 + 0.58 * q),
      foot = h * (0.902 + 1.02 * q);
    const sy = foot - pair * (1060 / 1460);
    const jf = 1 + E(26.8, 27.39) + E(27.42, 28.14) + E(28.15, 28.85);
    const af = 1 + E(26.3, 26.96) + E(27.25, 27.9) + E(28.06, 28.65);
    // She smiles first, then he does.
    const since = playAt(t) - playAt(28.72),
      sheSmiles = Math.round(between["07/SmileA"] * ease(since, 0, 0.55)),
      heSmiles = Math.round(between["07/SmileJ"] * ease(since, 0.5, 1.15));
    const seated = () => {
      put(k("Bench"), bx, sy + (609 * pair) / 1460, (pair * 1440) / 1460, 0, 0);
      if (heSmiles) cel(k("SmileJ"), heSmiles, bx, sy, pair, 0, 0);
      else pose(k("Jatin"), jf, bx, sy, pair, 0, 0);
      if (sheSmiles) cel(k("SmileA"), sheSmiles, bx, sy, pair, 0, 0);
      else pose(k("Arushi"), af, bx, sy, pair, 0, 0);
    };
    shadow(bx, foot, pair * 0.56);
    grounded(seated, foot - 0.012 * pair, {
      len: 0.2,
      skew: -0.12,
      dark: 0.24,
      tone: "#5b2414",
      shine: 0.1,
    });
    seated();
    // The peacock strolls in: along the bridge on a phone, beside the bench on
    // a laptop. His feet are timed to the ground he covers.
    const pw = tall ? 0.3 * w : m * 0.36,
      stroll = E(26.4, 29.1),
      left = (1 - stroll) * (tall ? 0.42 * w : 0.36 * w),
      strut = 1 + ((Math.floor(left / (0.165 * pw)) * 3 + 2) % 4),
      px = tall ? bx + 0.335 * w + left : bx - 0.345 * w - left,
      py = tall ? railY + 0.012 * h : foot - 0.035 * h;
    const bird = () =>
      put(
        k("Strut/" + strut),
        px,
        py + 0.055 * pw,
        pw,
        0,
        1,
        tall,
        0.008 * sin(0.9 * s),
      );
    if (!tall)
      grounded(bird, py, {
        len: 0.2,
        skew: -0.3,
        dark: 0.26,
        tone: "#5b2414",
        shine: 0.1,
      });
    shadow(px, py + 0.004 * h, pw * 0.4, 0.34);
    bird();
    const treeW = min(w * 0.72, h * 0.72) * (1 + 0.58 * q);
    put(
      k("Bougainvillea"),
      bx - x + treeW * ((tall ? -0.3 : -0.134) - 0.44 * q),
      h * (0.773 + 0.44 * q),
      treeW,
      0,
      1,
      false,
      0.012 * sin(s),
    );
    put(
      k("Willow"),
      bx + x - treeW * ((tall ? -0.27 : -0.12) - 0.33 * q),
      h * (0.77 + 0.45 * q),
      treeW * 0.95,
      0,
      1,
      false,
      0.018 * sin(s * 0.9),
    );
    for (let side of [-1, 1])
      put(
        "Sh/Roses",
        x + side * (x - 0.05 * m + 0.12 * m * q) - slide * 1.1 * w,
        h * 1.06,
        m * 0.33,
        0,
        1,
        side === 1,
        0.014 * sin(s + side),
      );
    alpha(reveal, () => petals(15, s, "rose"));
  }
  const tilt = E(40.25, 42.92);
  function haldi() {
    const p = E(30, 35.6),
      a = 1 - p,
      q = E(36, 40.5),
      off = w * (0.055 * a + 0.95 * (1 - E(30.5, 32.75)) - 0.055 * q);
    const baseY = h * (0.72 + tilt * 0.61);
    const X = x + off;
    cover("Sh/Noon", 0, 0, w, baseY + 1, 1, clouds);
    orb(true, 1.2);
    wash(0, h * 0.58, "#fff4dc", 0.3);
    band("Sh/Shore", x + off * 0.4, baseY, h * 0.225, 1);
    const palX = x + w * (tall ? 0.1 : 0.05) + off * 0.3;
    band("08/Palace", palX, baseY - 0.058 * h, h * (0.33 + 0.03 * p), 1, 0.012);
    cover("Sh/Sunlit-marble", 0, baseY - 0.075 * h, w, 0.6 * h, 0);
    band("Sh/Rose-hedge", x + off * 0.4, baseY - 0.066 * h, h * 0.095, 1);
    band("Sh/Jali", x + off * 0.4, baseY - 0.025 * h, h * 0.125, 1);
    const treeW = min(w * 0.59, h * 0.755);
    for (let sign of [-1, 1]) {
      let side = X + sign * (x + treeW * 0.183);
      put(
        "08/Golden-tree",
        side,
        baseY - 0.105 * h,
        treeW * 1.09,
        0,
        1,
        sign === 1,
        0.018 * sin(0.62 * s + sign),
      );
      let cw = min(0.3 * w, h * 0.3);
      pillar(
        "08/Column",
        x + off * 1.1 + sign * (x - cw * (tall ? 0.24 : 0.182)),
        baseY - 0.747 * h,
        cw,
        h * 0.802,
        0.48,
        0.74,
        sign === 1,
      );
      let urnW = min(w * 0.207, m * 0.22),
        ux = X + sign * (x - 0.058 * w);
      shadow(ux, baseY + 0.082 * h, urnW * 0.6);
      put("08/Urn", ux, baseY + 0.08 * h, urnW, 0, 1, sign > 0);
      put(
        "08/Loose-marigolds",
        ux - sign * 0.067 * w,
        baseY + 0.134 * h,
        urnW * 0.77,
        0,
        1,
      );
      put(
        "08/Swag",
        x + off * 0.8 + sign * 0.409 * w,
        h * ((tall ? -0.035 : -0.107) + tilt * 0.435),
        min(w * 0.42, h * 0.53),
        0,
        0,
        false,
        0.032 * sin(s * 0.91 + sign),
      );
    }
    let W =
      min(1.065 * w, (tall ? 0.535 : 0.733) * h) *
      (0.968 + 0.05 * p - 0.072 * q);
    const ux = x + (wide ? 0.097 * w : W * 0.039) + off,
      foot = baseY + 0.193 * h;
    faceX = ux;
    const touch = E(33.93, 34.6),
      release = E(35.78, 36.23);
    const af = 1 + E(32.56, 33.16) + touch - release,
      rest = E(36.25, 36.78);
    const jf = 1 + E(32.93, 33.68) + E(33.95, 34.5) + E(35.9, 36.47);
    // Laughter: a smile, a laugh, and more of it for as long as they stand there.
    const again = (d: number) => {
      const c = (s + d) % 6.5;
      return E(38.6, 39) * ease(c, 3, 3.4) * (1 - ease(c, 4.7, 5.2));
    };
    const joy = (from: number, d: number) =>
      E(from, from + 0.42) *
      (1 + max(E(from + 0.45, from + 0.8) * (1 - E(38, 38.5)), again(d)));
    const joyJ = joy(36.5, 0),
      joyA = joy(36.82, 0.35);
    const laughing = (k: string, v: number, one: number, sway: number) =>
      cel(
        k,
        Math.round(v <= 1 ? v * one : one + (v - 1) * (between[k] - one)),
        ux,
        foot,
        W,
        0,
        1,
        false,
        0.005 * sin(5.2 * s + sway) * max(0, v - 1),
      );
    const couple = () => {
      if (joyJ > 0.13) laughing("08/JoyJ", joyJ, 4, 0);
      else pose("08/Jatin", jf, ux, foot, W);
      if (joyA > 0.11) laughing("08/JoyA", joyA, 5, 1.2);
      else if (rest > 0)
        morph("08/Arushi", "02", "04", rest, ux, foot, W, 0, 1);
      else pose("08/Arushi", af, ux, foot, W);
    };
    shadow(ux - W * 0.18, foot - 0.016 * W, W * 0.2);
    shadow(ux + W * 0.136, foot - W * 0.025, W * 0.13);
    grounded(couple, foot - 0.022 * W, {
      len: 0.22 + 0.5 * tilt,
      skew: (tall ? 0.12 : 0.26) + 0.7 * tilt,
      dark: 0.27,
      tone: "#6b3410",
      shine: 0.09,
    });
    const puff = E(35.45, 37.88);
    alpha(sin(puff * PI) * 0.87, () =>
      pose(
        "08/Turmeric",
        1 + 3 * puff,
        ux + W * (0.095 + 0.24 * puff),
        foot - W * (0.694 + 0.23 * puff),
        W * (0.34 + 0.73 * puff),
        0,
        0.5,
      ),
    );
    couple();
    spark(29, "#ffda61af");
    // Marigold petals burst up from both lower corners, slow at the top, then
    // rock their way down. They keep coming for as long as the guest stays.
    alpha(E(35.6, 36.6) * (1 - E(40.2, 41.2)), () => {
      for (let i = 0; i < 54; i++) {
        const u = (seed(i) + s * (0.1 + 0.055 * seed(i + 5))) % 1,
          rise = 0.24 + 0.08 * seed(i + 2),
          side = i % 2 ? 1 : -1,
          up = clamp(u / rise),
          down = clamp((u - rise) / (1 - rise)),
          rock = down * (9 + 6 * seed(i + 4)) + i;
        const reachIn = w * (0.02 + 0.34 * seed(i + 7)) + m * 0.05,
          top = h * (0.12 + 0.5 * seed(i + 6));
        const X0 =
          x +
          side *
            (0.54 * w -
              reachIn * (1 - (1 - up) ** 2) -
              0.1 * w * down * seed(i + 8)) +
          0.05 * m * down ** 0.5 * sin(rock);
        const Y0 = mix(
          h * 1.05 - (h * 1.05 - top) * (1 - (1 - up) ** 2.4),
          h * 1.08,
          down ** 1.25,
        );
        petal(
          "marigold",
          i,
          X0,
          Y0 - 0.01 * m * cos(2 * rock) * min(1, 4 * down),
          m * (0.021 + 0.026 * seed(i + 3)),
          0.8 * cos(rock) + i + 4 * up * side,
          rock * 0.5 + 7 * up,
          beside(X0, Y0),
        );
      }
    });
    alpha(E(35.95, 37), () => petals(26, s, "marigold"));
    for (let sign of [-1, 1]) {
      let d = m * 0.132,
        ox = x + sign * x + off * 1.2;
      for (let i = 0; i < 6; i++)
        put(
          "08/" + (i % 2 ? "Orange" : "Yellow"),
          ox - sign * d * (i * 0.42 - 0.39),
          baseY + h * (0.22 + 0.074 * seed(i + sign)),
          d * (1 + 0.1 * sin(i)),
          0,
          0,
          false,
          0.03 * sin(s + i),
        );
    }
    // The light turns golden before the sun goes.
    alpha(0.5 * E(39.6, 42.2), () => {
      c.globalCompositeOperation = "multiply";
      fill("#ffb27a");
    });
  }
  // The sky, hills and lake stay registered as the light changes.
  function twilight(dawn = false) {
    let start = dawn ? 53.5 : 40.3,
      end = dawn ? 59.2 : 45.63;
    const u = E(start, end),
      q = dawn ? 1 - u : u,
      level = h * (0.652 + 0.12 * cos(2 * PI * u));
    const times = ["01-Sunset", "02-Twilight", "03-Night"].map(
        (n) => "06/" + n + "/wide-",
      ),
      mixIn = [1, ease(q, 0.04, 0.62), ease(q, 0.4, 1)];
    times.forEach((key, i) =>
      alpha(mixIn[i], () => cover(key + "Sky", 0, 0, w, level + 3, 1)),
    );
    // The horizon burns where the sun is, and cools once it has gone.
    {
      const [a, b] = orbAt(sunTurn),
        near =
          ease(b, 0.12 * h, level - 0.04 * h) *
          (1 - ease(b, level + 0.02 * h, level + 0.3 * h));
      c.save();
      c.translate(a, level);
      c.scale(1.9, 1);
      glow(0, 0, 0.62 * m, "#ff9350", 0.62 * near);
      c.restore();
      wash(level, level - 0.3 * h, "#ffa777", 0.42 * near);
    }
    // Behind the hills, so they truly set and rise.
    for (const sun of [true, false]) {
      const [, b] = orbAt(sun ? sunTurn : moonTurn);
      if (b < level + 0.15 * h)
        // The temple roof hides the sun, so let it go before the fade.
        alpha(sun && dawn ? 1 - E(57.2, 57.9) : 1, () => orb(sun));
    }
    times.forEach((key, i) =>
      alpha(mixIn[i], () => {
        cover(key + "Water", 0, level, w, h - level + 4, 0);
        band(key + "Hills", x, level + 0.024 * h, h * 0.132, 1);
      }),
    );
    ripple(level, h * 0.3, 0.42);
    for (let i = 0; i < 47; i++) {
      let a = seed(i),
        b = seed(i + 67) * 0.43;
      alpha(
        ease(q, 0.23 + 0.48 * seed(i + 47), 1) * (0.67 + 0.25 * sin(s + i * 2)),
        () =>
          point(a * w, b * h, m * (0.0014 + 0.0015 * seed(i + 8)), "#fff9de"),
      );
    }
    // Each light lays its own path, and takes it along as it sinks.
    for (const sun of [true, false]) {
      const [a, b] = orbAt(sun ? sunTurn : moonTurn);
      lightPath(
        a,
        level + 0.012 * h,
        h - level,
        sun,
        (sun ? 1 : 0.8) *
          (1 - ease(b, level - 0.1 * h, level + 0.05 * h)) *
          (sun && dawn ? 1 - E(57.2, 57.9) : 1),
      );
    }
  }
  // The dance and the greeting share one sheet of drawings.
  function dance(
    n: string,
    X: number,
    Y: number,
    W: number,
    H: number,
    anchor: number,
  ) {
    const i = +n - 1;
    c.drawImage(
      images.Motion,
      (i % 3) * 418,
      Math.floor(i / 3) * 418,
      418,
      418,
      X - W / 2,
      Y - H * anchor,
      W,
      H,
    );
  }
  function step(
    a: string,
    b: string,
    u: number,
    X: number,
    Y: number,
    W: number,
    H: number,
    anchor: number,
  ) {
    const k = "M/" + +a + "-" + +b,
      n = between[k],
      i = Math.round(clamp(u) * (n + 1));
    if (i === 0) return dance(a, X, Y, W, H, anchor);
    if (i === n + 1) return dance(b, X, Y, W, H, anchor);
    put(k + "/" + i, X, Y, W, H, anchor);
  }
  function night() {
    // Push in to the hands and back out, instead of fading giant hands over them.
    const push = pulse(45.1, 46.05, 47.3, 48.1);
    c.save();
    if (push > 0) {
      const zx = x + (wide ? 0.13 : 0.018) * w,
        zy = h * 0.5;
      c.translate(zx, zy);
      c.scale(1 + 0.65 * push, 1 + 0.65 * push);
      c.translate(-zx, -zy);
    }
    nightScene();
    c.restore();
    ringClose();
  }
  const ring = pulse(45.62, 46.06, 47.3, 47.85),
    // The hands show only while the couple is fully covered.
    hands = pulse(46, 46.14, 47.18, 47.34);
  const lanternY = 0.29 * h;
  function nightScene() {
    const rise = 1 - E(43, 46),
      up = E(53, 55.5),
      v = h * (rise * 0.5 + up * 0.54),
      q = E(44, 51);
    const horizon = 0.516 * h + v;
    cover("09/Sky", 0, 0, w, horizon + 1, 1);
    orb(false);
    // The last of the sunset, and the first of the morning.
    wash(horizon, horizon - 0.34 * h, "#a4577d", 0.55 * (1 - E(43.6, 47)));
    wash(horizon, horizon - 0.34 * h, "#7d5a9c", 0.5 * E(52.9, 55));
    cover("09/Water", 0, horizon - 2, w, h * 0.55, 0);
    lightPath(orbAt(moonTurn)[0], horizon, 0.2 * h, false, 0.75);
    // The lit palace shows beside the couple, not behind the words.
    const ph = min(0.25 * h, w * 0.3);
    band(
      "09/Palace",
      w * (tall ? 0.95 : 0.87) - 1.31 * ph - 0.05 * w * q,
      horizon + 0.015 * h,
      ph,
      1,
      0.012,
    );
    ripple(horizon, 0.18 * h, 0.36);
    let floor = h * 0.694 + v;
    cover("09/Inlay", 0, floor - 0.045 * h, w, h * 0.6, 0);
    wash(floor + 0.33 * h, floor - 0.04 * h, "#200d2c", 0.34);
    band("09/Hedge", x, floor, h * 0.086, 1, 0.012);
    band("09/Rail", x, floor + 0.025 * h, h * 0.125, 1, 0.03);
    for (let j of [-1, 1]) {
      let xx = x + j * 0.457 * w,
        d = min(0.23 * h, 0.21 * w);
      shadow(xx, floor + 0.058 * h, 0.6 * d);
      put("09/Planter", xx, floor + 0.063 * h, d, 0, 1, j > 0);
      let bw = min(0.57 * w, h * 0.95);
      put(
        "09/Flowering-branch",
        x + j * (x - 0.122 * bw),
        v * 0.55 - 0.092 * h,
        bw,
        0,
        0,
        j > 0,
        0.015 * sin(0.83 * s + j),
      );
      for (let i = 0; i < 2; i++) {
        // On a phone the outer pair hangs low, and the doves sit on it.
        const low = tall && !i;
        let a = x + j * (low ? 0.42 : 0.404 - 0.132 * i) * w,
          ww = m * (i ? 0.065 : 0.096),
          b = low ? lanternY + v * 0.55 : v * 0.55 + h * 0.054 - i * 0.044 * h;
        if (low) {
          c.strokeStyle = "#a9793f";
          c.lineWidth = max(1, 0.003 * m);
          c.setLineDash([0.008 * m, 0.004 * m]);
          c.beginPath();
          c.moveTo(a, 0);
          c.lineTo(a, b + 2);
          c.stroke();
          c.setLineDash([]);
        }
        put(
          "09/Lantern",
          a,
          b,
          ww,
          0,
          0,
          false,
          (low ? 0 : 0.052) * sin(1.18 * s + j + i),
        );
        glow(
          a,
          b + ww * 1.86,
          ww * 0.95,
          "#ffbc49",
          E(43.4 + i * 0.52, 45.65 + i * 0.32) *
            (0.44 + 0.11 * sin(s * 2 + j + i)),
        );
      }
      let span = min(0.48 * w, 0.58 * h);
      alpha(E(43.4 + 0.36 * j, 45.45 + 0.36 * j), () =>
        put(
          "09/Light-string",
          x + j * (x - span * 0.495),
          v * 0.54 - 0.039 * h,
          span,
          0,
          0,
          false,
          0.009 * sin(s + j),
        ),
      );
    }
    spark(49, "#ffdc8ea6");
    const W =
      min(w * 1.046, h * (tall ? 0.525 : 0.725)) *
      (1 + 0.05 * E(44.6, 47.2) - 0.154 * E(48, 51));
    const foot = 0.908 * h + v,
      px = x + (wide ? 0.13 * w : 0.018 * w * (1 - E(47.5, 50)));
    const a = 1 + E(44.6, 45.4) + E(46.08, 46.14) + E(47.34, 47.98);
    const p = E(48.12, 48.9);
    faceX = px;
    const dancers = () => {
      if (t < 48.12) {
        pose("09/Jatin", a, px, foot, W);
        pose("09/Arushi", a, px, foot, W);
        return;
      }
      const fy = foot - 0.019 * W,
        spot = [px, fy, W, W, 0.963] as const,
        // the turn is painted on a wider sheet, so her hair has room to fly
        broad = [px, fy, (W * 498) / 418, W, 0.963] as const,
        turn = between["M/turn"],
        end = between["M/end"];
      if (t < 48.72) strip("T/ring", (t - 48.12) / 0.6, px, foot, W);
      else if (t < 48.95) dance("01", ...spot);
      else if (t < 49.3) step("01", "02", (t - 48.95) / 0.35, ...spot);
      else if (t < 49.38) dance("02", ...spot);
      else if (t < 49.62) step("02", "03", (t - 49.38) / 0.24, ...spot);
      // Once round, quick in the middle and easing out of it.
      else if (t < 51.35)
        cel(
          "M/turn",
          1 +
            min(
              turn - 1,
              Math.floor(turn * mix((t - 49.62) / 1.73, E(49.62, 51.35), 0.35)),
            ),
          ...broad,
        );
      else if (t < 51.6) cel("M/turn", turn, ...broad);
      else
        cel(
          "M/end",
          1 + min(end - 1, Math.floor(end * E(51.6, 52.15))),
          ...broad,
        );
    };
    shadow(px - 0.223 * W, foot - 0.02 * W, 0.2 * W);
    shadow(px + 0.214 * W, foot - 0.023 * W, 0.15 * W);
    grounded(dancers, foot - 0.03 * W, {
      len: 0.25,
      skew: tall ? 0.14 : 0.3,
      dark: 0.42,
      tone: "#120718",
      shine: 0.13,
    });
    dancers();
    glow(
      px + W * 0.006,
      foot - W * 0.59,
      0.062 * W,
      "#fff8d7",
      0.7 * pulse(46.1, 46.54, 47.16, 47.87),
    );
    alpha(p, () => petals(12, s, "rose"));
  }
  function ringClose() {
    if (ring <= 0) return;
    // The lakeside behind them goes softly out of focus. Shrinking and
    // enlarging the picture blurs it in every browser.
    const soft = (q: HTMLCanvasElement, from: HTMLCanvasElement, k: number) => {
      q.width = max(2, Math.round(screen.canvas.width / k));
      q.height = max(2, Math.round(screen.canvas.height / k));
      const g = q.getContext("2d")!;
      g.imageSmoothingQuality = "high";
      g.drawImage(from, 0, 0, q.width, q.height);
      return q;
    };
    soft(blurA, screen.canvas, 8);
    soft(blurB, blurA, 30);
    soft(blurA, blurB, 8);
    alpha(ring, () => {
      c.imageSmoothingQuality = "high";
      c.drawImage(blurA, 0, 0, w, h);
      c.fillStyle = "#1a0f2a8c";
      c.fillRect(0, 0, w, h);
      glow(x, h * 0.52, m * 0.9, "#c07a4a", 0.42);
      for (let i = 0; i < 26; i++)
        glow(
          (seed(i) + 0.01 * sin(0.4 * s + i)) * w,
          (seed(i + 77) * 0.9 + 0.015 * sin(0.5 * s + i)) * h,
          m * (0.03 + 0.07 * seed(i + 19)),
          "#ffdf9e",
          0.2 + 0.05 * sin(i + s),
        );
      // Seconds of playing time since the hands appeared.
      const r = playAt(t) - playAt(46.06),
        at = (a: number, b: number) => ease(r, a, b);
      // Hand pixels to screen, so that the ring lands near the middle.
      const z = tall
          ? (1.5 * w) / 1005
          : max(0.74 * w, min(w, h * 1.25)) / 1005,
        ox = x - (tall ? 815 : 770) * z,
        oy = h * (tall ? 0.5 : 0.53) - 95 * z,
        breath = 2.5 * sin(1.3 * s);
      // He comes in from the right, steadies at her fingertip, slides the ring
      // on, eases over the knuckle, settles it, opens his fingers and draws back.
      const come = at(0.1, 1.5),
        slide = 0.52 * at(1.75, 2.95) + 0.48 * at(2.85, 4.05),
        open = at(4.25, 4.75),
        leave = at(4.55, 6.3),
        press = 3 * sin(PI * clamp((r - 1.75) / 2.4));
      const herX = -36 * (1 - at(0, 1.4)),
        herY = breath + press;
      const rx = mix(1002, 766, slide) + 250 * (1 - come),
        ry = mix(79, 75, slide) - 5 * sin(PI * slide) - 34 * (1 - come),
        rh = 62;
      const px = (u: number) => ox + (u + herX * come) * z,
        py = (v: number) => oy + (v + herY) * z;
      const her = (n: string) =>
        put("09/Detail/" + n, px(502.5), py(0), 1005 * z, 0, 0);
      const step = Math.round(5 * open),
        hx = rx + 200 * leave + 14 * open,
        hy = ry - 46 * leave - 4 * open;
      const his = (n: string) =>
        put(
          "09/Detail/Jatin-" + n + "-" + step,
          px(hx - 17 + 443.5),
          py(hy - 173),
          887 * z,
          0,
          0,
        );
      const hoop = (front: boolean) => {
        c.save();
        c.beginPath();
        // The near half of the ring crosses over her finger, the far half goes
        // behind it.
        if (front) c.rect(px(rx - 60), py(ry - 90), 60 * z, 200 * z);
        else c.rect(px(rx - 60), py(ry - 90), 120 * z, 200 * z);
        c.clip();
        put(
          "09/Detail/Ring",
          px(rx),
          py(ry + 0.44 * rh),
          (rh * z * 235) / 420,
          rh * z,
          1,
          false,
          0.05 * (1 - slide),
        );
        c.restore();
      };
      const cast = (on: boolean) => {
        c.shadowColor = on ? "#3a120566" : "transparent";
        // Shadows are measured in real pixels.
        c.shadowBlur = on ? (14 * z * layer.width) / w : 0;
        c.shadowOffsetY = on ? (5 * z * layer.width) / w : 0;
      };
      // Drawn on a sheet of their own, so they fade as one picture. The view
      // leans in while the ring slides home.
      if (hands <= 0) return;
      layer.width = screen.canvas.width;
      layer.height = screen.canvas.height;
      const sheet = c,
        lean = 1 + (tall ? 0.34 : 0.14) * (at(1.6, 4.3) - 0.45 * at(5, 6.5));
      c = layer.getContext("2d")!;
      c.setTransform(sheet.getTransform());
      c.translate(x, h * 0.5);
      c.scale(lean, lean);
      c.translate(-x, -h * 0.5);
      {
        his("hold");
        hoop(false);
        cast(true);
        her("Arushi-ring-finger");
        cast(false);
        // A thin shadow where the ring rests on her skin.
        const on = clamp((968 - rx) / 30);
        if (on > 0) {
          c.strokeStyle = "#7a35145c";
          c.lineWidth = 3 * z;
          c.beginPath();
          c.ellipse(
            px(rx + 2),
            py(ry),
            13 * z,
            14 * z * on,
            0,
            0.62 * PI,
            1.38 * PI,
          );
          c.stroke();
        }
        hoop(true);
        his("tips");
        cast(true);
        her("Arushi-front");
        cast(false);
        // The diamond catches the light once the ring is home.
        const shine = at(4.7, 5.3),
          dx = px(rx),
          dy = py(ry - 0.47 * rh),
          ray = 34 * z * (0.8 + 0.2 * sin(2.2 * s));
        glow(dx, dy, 52 * z, "#fff3c4", 0.75 * shine);
        alpha(shine, () => {
          c.fillStyle = "#fffdf0";
          for (const a of [0, PI / 2]) {
            c.beginPath();
            c.ellipse(dx, dy, ray, 1.5 * z, a, 0, 7);
            c.fill();
          }
        });
      }
      c = sheet;
      alpha(hands, () => c.drawImage(layer, 0, 0, w, h));
    });
  }
  function wedding() {
    const pull = E(59.7, 65.21),
      q = 1 - pull,
      // They walk at an even pace and slow only for the last step.
      stroll = clamp((t - 62.6) / 3.85),
      approach = mix(stroll, ease(stroll, 0, 1), 0.4),
      ex = E(69.2, 71.6);
    const center = x + (wide ? 0.15 : 0.09) * w * pull;
    const W = mix(
      tall ? min(w * 1.445, h * 0.63) : min(w * 0.758, h * 1.025),
      max(w * 1.89, h * 2.75),
      q,
    );
    const ground = h * ((tall ? 0.617 : 0.714) + 0.137 * q + 0.048 * ex);
    const top = ground - 0.476 * W;
    cover("Sh/Noon", 0, 0, w, ground + 3, 1, clouds);
    orb(true);
    wash(0, ground, "#ffd397", 0.33);
    band("Sh/Shore", x, ground, h * 0.24, 1);
    for (let j of [-1, 1])
      put(
        "05/Palms",
        center + j * (tall ? 0.438 : 0.4) * W,
        ground - 0.073 * W,
        W * 0.45,
        0,
        1,
        j < 0,
        0.021 * sin(s + j),
      );
    cover("05/Stone", 0, ground - 0.078 * h, w, h * 0.53, 0);
    // One continuous camera pull from the carved threshold out to the courtyard.
    put("05/Architecture", center, top, W, 0, 0);
    const doorY = top + 0.301 * W,
      doorW = 0.072 * W,
      doorH = 0.125 * W;
    c.save();
    c.beginPath();
    c.rect(center - doorW * 0.5, doorY, doorW, doorH);
    c.clip();
    c.fillStyle = "#210e07";
    c.fillRect(center - doorW * 0.5, doorY, doorW, doorH);
    glow(center, doorY + 0.69 * doorH, 0.92 * doorW, "#d55c0e", 0.38);
    const idolW = 0.757 * doorW;
    const stone = c.createLinearGradient(
      center - doorW * 0.35,
      0,
      center + doorW * 0.35,
      0,
    );
    stone.addColorStop(0, "#180a05");
    stone.addColorStop(0.44, "#572e17");
    stone.addColorStop(1, "#160c09");
    for (let i = 0; i < 3; i++) {
      let wid = doorW * (0.56 + 0.14 * i),
        y = doorY + doorH * (0.852 + 0.049 * i);
      c.fillStyle = stone;
      c.fillRect(center - wid / 2, y, wid, 0.05 * doorH);
      c.fillStyle = "#9c5e30";
      c.fillRect(center - wid / 2, y, wid, 0.006 * doorH);
    }
    shadow(center, doorY + 0.865 * doorH, 0.33 * doorW, 0.84);
    glow(center, doorY + 0.54 * doorH, 0.48 * doorW, "#ee9129", 0.355);
    alpha(0.87, () =>
      put("05/Krishna", center, doorY + 0.869 * doorH, idolW, 0, 1),
    );
    // Recessed jamb shadows and the warm light of small lamps inside the shrine.
    const g = c.createLinearGradient(
      center - doorW * 0.5,
      0,
      center + doorW * 0.5,
      0,
    );
    for (let [p, col] of [
      [0, "#110600ed"],
      [0.34, "#25090022"],
      [0.68, "#25090022"],
      [1, "#0d0300e0"],
    ] as const)
      g.addColorStop(p, col);
    fill(g);
    for (let j of [-1, 1])
      for (let i = 0; i < 3; i++) {
        let a = center + j * (0.283 + 0.079 * i) * doorW,
          b = doorY + doorH * (0.865 - 0.018 * i);
        glow(a, b, 0.067 * doorW, "#ffb340", 0.68 + 0.104 * sin(4 * s + i + j));
        point(a, b, doorW * 0.009, "#ffdf7f");
      }
    c.restore();
    const lamp = (a: number, b: number, d: number) => {
      shadow(a, b, 0.158 * d);
      put("05/Lamp", a, b + d * 0.062, d * 0.817, d, 1);
      for (let i = -1; i < 2; i++) {
        let l = a + d * (0.015 + 0.074 * i),
          ly = b - d * 0.714;
        glow(l, ly, 0.075 * d, "#ffba3b", 0.65 + 0.099 * sin(s * 5 + i));
        c.fillStyle = "#fff3a1";
        c.beginPath();
        c.ellipse(l, ly, 0.0055 * d, 0.019 * d, 0.2 * sin(s * 4 + i), 0, 7);
        c.fill();
      }
    };
    for (let j of [-1, 1]) {
      lamp(center + j * 0.091 * W, ground - 0.006 * W, W * 0.148);
    }
    // Warm air between the temple and the courtyard gives the distance.
    wash(ground + 0.03 * h, ground - 0.2 * h, "#ffcb94", 0.34 * pull);
    // The elephant's weight and feet stay on the paving behind the couple.
    let elWidth = W * (tall ? 0.42 : 0.5),
      elX = center - W * (tall ? 0.365 : 0.475),
      elY = ground + W * (tall ? 0.075 : 0.062);
    const trunk = 1 - cos((s - 61) * 1.05),
      feet = [elX, elY + 0.03 * elWidth, elWidth, 0, 1] as const;
    const elephant = () =>
      trunk < 1
        ? morph("05/Elephant", "01", "02", trunk, ...feet)
        : morph("05/Elephant", "02", "04", trunk - 1, ...feet);
    shadow(elX, elY, 0.46 * elWidth, 0.6);
    grounded(elephant, elY - 0.012 * elWidth, {
      len: 0.24,
      skew: -0.3,
      dark: 0.4,
      tone: "#1e0b06",
      shine: 0.12,
    });
    elephant();
    for (let j of [-1, 1]) {
      lamp(
        center + (tall ? (j < 0 ? -0.7 : 0.372) : j < 0 ? -0.79 : 0.614) * W,
        ground + 0.177 * W,
        W * 0.355,
      );
    }
    // Flower strands and the posts at the near edge of the mandap frame the ceremony.
    let edge = w * 0.534 + q * W * 0.52;
    const postW = min(w * 0.24, h * 0.2);
    for (const j of [-1, 1])
      pillar(
        "10/Mandap",
        x + j * (x - postW * 0.2 + q * W * 0.52),
        -0.06 * h,
        postW,
        1.01 * h,
        0.36,
        0.74,
        j > 0,
        [0, 0.25, 0.16, 0.75],
      );
    for (let j of [-1, 1]) {
      let stX = x + j * edge;
      put(
        "10/Flowers-strand",
        stX - j * m * 0.114,
        h * (-0.13 - 0.48 * q),
        m * 0.091,
        0,
        0,
        false,
        0.041 * cos(s * 1.4 + j),
      );
      put(
        "10/Flowers-base",
        stX - j * 0.053 * m,
        h * 0.944,
        m * 0.385,
        0,
        1,
        j > 0,
      );
      put(
        "10/Flowers-swag",
        stX - j * 0.08 * m,
        -m * 0.082 - q * h * 0.44,
        m * 0.48,
        0,
        0,
        j > 0,
        0.022 * sin(s + j),
      );
    }
    const height =
        min(h * (tall ? 0.45 : 0.486), w * 0.764) *
        (1 - 0.215 * (1 - approach)),
      px = x + (tall ? 0.115 : 0.17) * w;
    const fy = h * (0.899 + q * 0.886 - 0.115 * (1 - approach) + 0.065 * ex);
    const gap = (0.18 + 0.118 * (1 - approach)) * height;
    const met = t >= 66.45;
    // Both step off together and land the last step together.
    const pace = min(22.999, approach * 23);
    faceX = px;
    const pair = () => {
      if (!met) {
        for (let j of [-1, 1])
          pose(
            "10/" + (j < 0 ? "Arushi" : "Jatin"),
            1 + (pace % 8),
            px + j * gap,
            fy,
            (height * 416) / 680,
            height,
            0.963,
          );
        return;
      }
      const spot = [px, fy, height, height, 0.963] as const;
      if (t < 66.85) strip("T/greet", (t - 66.45) / 0.4, px, fy, height, 0.963);
      else if (t < 67.13) dance("07", ...spot);
      else if (t < 67.58) step("07", "08", (t - 67.13) / 0.45, ...spot);
      else if (t < 67.9) dance("08", ...spot);
      else if (t < 68.4) step("08", "09", (t - 67.9) / 0.5, ...spot);
      else {
        // He bows, she bows in answer, then both rise and smile.
        const r = playAt(t) - playAt(68.4),
          his = ease(r, 0, 0.6) * (1 - ease(r, 1.05, 1.65)),
          hers = ease(r, 1.15, 1.75) * (1 - ease(r, 2.45, 3.1)),
          tallAgain = ease(r, 2.5, 3);
        if (tallAgain > 0.1)
          cel(
            "N/Up",
            Math.max(1, Math.round(between["N/Up"] * tallAgain)),
            ...spot,
          );
        else cel("N/J", Math.round((between["N/J"] - 1) * his), ...spot);
        cel("N/A", Math.round((between["N/A"] - 1) * hers), ...spot);
      }
    };
    for (let j of [-1, 1]) shadow(px + j * gap, fy, 0.18 * height, 0.62);
    grounded(pair, fy - 0.008 * height, {
      len: 0.24,
      skew: tall ? 0.1 : 0.3,
      dark: 0.42,
      tone: "#1e0b06",
      shine: 0.14,
    });
    pair();
    alpha(E(60, 62), () => petals(46, s, "rose"));
  }
  const sill = h * (0.786 + 0.15 * (1 - E(69, 72)));
  function close() {
    let slide = 1 - E(69, 73),
      sky = h * (0.628 + 0.071 * slide);
    cover("11/Hills", 0, 0, w, sky + 1, 1);
    cover("Sh/Lake", 0, sky - 2, w, h * 0.44, 0);
    ripple(sky, 0.19 * h, 0.5);
    band("11/Balustrade", x, sill - 0.005 * m, h * 0.268, 0, 0.0475);
    for (let j of [-1, 1]) {
      // Phones: the arch stands still and only the view settles. Laptops: the
      // pillars glide in from the sides.
      const size = tall ? 0.56 * w : min(w * 0.3, h * 0.62),
        dx = tall ? 0 : slide * 0.2 * w;
      let a = x + j * (x - size * 0.446 + dx);
      const topY = -0.03 * h;
      pillar(
        "11/Arch",
        a,
        topY,
        size,
        sill + 0.019 * h - topY,
        0.42,
        0.68,
        j === 1,
      );
      put(
        "11/Vine",
        x + j * (x - size * 0.172 + dx),
        -0.091 * h,
        size * (tall ? 0.62 : 0.95),
        0,
        0,
        j === 1,
        0.02 * sin(0.81 * s + j),
      );
      put(
        "Sh/Roses",
        x + j * (x - 0.028 * m + dx),
        h + 0.047 * m,
        m * 0.367,
        0,
        1,
        j > 0,
        0.019 * sin(s + j),
      );
    }
    glow(x, 0.342 * h, m * 0.536, "#fff1d4", 0.755);
    spark(19, "#fff4bb77");
  }
  const shots = [
    title,
    coast,
    globe,
    delhi,
    haldi,
    () => twilight(),
    night,
    () => twilight(true),
    wedding,
    close,
  ];
  const starts = [
      0, 2.65, 12.04, 21.48, 30.45, 40.51, 43.08, 53.36, 57.25, 69.2,
    ],
    blends = [0, 1.86, 2.45, 2.38, 1.9, 2.19, 2.38, 2.22, 2.3, 2.17];
  let i = starts.filter((a) => t >= a).length - 1;
  let amount = i ? E(starts[i], starts[i] + blends[i]) : 1;
  if (amount < 1) {
    shots[i - 1]();
    if (
      layer.width !== screen.canvas.width ||
      layer.height !== screen.canvas.height
    ) {
      layer.width = screen.canvas.width;
      layer.height = screen.canvas.height;
    }
    c = layer.getContext("2d")!;
    c.setTransform(screen.getTransform());
    c.clearRect(0, 0, w, h);
    shots[i]();
    c = screen;
    alpha(amount, () => c.drawImage(layer, 0, 0, w, h));
  } else shots[i]();
  // The flight plan uses painted contact poses at the physical edge of each rail.
  for (let j of [0, 1]) {
    const side = j ? 1 : -1,
      homeDist = m * (0.084 + 0.002 * cos(s * 0.77));
    const depart = 10.6,
      leave = E(depart, depart + 1.67),
      landAt = 24.25;
    const [gx, gy2] = birdPoint(j, F(j));
    const W =
      m * (0.105 - 0.014 * E(0, 4) + 0.043 * pulse(11.4, 14.35, 19.6, 20.69));
    const coastX = cx(j ? 0.674 : 0.326);
    const flyX = mix(coastX, cx(j ? 0.637 : 0.363), leave);
    const flyY = mix(rail + 0.016 * railH, 0.19 * h, leave);
    const perched = m * (0.177 - 0.095 * reveal);
    const target = x + side * perched * 0.497;
    let a = 0,
      b = 0,
      width = W,
      kind = "Wingbeat",
      heading = side === -1,
      anchor = 0.64;
    let frame = 1 + (Math.floor((1.15 * s + 0.04 * j) * 12) % 12);
    const perch = (ww: number) => {
      kind = "Perch";
      frame = 1 + Math.round(7 * (0.5 - 0.5 * cos(s * 2.08 + j)));
      anchor = 0.944;
      width = ww;
    };
    const land = (end: number, ww: number) => {
      kind = "Landing";
      frame = 1 + min(3, Math.floor(4 * E(end - 0.57, end)));
      anchor = 0.88;
      width = ww;
    };
    const launch = (start: number) => {
      kind = "Takeoff";
      frame = 1 + min(3, Math.floor((t - start) * 7.88));
      anchor = 0.864;
    };
    let opacity = 1;
    if (t < 13.6) {
      let away = E(2.08, 4.97);
      a = mix(x + side * homeDist, flyX, away);
      b = mix(h * 0.231, flyY, away) - m * 0.089 * sin(away * PI);
      if (t < 2.12) {
        perch(m * 0.128);
        b += 0.003 * m * sin(s + j);
      } else if (t < 2.63) {
        launch(2.12);
        heading = !heading;
      } else if (t < 4.41) heading = !heading;
      else if (t < 4.97) land(4.97, W * 1.14);
      else if (t < depart) perch(W);
      else if (t < depart + 0.5) launch(depart);
      if (t > 11.99) {
        a = mix(a, gx, E(11.99, 13.6));
        b = mix(b, gy2, E(11.99, 13.6));
      }
    } else if (t < landAt) {
      let move = E(21.05, landAt);
      a = mix(gx, target, move) + side * 0.133 * m * sin(move * PI);
      b = mix(gy2, railY, move) - 0.185 * m * sin(move * PI);
      width = mix(W, perched, move);
      if (t > landAt - 0.57) land(landAt, width);
    } else if (t < 30.02 + j * 0.14) {
      a = target;
      b = railY;
      perch(perched);
    } else {
      const start = 30.02,
        finish = 72.3;
      // [arrive, leave, x, y, sits]. Phones keep the pair at the two edges, on
      // things that belong to the scene; laptops use the open space beside the
      // couple. They never pass in front of a person.
      type Stop = [number, number, number, number, boolean?];
      const hBase = h * 0.72 + tilt * 0.61 * h,
        hOff =
          w *
          (0.055 * (1 - E(30, 35.6)) +
            0.95 * (1 - E(30.5, 32.75)) -
            0.055 * E(36, 40.5)),
        nightV = h * ((1 - E(43, 46)) * 0.5 + E(53, 55.5) * 0.54),
        railTop = 0.647 * h + nightV,
        wPull = E(59.7, 65.21),
        wW = mix(
          tall ? min(w * 1.445, h * 0.63) : min(w * 0.758, h * 1.025),
          max(w * 1.89, h * 2.75),
          1 - wPull,
        ),
        wGround =
          h *
          ((tall ? 0.617 : 0.714) +
            0.137 * (1 - wPull) +
            0.048 * E(69.2, 71.6)),
        wMid = x + (wide ? 0.15 : 0.09) * w * wPull,
        roof = (u: number, v: number): [number, number] => [
          wMid + (u - 0.5) * wW,
          wGround - 0.476 * wW + v * 0.5 * wW,
        ];
      const urn = min(w * 0.207, m * 0.22);
      const stops: Stop[] = tall
        ? [
            [31.4, 31.4, x + side * 0.41 * w, 0.35 * h],
            [32.9, 32.9, x + side * 0.43 * w, 0.4 * h],
            [
              33.9,
              40.2,
              x + side * 0.442 * w + hOff,
              hBase + 0.08 * h - urn * 1.1,
              true,
            ],
            [41.3, 41.3, x + side * 0.42 * w, 0.36 * h],
            [42.3, 43.2, x + side * 0.13 * w, 0.4 * h],
            [44.6, 44.6, x + side * 0.4 * w, 0.27 * h],
            [
              45.4,
              53.1,
              x + side * 0.42 * w,
              lanternY + 0.074 * m + nightV * 0.55,
              true,
            ],
            [54.3, 54.3, x + side * 0.4 * w, 0.27 * h],
            [55.4, 57.2, x + side * 0.13 * w, 0.36 * h],
            [59.6, 60.5, x + side * 0.33 * w, 0.143 * h],
            [65.3, 69.6, ...roof(j ? 0.7 : 0.3, 0.355), true],
          ]
        : [
            [31.6, 31.6, w * (j ? 0.42 : 0.3), 0.26 * h],
            [
              33.2,
              40.2,
              w * (j ? 0.265 : 0.215) + hOff * 0.4,
              hBase - 0.121 * h,
              true,
            ],
            [42.2, 43.2, x + side * 0.12 * m, 0.4 * h],
            [44.4, 44.4, w * (j ? 0.9 : 0.27), 0.33 * h],
            [45.4, 53.1, w * (j ? 0.87 : 0.33), railTop, true],
            [54.2, 54.2, w * (j ? 0.88 : 0.3), 0.36 * h],
            [55.4, 57.2, x + side * 0.13 * m, 0.4 * h],
            [59.6, 60.5, x + side * 0.329 * m, 0.143 * h],
            [65.3, 69.6, ...roof(j ? 0.8 : 0.2, 0.392), true],
          ];
      stops.unshift([start, start, target, railY]);
      stops.push(
        [70.7, 70.7, x + side * m * 0.239, h * 0.33],
        [finish, 99, x + side * m * 0.077, sill, true],
      );
      const n = stops.findIndex((v) => v[1] > t),
        B = stops[n],
        A = stops[n - 1];
      // Small against the temple, as real birds would be.
      const big = mix(
        m * (tall ? 0.105 : 0.082),
        m * (tall ? 0.066 : 0.05),
        E(60.5, 65),
      );
      width = mix(big, m * 0.158, E(69.7, 72.5));
      if (t >= B[0]) {
        a = B[2];
        b = B[3];
        if (B[4]) perch(width);
      } else {
        const p = E(A[1], B[0]);
        a = mix(A[2], B[2], p);
        b = mix(A[3], B[3], p);
        heading = Math.abs(B[2] - A[2]) > 0.03 * w ? B[2] > A[2] : side === -1;
        if (t < A[1] + 0.5 && (A[4] || n === 1)) launch(A[1]);
        else if (B[4] && t > B[0] - 0.57) {
          land(B[0], width);
          heading = side === -1;
        }
      }
      if (n === 1 || t < start + 0.5)
        width = mix(perched, width, E(start, 31.6));
      opacity = 1 - pulse(45.2, 45.7, 47.55, 48.05);
    }
    if (kind === "Wingbeat") {
      b += m * 0.009 * sin(3 * s + j);
      a += m * 0.008 * cos(2 * s + j);
    }
    if (kind === "Perch" && t > 23) shadow(a, b, width * 0.243, 0.42);
    c.save();
    c.shadowColor = "#48230db0";
    c.shadowBlur = m * 0.008;
    c.shadowOffsetY = 0.003 * m;
    alpha(opacity, () =>
      put(
        "D/" + kind + "/" + num(frame),
        a,
        b,
        width,
        0,
        anchor,
        heading,
        kind === "Wingbeat" ? sin(s * 2 + j) * 0.076 : 0,
      ),
    );
    c.restore();
  }
}
