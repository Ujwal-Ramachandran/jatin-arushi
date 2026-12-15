# Animation direction and implementation

## Global choreography
Scroll is the master clock. Pin each scene while its action plays, scrub reversible timelines with ScrollTrigger, and use Lenis as the sole smooth-scroll driver. Suggested 1x film duration 78 seconds including reading holds: 10/13/15/15/16/9 seconds across scenes. Normal manual scroll is not time-locked. Suggested pin distances 150/180/180/180/200/100 viewport heights, tune after device tests. Reserve first 10% for arrival, middle 65% for action/read, final 25% for departure. Overlap foreground foliage sweeps across scene boundaries; hide cut when foliage covers viewport. Avoid hard cuts and identical zooms. Far sky moves 0.1x, distant architecture 0.25x, middle ground 0.5x, foreground 1x relative to camera travel; tune to avoid gaps. Use transform/opacity, not layout properties.

## Scene timeline (normalized local progress, proposed)
| Scene | 0–25% | 25–55% | 55–80% | 80–100% |
|---|---|---|---|---|
| Two skies | Vancouver and Singapore revealed; doves launch | Two arcs converge across sky, intro lines appear sequentially | Delhi silhouette grows, birds glide together | foliage sweep into temple garden |
| Delhi | Birla Mandir reveal; birds descend to railing | camera pans down; couple on bench, she leans and he turns | names write in via SVG mask; invitation fades up | birds take off, garden foliage wipes |
| Haldi | yellow garden, birds perch on hanging birdcage | Arushi reaches, dabs cheek; Jatin laughs and leans back | arm retracts, card readable, petals and gold sparks rise | birds lift off, foliage passes into dusk |
| Sangeet | same garden darkens, lights illuminate sequentially | Jatin raises arms; Arushi spins, skirt flares | settle into dance sway, card readable, gold/silver sparks | birds leave fairy lights, foliage wipes into daylight |
| Shaadi | temple roof, diyas, doves land | Arushi walks up petal path, Jatin turns | Jatin folds hands; card readable, rose petals continue | birds depart together, foliage clears to ivory |
| Countdown | botanical emblem and two birds settle | timer and blessings fade in | family sign-off, gentle idle | hold final frame, stop autoplay |

## Birds — two persistent white doves
Create reusable transparent sprite/rig: body, head, near/far wings, tail, feet, shadow; front/side/three-quarter flight and perched poses. Ivory white feathers, soft grey shading, no cartoon outlines inconsistent with garden. Maintain exactly two story doves (navigation marker is UI). Use distinct offsets and slightly different wing phases; do not clone perfectly synchronized paths. GSAP motion path or cubic Bezier with tangent orientation; banking ±12 degrees, wing hinge at shoulder, 3–5 flaps/sec during takeoff, slower glide, spread wings on landing, feet extend then fold wings. Perched idle head tilt and breathing. Scene exit/entry coordinates should match in direction and scale behind foliage. Reduced motion: static perched pair in each scene.

## Character animation
Use independently painted parts and pose swaps as described in characters.md. Delhi head tilt 4–8 degrees, turn via painted head views, shoulder follows. Haldi reach via shoulder/elbow/wrist pivots; contact cheek at action midpoint, turmeric mark fades in at contact, groom recoils slightly and laughs. Sangeet raised arms with elbow bends, spin via 6–8 painted orientation frames (not flat 2D rotation), skirt flares outward then settles with delayed hem and dupatta. Shaadi alternate walking legs with foot contact and body rise/fall; bride travels along perspective path, groom turns and hands meet at chest. Idle breathing 2–4 sec, subtle sway and occasional blink where eyes are open; approved smiling closed-eye expression remains available. Avoid rubbery limbs, facial morphs and floating feet. Animate hair, veil and fabric with delayed follow-through. Use easing power2.inOut for actions, sine.inOut for ambient, gentle overshoot only where appropriate.

## Environment motion inventory
- Foreground foliage curtain: separate left/right transparent clusters, sweep past camera with stagger and slight rotation; never obscure card during reading hold.
- Leaves: pivot at stem, ±2–5 degrees; hanging garlands pivot at top, ±2–4 degrees, offset phases. Background trees mostly still.
- Clouds/sky: very slow horizontal drift in opening; no distracting weather effects.
- Haldi: upward marigold petals, gold sparkles, mild fabric sway.
- Sangeet: lights turn on in staggered groups, then warm glow; gold and silver twinkles, subtle lantern sway; avoid strobe.
- Shaadi: falling rose petals throughout active scene, diya flame flicker with gentle opacity/scale, veil and flower strings sway.
- Countdown: subtle dove breathing and botanical sway; no constant distracting particles.
- Loading: small fluttering dove, dismiss on first scene readiness or bounded timeout; never block content indefinitely.
- Text: names reveal along script stroke using SVG mask or clip reveal with accessible real text; cards opacity 0→1 and translateY 12–20px, settle before reading hold. Never rasterize event information.

## Runtime rules
Use one GSAP ticker integration (Lenis raf), clean up contexts and triggers on unmount, refresh after fonts/assets settle. Use one pooled canvas for particles with seeded randomness and capped DPR (suggest 1.5–2), about 20–40 particles mobile and 40–70 desktop, only active scene; stop offscreen and hidden tab. Scrub particle positions deterministically or separate ambient time from scroll action; no hundreds of DOM nodes. Avoid per-frame React state, layout reads and heavy filters. Autoplay advances through the same scroll timeline with event-card holds of ~3–4 sec; speed changes scale progression and holds. Cancel on user interaction, pause on hidden tab, stop at end. Reduced motion provides ordinary scroll, no pinning or autoplay, static art and instant navigation. Test reverse scroll, resize, orientation changes and interruption.
