import { geoOrthographic, geoPath, geoInterpolate } from "d3-geo";
import { feature } from "topojson-client";
import inventory from "./images.json";
export const lengthSec = 75;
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
  [57.2, /^(05|10)\/|^T\/greet/],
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
  const m = k.match(/^(.*\d-\d+)\/\d+$/) || k.match(/^(T\/\w+)\/\d+$/);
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
const layer = document.createElement("canvas");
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
  function petal(
    type: string,
    X: number,
    Y: number,
    size: number,
    ang: number,
  ) {
    let a = 1;
    for (const q of quiet) {
      const gap = max(q.x - X, X - q.x - q.w, q.y - Y, Y - q.y - q.h);
      a = min(a, 1 - q.a * (1 - ease(gap, 0.02 * m, 0.07 * m)));
    }
    alpha(a, () =>
      put(
        "fx/" + type,
        X,
        Y,
        size * (0.4 + 0.6 * abs(sin(ang))),
        size,
        0.5,
        false,
        ang,
      ),
    );
  }
  function petals(n: number, phase: number, kind: string) {
    for (let i = 0; i < n; i++) {
      let q = (seed(i) + phase * (0.13 + 0.095 * seed(i + 22))) % 1;
      let X =
        w * seed(i * 3) + m * (0.064 * sin(7 * q + i) + 0.02 * sin(i * 13 + s));
      if (abs(X - x) < 0.2 * m && q > 0.3 && q < 0.64) continue;
      petal(
        i % 6 ? kind : "petal-white",
        X,
        (q * 1.25 - 0.12) * h,
        m * (i % 7 ? 0.014 + 0.018 * seed(i + 55) : 0.052),
        q * 9 + i * 43,
      );
    }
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
    put(
      k("Sky"),
      x,
      horizon + 1,
      max(w * 1.03, horizon * 2.05),
      horizon * 1.04,
      1,
    );
    put(k("Sun"), cx(0.5), horizon - 0.044 * h, m * 0.115);
    put(
      k("North-Shore-Mountains"),
      cx(0.23),
      horizon + 0.006 * h,
      world * 0.65,
      min(h * 0.245, world * 0.22),
      1,
    );
    put(k("Water"), x, horizon, w * 1.01, h * 0.55, 0);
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
    building("Vancouver-Skyline", 0.181, 0.46, min(0.136 * h, 0.125 * world));
    building("Canada-Place", 0.282, 0.24, min(0.09 * h, 0.065 * world));
    building("Downtown-Core", 0.846, 0.421, min(0.18 * h, 0.14 * world));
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
      put(k("Terrace"), x, floor - 3, w * 1.02, h * 0.36, 0);
      c.restore();
      put(
        k("Promenade-Rail"),
        cx(j ? 0.901 : 0.099),
        floor + 0.012 * h,
        world * 0.612,
        railH,
        1,
      );
    }
    const ch = min(0.48 * h, world * 0.655) * (1 - 0.13 * apart);
    for (let j of [0, 1]) {
      // On a phone he walks as the camera reaches him.
      const from = j ? (tall ? 5.5 : 3) : 2.6,
        until = from + 3.5,
        go = clamp((t - from) / (until - from));
      const a = cx(j ? 1.075 - 0.253 * go : -0.07 + 0.254 * go);
      const root = floor + h * (tall ? 0.097 : 0.137),
        sc = ch * (j ? 1.034 : 1);
      const v = go * 8,
        up = max(until + 0.7, 8.7);
      let f = 1 + v + E(until, until + 0.5) + 2 * E(up, up + 1);
      shadow(a, root, 0.185 * sc);
      pose(
        k(j ? "Jatin" : "Arushi"),
        f,
        a,
        root + 0.002 * m * sin(PI * v),
        (sc * 416) / 680,
        sc,
        0.963,
      );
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
  const F = (j: number) => ease(t, 15.02 + j * 0.54, 20.55 + j * 0.15);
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
    railY = h * mix(0.56, tall ? 0.44 : 0.375, reveal) + h * 0.042 * slide;
  const bx = x - slide * w * 1.02;
  function delhi() {
    const q = 1 - reveal;
    const k = (v: string) => "07/" + v;
    const lake = h * (0.52 + 0.29 * q);
    put("Sh/Dusk", x, lake + 1, w * 1.17, lake * 1.08, 1);
    wash(0, lake, "#fff0cd", 0.79);
    put("Sh/Lake", x, lake - 2, w * 1.22, h * 0.34, 0);
    ripple(lake, h * 0.24, 0.55);
    put(
      "Sh/Shore",
      x - w * slide * 0.06,
      lake + 0.005 * h,
      w * 1.15,
      h * 0.154,
      1,
    );
    let tw = min(w * 0.95, h * 0.77) * (1 + 0.28 * q),
      ex = x + (tall ? 0.125 : 0.162) * w * reveal - 0.3 * w * slide;
    c.save();
    c.beginPath();
    c.rect(0, 0, w, railY + h * 0.081);
    c.clip();
    put(
      k("Temple"),
      ex,
      railY + (tall ? 0.019 : 0.08) * h + 0.46 * h * q,
      tw,
      0,
      1,
    );
    c.restore();
    put(
      "Sh/Rose-hedge",
      x - 0.05 * w * slide,
      lake + h * 0.02,
      w * 1.16,
      h * 0.07,
      1,
    );
    const bw = max(w, h * 0.98) * (0.972 + 1.31 * q) * 1.12;
    put(k("Bridge"), bx, railY - 0.036 * bw, bw, 0, 0);
    const fy = h * (0.734 + q * 0.55);
    put("Sh/Sunlit-marble", x, fy, w * 1.8, h * 0.41, 0);
    let lx = bx + sin(s * 0.6) * m * 0.008;
    put(k("Lotus"), lx, fy + 0.023 * h, 1.58 * w, 0.091 * h, 1);
    const pair = min(w * 0.92, h * 0.647) * (1 + 0.58 * q),
      foot = h * (0.902 + 1.02 * q);
    const sy = foot - pair * (1060 / 1460);
    shadow(bx, foot, pair * 0.56);
    put(k("Bench"), bx, sy + (609 * pair) / 1460, (pair * 1440) / 1460, 0, 0);
    const jf = 1 + E(26.8, 27.39) + E(27.42, 28.14) + E(28.15, 28.85);
    const af = 1 + E(26.3, 26.96) + E(27.25, 27.9) + E(28.06, 28.65);
    pose(k("Jatin"), jf, bx, sy, pair, 0, 0);
    pose(k("Arushi"), af, bx, sy, pair, 0, 0);
    const pw = tall ? 0.245 * w : m * 0.325,
      px = bx - (tall ? 0.373 * w : 0.361 * w),
      py = foot - (tall ? 0.055 * h : 0.03 * h);
    shadow(px, py, pw * 0.54);
    pose(
      k("Peacock"),
      1 + 0.5 - 0.5 * cos((t - 25) * 1.7),
      px,
      py + 0.038 * pw,
      pw,
    );
    const treeW = min(w * 0.404, h * 0.69) * (1 + 0.58 * q);
    put(
      k("Bougainvillea"),
      bx - x + treeW * (-0.134 - 0.44 * q),
      h * (0.773 + 0.44 * q),
      treeW,
      h * 0.722,
      1,
      false,
      0.012 * sin(s),
    );
    put(
      k("Willow"),
      bx + x - treeW * (-0.097 - 0.33 * q),
      h * (0.77 + 0.45 * q),
      treeW * 0.925,
      h * 0.705,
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
    put("Sh/Noon", x, baseY + 1, w * 1.03, baseY * 1.1, 1);
    wash(0, h * 0.58, "#fff4dc", 0.47);
    put("Sh/Shore", x + off * 0.4, baseY, w * 1.25, h * 0.265, 1);
    const palX = x + w * (tall ? 0.1 : 0.22) + off * 0.3;
    put(
      "08/Palace",
      palX,
      baseY - 0.058 * h,
      max(w * 1.13, h * 1.14),
      h * (0.357 + 0.035 * p),
      1,
    );
    put("Sh/Sunlit-marble", x, baseY - 0.075 * h, w * 1.25, 0.39 * h, 0);
    put(
      "Sh/Rose-hedge",
      x + off * 0.4,
      baseY - 0.066 * h,
      w * 1.9,
      h * 0.109,
      1,
    );
    put("Sh/Jali", x + off * 0.4, baseY - 0.025 * h, w * 1.9, h * 0.116, 1);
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
      let cw = min(0.19 * w, h * 0.269);
      put(
        "08/Column",
        x + off * 1.1 + sign * (x - cw * 0.182),
        baseY + 0.055 * h,
        cw,
        h * 0.802,
        1,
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
    let W = min(1.065 * w, 0.733 * h) * (0.968 + 0.05 * p - 0.072 * q);
    const ux = x + (wide ? 0.097 * w : W * 0.039) + off,
      foot = baseY + 0.193 * h;
    const touch = E(33.93, 34.6),
      release = E(35.78, 36.23);
    const af = 1 + E(32.56, 33.16) + touch - release,
      rest = E(36.25, 36.78);
    const jf = 1 + E(32.93, 33.68) + E(33.95, 34.5) + E(35.9, 36.47);
    shadow(ux - W * 0.18, foot - 0.016 * W, W * 0.221);
    shadow(ux + W * 0.136, foot - W * 0.025, W * 0.148);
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
    let laugh = pulse(35.9, 36.65, 37.56, 38.6) * 0.011 * sin(13 * s);
    pose("08/Jatin", jf, ux, foot, W, W * (1080 / 1120 + laugh));
    if (rest > 0) morph("08/Arushi", "02", "04", rest, ux, foot, W, 0, 1);
    else pose("08/Arushi", af, ux, foot, W);
    spark(29, "#ffda61af");
    const liftTime = t - 35.7;
    for (let i = 0; i < 58; i++) {
      const u = (liftTime - seed(i) * 1.74) / (2.53 + seed(i + 5) * 2.14);
      if (u < 0 || u > 1) continue;
      let X0 =
        ux +
        (i % 2 ? -1 : 1) * (m * (0.126 + 0.22 * seed(i + 7)) + 0.24 * m * u) +
        0.06 * m * sin(8 * u + i);
      let Y0 = h * (1.06 - (0.53 + seed(i + 6) * 0.58) * 4 * u * (1 - u));
      petal("marigold", X0, Y0, m * (i % 5 ? 0.026 : 0.048), u * 11 + i);
    }
    alpha(E(35.95, 37), () => petals(37, s, "marigold"));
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
  }
  // The sky, hills and lake stay registered as the light changes.
  function twilight(dawn = false) {
    let start = dawn ? 53.5 : 40.3,
      end = dawn ? 59.2 : 45.63;
    const u = E(start, end),
      q = dawn ? 1 - u : u,
      level = h * (0.652 + 0.12 * cos(2 * PI * u));
    for (let i = 0; i < 3; i++) {
      let key = "06/" + ["01-Sunset", "02-Twilight", "03-Night"][i] + "/wide-";
      alpha(i === 0 ? 1 : i === 1 ? ease(q, 0, 0.55) : ease(q, 0.47, 1), () => {
        put(key + "Sky", x, level + 2, max(w, h * 1.28), level + 5, 1);
        put(key + "Water", x, level, w, h - level + 4, 0);
        put(
          key + "Hills",
          x,
          level + 0.024 * h,
          max(w, 0.98 * h),
          h * 0.132,
          1,
        );
      });
    }
    ripple(level, h * 0.3, 0.42);
    const rad = min(w * 0.37, h * 0.38);
    for (let i = 0; i < 47; i++) {
      let a = seed(i),
        b = seed(i + 67) * 0.43;
      alpha(
        ease(q, 0.23 + 0.48 * seed(i + 47), 1) * (0.67 + 0.25 * sin(s + i * 2)),
        () =>
          point(a * w, b * h, m * (0.0014 + 0.0015 * seed(i + 8)), "#fff9de"),
      );
    }
    // Opposite sides of a semicircle, visible just before setting and after rising.
    for (let i of [0, 1]) {
      let v = i === 0 ? q : 1 - q;
      let angle = clamp(v / 0.69) * 1.54;
      let a = x + (i ? 1 : -1) * rad * sin(angle),
        b =
          level -
          0.11 * h -
          rad * cos(angle) +
          0.117 * h * ease(v, 0.45, 0.74) -
          // At dawn the sun climbs out of frame before the temple appears.
          (dawn && !i ? 0.75 * h * E(56.2, 57.5) : 0);
      let size = (i ? 0.144 : 0.232) * m;
      const shown = !i
        ? dawn
          ? 1
          : E(41.8, 42.5)
        : dawn
          ? E(54.4, 55.2)
          : 1 - E(43.5, 44.2);
      alpha((1 - ease(v, 0.46, 0.71)) * ease(v, -0.23, 0.1) * shown, () => {
        put(i ? "06/Moon" : "06/Sun", a, b, size);
        for (let j = 0; j < 29; j++) {
          let f = j / 29;
          c.fillStyle = i ? "#fff4ce40" : "#ffc35877";
          let r = 0.049 * m * (0.3 + 0.66 * seed(j)) * (1 - f);
          c.fillRect(
            a - r / 2 + 0.008 * m * sin(j * 7 + s),
            level + 0.027 * h + f * 0.165 * h,
            r,
            0.002 * h,
          );
        }
      });
    }
  }
  // The dance and the greeting share one sheet of drawings; "00" is the turn.
  function dance(
    n: string,
    X: number,
    Y: number,
    W: number,
    H: number,
    anchor: number,
  ) {
    if (n === "00") return put("M/00", X, Y, W, H, anchor);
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
      const zx = x + (wide ? 0.084 : 0.018) * w,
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
    hands = pulse(45.98, 46.16, 47.12, 47.32);
  function nightScene() {
    const rise = 1 - E(43, 46),
      up = E(53, 55.5),
      v = h * (rise * 0.5 + up * 0.54),
      q = E(44, 51);
    const horizon = 0.516 * h + v;
    put("09/Sky", x, horizon + 1, w, horizon * 1.07, 1);
    put("09/Water", x, horizon - 2, w, h * 0.55, 0);
    put(
      "09/Palace",
      x - 0.08 * w * q,
      horizon + 0.015 * h,
      1.32 * w,
      min(0.262 * h, w * 0.273),
      1,
    );
    ripple(horizon, 0.18 * h, 0.36);
    let floor = h * 0.694 + v;
    put(
      "09/Inlay",
      x,
      floor - 0.045 * h,
      max(w * 1.03, h * 1.14),
      h * 0.393,
      0,
    );
    wash(floor + 0.33 * h, floor - 0.04 * h, "#200d2c", 0.34);
    put("09/Hedge", x, floor, min(w * 1.36, max(w * 1.09, h)), h * 0.086, 1);
    put("09/Rail", x, floor + 0.025 * h, max(w * 1.07, h * 0.95), h * 0.119, 1);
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
        let a = x + j * (0.404 - 0.132 * i) * w,
          ww = m * (i ? 0.065 : 0.096),
          b = v * 0.55 + h * 0.054 - i * 0.044 * h;
        put("09/Lantern", a, b, ww, 0, 0, false, 0.052 * sin(1.18 * s + j + i));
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
          h * 0.183,
          0,
          false,
          0.009 * sin(s + j),
        ),
      );
    }
    spark(49, "#ffdc8ea6");
    const W =
      min(w * 1.046, h * 0.725) *
      (1 + 0.05 * E(44.6, 47.2) - 0.154 * E(48, 51));
    const foot = 0.908 * h + v,
      px = x + (wide ? 0.084 * w : 0.018 * w) * (1 - E(47.5, 50));
    const a = 1 + E(44.6, 45.4) + E(45.7, 46.1) + E(47.34, 47.98);
    const p = E(48.12, 48.9);
    const dx = m * 0.063 * sin((t - 48.15) * 1.42) * p;
    shadow(px - 0.223 * W + dx, foot - 0.02 * W, 0.225 * W);
    shadow(px + 0.214 * W + dx, foot - 0.023 * W, 0.18 * W);
    const dancing = t >= 48.12;
    alpha(dancing ? 0 : 1, () => {
      pose("09/Jatin", a, px, foot, W);
      pose("09/Arushi", a, px, foot, W);
      glow(
        px + W * 0.006,
        foot - W * 0.59,
        0.062 * W,
        "#fff8d7",
        0.7 * pulse(46.1, 46.54, 47.16, 47.87),
      );
    });
    if (dancing) {
      const width = W * (1 - 0.032 * p * sin((t - 48) * 2.62)),
        fy = foot - 0.019 * W;
      if (t < 48.72) strip("T/ring", (t - 48.12) / 0.6, px + dx, foot, width);
      else {
        // Raise hands, turn all the way round, lower hands.
        const steps: [number, number, string, string][] = [
          [48.95, 49.35, "01", "02"],
          [49.5, 49.82, "02", "03"],
          [49.86, 50.12, "03", "04"],
          [50.12, 50.38, "04", "05"],
          [50.38, 50.64, "05", "00"],
          [50.64, 50.98, "00", "06"],
          [51.4, 51.95, "06", "01"],
        ];
        const at = steps.filter((v) => t >= v[0]).pop();
        const spot = [px + dx, fy, width, width, 0.963] as const;
        if (!at) dance("01", ...spot);
        else {
          const u = (t - at[0]) / (at[1] - at[0]);
          if (u >= 1) dance(at[3], ...spot);
          else step(at[2], at[3], u, ...spot);
        }
      }
    }
    alpha(p, () => petals(12, s, "rose"));
  }
  function ringClose() {
    // Close insert aligns the bride's extended hand with the ring held by Jatin.
    alpha(ring, () => {
      let prog = E(46.07, 47.35),
        size = min(w * 1.16, h * 1.35),
        yy = h * 0.56;
      fill("#180e29");
      glow(x, yy, m * 0.83, "#ab6540", 0.66);
      for (let i = 0; i < 41; i++) {
        const gx = seed(i) * w,
          gy = (seed(i + 77) + 0.015 * sin(s + i)) * h;
        glow(
          gx,
          gy,
          m * (0.023 + 0.089 * seed(i + 19)),
          "#ffe0a4",
          0.125 + 0.075 * sin(i + s),
        );
        alpha(0.065, () =>
          point(gx, gy, m * (0.013 + 0.028 * seed(i + 19)), "#ffe0a4"),
        );
      }
      const ax = x - 0.382 * size,
        rx = x + size * (0.123 - 0.133 * prog);
      alpha(hands, () => {
        put("09/Detail/Arushi-hand", ax, yy, size * 0.89);
        put(
          "09/Detail/Jatin-hand",
          rx + 0.38 * size,
          yy + 0.058 * size,
          0.822 * size,
        );
        put("09/Detail/Ring", rx, yy, 0.064 * size);
        glow(
          rx,
          yy - 0.05 * size,
          size * 0.044,
          "#fff8c6",
          0.9 * E(46.68, 47.22),
        );
      });
    });
  }
  function wedding() {
    const pull = E(59.7, 65.21),
      q = 1 - pull,
      approach = E(63.2, 68),
      ex = E(69.2, 71.6);
    const center = x + (wide ? 0.03 : 0.09) * w * pull;
    const W = mix(
      tall ? w * 1.445 : min(w * 0.758, h * 1.025),
      max(w * 1.89, h * 2.75),
      q,
    );
    const ground = h * ((tall ? 0.617 : 0.714) + 0.137 * q + 0.048 * ex);
    const top = ground - 0.476 * W;
    put("Sh/Noon", x, ground + 3, w, ground * 1.06, 1);
    wash(0, ground, "#ffd397", 0.33);
    put("Sh/Shore", x, ground, w * 1.22, h * 0.287, 1);
    for (let j of [-1, 1])
      put(
        "05/Palms",
        center + j * 0.438 * W,
        ground - 0.073 * W,
        W * 0.45,
        0,
        1,
        j < 0,
        0.021 * sin(s + j),
      );
    put("05/Stone", x, ground - 0.078 * h, max(w, h * 0.96), h * 0.53, 0);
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
    // The elephant's weight and feet stay on the paving behind the couple.
    let elWidth = W * (tall ? 0.309 : 0.44),
      elX = center - W * (tall ? 0.247 : 0.461),
      elY = ground + W * (tall ? -0.002 : 0.035);
    shadow(elX, elY, 0.51 * elWidth, 0.78);
    const trunk = 1 - cos((s - 61) * 1.05);
    if (trunk < 1)
      morph(
        "05/Elephant",
        "01",
        "02",
        trunk,
        elX,
        elY + 0.03 * elWidth,
        elWidth,
        0,
        1,
      );
    else
      morph(
        "05/Elephant",
        "02",
        "04",
        trunk - 1,
        elX,
        elY + 0.03 * elWidth,
        elWidth,
        0,
        1,
      );
    for (let j of [-1, 1]) {
      lamp(
        center + j * (tall ? 0.372 : 0.614) * W,
        ground + 0.177 * W,
        W * 0.355,
      );
    }
    // Flower strands and the posts at the near edge of the mandap frame the ceremony.
    let edge = w * 0.534 + q * W * 0.52;
    put(
      "10/Mandap",
      x,
      h * 0.951,
      w * 1.16 + q * W * 1.4,
      h * (1.315 + q * 1.82),
      1,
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
    const height = min(h * 0.486, w * 0.764) * (1 - 0.215 * (1 - approach)),
      px = x + (tall ? 0.115 : 0.024) * w;
    const fy = h * (0.899 + q * 0.886 - 0.115 * (1 - approach) + 0.065 * ex);
    const gap = (0.18 + 0.118 * (1 - E(63.2, 66.3))) * height;
    const met = t >= 66.45;
    const pace = clamp((t - 62.6) / 3.85) * 23;
    for (let j of [-1, 1]) {
      let a = px + j * gap;
      shadow(a, fy, 0.204 * height, 0.71);
      if (!met)
        pose(
          "10/" + (j < 0 ? "Arushi" : "Jatin"),
          1 + (pace % 8),
          a,
          fy,
          (height * 416) / 680,
          height,
          0.963,
        );
    }
    if (met) {
      const spot = [px, fy, height, height, 0.963] as const;
      if (t < 66.85) strip("T/greet", (t - 66.45) / 0.4, px, fy, height, 0.963);
      else if (t < 67.13) dance("07", ...spot);
      else if (t < 67.58) step("07", "08", (t - 67.13) / 0.45, ...spot);
      else if (t < 67.95) dance("08", ...spot);
      else step("08", "09", (t - 67.95) / 0.5, ...spot);
    }
    alpha(E(60, 62), () => petals(46, s, "rose"));
  }
  const sill = h * (0.786 + 0.15 * (1 - E(69, 72)));
  function close() {
    let slide = 1 - E(69, 73),
      sky = h * (0.628 + 0.071 * slide);
    put("11/Hills", x, sky + 1, w * 1.04, sky + 3, 1);
    put("Sh/Lake", x, sky - 2, w * 1.065, h * 0.44, 0);
    ripple(sky, 0.19 * h, 0.5);
    put(
      "11/Balustrade",
      x,
      sill - 0.005 * m,
      max(w * 1.16, h * 0.94),
      h * 0.268,
      0,
    );
    for (let j of [-1, 1]) {
      let size = min(w * 0.39, h * 0.71) * (1 + slide * 0.35),
        dx = slide * 0.17 * w;
      let a = x + j * (x - size * 0.446 + dx);
      put("11/Arch", a, sill + 0.019 * h, size, sill + 0.096 * h, 1, j === 1);
      put(
        "11/Vine",
        x + j * (x - size * 0.172 + dx),
        -0.091 * h,
        size * 0.87,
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
    const depart = 10.01 + j * 0.51,
      leave = E(depart, depart + 1.67),
      landAt = 24.17 + j * 0.21;
    const [gx, gy2] = birdPoint(j, F(j));
    const W =
      m * (0.105 - 0.014 * E(0, 4) + 0.043 * pulse(11.4, 14.35, 19.6, 20.69));
    const coastX = cx(j ? 0.674 : 0.326);
    const flyX = mix(coastX, cx(j ? 0.637 : 0.363), leave);
    const flyY = mix(rail + 0.016 * railH, 0.182 * h + j * 0.06 * m, leave);
    const perched = m * (0.177 - 0.095 * reveal);
    const target = x + side * perched * 0.497;
    let a = 0,
      b = 0,
      width = W,
      kind = "Wingbeat",
      heading = side === -1,
      anchor = 0.64;
    let frame = 1 + (Math.floor((1.15 * s + 0.14 * j) * 12) % 12);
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
      let start = 30.02 + j * 0.14,
        finish = 72.26 + j * 0.24;
      const spots = [
        [start, target, railY],
        [
          32.5,
          w * (wide ? 0.72 : 0.52) + side * m * 0.132,
          h * (tall ? 0.345 : 0.172) + 0.021 * m * j,
        ],
        [
          37.84,
          w * (wide ? 0.716 : 0.5) + side * m * 0.11,
          h * (tall ? 0.332 : 0.152) + 0.028 * m * j,
        ],
        [40.6, x + (tall ? side * m * 0.42 : j ? m * 0.42 : 0), h * 0.2],
        // Low over the water, so neither crosses the sun or the moon.
        [41.9, x + side * m * 0.1, h * (tall ? 0.45 : 0.385) + j * 0.02 * m],
        [43.3, x + side * m * 0.12, h * (tall ? 0.45 : 0.375) + j * 0.02 * m],
        [45, x + side * m * 0.364, h * (tall ? 0.347 : 0.252)],
        [49.1, x + side * m * 0.301, h * (tall ? 0.326 : 0.13) + j * 0.035 * m],
        [53.14, x + side * m * 0.304, h * (tall ? 0.351 : 0.108)],
        [55.5, x + side * m * 0.13, h * (tall ? 0.32 : 0.385) + j * 0.02 * m],
        [57.3, x + side * m * 0.12, h * (tall ? 0.32 : 0.375) + j * 0.02 * m],
        [59.5, x + side * m * 0.329, h * 0.143 + j * 0.03 * m],
        [64.6, x + side * m * 0.258, h * (tall ? 0.285 : 0.194)],
        [
          68.7,
          x + side * m * 0.326,
          h * (tall ? 0.312 : 0.153) + 0.031 * m * j,
        ],
        [70.59, x + side * m * 0.239, h * 0.537],
        [finish, x + side * m * 0.077, sill],
        [77, x + side * m * 0.077, sill],
      ];
      let n = max(
        1,
        spots.findIndex((v) => v[0] > t),
      );
      const A = spots[n - 1],
        B = spots[n],
        p = E(A[0], B[0]);
      a = mix(A[1], B[1], p);
      b = mix(A[2], B[2], p);
      width = m * (0.087 + 0.071 * E(69.7, 72.5));
      if (t < start + 0.5) launch(start);
      else if (t > finish) perch(width);
      else if (t > finish - 0.57) land(finish, width);
      else if (t < 32.5) heading = true;
      opacity = 1 - pulse(45.4, 45.9, 47.4, 47.95);
    }
    if (kind === "Wingbeat") {
      let sway = pulse(31.1, 33.8, 68.8, 71.3);
      a += sway * 0.049 * m * sin(1.17 * s + j);
      b += sway * 0.035 * m * cos(1.13 * s + j);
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
