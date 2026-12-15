import "./art.css";
// Every image is addressed by path under public/assets; swap art by replacing the file with the same name.
export const src = (path: string) => "./assets/" + path + ".webp";

/** Full-bleed background layer: bg/{scene}/{name}-phone.webp on portrait screens, -desktop.webp otherwise. Covers with 12% overscan for camera moves. */
export function Layer({ scene, name, className = "" }: { scene: string; name: string; className?: string }) {
  return (
    <picture className={"layer " + name + " " + className}>
      <source media="(max-aspect-ratio: 4/5)" srcSet={src(`bg/${scene}/${name}-phone`)} />
      <img src={src(`bg/${scene}/${name}-desktop`)} alt="" draggable={false} decoding="async" />
    </picture>
  );
}

/** Any other image (props, characters, doves, fx). Sizing is up to CSS; never rely on intrinsic size. */
export function Art({ path, className = "" }: { path: string; className?: string }) {
  return <img className={"art " + className} src={src(path)} alt="" draggable={false} decoding="async" />;
}
