# Story

The single source of truth for what the film must show. It overrides brief/ and any older docs. Check the finished site against every line below.

Event details (names, dates, venues, times, parents) live in data.ts. Frame numbers refer to public/assets/v2 (see its README).

## The film

One continuous scroll. No hard cuts, no blank frames, no curtains or wipes. Every change is a camera move or a blend of at least 1 second. Everyone sees the full animated film; there is no reduced or calm version.

| # | Beat | What the viewer must see |
|---|---|---|
| 1 | Home | "Jatin & Arushi", "23-24 January 2027 · New Delhi", a big Play button and a scroll cue over a soft, slowly drifting Delhi backdrop with two small doves. |
| 2 | Two cities | Split screen. Left: Arushi in Vancouver (vancouver/). Right: Jatin in Singapore (singapore/). Both play together as you scroll, labelled "Vancouver" and "Singapore". Mobile: top and bottom. |
| 3 | Take-off | Each dove lifts off its railing. The two panels shrink into rounded cards and the camera pulls back until a globe fills the screen, with the cards pinned on Vancouver and Singapore. |
| 4 | Journey | Two white doves fly along curved arcs, one from each city, while the globe turns to centre India. India stands out in warm gold. The doves meet and land together on New Delhi. |
| 5 | Delhi | The camera dives into Delhi and blends into story/000: the doves fly in over Birla Mandir and settle on the railing behind the couple on the bench. The invitation title appears. |
| 6 | Haldi | The garden blends into the Haldi (story/058 onward): Arushi puts turmeric on Jatin's cheek, he laughs. Golden motes drift. Calendar and Directions buttons for Haldi. |
| 7 | Dusk | Over the Haldi to Sangeet blend (story/119-131) the sun sinks along a semicircle arc on one side while the moon rises along it on the other. |
| 8 | Sangeet | Night garden with lights (story/125 onward): they dance, her lehenga swirls. Golden motes drift. Calendar and Directions buttons for Sangeet. |
| 9 | Dawn | Over the Sangeet to Wedding blend (story/194-200) the moon sets and the sun rises along the same arc. |
| 10 | Wedding | Temple courtyard (story/198 onward): the bride walks to the groom, he folds his hands. Rose petals fall. Calendar and Directions buttons for the Wedding. |
| 11 | Countdown | Jharokha balcony (story/273-284): the two doves land together on the ledge. Live HTML on top: "Every story needs its people. This one needs you.", a live countdown to the wedding, "We look forward to your presence and blessings", "With love," and both sets of parents' names. |

## Map rule

The globe uses map/world-india-view.json only, with no extra boundary lines. India must include all of Jammu and Kashmir, Ladakh, Gilgit-Baltistan and Aksai Chin.

## Controls

- Play/Pause auto-scroll with speed 0.5x, 1x, 2x (like ujwal.fyi). Obvious on Home, then a small control bar.
- A small round button at the side that expands into the index: Home, Two cities, Journey, Delhi, Haldi, Sangeet, Wedding, Countdown. Clicking jumps there smoothly.

## Safety

Nothing flashes more than 3 times a second (WCAG 2.3.1). The whole screen never jumps in brightness. Glows sway, sparkles drift, doves flap at no more than 3 wingbeats a second.

## Copy

No em dashes anywhere.
