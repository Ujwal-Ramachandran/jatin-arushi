Read README.md for the project overview and STORY.md for the film. Then change the existing site so it matches STORY.md, using the frames, stills, dove and map in public/assets/v2 (see its README). Do not generate or edit art.

Changes:
1. Replace the current film with the beats in STORY.md, scrubbing the v2 frames on a canvas. Preload and decode every frame behind a short loader so nothing ever pops in or goes blank. On wide screens draw the portrait frame in a centred stage with the same frame blurred behind it.
2. Build the globe (d3-geo and topojson-client) from map/world-india-view.json only.
3. Add the sun and moon arc, the drifting motes and falling petals, the live countdown overlay, and the Calendar and Directions buttons per event.
4. Keep Play/Pause, speed and the round index button, updated to the new beats.
5. Remove the reduced-motion calm version. Everyone gets the full film.
6. Move code and assets the new film no longer uses to legacy/ instead of deleting them.

When it is built:
- npm run build and npm test (including the flicker test at 390x844 and 1440x900) must pass.
- Record the whole film at 390px and 1440px with npm run record and step through it.
- Go through STORY.md line by line against the recording and screenshots, fix anything that does not match, and repeat until every beat, control, the map rule and the safety rules hold. Then list each STORY.md beat with a screenshot as proof.
- Update README.md if anything about running or editing the project changed, then commit and push.
