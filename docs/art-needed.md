# Art needed (reduced list, priority order)

Everything in `public/assets/` currently works as a **stand-in** (`standin: true` in `public/assets/manifest.json`), so the film already runs. This is the minimum new art that replaces the weakest stand-ins, most visible first. Rules from the brief: **no joint rigs**, **4 to 6 painted key poses per action** (the page crossfades them at 150 ms max and adds bob / sway / rotation itself), doves **4 flap + 1 glide + 1 perch**, backgrounds **2880 px wide for desktop (2880x1620)** and **1290x2800 for phone**.

Generic rules for every image: no baked text, no baked shadows on transparent assets, same camera and light across a set, generate at the exact size (or exactly 2x and downscale; never upscale). For a transparent PNG/WebP, ask the generator for a transparent background or a flat pure-white one and cut it out. A frame set is ONE action: generate all frames in the same session from the same reference, same canvas, same scale, same feet/seat baseline, same lighting. Compare every face against approved-characters.png before accepting.

**Which stand-ins are worst right now** (upscale factors in the manifest): all `bg/*/far|mid-desktop` are a 622x404 painting enlarged 4.6x (soft), phone far/mid 3.4x; characters 2.3x to 3.3x; the Haldi pair is only 2 poses; Sangeet Jatin 2 poses; Shaadi walk 3 poses; the globe is procedural; Delhi "he turns" does not exist.



## 1. Doves (highest priority: visible from the landing screen)

All six on the SAME 512x512 transparent canvas, dove facing right, body centre at (256,256), same body size in every frame (body about 330 px long), wings stay inside the canvas. Painted ivory dove with gold collar and tiny pink/green blossom sprig on the wing, exactly like `art/bird.png`.

#### `doves/flap-0`
- Size: **512x512** px; transparency: **yes**
- Consistency: same canvas, body anchor and size as the other five doves; consistent light from upper left

**Attach `brief/references/approved-characters.png` for the painting style only (no people in this image); for the dove also attach the current `art/bird.png` as the shape reference.**

```
Single painted white dove for a wedding invitation, side view facing right, wings raised high, tips up and slightly back (top of the stroke), near wing in front, far wing slightly behind and bluer. Ivory feathers with soft blue-grey shading, antique-gold beaded collar, small pink blossom and green leaf sprig on the wing, coral beak and feet, delicate pencil contours, watercolor, subtle paper grain. Isolated on a transparent (or flat pure white) background, centred in a 512x512 square, body centre at the exact middle, no shadow, no text.
```

#### `doves/flap-1`
- Size: **512x512** px; transparency: **yes**
- Consistency: same canvas, body anchor and size as the other five doves; consistent light from upper left

**Attach `brief/references/approved-characters.png` for the painting style only (no people in this image); for the dove also attach the current `art/bird.png` as the shape reference.**

```
Single painted white dove for a wedding invitation, side view facing right, wings half raised, mid upstroke. Ivory feathers with soft blue-grey shading, antique-gold beaded collar, small pink blossom and green leaf sprig on the wing, coral beak and feet, delicate pencil contours, watercolor, subtle paper grain. Isolated on a transparent (or flat pure white) background, centred in a 512x512 square, body centre at the exact middle, no shadow, no text.
```

#### `doves/flap-2`
- Size: **512x512** px; transparency: **yes**
- Consistency: same canvas, body anchor and size as the other five doves; consistent light from upper left

**Attach `brief/references/approved-characters.png` for the painting style only (no people in this image); for the dove also attach the current `art/bird.png` as the shape reference.**

```
Single painted white dove for a wedding invitation, side view facing right, wings half lowered, mid downstroke, tips pointing back. Ivory feathers with soft blue-grey shading, antique-gold beaded collar, small pink blossom and green leaf sprig on the wing, coral beak and feet, delicate pencil contours, watercolor, subtle paper grain. Isolated on a transparent (or flat pure white) background, centred in a 512x512 square, body centre at the exact middle, no shadow, no text.
```

#### `doves/flap-3`
- Size: **512x512** px; transparency: **yes**
- Consistency: same canvas, body anchor and size as the other five doves; consistent light from upper left

**Attach `brief/references/approved-characters.png` for the painting style only (no people in this image); for the dove also attach the current `art/bird.png` as the shape reference.**

```
Single painted white dove for a wedding invitation, side view facing right, wings swept down and back below the body line (bottom of the stroke). Ivory feathers with soft blue-grey shading, antique-gold beaded collar, small pink blossom and green leaf sprig on the wing, coral beak and feet, delicate pencil contours, watercolor, subtle paper grain. Isolated on a transparent (or flat pure white) background, centred in a 512x512 square, body centre at the exact middle, no shadow, no text.
```

#### `doves/glide`
- Size: **512x512** px; transparency: **yes**
- Consistency: same canvas, body anchor and size as the other five doves; consistent light from upper left

**Attach `brief/references/approved-characters.png` for the painting style only (no people in this image); for the dove also attach the current `art/bird.png` as the shape reference.**

```
Single painted white dove for a wedding invitation, side view facing right, wings spread wide and level, gently swept back, body streamlined, tail fanned. Ivory feathers with soft blue-grey shading, antique-gold beaded collar, small pink blossom and green leaf sprig on the wing, coral beak and feet, delicate pencil contours, watercolor, subtle paper grain. Isolated on a transparent (or flat pure white) background, centred in a 512x512 square, body centre at the exact middle, no shadow, no text.
```

#### `doves/perch`
- Size: **512x512** px; transparency: **yes**
- Consistency: same canvas, body anchor and size as the other five doves; consistent light from upper left

**Attach `brief/references/approved-characters.png` for the painting style only (no people in this image); for the dove also attach the current `art/bird.png` as the shape reference.**

```
Single painted white dove for a wedding invitation, side view facing right, perched, standing on pink feet, folded wings, body upright about 20 degrees, head turned to the right, feet near y=430. Ivory feathers with soft blue-grey shading, antique-gold beaded collar, small pink blossom and green leaf sprig on the wing, coral beak and feet, delicate pencil contours, watercolor, subtle paper grain. Isolated on a transparent (or flat pure white) background, centred in a 512x512 square, body centre at the exact middle, no shadow, no text.
```


## 2. Globe and Two Skies

#### `props/globe`
- Size: **5600x5600** px (the phone camera zooms the globe to ~135vw and further; 2400 px measured 2.4x upscaled on a 390 px DPR-3 phone); transparency: **yes (transparent outside the circle)**
- Consistency: orthographic-style sphere, Eurasia and Indian Ocean in the middle; Delhi near centre, Singapore lower right, Vancouver on the upper-left limb. Keep markers OUT of the art (the page draws them); then tell me their normalised positions so I can update `tools/art/globe-points.json`.

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
A hand-painted antique-style watercolor globe, orthographic view centred on 60 degrees east and 25 degrees north, so India, the Arabian Sea, East Africa and South-East Asia face the viewer and western Canada peeks over the upper-left limb. Ivory and sage palette: soft turquoise-grey ocean washes, ivory and olive land masses with gentle botanical texture, faint antique-gold graticule lines, soft shading toward the limb, thin gold rim, warm paper grain. Perfectly round, centred, 2400x2400, transparent outside the circle. No city markers, no text, no labels, no clouds, no stand or frame.
```

#### `bg/twoskies/sky-desktop`
- Size: **2880x1620** px; transparency: **no**
- Consistency: continuous vertical gradient, deep blue-grey at top to warm ivory at the horizon; no objects; leave the centre calm

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Painted wedding-invitation sky, 2880x1620 px, vertical wash from soft cornflower blue at the top to warm ivory-peach near the bottom, watercolor bleed and paper grain, almost no detail, no clouds, no sun, no birds, no text.
```

