# Jatin & Arushi

## Publish

Upload **only the contents of dist/** to a static web host, keeping assets/ and index.html together. Serve over HTTPS. No backend or environment variables are needed. The build uses relative paths and works under a subdirectory. Do not publish the archive root, private brief, source portrait or test logs. The portrait used in og.jpg is public when deployed.

For Vercel select Vite, use npm ci and npm run build, and set the output directory to dist. For social previews, change the relative og:image value in index.html to the absolute HTTPS URL of og.jpg once the domain is known, then rebuild. The invitation is public to anyone with the link unless you configure host access controls.

## Develop

Use Node 22.12+ or Node 24 and npm. Run npm ci, then npm run dev. Run npm run build for strict type checking and static export. To preview the built site run npx vite preview --port 4173 and open http://localhost:4173 in a browser. Opening index.html directly from disk can block module scripts.

Tests start their own server (no preview needed): `npm test` builds first (pretest), then runs the analyser self-check, the WCAG 2.3.1 flicker test (tests/flicker.mjs, full film at 30 fps at 390x844 and 1440x900; serves dist/ if present, `--dev` forces the Vite dev server) and the interaction checks (test.mjs). `npm run record` writes recordings/film-390.webm and film-1440.webm. Chromium is found automatically (PLAYWRIGHT_BROWSERS_PATH or CHROME_PATH override). `node tools/shoot.mjs 1440 900 0,12,30` saves screenshots at film times.

## Edit

- data.ts holds event records, playback defaults, date conversion, calendar encoding and invitation copy. All event timestamps are UTC. The ceremony illustration is symbolic. The guest directions lead to New Delhi. RSVP is disabled.
- main.tsx renders the one world, landing, doves and controls (or the calm page under reduced motion). src/film/plan.ts holds the beat times; src/engine/film.ts scrubs the one master timeline with a single ScrollTrigger, Lenis and autoplay. style.css defines depth, pose masks and typography.
- Replace public/melody.mp3 with licensed audio and rebuild. The included original synthesized plucked loop is a placeholder. To reproduce it run python score.py with NumPy and encode /tmp/song.wav using ffmpeg. Browser audio requires interaction.
- art/ contains original generated sheets. The runtime uses WebP exports in public/. On Linux with ImageMagick 6, bash cut.sh recreates crops, bash parts.sh exports selected pose masks and node manifest.mjs refreshes the layer inventory. Save any manual art edits before regenerating. Resizing may vary with the encoder version.
- See docs/progress.md and docs/QA.md before production sign-off. The source brief contains private references. Use only artwork and music you have rights to distribute.
