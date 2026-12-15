# Rebuild plan: experience layer (orchestrator contract)

Kept as-is: `data.ts` (events, copy, calendar, timing), `src/components/copy.tsx` (Card + Countdown, moved verbatim from old main.tsx), `test.mjs`.
Brief: `brief/` (cloud.md, animation.md, characters.md, background.md). Story below overrides where it is more specific.

## Story (must match)
0. **Landing** — names, dates, two doves flying, large Play button, scroll cue. Play starts the film from here.
1. **Two Skies** — painted globe. Her dove leaves Vancouver, his leaves Singapore; camera pulls out to show both arcs, then pushes into Delhi. Intro lines (data.ts `config.intro`) appear during the flight.
2. **Delhi** — doves land on the railing in front of Birla Mandir; camera pans down to the couple on the bench; she leans, he turns; names write in (SVG mask / clip, real text).
3–6. **Haldi, Sangeet, Shaadi, Blessings/Countdown** — exactly as the table in `brief/animation.md`.

## Motion rules (all scenes)
- Every scene: camera movement (pan, zoom) + parallax across 4+ layers (sky 0.1x, far 0.25x, mid 0.5x, fg 1x).
- Characters: 4–6 painted key poses per action via `poses()` in `src/engine/pose.ts` (crossfade ≤150 ms, never a long fade between two pictures) PLUS whole-body motion on the parent: bob, sway, head/torso rotation (transformOrigin at neck/hips). With stand-ins that have fewer poses, repeat frames but keep the body motion.
- Doves flap (4 frames), glide (1), perch (1); land with spread wings; take off with fast flaps. Use `src/engine/dove.ts`.
- Transforms/opacity only. Scenes use `from()/fromTo()` so CSS default = readable still (reduced motion shows it, no pinning, no autoplay).
- Arrival 0–10 %, action/read 10–75 %, departure 75–100 % of each scene. Scene owns its own foreground-foliage sweep in/out.

## Architecture
- One GSAP master timeline (shell, `src/engine/film.ts`), scrubbed by one ScrollTrigger on pinned `<main>`, Lenis smooth scroll. Landing pre-roll of `LANDING` s, then scenes at `SCENE_START[i]`, durations = `config.seconds`.
- Each scene module (`src/scenes/*.tsx`) exports `View`, `build(ctx: SceneCtx)`, optional `holds` — see `src/engine/types.ts`. `TwoSkies.tsx` also exports `buildLanding`.
- Shell renders `<section className={"s"+i} aria-label=…><View/></section>` stacked absolutely, toggles visibility/inert at boundaries, renders `<Doves/>` (fixed overlay above scenes) and the controls.
- Doves: `#dove-a` (hers, Vancouver) and `#dove-b` (his, Singapore). Positions are viewport fractions. Scenes animate them only inside their own time range and must hand off: end a scene with both doves offscreen or at a known point the next scene starts from.
- Images: `Layer` and `Art` in `src/engine/art.tsx`. All paths under `public/assets/`, swappable by file name. Never depend on an image's intrinsic size (new art may differ); size with CSS.

## Asset names (public/assets/…, all .webp)
Full-bleed layers: `bg/{scene}/{layer}-desktop.webp` (2880×1620) and `bg/{scene}/{layer}-phone.webp` (1290×2800).
| scene | layers (back → front) |
|---|---|
| twoskies | sky, clouds |
| delhi | sky, far (Birla Mandir), mid (trees + lawn), fg (foliage frame, transparent centre) |
| haldi | sky, far, mid, fg |
| sangeet | sky, far, mid, fg |
| shaadi | sky, far (temple), mid, fg |
| blessings | sky (paper), far, mid, fg |