#### `bg/twoskies/clouds-desktop`
- Size: **2880x1620** px; transparency: **yes**
- Consistency: clouds only, spread over the whole frame with plenty of clear gaps; same painted-cloud style as art/bird.png cloud (ivory with soft blue-grey shading and thin gold swirl outlines)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Layer of 8 to 10 separate painted cumulus clouds with delicate gold swirl outlines, ivory with soft blue-grey shading, various sizes, spread across a 2880x1620 frame with large clear gaps between them, isolated on a transparent (or flat pure white) background, watercolor, paper grain, no sky colour, no text.
```

#### `bg/twoskies/sky-phone`
- Size: **1290x2800** px; transparency: **no**
- Consistency: continuous vertical gradient, deep blue-grey at top to warm ivory at the horizon; no objects; leave the centre calm

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Painted wedding-invitation sky, 1290x2800 px, vertical wash from soft cornflower blue at the top to warm ivory-peach near the bottom, watercolor bleed and paper grain, almost no detail, no clouds, no sun, no birds, no text.
```

#### `bg/twoskies/clouds-phone`
- Size: **1290x2800** px; transparency: **yes**
- Consistency: clouds only, spread over the whole frame with plenty of clear gaps; same painted-cloud style as art/bird.png cloud (ivory with soft blue-grey shading and thin gold swirl outlines)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Layer of 8 to 10 separate painted cumulus clouds with delicate gold swirl outlines, ivory with soft blue-grey shading, various sizes, spread across a 1290x2800 frame with large clear gaps between them, isolated on a transparent (or flat pure white) background, watercolor, paper grain, no sky colour, no text.
```


## 3a. Delhi: backgrounds

Layer plan for this scene: sky: pale peach to ivory, empty. far: the temple and distant trees only, sky area transparent. mid: lawn, flowering trees, bench-height terrace and railing, top edge transparent. fg: a foliage frame of bougainvillea, jasmine and rose bush on the left, right and top edges, centre transparent (the dove-and-couple area must stay clear).

#### `bg/delhi/sky-desktop`
- Size: **2880x1620** px; transparency: **no**
- Consistency: opaque, almost empty; the four desktop layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: Birla Mandir (Laxminarayan Temple), cream-and-red stepped shikhara towers, daylight, lawn, flowering trees, ornamental pale-green railing across the middle ground. This image is ONLY the 'sky' layer: pale peach to ivory, empty. 2880x1620 px, landscape. Fully opaque. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/delhi/far-desktop`
- Size: **2880x1620** px; transparency: **yes (sky transparent)**
- Consistency: painted behind occlusions with 10 to 20% extra overscan on all sides; the four desktop layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: Birla Mandir (Laxminarayan Temple), cream-and-red stepped shikhara towers, daylight, lawn, flowering trees, ornamental pale-green railing across the middle ground. This image is ONLY the 'far' layer: the temple and distant trees only, sky area transparent. 2880x1620 px, landscape. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/delhi/mid-desktop`
- Size: **2880x1620** px; transparency: **yes (top and edges transparent)**
- Consistency: ground plane contact shadows are separate, do not bake characters; the four desktop layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: Birla Mandir (Laxminarayan Temple), cream-and-red stepped shikhara towers, daylight, lawn, flowering trees, ornamental pale-green railing across the middle ground. This image is ONLY the 'mid' layer: lawn, flowering trees, bench-height terrace and railing, top edge transparent. 2880x1620 px, landscape. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/delhi/fg-desktop`
- Size: **2880x1620** px; transparency: **yes (centre transparent)**
- Consistency: foliage must stay out of the centre 55% of the frame; the four desktop layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: Birla Mandir (Laxminarayan Temple), cream-and-red stepped shikhara towers, daylight, lawn, flowering trees, ornamental pale-green railing across the middle ground. This image is ONLY the 'fg' layer: a foliage frame of bougainvillea, jasmine and rose bush on the left, right and top edges, centre transparent (the dove-and-couple area must stay clear). 2880x1620 px, landscape. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/delhi/sky-phone`
- Size: **1290x2800** px; transparency: **no**
- Consistency: opaque, almost empty; the four phone layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: Birla Mandir (Laxminarayan Temple), cream-and-red stepped shikhara towers, daylight, lawn, flowering trees, ornamental pale-green railing across the middle ground. This image is ONLY the 'sky' layer: pale peach to ivory, empty. 1290x2800 px, tall portrait; keep the focal subject in the central 70% width and bottom 60% height, leave the top 30% calm for live typography. Fully opaque. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/delhi/far-phone`
- Size: **1290x2800** px; transparency: **yes (sky transparent)**
- Consistency: painted behind occlusions with 10 to 20% extra overscan on all sides; the four phone layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: Birla Mandir (Laxminarayan Temple), cream-and-red stepped shikhara towers, daylight, lawn, flowering trees, ornamental pale-green railing across the middle ground. This image is ONLY the 'far' layer: the temple and distant trees only, sky area transparent. 1290x2800 px, tall portrait; keep the focal subject in the central 70% width and bottom 60% height, leave the top 30% calm for live typography. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/delhi/mid-phone`
- Size: **1290x2800** px; transparency: **yes (top and edges transparent)**
- Consistency: ground plane contact shadows are separate, do not bake characters; the four phone layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: Birla Mandir (Laxminarayan Temple), cream-and-red stepped shikhara towers, daylight, lawn, flowering trees, ornamental pale-green railing across the middle ground. This image is ONLY the 'mid' layer: lawn, flowering trees, bench-height terrace and railing, top edge transparent. 1290x2800 px, tall portrait; keep the focal subject in the central 70% width and bottom 60% height, leave the top 30% calm for live typography. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/delhi/fg-phone`
- Size: **1290x2800** px; transparency: **yes (centre transparent)**
- Consistency: foliage must stay out of the centre 55% of the frame; the four phone layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: Birla Mandir (Laxminarayan Temple), cream-and-red stepped shikhara towers, daylight, lawn, flowering trees, ornamental pale-green railing across the middle ground. This image is ONLY the 'fg' layer: a foliage frame of bougainvillea, jasmine and rose bush on the left, right and top edges, centre transparent (the dove-and-couple area must stay clear). 1290x2800 px, tall portrait; keep the focal subject in the central 70% width and bottom 60% height, leave the top 30% calm for live typography. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```


## 4a. Haldi: backgrounds

Layer plan for this scene: sky: warm pale yellow. far: cypress trees and distant garden, transparent sky. mid: pillars, drapes, garlands, balustrade, cushions, patterned floor. fg: marigold and jasmine foliage edges, centre transparent.

#### `bg/haldi/sky-desktop`
- Size: **2880x1620** px; transparency: **no**
- Consistency: opaque, almost empty; the four desktop layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: sunny yellow garden pavilion: marigold garlands, yellow drapes on carved pillars, brass bowls of turmeric, embroidered cushions, hanging brass birdcage, cypress trees, same garden geometry the Sangeet scene reuses. This image is ONLY the 'sky' layer: warm pale yellow. 2880x1620 px, landscape. Fully opaque. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/haldi/far-desktop`
- Size: **2880x1620** px; transparency: **yes (sky transparent)**
- Consistency: painted behind occlusions with 10 to 20% extra overscan on all sides; the four desktop layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: sunny yellow garden pavilion: marigold garlands, yellow drapes on carved pillars, brass bowls of turmeric, embroidered cushions, hanging brass birdcage, cypress trees, same garden geometry the Sangeet scene reuses. This image is ONLY the 'far' layer: cypress trees and distant garden, transparent sky. 2880x1620 px, landscape. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/haldi/mid-desktop`
- Size: **2880x1620** px; transparency: **yes (top and edges transparent)**
- Consistency: ground plane contact shadows are separate, do not bake characters; the four desktop layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: sunny yellow garden pavilion: marigold garlands, yellow drapes on carved pillars, brass bowls of turmeric, embroidered cushions, hanging brass birdcage, cypress trees, same garden geometry the Sangeet scene reuses. This image is ONLY the 'mid' layer: pillars, drapes, garlands, balustrade, cushions, patterned floor. 2880x1620 px, landscape. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/haldi/fg-desktop`
- Size: **2880x1620** px; transparency: **yes (centre transparent)**
- Consistency: foliage must stay out of the centre 55% of the frame; the four desktop layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: sunny yellow garden pavilion: marigold garlands, yellow drapes on carved pillars, brass bowls of turmeric, embroidered cushions, hanging brass birdcage, cypress trees, same garden geometry the Sangeet scene reuses. This image is ONLY the 'fg' layer: marigold and jasmine foliage edges, centre transparent. 2880x1620 px, landscape. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/haldi/sky-phone`
- Size: **1290x2800** px; transparency: **no**
- Consistency: opaque, almost empty; the four phone layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: sunny yellow garden pavilion: marigold garlands, yellow drapes on carved pillars, brass bowls of turmeric, embroidered cushions, hanging brass birdcage, cypress trees, same garden geometry the Sangeet scene reuses. This image is ONLY the 'sky' layer: warm pale yellow. 1290x2800 px, tall portrait; keep the focal subject in the central 70% width and bottom 60% height, leave the top 30% calm for live typography. Fully opaque. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/haldi/far-phone`
- Size: **1290x2800** px; transparency: **yes (sky transparent)**
- Consistency: painted behind occlusions with 10 to 20% extra overscan on all sides; the four phone layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: sunny yellow garden pavilion: marigold garlands, yellow drapes on carved pillars, brass bowls of turmeric, embroidered cushions, hanging brass birdcage, cypress trees, same garden geometry the Sangeet scene reuses. This image is ONLY the 'far' layer: cypress trees and distant garden, transparent sky. 1290x2800 px, tall portrait; keep the focal subject in the central 70% width and bottom 60% height, leave the top 30% calm for live typography. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/haldi/mid-phone`
- Size: **1290x2800** px; transparency: **yes (top and edges transparent)**
- Consistency: ground plane contact shadows are separate, do not bake characters; the four phone layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: sunny yellow garden pavilion: marigold garlands, yellow drapes on carved pillars, brass bowls of turmeric, embroidered cushions, hanging brass birdcage, cypress trees, same garden geometry the Sangeet scene reuses. This image is ONLY the 'mid' layer: pillars, drapes, garlands, balustrade, cushions, patterned floor. 1290x2800 px, tall portrait; keep the focal subject in the central 70% width and bottom 60% height, leave the top 30% calm for live typography. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/haldi/fg-phone`
- Size: **1290x2800** px; transparency: **yes (centre transparent)**
- Consistency: foliage must stay out of the centre 55% of the frame; the four phone layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: sunny yellow garden pavilion: marigold garlands, yellow drapes on carved pillars, brass bowls of turmeric, embroidered cushions, hanging brass birdcage, cypress trees, same garden geometry the Sangeet scene reuses. This image is ONLY the 'fg' layer: marigold and jasmine foliage edges, centre transparent. 1290x2800 px, tall portrait; keep the focal subject in the central 70% width and bottom 60% height, leave the top 30% calm for live typography. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```


## 5a. Sangeet: backgrounds

Layer plan for this scene: sky: indigo to plum with a few faint stars. far: dark silhouetted cypress and trees. mid: pillars, drapes, balustrade, floor lit warmly (leave bulbs unlit and un-glowing, the page animates them). fg: dark leafy foliage edges, centre transparent.

#### `bg/sangeet/sky-desktop`
- Size: **2880x1620** px; transparency: **no**
- Consistency: opaque, almost empty; the four desktop layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: the SAME garden as the Haldi plate, transformed to dusk: indigo-to-plum sky, warm fairy lights strung between the pillars, lanterns, teal and lilac accents, glowing lit floor; keep identical geometry to the Haldi plate so the camera continues. This image is ONLY the 'sky' layer: indigo to plum with a few faint stars. 2880x1620 px, landscape. Fully opaque. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/sangeet/far-desktop`
- Size: **2880x1620** px; transparency: **yes (sky transparent)**
- Consistency: painted behind occlusions with 10 to 20% extra overscan on all sides; the four desktop layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: the SAME garden as the Haldi plate, transformed to dusk: indigo-to-plum sky, warm fairy lights strung between the pillars, lanterns, teal and lilac accents, glowing lit floor; keep identical geometry to the Haldi plate so the camera continues. This image is ONLY the 'far' layer: dark silhouetted cypress and trees. 2880x1620 px, landscape. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/sangeet/mid-desktop`
- Size: **2880x1620** px; transparency: **yes (top and edges transparent)**
- Consistency: ground plane contact shadows are separate, do not bake characters; the four desktop layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: the SAME garden as the Haldi plate, transformed to dusk: indigo-to-plum sky, warm fairy lights strung between the pillars, lanterns, teal and lilac accents, glowing lit floor; keep identical geometry to the Haldi plate so the camera continues. This image is ONLY the 'mid' layer: pillars, drapes, balustrade, floor lit warmly (leave bulbs unlit and un-glowing, the page animates them). 2880x1620 px, landscape. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/sangeet/fg-desktop`
- Size: **2880x1620** px; transparency: **yes (centre transparent)**
- Consistency: foliage must stay out of the centre 55% of the frame; the four desktop layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: the SAME garden as the Haldi plate, transformed to dusk: indigo-to-plum sky, warm fairy lights strung between the pillars, lanterns, teal and lilac accents, glowing lit floor; keep identical geometry to the Haldi plate so the camera continues. This image is ONLY the 'fg' layer: dark leafy foliage edges, centre transparent. 2880x1620 px, landscape. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/sangeet/sky-phone`
- Size: **1290x2800** px; transparency: **no**
- Consistency: opaque, almost empty; the four phone layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: the SAME garden as the Haldi plate, transformed to dusk: indigo-to-plum sky, warm fairy lights strung between the pillars, lanterns, teal and lilac accents, glowing lit floor; keep identical geometry to the Haldi plate so the camera continues. This image is ONLY the 'sky' layer: indigo to plum with a few faint stars. 1290x2800 px, tall portrait; keep the focal subject in the central 70% width and bottom 60% height, leave the top 30% calm for live typography. Fully opaque. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/sangeet/far-phone`
- Size: **1290x2800** px; transparency: **yes (sky transparent)**
- Consistency: painted behind occlusions with 10 to 20% extra overscan on all sides; the four phone layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: the SAME garden as the Haldi plate, transformed to dusk: indigo-to-plum sky, warm fairy lights strung between the pillars, lanterns, teal and lilac accents, glowing lit floor; keep identical geometry to the Haldi plate so the camera continues. This image is ONLY the 'far' layer: dark silhouetted cypress and trees. 1290x2800 px, tall portrait; keep the focal subject in the central 70% width and bottom 60% height, leave the top 30% calm for live typography. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/sangeet/mid-phone`
- Size: **1290x2800** px; transparency: **yes (top and edges transparent)**
- Consistency: ground plane contact shadows are separate, do not bake characters; the four phone layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: the SAME garden as the Haldi plate, transformed to dusk: indigo-to-plum sky, warm fairy lights strung between the pillars, lanterns, teal and lilac accents, glowing lit floor; keep identical geometry to the Haldi plate so the camera continues. This image is ONLY the 'mid' layer: pillars, drapes, balustrade, floor lit warmly (leave bulbs unlit and un-glowing, the page animates them). 1290x2800 px, tall portrait; keep the focal subject in the central 70% width and bottom 60% height, leave the top 30% calm for live typography. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/sangeet/fg-phone`
- Size: **1290x2800** px; transparency: **yes (centre transparent)**
- Consistency: foliage must stay out of the centre 55% of the frame; the four phone layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: the SAME garden as the Haldi plate, transformed to dusk: indigo-to-plum sky, warm fairy lights strung between the pillars, lanterns, teal and lilac accents, glowing lit floor; keep identical geometry to the Haldi plate so the camera continues. This image is ONLY the 'fg' layer: dark leafy foliage edges, centre transparent. 1290x2800 px, tall portrait; keep the focal subject in the central 70% width and bottom 60% height, leave the top 30% calm for live typography. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```


## 6a. Shaadi: backgrounds

Layer plan for this scene: sky: ivory. far: temple roofs and gopura, transparent sky. mid: entrance, brass lamps, banana plants, path. fg: banana leaves, white flowers and greenery on the edges, centre transparent.

#### `bg/shaadi/sky-desktop`
- Size: **2880x1620** px; transparency: **no**
- Consistency: opaque, almost empty; the four desktop layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: Guruvayur-style Kerala temple exterior in daylight: sloped terracotta-tiled roofs, white carved entrance with painted gold-and-teal lintel, timber colonnade, tall brass lamps (no flames), banana plants, white flowers, red petal path leading in. This image is ONLY the 'sky' layer: ivory. 2880x1620 px, landscape. Fully opaque. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/shaadi/far-desktop`
- Size: **2880x1620** px; transparency: **yes (sky transparent)**
- Consistency: painted behind occlusions with 10 to 20% extra overscan on all sides; the four desktop layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: Guruvayur-style Kerala temple exterior in daylight: sloped terracotta-tiled roofs, white carved entrance with painted gold-and-teal lintel, timber colonnade, tall brass lamps (no flames), banana plants, white flowers, red petal path leading in. This image is ONLY the 'far' layer: temple roofs and gopura, transparent sky. 2880x1620 px, landscape. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/shaadi/mid-desktop`
- Size: **2880x1620** px; transparency: **yes (top and edges transparent)**
- Consistency: ground plane contact shadows are separate, do not bake characters; the four desktop layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: Guruvayur-style Kerala temple exterior in daylight: sloped terracotta-tiled roofs, white carved entrance with painted gold-and-teal lintel, timber colonnade, tall brass lamps (no flames), banana plants, white flowers, red petal path leading in. This image is ONLY the 'mid' layer: entrance, brass lamps, banana plants, path. 2880x1620 px, landscape. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/shaadi/fg-desktop`
- Size: **2880x1620** px; transparency: **yes (centre transparent)**
- Consistency: foliage must stay out of the centre 55% of the frame; the four desktop layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: Guruvayur-style Kerala temple exterior in daylight: sloped terracotta-tiled roofs, white carved entrance with painted gold-and-teal lintel, timber colonnade, tall brass lamps (no flames), banana plants, white flowers, red petal path leading in. This image is ONLY the 'fg' layer: banana leaves, white flowers and greenery on the edges, centre transparent. 2880x1620 px, landscape. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/shaadi/sky-phone`
- Size: **1290x2800** px; transparency: **no**
- Consistency: opaque, almost empty; the four phone layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: Guruvayur-style Kerala temple exterior in daylight: sloped terracotta-tiled roofs, white carved entrance with painted gold-and-teal lintel, timber colonnade, tall brass lamps (no flames), banana plants, white flowers, red petal path leading in. This image is ONLY the 'sky' layer: ivory. 1290x2800 px, tall portrait; keep the focal subject in the central 70% width and bottom 60% height, leave the top 30% calm for live typography. Fully opaque. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/shaadi/far-phone`
- Size: **1290x2800** px; transparency: **yes (sky transparent)**
- Consistency: painted behind occlusions with 10 to 20% extra overscan on all sides; the four phone layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: Guruvayur-style Kerala temple exterior in daylight: sloped terracotta-tiled roofs, white carved entrance with painted gold-and-teal lintel, timber colonnade, tall brass lamps (no flames), banana plants, white flowers, red petal path leading in. This image is ONLY the 'far' layer: temple roofs and gopura, transparent sky. 1290x2800 px, tall portrait; keep the focal subject in the central 70% width and bottom 60% height, leave the top 30% calm for live typography. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/shaadi/mid-phone`
- Size: **1290x2800** px; transparency: **yes (top and edges transparent)**
- Consistency: ground plane contact shadows are separate, do not bake characters; the four phone layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: Guruvayur-style Kerala temple exterior in daylight: sloped terracotta-tiled roofs, white carved entrance with painted gold-and-teal lintel, timber colonnade, tall brass lamps (no flames), banana plants, white flowers, red petal path leading in. This image is ONLY the 'mid' layer: entrance, brass lamps, banana plants, path. 1290x2800 px, tall portrait; keep the focal subject in the central 70% width and bottom 60% height, leave the top 30% calm for live typography. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/shaadi/fg-phone`
- Size: **1290x2800** px; transparency: **yes (centre transparent)**
- Consistency: foliage must stay out of the centre 55% of the frame; the four phone layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: Guruvayur-style Kerala temple exterior in daylight: sloped terracotta-tiled roofs, white carved entrance with painted gold-and-teal lintel, timber colonnade, tall brass lamps (no flames), banana plants, white flowers, red petal path leading in. This image is ONLY the 'fg' layer: banana leaves, white flowers and greenery on the edges, centre transparent. 1290x2800 px, tall portrait; keep the focal subject in the central 70% width and bottom 60% height, leave the top 30% calm for live typography. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```


## 7a. Blessings / Countdown: backgrounds

Layer plan for this scene: sky: warm ivory paper, completely empty. far: distant trees and palms only. mid: low balustrade and shrubs along the bottom, top transparent. fg: pink blossom and leaf corners, centre transparent.

#### `bg/blessings/sky-desktop`
- Size: **2880x1620** px; transparency: **no**
- Consistency: opaque, almost empty; the four desktop layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: minimal ivory paper scene with a low pale-green balustrade, a few palms and flowering trees on the horizon, restrained pink blossoms and wide empty centre for countdown text. This image is ONLY the 'sky' layer: warm ivory paper, completely empty. 2880x1620 px, landscape. Fully opaque. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/blessings/far-desktop`
- Size: **2880x1620** px; transparency: **yes (sky transparent)**
- Consistency: painted behind occlusions with 10 to 20% extra overscan on all sides; the four desktop layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: minimal ivory paper scene with a low pale-green balustrade, a few palms and flowering trees on the horizon, restrained pink blossoms and wide empty centre for countdown text. This image is ONLY the 'far' layer: distant trees and palms only. 2880x1620 px, landscape. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/blessings/mid-desktop`
- Size: **2880x1620** px; transparency: **yes (top and edges transparent)**
- Consistency: ground plane contact shadows are separate, do not bake characters; the four desktop layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: minimal ivory paper scene with a low pale-green balustrade, a few palms and flowering trees on the horizon, restrained pink blossoms and wide empty centre for countdown text. This image is ONLY the 'mid' layer: low balustrade and shrubs along the bottom, top transparent. 2880x1620 px, landscape. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/blessings/fg-desktop`
- Size: **2880x1620** px; transparency: **yes (centre transparent)**
- Consistency: foliage must stay out of the centre 55% of the frame; the four desktop layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: minimal ivory paper scene with a low pale-green balustrade, a few palms and flowering trees on the horizon, restrained pink blossoms and wide empty centre for countdown text. This image is ONLY the 'fg' layer: pink blossom and leaf corners, centre transparent. 2880x1620 px, landscape. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/blessings/sky-phone`
- Size: **1290x2800** px; transparency: **no**
- Consistency: opaque, almost empty; the four phone layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: minimal ivory paper scene with a low pale-green balustrade, a few palms and flowering trees on the horizon, restrained pink blossoms and wide empty centre for countdown text. This image is ONLY the 'sky' layer: warm ivory paper, completely empty. 1290x2800 px, tall portrait; keep the focal subject in the central 70% width and bottom 60% height, leave the top 30% calm for live typography. Fully opaque. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/blessings/far-phone`
- Size: **1290x2800** px; transparency: **yes (sky transparent)**
- Consistency: painted behind occlusions with 10 to 20% extra overscan on all sides; the four phone layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: minimal ivory paper scene with a low pale-green balustrade, a few palms and flowering trees on the horizon, restrained pink blossoms and wide empty centre for countdown text. This image is ONLY the 'far' layer: distant trees and palms only. 1290x2800 px, tall portrait; keep the focal subject in the central 70% width and bottom 60% height, leave the top 30% calm for live typography. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/blessings/mid-phone`
- Size: **1290x2800** px; transparency: **yes (top and edges transparent)**
- Consistency: ground plane contact shadows are separate, do not bake characters; the four phone layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: minimal ivory paper scene with a low pale-green balustrade, a few palms and flowering trees on the horizon, restrained pink blossoms and wide empty centre for countdown text. This image is ONLY the 'mid' layer: low balustrade and shrubs along the bottom, top transparent. 1290x2800 px, tall portrait; keep the focal subject in the central 70% width and bottom 60% height, leave the top 30% calm for live typography. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```

