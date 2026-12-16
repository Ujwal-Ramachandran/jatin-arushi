# Jatin & Arushi

A scroll-driven animated wedding invitation: a short film that plays as you scroll, from Vancouver and Singapore across a globe to New Delhi, then through Haldi, Sangeet and the Wedding to a live countdown. React + TypeScript + Vite, GSAP ScrollTrigger and Lenis. Static site, no backend, deployed on Vercel.

## Start here

- **STORY.md**: what the film must show, beat by beat. It is the reference for checking the finished site and overrides brief/ and older docs.
- **prompt.md**: the next set of changes to make. Give it to your coding agent as is.
- **data.ts**: names, dates, venues, times, parents, calendar encoding and invitation copy. All event timestamps are UTC.
- **public/assets/v2/**: the art for the current film (frames, stills, dove, map). Its README lists what each folder holds and the frame where each scene starts.

## Status

The site in src/ is the previous build (one painted world with puppet characters). It is being replaced by a frame-scrubbed film made from the v2 frames, as described in STORY.md and prompt.md. The v2 frames are 390x844 placeholders; sharper art can replace them later with the same file names and no code changes.

## Map

The globe must use public/assets/v2/map/world-india-view.json only (Natural Earth, India point of view). India includes all of Jammu and Kashmir, Ladakh, Gilgit-Baltistan and Aksai Chin. Do not add any other world data or boundary lines.

## Develop

Use Node 22.12+ or Node 24 and npm. Run npm ci, then npm run dev. npm run build does strict type checking and a static export. To preview the build run npx vite preview --port 4173 and open http://localhost:4173.

npm test builds first, then runs the WCAG 2.3.1 flicker test (tests/flicker.mjs, the full film at 30 fps at 390x844 and 1440x900) and the interaction checks (test.mjs). npm run record writes recordings/film-390.webm and film-1440.webm. node tools/shoot.mjs 1440 900 0,12,30 saves screenshots at film times. Chromium is found automatically (PLAYWRIGHT_BROWSERS_PATH or CHROME_PATH override).

## Publish

Every push to main redeploys on Vercel (preset Vite, build npm run build, output dist). No environment variables are needed. For social previews, set og:image in index.html to the absolute HTTPS URL of og.jpg once the domain is final.

## Notes

- Keep the repo private: brief/ and references/ hold private reference portraits.
- public/melody.mp3 is a placeholder loop; replace it with licensed audio if music is wanted.
- legacy/ (once created) holds code and assets the new film no longer uses.
- No em dashes in any site copy.
