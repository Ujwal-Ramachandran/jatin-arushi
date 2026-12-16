// THE CONTRACT. One continuous shot through one connected world. Every module reads its times and places from here.
// Times are absolute film seconds at 1x (the master timeline). Nothing else may invent beat times.
//
// WORLD COORDINATES: x in viewport widths, y in viewport heights. Locations sit side by side along x;
// each location "panel" is 1 x 1 (one screen at zoom 1). y < 0 is sky above the gardens.
// The camera is {x, y, z}: the world point at screen centre and a zoom. See project().

export const LANDING = 3; // 0..3: landing (names, dates, idle doves, Play)
export const TOTAL = 83;

/** Chapter starts (film s) for the index/progress: Two Skies, Delhi, Haldi, Sangeet, Shaadi, Blessings. */
export const CHAPTERS = [3, 15, 28, 42, 57, 73] as const;
/** Autoplay lingers ~3.5 s at each of these (reading pauses). */
export const HOLDS = [25.5, 38, 54, 70] as const;

/** Story beats. */
export const B = {
  // 1. Landing
  landingOut: [1.2, 3.2], // landing copy fades + rises away (2 s)
  // 2. Globe (screen-space globe with its own zoom, see globeCam)
  herLeaves: 4.2, // her dove lifts off Vancouver
  hisLeaves: 6.4, // his dove lifts off Singapore
  doveMeet: 11.6, // both doves reach Delhi on the globe
  zoomThrough: [12.2, 14.8], // globe blends out (2.6 s) while the world blends in behind, camera keeps pushing in
  // 3. Delhi
  railLand: [16.2, 18.4], // doves glide down and land on the railing before Birla Mandir
  panDown: [18.0, 22.5], // camera pans down from temple to the couple
  namesWrite: [22.6, 25.0], // names write in (then invite + date rise)
  delhiBlend: 23.5, // the ONE slow blend of the Delhi pair painting (pair-0 -> pair-3), 1.0 s
  // 4. Haldi
  driftToHaldi: [28.0, 32.0], // camera drifts right along the same garden; doves fly ahead to the cage
  cageLand: 31.5, // doves perch on the haldi cage
  haldiCard: [34.0, 41.0], // event card visible window (fade in/out 1.2 s at the ends)
  // 5. Sangeet
  tiltUp: [41.5, 45.0], // camera tilts up toward the sky (couple leaves frame below)
  dusk: [44.0, 47.5], // day -> dusk blend
  night: [47.5, 50.5], // dusk -> night blend
  lightsOn: [47.5, 52.0], // fairy lights come on one by one (each fades in over 1.2 s)
  tiltDown: [49.0, 52.0], // camera returns to the garden: it is night, the dancers are there
  stringLand: 51.0, // doves perch on a light string
  sangeetCard: [52.5, 56.5],
  // 6. Shaadi
  grovePan: [57.0, 66.0], // doves lead a slow sideways pan through the trees to the temple
  dawn: [59.0, 65.0], // night -> dawn -> day blend (6 s)
  petals: [64.0, 83.0], // petals fall from here to the end (spawn rate eases in)
  brideGlide: [64.5, 70.5], // bride glides up the path to the groom
  shaadiCard: [68.0, 72.5],
  // 7. Countdown
  pullBack: [73.0, 79.0], // camera pulls back and slides to the blessings garden
  branchLand: 78.0, // doves settle together on one branch
  countdown: [78.5, 83.0], // countdown + blessing copy fade in (1.2 s) and stay
} as const;

/** Panel centres (x). Haldi and Sangeet are the SAME garden (sangeet layers are the night grade of haldi). */
export const PANEL = { delhi: 0.5, haldi: 1.5, grove: 2.5, shaadi: 3.5, blessings: 4.5 } as const;

/** Parallax depths of the world planes (1 = moves with the camera, the "stage" plane). */
export const DEPTH = { far: 0.35, mid: 0.75, stage: 1, fg: 1.3 } as const;