#### `bg/blessings/fg-phone`
- Size: **1290x2800** px; transparency: **yes (centre transparent)**
- Consistency: foliage must stay out of the centre 55% of the frame; the four phone layers of this scene must line up exactly when stacked (same horizon line, same camera)

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look. Scene: minimal ivory paper scene with a low pale-green balustrade, a few palms and flowering trees on the horizon, restrained pink blossoms and wide empty centre for countdown text. This image is ONLY the 'fg' layer: pink blossom and leaf corners, centre transparent. 1290x2800 px, tall portrait; keep the focal subject in the central 70% width and bottom 60% height, leave the top 30% calm for live typography. Isolated on a transparent (or flat pure white) background. No baked characters, birds, text, particles or lights that animate.
```


## 3b. Delhi: seated pair (bench)

#### `chars/delhi/pair-0`
- Size: **2200x1580** px; transparency: **yes**
- Consistency: one canvas for all six; seat line 40 px from the bottom; couple centred; about 1500 px tall

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Both characters together, seated, full upper body to seat visible, Jatin in ivory kurta with gold embroidery, Arushi in blush-pink lehenga and sheer pink dupatta. Pose: neutral: both seated side by side on a bench, calm smiles, her hands folded in her lap, his hands on his knees. Same canvas, scale, seat baseline and lighting as the other five frames in this set; only the pose changes. Isolated on a transparent (or flat pure white) background.
```

