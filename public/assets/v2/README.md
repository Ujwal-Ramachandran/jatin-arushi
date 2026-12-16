# v2 assets (from the friend's film, sliced into frames)

All frames are 390x844 WebP, portrait. Numbering starts at 000 in each folder.

## vancouver/ (34 frames, 000-033)
Arushi at the Vancouver waterfront. Dove on the railing takes off around 024-032.

## singapore/ (32 frames, 000-031)
Jatin at Marina Bay. Dove takes off around 022-031.

## story/ (285 frames, 000-284), one continuous scrub
| Scene | Start frame | Notes |
|---|---|---|
| Delhi bench | 000 | Two doves fly in and settle on the railing (000-007). Title text "Jatin & Arushi, 23-24 January 2027" baked in 008-050. |
| Haldi | 058 | Crossfade 054-058. Event text baked in ~068-118. |
| Sangeet | 125 | Dusk to night crossfade 121-131. Event text baked in ~137-192. |
| Wedding | 198 | Night to day crossfade 196-200. Event text baked in ~208-272. |
| Countdown | 273 | Crossfade 273-277. Doves land on the jharokha ledge 280-284. NO text baked: render the countdown and family names in HTML on top. |

## stills/
Hi-res 780x1688 keyframes: vancouver, singapore, delhi, haldi, sangeet, wedding. Use for the home screen backdrop.

## dove.webp
Standing dove, transparent background (442x439).

## map/
- world-india-view.json: TopoJSON, object `ne_10m_admin_0_countries_ind`, fields ADM0_A3, NAME. Natural Earth "India point of view" boundaries: all of Jammu and Kashmir, Ladakh, Gilgit-Baltistan and Aksai Chin are inside India.
- india.geojson: India alone, for a highlight outline.
- Never use any other world map file. The friend's old map frames were removed because their Kashmir border was wrong.

Coordinates: Vancouver -123.12, 49.28. Singapore 103.85, 1.29. New Delhi 77.21, 28.61.
