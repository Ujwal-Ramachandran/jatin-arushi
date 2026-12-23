# Story

What the film must show. Check the site against this after every change. Event details live in data.ts.

One continuous film, about 100 seconds at normal speed. It plays by itself or follows the scroll, forwards and backwards. The times below are scene times: the numbers used in src/film.ts, before the reading pauses are added.

| Scene time | Scene | What the viewer sees | Words |
|---|---|---|---|
| 0-3 | Invitation | Names, dates, Play, two doves on a branch | Together with our families |
| 3-10 | Two cities | Arushi walks in on the Vancouver shore, Jatin on the Singapore shore, a dove on each railing | A million miles apart, yet somehow always aligned. |
| 10-13 | Take-off | They look up. Both doves take off together, at the same height and pace | So two birds took flight, |
| 13-22 | Journey | A globe turns from the two cities to India, fully visible | over oceans and mountains, through daylight and stars, / to meet at one place they would both call home. |
| 22-26 | Landing | Both doves land on the bridge in Delhi | And in Delhi, their two paths became one. |
| 26-30 | Delhi | Pull back to Birla Mandir and the couple on the bench. Laptop: peacock beside the bench. Phone: peacock walks along the bridge | Together with our families, we invite you to celebrate our wedding |
| 30-41 | Haldi | Sun overhead. Turmeric on his cheek, he laughs, marigolds rise | It all begins in gold. |
| 41-44 | Dusk | The same sun sets behind the hills on the left as the moon rises on the right | Then the sun made way for the moon, |
| 44-54 | Engagement & Sangeet | Moon overhead. Close-up with the lakeside blurred behind: he holds the ring between finger and thumb, slides it over her ring finger, eases it past the knuckle, lets go and draws back, and the diamond catches the light. Then one full turn of a dance | and a promise was made. |
| 54-57 | Dawn | The moon sets on the left, the sun rises on the right | And when the morning came, |
| 57-70 | Wedding | Sun overhead. Temple doorway, courtyard and elephant, the couple walk forward and greet | forever began. |
| 70-75 | Countdown | Balcony, both doves together, live countdown, blessings, family names. Stays until the guest leaves | Every story needs its people. This one needs you. |

## Rules

- **Narration:** the lines read as one story from start to end. Keep them connected when changing any of them.
- **Reading time:** event details stay up for at least 3 seconds, even at 2x speed.
- **Every event** shows its line, name, date, venue, Add to calendar and Directions.
- **Never frozen:** when the guest stops scrolling or presses Pause, petals, birds, lamps and water keep moving.
- **True shapes:** nothing is stretched, on any screen. `node tools/shape.mjs` checks this.
- **The phone comes first.** Most guests will open it there. Check every change on a phone screen before a laptop.
- **Phone and laptop are staged separately.** Laptop: words on the left, couple on the right, doves on the railing or roof. Phone: words on top, couple below, doves at the edges on flowers, lanterns, the elephant and the roof.
- **Doves:** never in front of a person, the map of India, the sun, the moon or event text. Both appear in every scene except the ring close-up.
- **People:** never two drawings of the same person at once.
- **Map:** public/map/world-india-view.json only. All of Jammu and Kashmir, Ladakh, Gilgit-Baltistan and Aksai Chin are inside India.
- **Safety:** never more than 3 flashes a second, and no sudden change in full-screen brightness.
- **Controls:** Play and Pause, a speed slider from 1x to 3x, music, the round chapter menu, and Programme with all five events.
- **Loading:** nothing pops in or goes blank. If the next scene has not arrived, the film waits.
- **Artwork:** do not lower image quality to save loading time.