#### `chars/delhi/pair-1`
- Size: **2200x1580** px; transparency: **yes**
- Consistency: one canvas for all six; seat line 40 px from the bottom; couple centred; about 1500 px tall

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Both characters together, seated, full upper body to seat visible, Jatin in ivory kurta with gold embroidery, Arushi in blush-pink lehenga and sheer pink dupatta. Pose: she begins to lean: her head tilts toward his shoulder, shoulders still. Same canvas, scale, seat baseline and lighting as the other five frames in this set; only the pose changes. Isolated on a transparent (or flat pure white) background.
```

#### `chars/delhi/pair-2`
- Size: **2200x1580** px; transparency: **yes**
- Consistency: one canvas for all six; seat line 40 px from the bottom; couple centred; about 1500 px tall

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Both characters together, seated, full upper body to seat visible, Jatin in ivory kurta with gold embroidery, Arushi in blush-pink lehenga and sheer pink dupatta. Pose: she leans in fully, head resting near his shoulder, eyes closed and smiling. Same canvas, scale, seat baseline and lighting as the other five frames in this set; only the pose changes. Isolated on a transparent (or flat pure white) background.
```

#### `chars/delhi/pair-3`
- Size: **2200x1580** px; transparency: **yes**
- Consistency: one canvas for all six; seat line 40 px from the bottom; couple centred; about 1500 px tall

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Both characters together, seated, full upper body to seat visible, Jatin in ivory kurta with gold embroidery, Arushi in blush-pink lehenga and sheer pink dupatta. Pose: he turns his head and upper body toward her, laughing. Same canvas, scale, seat baseline and lighting as the other five frames in this set; only the pose changes. Isolated on a transparent (or flat pure white) background.
```

#### `chars/delhi/pair-4`
- Size: **2200x1580** px; transparency: **yes**
- Consistency: one canvas for all six; seat line 40 px from the bottom; couple centred; about 1500 px tall

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Both characters together, seated, full upper body to seat visible, Jatin in ivory kurta with gold embroidery, Arushi in blush-pink lehenga and sheer pink dupatta. Pose: mutual smile: both facing each other slightly, foreheads almost touching, joyful. Same canvas, scale, seat baseline and lighting as the other five frames in this set; only the pose changes. Isolated on a transparent (or flat pure white) background.
```