Props (transparent, any size, CSS-sized): `props/globe` (2400², painted globe, square), `props/vancouver`, `props/singapore`, `props/delhi-skyline`, `props/delhi-railing`, `props/delhi-bench`, `props/haldi-cage`, `props/haldi-garland`, `props/sangeet-lights`, `props/sangeet-glow`, `props/shaadi-diya`, `props/shaadi-flame`, `props/blessings-emblem`, `props/blessings-branch`, `props/foliage-left`, `props/foliage-right` (shared transition sweep).
Doves (512×512, same canvas + anchor): `doves/flap-0` … `doves/flap-3`, `doves/glide`, `doves/perch`.
Characters (transparent, ~1400 px tall per character, same canvas within an action):
| scene | files |
|---|---|
| delhi | `chars/delhi/pair-0…5` (seated pair: neutral → she leans → he turns → mutual smile) |
| haldi | `chars/haldi/pair-0…5` (reach → dab cheek → he laughs/leans back → retract), `chars/haldi/turmeric` |
| sangeet | `chars/sangeet/jatin-0…3` (arms raising), `chars/sangeet/arushi-0…5` (spin: front, ¾, profile, back, ¾, front) |
| shaadi | `chars/shaadi/arushi-0…5` (walk cycle), `chars/shaadi/jatin-0…3` (turn → hands fold) |
FX: `fx/marigold`, `fx/rose`, `fx/spark`, `fx/petal-white`.

## File ownership (do not edit files you don't own)
| agent | owns |
|---|---|
| Art | `public/assets/**`, `public/assets/manifest.json`, `docs/art-needed.md`, `tools/art/**` |
| Shell | `main.tsx`, `index.html`, `style.css`, `motion.ts` (delete when replaced), `src/engine/film.ts`, `src/components/Controls.tsx`, `src/components/Landing.tsx`, `src/shell.css`; may edit only the `click` helper in `test.mjs` to open the index first |
| Doves + Two Skies | `src/engine/dove.ts` (keep signatures), `src/components/Dove.tsx`, `src/scenes/TwoSkies.tsx`, `src/scenes/twoskies.css`, `src/components/dove.css` |
| Delhi | `src/scenes/Delhi.tsx`, `src/scenes/delhi.css` |
| Haldi | `src/scenes/Haldi.tsx`, `src/scenes/haldi.css` |
| Sangeet | `src/scenes/Sangeet.tsx`, `src/scenes/sangeet.css` |
| Shaadi + Blessings | `src/scenes/Shaadi.tsx`, `src/scenes/shaadi.css`, `src/scenes/Blessings.tsx`, `src/scenes/blessings.css` |
Shared, read-only for agents: `src/engine/types.ts`, `src/engine/pose.ts`, `src/engine/art.tsx`, `src/components/copy.tsx`, `data.ts`. Need a change there? Say so in your report.

Particles: each scene may use one small `<canvas>` of its own, ≤40 particles mobile / ≤70 desktop, drawn only while the scene is active, deterministic from timeline progress. No per-frame React state.

## Animation-opportunity findings (old build, for every agent)
1. Scenes switch by `visibility` with no camera: no pan, zoom or parallax anywhere; layers are static `<img>`s.
2. Character "actions" are hard visibility swaps or one CSS-var crossfade (Delhi lean, Haldi dab): reads as two pictures, not movement. No bob, sway or head rotation.
3. Doves: one body + one wing scaled by a sin var; paths are hand-tuned sin curves per scene, no tangent orientation, no landing/takeoff, often stuck in mid-air.
4. Two Skies has no globe and no pull-out / push-in; intro lines only fade.
5. Delhi has no descent to the railing and no pan down; names just appear.
6. Haldi: blurry (≈700 px plate stretched full-screen), no reach arc, no recoil, no petals rising from the right place.
7. Sangeet: lights are canvas dots, not staggered strings; spin frames flip with no skirt flare or body rise.
8. Shaadi: walk is a 2-frame toggle with no travel along the path; no petal path depth; diyas don't flicker.
9. Transitions: a single mirrored foliage image; no overlap of outgoing/incoming camera.
10. Controls: tiny text buttons; no landing screen; index always open.
