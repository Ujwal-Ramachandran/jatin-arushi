# Story

What the film must show. Check the site against this after every change. Event details live in data.ts.

One continuous film, about 100 seconds at normal speed. It plays by itself or follows the scroll, forwards and backwards. The times below are scene times: the numbers used in src/film.ts, before the reading pauses are added.

| Scene time | Scene | What the viewer sees | Words |
|---|---|---|---|
| 0-3 | Invitation | Names, dates, Play, two doves on a branch | Together with our families |
| 3-10 | Two cities | Arushi walks in on the Vancouver shore, Jatin on the Singapore shore, a dove on each railing. Planted feet do not slide, arms swing opposite the legs | Two shores, two skies, one sea between, |
| 10-13 | Take-off | They look up. Both doves take off together, at the same height and pace | two birds took wing at the day's last gleam, |
| 13-22 | Journey | A globe turns from the two cities to India, fully visible | past sleeping hills and silver foam, / each one certain the other was home. |
| 22-26 | Landing | Both doves land on the bridge in Delhi | In Delhi, at last, their wings came to rest. |
| 26-30 | Delhi | Pull back to Birla Mandir and the couple on the bench. Their heads tilt slowly towards each other and they smile. Phone: temple left of centre with open sky after its steps, peacock strolls along the bridge from the right. Laptop: temple on the right, peacock strolls in beside the bench | Together with our families, we invite you to celebrate our wedding |
| 30-41 | Haldi | She reaches up and puts turmeric on his cheek; they smile, and laugh every few seconds. Marigold petals burst up from both corners and rock their way down. The light turns golden | Gold on her fingers, gold on his cheek, |
| 41-44 | Dusk | The horizon burns around the setting sun, then cools as the moon rises. Each light lays its own path on the water | The sun bowed low for the moon to speak: |
| 44-54 | Engagement & Sangeet | Moon overhead. Close-up with the lakeside blurred behind: he holds the ring between finger and thumb, slides it over her ring finger, eases it past the knuckle, lets go and draws back, and the diamond catches the light. Her hand shows all five fingers. Then a slow dance, hands raised together, hair and lehenga swaying | a ring, a dance, a whispered yes, |
| 54-57 | Dawn | The moon sets on the left, the sun rises on the right | and morning came in its wedding dress. |
| 57-70 | Wedding | Temple doorway, courtyard and elephant. They walk forward in step with folded hands, he bows, she bows in answer, both rise smiling | Two hands folded, one life begun. |
| 70-75 | Countdown | Balcony, both doves together, live countdown, family names. Stays until the guest leaves | The lamps are lit, the garlands too, and all that's missing is you. / Come, bless us with your presence, and be part of our forever. |

## Rules

- **Narration:** the lines read as one story from start to end. Keep them connected when changing any of them.
- **Reading time:** event details stay up for at least 3 seconds, even at 2x speed.
- **Every event** shows its line, name, date, venue, Add to calendar and Directions.
- **Never frozen:** when the guest stops scrolling or presses Pause, petals, birds, lamps and water keep moving.
- **True shapes:** nothing is stretched, on any screen. `node tools/shape.mjs` checks this.
- **The phone comes first.** Most guests will open it there. Check every change on a phone screen before a laptop.
- **Phone and laptop are staged separately.** Laptop: words on the left, couple on the right, doves on the railing or roof. Phone: words on top, couple below, doves at the edges on flowers, lanterns, the elephant and the roof.
- **Doves:** never in front of a person, the map of India, the sun, the moon or event text. Both appear in every scene except the ring close-up.
- **People:** never two drawings of the same person at once. Faces must look like Jatin and Arushi; leave out any drawing that does not. Never stretch or morph a face: tilt the whole head, slowly.
- **Grounding:** everyone standing on a floor has a contact shadow, a cast shadow away from the sun or moon, and a faint reflection on polished stone.
- **Petals:** never across a face or event text.
- **Map:** public/map/world-india-view.json only. All of Jammu and Kashmir, Ladakh, Gilgit-Baltistan and Aksai Chin are inside India.
- **Safety:** never more than 3 flashes a second, and no sudden change in full-screen brightness.
- **Controls:** Play and Pause, a speed slider from 1x to 3x, music, the round chapter menu, and Programme with all five events.
- **Loading:** nothing pops in or goes blank. If the next scene has not arrived, the film waits.
- **Artwork:** do not lower image quality to save loading time.