#### `chars/delhi/pair-5`
- Size: **2200x1580** px; transparency: **yes**
- Consistency: one canvas for all six; seat line 40 px from the bottom; couple centred; about 1500 px tall

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Both characters together, seated, full upper body to seat visible, Jatin in ivory kurta with gold embroidery, Arushi in blush-pink lehenga and sheer pink dupatta. Pose: settle: relaxed version of the mutual smile, her head on his shoulder, both looking forward. Same canvas, scale, seat baseline and lighting as the other five frames in this set; only the pose changes. Isolated on a transparent (or flat pure white) background.
```


## 4b. Haldi: pair on cushions

#### `chars/haldi/pair-0`
- Size: **2350x1580** px; transparency: **yes**
- Consistency: one canvas for all six; cushion/seat line 40 px from the bottom; same positions of the two bodies in every frame (only her arm and both heads move)

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Both characters together, seated, full upper body to seat visible, Jatin in white chikankari kurta with small turmeric smudges (first frame clean, later frames smudged), Arushi in yellow lehenga with white flower embroidery and jasmine flowers in her hair. Pose: seated cross-legged side by side, relaxed, both smiling, her hands in her lap. Same canvas, scale, seat baseline and lighting as the other five frames in this set; only the pose changes. Isolated on a transparent (or flat pure white) background.
```

