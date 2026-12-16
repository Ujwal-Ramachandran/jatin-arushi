// Boot loader: the dove in index.html (#boot) stays up while every image is fetched AND decoded, so nothing pops in later.
// Then the app mounts underneath and #boot fades out slowly (1.2 s), never a cut.
const keep: HTMLImageElement[] = []; // module-level refs so decoded bitmaps are not evicted

const FONTS = ['400 1em Marcellus', '400 1em "Pinyon Script"', '600 1em "Cormorant Garamond"', 'italic 600 1em "Cormorant Garamond"'];

export async function preloadAll(): Promise<void> {
  let paths: string[] = [];
  try {
    const list = (await (await fetch("./assets/manifest.json")).json()) as { path: string }[];
    const phone = matchMedia("(max-aspect-ratio: 4/5)").matches;
    const skip = phone ? /\/bg\/.*-desktop\.webp$/ : /\/bg\/.*-phone\.webp$/;
    paths = list.map((x) => "./" + x.path).filter((p) => !skip.test(p));
  } catch (e) {
    console.warn("manifest failed", e);
  }
  const jobs = paths.slice();
  const one = async (u: string) => {
    const img = new Image();
    img.src = u;
    try {
      await img.decode();
    } catch (e) {
      console.warn("image failed (counted as loaded):", u, e); // fail-safe: never block the film
    }
    keep.push(img);
  };
  const worker = async () => {
    for (let u = jobs.pop(); u; u = jobs.pop()) await one(u);
  };
  await Promise.all([
    ...Array.from({ length: 8 }, worker),
    Promise.all(FONTS.map((f) => document.fonts.load(f).catch(() => [])).concat(document.fonts.ready as never)),
  ]);
}

/** After the app is mounted: decode every <img> in the DOM, wait for two paints, then fade #boot out. Resolves when it is gone. */
export async function revealApp(): Promise<void> {
  await Promise.all(Array.from(document.images).map((i) => i.decode().catch(() => {})));
  await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
  const boot = document.getElementById("boot");
  if (boot) {
    await boot.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1200, easing: "ease-in-out", fill: "forwards" }).finished;
    boot.remove();
  }
}
