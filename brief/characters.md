# Character art and rig specification

## Locked likeness
Use references/approved-characters.png as the only facial design authority. It is the final approved image: soft doll-like watercolor cartoon, joyful curved eyes, warm smiles, gentle blush, dark curly hair and full beard for Jatin; long dark mostly straight side-parted hair, soft rounded features and warm smile for Arushi. Preserve their relative proportions and recognizable silhouettes. Do not use the mood board's people or earlier realistic portraits. Do not make them photorealistic, generic anime, chibi or 3D. The secondary yellow Haldi sample establishes illustration softness only. Keep face shapes, skin tones, hairlines, beard outline and smile consistent across outfits and views. New poses necessarily require painted variants; compare every variant against approved image before accepting.

## Common generation prompt
“Use the supplied approved character artwork as the sole identity and style reference. Reproduce these same two adult storybook characters, preserving facial geometry, hair, beard, smile, skin tone and proportions. Delicate hand-painted watercolor, soft pencil contours, doll-like warmth, simplified expressive features, subtle paper grain, finely painted Indian textiles. No photorealism, no new facial design, no background, no text, no extra people. Full body with hands and feet visible, isolated transparent background, consistent scale and lighting. Create clean overlapping parts suitable for a 2D puppet rig.”

Generate a master turnaround (front, three-quarter left/right, profile, back) and expression sheet (approved smiling eyes, open eyes, blink, laugh, gentle smile). Use the approved face as reference for every generation, not successive drifting outputs. Preserve approved eyes in the default pose; open-eye variants are new art requiring visual QA.

## Scene-specific prompt suffixes and pose sets
| Scene | Jatin | Arushi | Required key poses |
|---|---|---|---|
| Delhi | Ivory kurta | Blush pink lehenga | seated on bench, neutral, her head leaning toward him, his head turning toward her, mutual smile |
| Haldi | White kurta with turmeric smudges | Yellow lehenga, flowers in hair | seated on cushions, her reaching hand, cheek contact, groom laughing and leaning back, hand retracting; separate turmeric cheek mark |
| Sangeet | Teal kurta, gold Nehru jacket | Lilac pink lehenga | standing dance, his arms raised, her spin orientations front/quarter/profile/back and return, skirt flare and settle |
| Shaadi | Ivory sherwani, peach safa | Red bridal lehenga with veil | bride walking along path, alternate steps, groom turning, hands folding in greeting, final facing pose |

Append scene lighting: Delhi soft daylight; Haldi sunny warm daylight; Sangeet dusk/night with warm fairy-light highlights; Shaadi daylight. Keep neutral base colors and add lighting separately where possible. No people in Two Skies or Countdown unless user changes brief.

## Asset contract
For each character/scene create transparent WebP or PNG parts: torso, pelvis, head, hair-back, hair-front, upper/lower arms L/R, hands L/R (gesture variants), upper/lower legs L/R, feet, skirt or kurta hem, dupatta/veil, jewelry where moving. Include hidden overlap under joints, clean alpha, no baked background or shadows. Seated poses may use dedicated lower-body art. Use painted full-pose variants for turns and spins instead of rotating a flat face. Provide static composed fallback image for reduced motion. Keep consistent reference scale and neutral joint pose.

Suggested paths: public/assets/characters/{delhi,haldi,sangeet,shaadi}/{jatin,arushi}/{part}-{pose}.webp. Manifest fields: src, width, height, pivotX, pivotY (normalized), anchorX, anchorY, parent, zIndex, pose. Use shoulder/elbow/wrist, neck, hip/knee/ankle pivots; hair and veil parented to head/torso as appropriate. Set art bounds and anchors before animation. Do not bake motion into background. Export source layers and optimized runtime assets; use consistent canvas coordinates across pose swaps. Document art prompts in docs/character-art-prompts.md. Actual sprites and rig files are not supplied in this handoff.