/** Perch points (world coords) on the plane given by PERCH_PLANE. World/Fx must place their props so these points sit on them; doves.ts flies to them. */
export const PERCH = {
  railing: [[0.42, -0.05], [0.5, -0.05]], // top rail of props/delhi-railing in the Delhi panel
  cage: [[1.27, 0.16], [1.32, 0.16]], // dome of props/haldi-cage
  string: [[1.62, 0.13], [1.68, 0.14]], // a sangeet fairy-light string
  branch: [[4.41, 0.2], [4.5, 0.2]], // props/blessings-branch, side by side, touching
} as const;
/** Which plane each perch prop lives on. The railing is FOREGROUND (it slides out the top as the camera pans down to the couple). */
export const PERCH_PLANE: Record<keyof typeof PERCH, keyof typeof DEPTH> = { railing: "fg", cage: "stage", string: "stage", branch: "stage" };

/** Character anchor (feet / seat base centre) on the stage plane. Cast places paintings here. */
export const CAST = {
  delhiPair: [0.5, 0.88],
  haldiPair: [1.5, 0.89],
  sangeet: { jatin: [1.38, 0.89], arushi: [1.62, 0.89] },
  shaadi: { jatin: [3.62, 0.84], brideFrom: [3.3, 0.96], brideTo: [3.52, 0.85] },
} as const;

export type Cam = { x: number; y: number; z: number };

// [t, x, y, z]. Smoothstep between keys (zero velocity at keys = gentle settles). Every move is >= 2.5 s.
const K: [number, number, number, number][] = [
  [12.2, 0.5, -0.45, 1.35], // world blends in looking up at the sky above Birla Mandir
  [16.5, 0.5, -0.15, 1.18], // temple + railing
  [18.0, 0.5, -0.12, 1.15],
  [22.5, 0.5, 0.5, 1.0], // down to the couple
  [28.0, 0.5, 0.5, 1.0],
  [32.0, 1.5, 0.5, 1.0], // drift to the Haldi setup
  [41.5, 1.5, 0.5, 1.0],
  [45.0, 1.5, -0.2, 1.06], // tilt up to the sky for sunset / moonrise
  [49.0, 1.5, -0.2, 1.06],
  [52.0, 1.5, 0.5, 1.0], // back down: night garden, dancers
  [57.0, 1.5, 0.5, 1.0],
  [66.0, 3.5, 0.5, 1.12], // slow sideways pan through the grove to the temple, ending slightly pushed in
  [73.0, 3.5, 0.5, 1.12],
  [79.0, 4.5, 0.48, 1.0], // pull back + slide to the blessings garden
  [83.0, 4.5, 0.48, 1.0],
];
const smooth = (u: number) => u * u * (3 - 2 * u);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** World camera at film time t (defined for t >= zoomThrough start; before that it holds the first key). */
export function camera(t: number): Cam {
  if (t <= K[0][0]) return { x: K[0][1], y: K[0][2], z: K[0][3] };
  let i = 0;
  while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], u = smooth(clamp01((t - a[0]) / (b[0] - a[0])));
  return { x: a[1] + (b[1] - a[1]) * u, y: a[2] + (b[2] - a[2]) * u, z: a[3] + (b[3] - a[3]) * u };
}

/**
 * Screen position (CSS px) of world point (X, Y) on a plane of parallax depth d, for camera c.
 * World planes are translated by (0.5 - c.x * d, 0.5 - c.y * d) viewports and scaled by c.z about the screen centre.
 * World.tsx applies exactly this to each plane; doves.ts uses it to put the overlay doves on stage-plane perches.
 */
export function project(X: number, Y: number, d: number, c: Cam, W = innerWidth, H = innerHeight): [number, number] {
  const sx = 0.5 + ((X - c.x) * d) * c.z, sy = 0.5 + ((Y - c.y) * d) * c.z;
  return [sx * W, sy * H];
}

/** Ease-in-out ramp of t across [a, b] → 0..1 (sine). */
export function ramp(t: number, [a, b]: readonly [number, number]) {
  const u = clamp01((t - a) / (b - a));
  return 0.5 - 0.5 * Math.cos(Math.PI * u);
}

