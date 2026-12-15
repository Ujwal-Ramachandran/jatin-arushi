# Background art, locations and asset inventory

## Visual authority
Use references/background-moodboard.png for scenery only and references/reel-frame-board.jpeg for botanical composition. Ignore faces and printed event information in both. Ivory paper, rich sage/olive greens, delicate pink blossoms, antique gold, realistic botanical detailing in a hand-painted Indian miniature-inspired garden. Airy negative space for live HTML typography. More detailed environment than soft doll-like characters, but consistent painted medium. Avoid generic palace templates, photographic backgrounds, excessive gold, and busy text areas.

## Research before drawing
Verify Vancouver waterfront/mountains and Marina Bay Sands' three towers and rooftop SkyPark; Delhi Birla Mandir (Laxminarayan Temple) red/cream towers and actual silhouette; Hotel Samrat venue references where available; Guruvayur Temple's actual Kerala-style rooflines, entrance and traditional lamps. Use reliable official or architectural photographs, record URLs and visual observations in docs/location-references.md. Do not claim that the stylized garden is the actual venue layout unless verified. Guruvayur is symbolic; wedding venue is The Ashok in Delhi. No architectural research has been completed in this handoff.

## Generation prompt base
“Premium Indian wedding invitation painted environment, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate blossoms, layered atmospheric perspective, airy composition with generous clear space for live typography. Match supplied scenery references only. No people, no faces, no birds, no letters or numbers. Create a coherent landscape with separable sky, distant architecture, middle-ground trees, ground, props and foreground foliage. Preserve location-specific architecture from verified references.”

## Scene suffixes and layers
| Scene | Composition and assets |
|---|---|
| Two skies | Vancouver waterfront, evergreen trees and coastal mountains; Singapore tropical greenery and recognizable Marina Bay Sands; continuous sky, soft clouds, distant Delhi transition silhouette. Separate city plates and sky. Two birds added independently. |
| Delhi | Accurate Birla Mandir silhouette in red/cream, garden lawn, ornamental railing for doves, bench for couple, flowering trees, foreground botanical frame. Reserve camera pan room above and below. |
| Haldi | Sunny yellow garden, marigold garlands, yellow drapes, brass bowls, turmeric, cushions, hanging birdcage, flowers. Preserve garden geometry for Sangeet. |
| Sangeet | Same garden transformed at dusk/night, indigo sky, warm fairy lights, lanterns, dance floor, teal/lilac accents. Separate bulbs/glows and light strings; birds perch on strings. |
| Shaadi | Faithful Guruvayur Temple exterior in daylight, sloped tiled roofs and timber detailing based on research, brass diyas, white flowers, red petal path, ceremonial greenery. Separate roof perch, flames and petals. |
| Countdown | Minimal ivory paper, elegant palm/botanical emblem, two dove perches, restrained pink blossoms, open center for countdown and blessings. |

## Layer and export contract
For each scene export sky/paper, far landscape, architecture, mid foliage, ground, props, character contact shadows, foreground foliage L/R and top, plus movable leaves/garlands and scene-specific effects. Paint behind occlusions to allow camera movement. No baked characters, birds, text, particles or lights that must animate. Separate shadows and light overlays. Suggested paths public/assets/backgrounds/{scene}/{layer}.webp; public/assets/birds/{pose}-{part}.webp; public/assets/effects/{petal,marigold,spark,flame,bulb}.webp. Use transparent alpha where required, compressed WebP for runtime, source layered files retained. Suggested portrait master 1080x1920 or larger, desktop side extensions as separate art, 10–20% overscan for parallax; use responsive sizes and reserve aspect ratios. Keep focal content safe at 360/390/430px, desktop centered story with extended garden margins. Manifest records dimensions, depth, anchor, z-order and preload priority. Use shared garden base for Haldi/Sangeet with separate lighting and props to ensure continuity.

## Acceptance
No mismatched generic architecture, no faces from mood board, no text baked into images, no repeated flattened card as entire scene. Check day/night/day lighting, consistent perspective and ground contact, enough negative space for event cards, and foreground coverage during transitions. The reference images are supplied; final layered backgrounds, bird sprites and effect art still need production.