#### `chars/haldi/pair-1`
- Size: **2350x1580** px; transparency: **yes**
- Consistency: one canvas for all six; cushion/seat line 40 px from the bottom; same positions of the two bodies in every frame (only her arm and both heads move)

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Both characters together, seated, full upper body to seat visible, Jatin in white chikankari kurta with small turmeric smudges (first frame clean, later frames smudged), Arushi in yellow lehenga with white flower embroidery and jasmine flowers in her hair. Pose: she raises her right hand with a little turmeric on the fingers, arm extending toward his face. Same canvas, scale, seat baseline and lighting as the other five frames in this set; only the pose changes. Isolated on a transparent (or flat pure white) background.
```

#### `chars/haldi/pair-2`
- Size: **2350x1580** px; transparency: **yes**
- Consistency: one canvas for all six; cushion/seat line 40 px from the bottom; same positions of the two bodies in every frame (only her arm and both heads move)

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Both characters together, seated, full upper body to seat visible, Jatin in white chikankari kurta with small turmeric smudges (first frame clean, later frames smudged), Arushi in yellow lehenga with white flower embroidery and jasmine flowers in her hair. Pose: her hand almost touching his cheek, she is laughing. Same canvas, scale, seat baseline and lighting as the other five frames in this set; only the pose changes. Isolated on a transparent (or flat pure white) background.
```

#### `chars/haldi/pair-3`
- Size: **2350x1580** px; transparency: **yes**
- Consistency: one canvas for all six; cushion/seat line 40 px from the bottom; same positions of the two bodies in every frame (only her arm and both heads move)

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Both characters together, seated, full upper body to seat visible, Jatin in white chikankari kurta with small turmeric smudges (first frame clean, later frames smudged), Arushi in yellow lehenga with white flower embroidery and jasmine flowers in her hair. Pose: her fingers on his cheek leaving a yellow smudge, he squeezes his eyes shut laughing. Same canvas, scale, seat baseline and lighting as the other five frames in this set; only the pose changes. Isolated on a transparent (or flat pure white) background.
```

#### `chars/haldi/pair-4`
- Size: **2350x1580** px; transparency: **yes**
- Consistency: one canvas for all six; cushion/seat line 40 px from the bottom; same positions of the two bodies in every frame (only her arm and both heads move)

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Both characters together, seated, full upper body to seat visible, Jatin in white chikankari kurta with small turmeric smudges (first frame clean, later frames smudged), Arushi in yellow lehenga with white flower embroidery and jasmine flowers in her hair. Pose: he laughs and leans back, her hand retracting, turmeric mark clearly on his cheek and kurta. Same canvas, scale, seat baseline and lighting as the other five frames in this set; only the pose changes. Isolated on a transparent (or flat pure white) background.
```

#### `chars/haldi/pair-5`
- Size: **2350x1580** px; transparency: **yes**
- Consistency: one canvas for all six; cushion/seat line 40 px from the bottom; same positions of the two bodies in every frame (only her arm and both heads move)

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Both characters together, seated, full upper body to seat visible, Jatin in white chikankari kurta with small turmeric smudges (first frame clean, later frames smudged), Arushi in yellow lehenga with white flower embroidery and jasmine flowers in her hair. Pose: her hand back in her lap, both laughing, turmeric mark on his cheek. Same canvas, scale, seat baseline and lighting as the other five frames in this set; only the pose changes. Isolated on a transparent (or flat pure white) background.
```

#### `chars/haldi/turmeric`
- Size: **256x256** px; transparency: **yes**
- Consistency: soft irregular yellow-orange turmeric smudge, watercolor edge

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Small soft irregular turmeric-yellow watercolor smudge, about 3 cm cheek mark, saturated yellow-orange centre fading to a feathered edge, paper grain, isolated on a transparent (or flat pure white) background, no outline, no text.
```


## 5b. Sangeet: dance

#### `chars/sangeet/jatin-0`
- Size: **1250x1480** px; transparency: **yes**
- Consistency: one canvas for all four; feet baseline 40 px from the bottom; ~1400 px tall

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Jatin only, full body, teal kurta with gold Nehru jacket, cream churidar, gold mojari shoes. Pose: standing dance, arms low and out to the sides, one foot crossed, joyful. Dusk lighting kept neutral. Isolated on a transparent (or flat pure white) background.
```

#### `chars/sangeet/jatin-1`
- Size: **1250x1480** px; transparency: **yes**
- Consistency: one canvas for all four; feet baseline 40 px from the bottom; ~1400 px tall

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Jatin only, full body, teal kurta with gold Nehru jacket, cream churidar, gold mojari shoes. Pose: arms rising to shoulder height, chest open, head up. Dusk lighting kept neutral. Isolated on a transparent (or flat pure white) background.
```

