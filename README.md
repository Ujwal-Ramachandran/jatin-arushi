# Jatin & Arushi

A scroll-driven animated wedding invitation. One film of about 100 seconds that plays by itself or follows the scroll, from Vancouver and Singapore to New Delhi, then Haldi, Engagement & Sangeet, the Wedding and a live countdown. React, TypeScript, Vite, canvas and d3-geo. Static site, no backend. Live at https://jatin-arushi.vercel.app/.

This is MVP 3. STORY.md says what each second must show; check every change against it.

## Run it

Node 22.12 or newer.

    npm ci
    npm run dev      # local preview
    npm run build    # type-check and build dist/

Every push to main redeploys on Vercel (preset Vite, build `npm run build`, output `dist`).

## Where things are

| File | What it controls |
| --- | --- |
| data.ts | Events, venues, times, countdown target, calendar files |
| main.tsx | Story lines (`tale` and `captions` at the top), playback, scrolling, chapters, Programme, family names |
| src/film.ts | Every scene: camera, timing, poses, doves, map, petals, loading order |
| src/images.json | Size of every image. Entries with six numbers are trimmed: full width, full height, then x, y, w, h of the drawn part |
| style.css | Text position and size, controls |
| index.html | Page title and the preview shown when the link is shared (public/og.jpg) |
| public/paint/ | The artwork, in layers. Folders 02 to 11 follow the scenes |
| public/map/ | The only map source allowed |

## Changing things

- **Event details:** edit data.ts. The date and time line in each caption is in `captions` in main.tsx, and the family names are in main.tsx too.
- **Drawings of Jatin and Arushi:** each scene uses one clean drawing of them and moves only the parts that should move (legs, arms, a slow tilt of the head), so faces are never stretched and clothes do not change from frame to frame. The scripts are in tools/poses: walks.py, delhi.py, haldi.py, hands.py (ring close-up) and sways.py (ring, dance, wedding). Run one from the project root with `python3 tools/poses/walks.py <folder of HD character frames>`; that folder stays outside this repo. They write public/paint and src/images.json. Needs Python with numpy, scipy, opencv-python and Pillow.
- **Swapping a drawing of Jatin or Arushi:** put the new drawing in the folder of HD character frames (one folder per scene, kept outside this repo), then run `python3 tools/poses/couple.py <that folder>`. It evens out the colours, makes the in-between drawings that bend one pose into the next so nobody is ever shown twice, and writes public/paint, src/images.json and src/couple.json. Add `--view some-folder` to get contact sheets instead. Needs Python with numpy, scipy, opencv-python and Pillow. tools/poses/walkpoints.py marks the joints on the walking drawings.
- **Shadows:** `grounded` in src/film.ts gives anything standing on a floor its shadow and reflection.
- **Ring close-up:** the layers are in public/paint/09/Hand. The timing is in `ringClose` in src/film.ts, in seconds.
- **Timing:** `starts` and `blends` near the end of src/film.ts set when each scene begins. `holds` at the top sets where the story pauses for reading, and for how long.
- **Birds:** the `stops` lists in src/film.ts, one for phones and one for laptops.
- **Scenery:** draw wide pictures with `cover` (crops) or `band` (repeats), and pillars with `pillar`, so nothing is stretched.
- **Music:** public/melody.mp3, trimmed so the song starts at once. It plays from the moment the page opens; where the browser blocks that, the guest's first tap starts it. It loops, and only the Music and Pause buttons (or leaving the page) stop it.

## Map

public/map/world-india-view.json is Natural Earth, India point of view. India includes all of Jammu and Kashmir, Ladakh, Gilgit-Baltistan and Aksai Chin. Do not use any other map data.

## Tests

Needs Chrome or Chromium and FFmpeg (set CHROME_PATH and FFMPEG_PATH if they are not found).

- `npm test`: controls, links, chapters and the flicker test on the whole film at 390 x 844 and 1440 x 900. Also writes recordings/ and review/.
- `node tools/dense.mjs frames 0.2 30 36`: saves a picture every 0.2 seconds of scene time 30 to 36, for checking animation frame by frame.
- `node tools/shape.mjs`: fails if any picture is stretched, on seven screen sizes.
- `npm run offline`: builds Preview.html, one file that runs without a server.

Flicker limit (WCAG 2.3.1): never more than 3 flashes a second, and no sudden change in full-screen brightness. The test does not cover saturated red, or real phones.

Font and library licences are in notices/.