/** Time of day. 0 = day, 1 = night. Dusk peaks mid-way. Drives sky, sun/moon, night grade, lights. */
export function night(t: number) {
  return t < B.dawn[0] ? ramp(t, [B.dusk[0], B.night[1]]) : 1 - ramp(t, B.dawn);
}
/** Dusk/dawn warmth 0..1 (peaks at night = 0.5). */
export const warmth = (t: number) => Math.sin(Math.PI * night(t));

/**
 * Sun and moon share ONE semicircle arc centred low on the horizon of the Haldi/Sangeet sky.
 * a = angle in radians along the arc, 0 = left horizon, PI = right horizon. Sun sinks on the LEFT side, moon rises on the RIGHT.
 * Returned positions are SCREEN-SPACE fractions relative to the sky plane (sky plane is screen-fixed, depth 0).
 */
export function sunMoon(t: number) {
  const n = night(t);
  // a = 0 is the right horizon, PI the left horizon. Arc centre (0.5, 0.72), radius 0.42 wide / 0.58 tall (screen fractions).
  const at = (a: number): [number, number] => [0.5 + 0.42 * Math.cos(a), 0.72 - 0.58 * Math.sin(a)];
  return {
    sun: at(Math.PI * (0.6 + 0.4 * n)), // day: high on the left (108deg) -> night: set on the left horizon
    moon: at(Math.PI * 0.4 * n), // day: below/at the right horizon -> night: high on the right (72deg)
    n,
  };
}

// ---------- Globe (Two Skies). Screen-space, its own camera. Points are normalized [x, y] on props/globe.webp. ----------
export const GLOBE = { vancouver: [0.5168, 0.041], singapore: [0.6947, 0.5798], delhi: [0.5655, 0.48] } as const;
type GKey = [number, number, number, number]; // [t, focus x, focus y, zoom]; zoom 1 = whole globe
const GK: GKey[] = [
  [0, 0.5, 0.52, 0.85], // landing: soft globe low behind the names
  [3.0, 0.5, 0.5, 1.0],
  [4.2, 0.53, 0.2, 1.7], // her dove on Vancouver (top limb)
  [6.4, 0.66, 0.5, 1.7], // camera swings to his dove on Singapore
  [9.0, 0.57, 0.38, 1.25], // both arcs in view
  [11.6, 0.5655, 0.48, 2.6], // doves meet over Delhi
  [14.8, 0.5655, 0.48, 9.0], // zoom down into Delhi (globe blends out over B.zoomThrough)
];
/** Globe side length in px at zoom 1. */
export const globeSize = (W = innerWidth, H = innerHeight) => (W / H < 0.8 ? 1.25 * W : 0.86 * Math.min(W, H));
export function globeCam(t: number) {
  if (t <= GK[0][0]) return { fx: GK[0][1], fy: GK[0][2], z: GK[0][3] };
  if (t >= GK[GK.length - 1][0]) { const k = GK[GK.length - 1]; return { fx: k[1], fy: k[2], z: k[3] }; }
  let i = 0;
  while (t > GK[i + 1][0]) i++;
  const a = GK[i], b = GK[i + 1], u = smooth(clamp01((t - a[0]) / (b[0] - a[0])));
  // zoom interpolates geometrically so a push-in has constant perceived speed
  return { fx: a[1] + (b[1] - a[1]) * u, fy: a[2] + (b[2] - a[2]) * u, z: a[3] * Math.pow(b[3] / a[3], u) };
}
/** Screen px of normalized globe point n at time t. Globe transform: translate(W/2 - fx*G*z, H/2 - fy*G*z) scale(z), origin 0 0. */
export function globePoint(n: readonly [number, number], t: number, W = innerWidth, H = innerHeight): [number, number] {
  const c = globeCam(t), G = globeSize(W, H);
  return [W / 2 + (n[0] - c.fx) * G * c.z, H / 2 + (n[1] - c.fy) * G * c.z];
}