#### `chars/sangeet/jatin-2`
- Size: **1250x1480** px; transparency: **yes**
- Consistency: one canvas for all four; feet baseline 40 px from the bottom; ~1400 px tall

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Jatin only, full body, teal kurta with gold Nehru jacket, cream churidar, gold mojari shoes. Pose: arms raised high above head, big laugh. Dusk lighting kept neutral. Isolated on a transparent (or flat pure white) background.
```

#### `chars/sangeet/jatin-3`
- Size: **1250x1480** px; transparency: **yes**
- Consistency: one canvas for all four; feet baseline 40 px from the bottom; ~1400 px tall

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Jatin only, full body, teal kurta with gold Nehru jacket, cream churidar, gold mojari shoes. Pose: arms fully raised and wide, one knee lifted in a bhangra step. Dusk lighting kept neutral. Isolated on a transparent (or flat pure white) background.
```

#### `chars/sangeet/arushi-0`
- Size: **1450x1480** px; transparency: **yes**
- Consistency: one canvas for all six; feet baseline and body centre the same every frame so the spin looks like rotation on one spot; ~1400 px tall

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Arushi only, full body, lilac-pink floral lehenga with gold borders and dupatta, gold bangles and earrings, small flowers in her hair. Pose: facing front, holding skirt edges out to both sides, flared skirt, big smile. Isolated on a transparent (or flat pure white) background.
```

#### `chars/sangeet/arushi-1`
- Size: **1450x1480** px; transparency: **yes**
- Consistency: one canvas for all six; feet baseline and body centre the same every frame so the spin looks like rotation on one spot; ~1400 px tall

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Arushi only, full body, lilac-pink floral lehenga with gold borders and dupatta, gold bangles and earrings, small flowers in her hair. Pose: three-quarter turn to her right, skirt flaring wide, hair swinging. Isolated on a transparent (or flat pure white) background.
```

#### `chars/sangeet/arushi-2`
- Size: **1450x1480** px; transparency: **yes**
- Consistency: one canvas for all six; feet baseline and body centre the same every frame so the spin looks like rotation on one spot; ~1400 px tall

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Arushi only, full body, lilac-pink floral lehenga with gold borders and dupatta, gold bangles and earrings, small flowers in her hair. Pose: profile facing right, skirt flared in a full circle, hair streaming behind. Isolated on a transparent (or flat pure white) background.
```

#### `chars/sangeet/arushi-3`
- Size: **1450x1480** px; transparency: **yes**
- Consistency: one canvas for all six; feet baseline and body centre the same every frame so the spin looks like rotation on one spot; ~1400 px tall

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Arushi only, full body, lilac-pink floral lehenga with gold borders and dupatta, gold bangles and earrings, small flowers in her hair. Pose: back view, skirt flared, holding skirt out, hair down her back with flowers in it. Isolated on a transparent (or flat pure white) background.
```

#### `chars/sangeet/arushi-4`
- Size: **1450x1480** px; transparency: **yes**
- Consistency: one canvas for all six; feet baseline and body centre the same every frame so the spin looks like rotation on one spot; ~1400 px tall

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Arushi only, full body, lilac-pink floral lehenga with gold borders and dupatta, gold bangles and earrings, small flowers in her hair. Pose: three-quarter turn returning, skirt flaring, head thrown back laughing. Isolated on a transparent (or flat pure white) background.
```

#### `chars/sangeet/arushi-5`
- Size: **1450x1480** px; transparency: **yes**
- Consistency: one canvas for all six; feet baseline and body centre the same every frame so the spin looks like rotation on one spot; ~1400 px tall

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Arushi only, full body, lilac-pink floral lehenga with gold borders and dupatta, gold bangles and earrings, small flowers in her hair. Pose: facing front again, skirt settling, hands holding skirt. Isolated on a transparent (or flat pure white) background.
```


## 6b. Shaadi: walk and greeting

#### `chars/shaadi/arushi-0`
- Size: **970x1480** px; transparency: **yes**
- Consistency: one canvas for all six; heel strike baseline 40 px from the bottom; the figure does NOT travel across the canvas (the page moves her along the path); ~1400 px tall; frames 0 and 3 are the two contact poses

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Arushi only, full body, red bridal lehenga with gold embroidery, red-pink veil, bangles, gold jewellery, three-quarter profile facing right. Pose: walking right, left foot forward, arms relaxed, veil trailing. Daylight. Isolated on a transparent (or flat pure white) background.
```

#### `chars/shaadi/arushi-1`
- Size: **970x1480** px; transparency: **yes**
- Consistency: one canvas for all six; heel strike baseline 40 px from the bottom; the figure does NOT travel across the canvas (the page moves her along the path); ~1400 px tall; frames 0 and 3 are the two contact poses

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Arushi only, full body, red bridal lehenga with gold embroidery, red-pink veil, bangles, gold jewellery, three-quarter profile facing right. Pose: walking right, passing step, both feet near together, skirt swaying. Daylight. Isolated on a transparent (or flat pure white) background.
```

#### `chars/shaadi/arushi-2`
- Size: **970x1480** px; transparency: **yes**
- Consistency: one canvas for all six; heel strike baseline 40 px from the bottom; the figure does NOT travel across the canvas (the page moves her along the path); ~1400 px tall; frames 0 and 3 are the two contact poses

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Arushi only, full body, red bridal lehenga with gold embroidery, red-pink veil, bangles, gold jewellery, three-quarter profile facing right. Pose: walking right, right foot forward, veil lifted by the breeze. Daylight. Isolated on a transparent (or flat pure white) background.
```

#### `chars/shaadi/arushi-3`
- Size: **970x1480** px; transparency: **yes**
- Consistency: one canvas for all six; heel strike baseline 40 px from the bottom; the figure does NOT travel across the canvas (the page moves her along the path); ~1400 px tall; frames 0 and 3 are the two contact poses

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Arushi only, full body, red bridal lehenga with gold embroidery, red-pink veil, bangles, gold jewellery, three-quarter profile facing right. Pose: walking right, passing step, skirt swaying the other way. Daylight. Isolated on a transparent (or flat pure white) background.
```

#### `chars/shaadi/arushi-4`
- Size: **970x1480** px; transparency: **yes**
- Consistency: one canvas for all six; heel strike baseline 40 px from the bottom; the figure does NOT travel across the canvas (the page moves her along the path); ~1400 px tall; frames 0 and 3 are the two contact poses

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Arushi only, full body, red bridal lehenga with gold embroidery, red-pink veil, bangles, gold jewellery, three-quarter profile facing right. Pose: walking right, left foot forward again, slight head tilt. Daylight. Isolated on a transparent (or flat pure white) background.
```

#### `chars/shaadi/arushi-5`
- Size: **970x1480** px; transparency: **yes**
- Consistency: one canvas for all six; heel strike baseline 40 px from the bottom; the figure does NOT travel across the canvas (the page moves her along the path); ~1400 px tall; frames 0 and 3 are the two contact poses

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Arushi only, full body, red bridal lehenga with gold embroidery, red-pink veil, bangles, gold jewellery, three-quarter profile facing right. Pose: walking right, passing step, veil settling. Daylight. Isolated on a transparent (or flat pure white) background.
```

#### `chars/shaadi/jatin-0`
- Size: **530x1480** px; transparency: **yes**
- Consistency: one canvas for all four; feet baseline 40 px from the bottom; ~1400 px tall

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Jatin only, full body, ivory sherwani with gold embroidery, peach silk dupatta over shoulder, peach safa turban, ivory churidar, gold mojari. Pose: standing facing front, hands at his sides, smiling. Daylight. Isolated on a transparent (or flat pure white) background.
```

#### `chars/shaadi/jatin-1`
- Size: **530x1480** px; transparency: **yes**
- Consistency: one canvas for all four; feet baseline 40 px from the bottom; ~1400 px tall

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Jatin only, full body, ivory sherwani with gold embroidery, peach silk dupatta over shoulder, peach safa turban, ivory churidar, gold mojari. Pose: turning toward his left, body three-quarter, smiling. Daylight. Isolated on a transparent (or flat pure white) background.
```

#### `chars/shaadi/jatin-2`
- Size: **530x1480** px; transparency: **yes**
- Consistency: one canvas for all four; feet baseline 40 px from the bottom; ~1400 px tall

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Jatin only, full body, ivory sherwani with gold embroidery, peach silk dupatta over shoulder, peach safa turban, ivory churidar, gold mojari. Pose: turned toward her, hands rising to chest. Daylight. Isolated on a transparent (or flat pure white) background.
```

#### `chars/shaadi/jatin-3`
- Size: **530x1480** px; transparency: **yes**
- Consistency: one canvas for all four; feet baseline 40 px from the bottom; ~1400 px tall

**Attach `brief/references/approved-characters.png` as the SOLE identity reference. Do not attach any other face image.**

```
Use the attached approved-characters.png as the sole identity and style reference: same adult storybook characters, same facial geometry, hair, beard, smile, skin tone and proportions; delicate hand-painted watercolor, soft pencil contours, doll-like warmth, subtle paper grain, finely painted Indian textiles; not photorealistic, not anime, not chibi, not 3D. No background, no text, no extra people. Jatin only, full body, ivory sherwani with gold embroidery, peach silk dupatta over shoulder, peach safa turban, ivory churidar, gold mojari. Pose: namaste: hands folded at chest, gentle bow, smiling. Daylight. Isolated on a transparent (or flat pure white) background.
```


## 7b. Blessings emblem

#### `props/blessings-emblem`
- Size: **1200x1200** px; transparency: **yes**
- Consistency: centred botanical emblem for the Countdown, open centre for text

**Attach `brief/references/background-moodboard.png` (scenery and palette only, ignore all faces and printed text) and `brief/references/reel-frame-board.jpeg` (composition).**

```
Elegant botanical emblem: two crossing palm fronds with a ring of small pink blossoms and antique-gold accents, symmetrical, open empty centre, watercolor on transparent background. Hand-painted watercolor and gouache, Indian-miniature-inspired garden, warm ivory textured paper, intricate natural botanical foliage, muted sage and deep olive greens, restrained antique gold, delicate pink blossoms, subtle paper grain, layered atmospheric perspective. No people, no faces, no birds, no text, no letters or numbers, no photographic look.
```


## 8. FX sprites

#### `fx/marigold`
- Size: **128x128 (generate at 256x256 and downscale)** px; transparency: **yes**
- Consistency: centred, fills about 80% of the square, no shadow

**Attach `brief/references/background-moodboard.png` for palette/paper only (ignore faces and text).**

```
Tiny hand-painted watercolor sprite: a single orange-yellow marigold flower seen from above, layered ruffled petals. Soft pencil edge, paper grain, isolated on a transparent (or flat pure white) background, centred, no text.
```

#### `fx/rose`
- Size: **128x128 (generate at 256x256 and downscale)** px; transparency: **yes**
- Consistency: centred, fills about 80% of the square, no shadow

**Attach `brief/references/background-moodboard.png` for palette/paper only (ignore faces and text).**

```
Tiny hand-painted watercolor sprite: a single pink rose seen from above, soft layered petals. Soft pencil edge, paper grain, isolated on a transparent (or flat pure white) background, centred, no text.
```

#### `fx/petal-white`
- Size: **128x128 (generate at 256x256 and downscale)** px; transparency: **yes**
- Consistency: centred, fills about 80% of the square, no shadow

**Attach `brief/references/background-moodboard.png` for palette/paper only (ignore faces and text).**

```
Tiny hand-painted watercolor sprite: a single white jasmine petal, slightly curved, soft cream shading. Soft pencil edge, paper grain, isolated on a transparent (or flat pure white) background, centred, no text.
```

#### `fx/spark`
- Size: **128x128 (generate at 256x256 and downscale)** px; transparency: **yes**
- Consistency: centred, fills about 80% of the square, no shadow

**Attach `brief/references/background-moodboard.png` for palette/paper only (ignore faces and text).**

```
Tiny hand-painted watercolor sprite: a four-pointed gold sparkle with a soft warm glow. Soft pencil edge, paper grain, isolated on a transparent (or flat pure white) background, centred, no text.
```


## 9. Transition foliage sweep (every scene change)

#### `props/foliage-left`, `props/foliage-right`
- Size: **2800x2800** px each; transparency: **yes**. Measured: the 1000 px stand-ins render 2.65x upscaled on a 390 px DPR-3 phone and 1.76x at 1440 px on a DPR-2 laptop.
- Consistency: one dense botanical cluster per file, foliage filling the inner edge (right edge of `-left`, left edge of `-right`) so the two meet and fully cover the screen mid-sweep; outer edges can taper. Same lighting as the scene foregrounds; neutral daylight (scenes tint it for dusk/night).

**Attach `brief/references/background-moodboard.png` (palette and botanicals only; ignore all faces and text) and `brief/references/reel-frame-board.jpeg` (botanical layering).**
```
Premium Indian wedding invitation, hand-painted botanical foreground cluster on a fully transparent background: dense layered sage and deep olive leaves, delicate pink bougainvillea and white jasmine blossoms, subtle antique-gold highlights, Indian miniature-inspired detail, warm ivory paper texture in the paint. Square 2800x2800 canvas, foliage packed solid along the RIGHT edge and spilling inward, tapering to open space toward the left edge. Soft neutral daylight. No people, no faces, no birds, no text, no frame, no background colour.
```
(Generate the right-hand file with the same prompt, mirrored: packed along the LEFT edge. Do not just flip the image; paint it separately so the two sides don't look like a mirror.)

#### All transparent art: true alpha required
The current stand-ins for `chars/*/pair-*`, `props/delhi-skyline`, `props/vancouver` and `props/singapore` have opaque rectangular backgrounds, which show as hard seams in the film. Every character, prop and dove file must have a clean alpha channel with nothing behind the subject.

## How to drop in
1. Save the finished image over the file with the **same name and path** (`public/assets/<path>.webp`, WebP quality about 82; keep the exact pixel size listed above, except props and characters where the page sizes them with CSS).
2. In `public/assets/manifest.json` find the entry with that `path` and set `"standin": false` (optionally update `source`, `method` and `upscale: 1`).
3. No code changes. Layers and props are sized by CSS, so a different resolution is fine; keep the same canvas, anchor and baseline inside a frame set.

Run `python tools/art/verify.py` to check that every required file exists, sizes match and frame sets share one canvas.
