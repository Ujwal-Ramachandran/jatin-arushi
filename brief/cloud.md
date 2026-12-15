# Master agent instructions — Jatin Gupta weds Arushi Goswami

Act as a premium wedding motion-design studio and senior frontend engineer. Build a continuous illustrated film driven by scroll, not a template, slideshow or stack of generic cards. Follow README reference hierarchy strictly. Do not substitute the previous scaffold for the final experience. Read all companion files before creating art or code. Use the approved faces exclusively. Research architecture before generating backgrounds; distinguish symbolic scenes from actual venues.

## Story and copy
01 Two skies: Vancouver (Canada) and Singapore (Marina Bay Sands). Two white doves fly toward Delhi. Three lines: “She flew in from Canada.” / “He flew in from Singapore.” / “Two doves set out for the same city.” They pursued higher education abroad; do not imply they grew up there.
02 Delhi: doves land on a garden railing before Birla Mandir (Laxminarayan Temple). Camera pans down to couple on a garden bench. Names write in: “Jatin & Arushi”. Invite guests to their wedding.
03 Haldi: daytime, playful yellow, marigolds and turmeric.
04 Sangeet: same illustrated garden at dusk into visible night, dancing and fairy lights.
05 Shaadi: daylight, faithful Guruvayur Temple-inspired ceremonial scene with diyas, petal path and traditional Kerala architecture. Actual event is in Delhi, not Kerala.
06 Countdown and blessings: live timer to 23 January 2027 00:00 IST (22 January 2027 18:30 UTC). “We look forward to your presence and blessings”. Sign off “With love, Rajesh Kumar and Sangeeta Gupta; Shashi Bhushan and Bharti Goswami.”

## Authoritative event config
| Event | Tagline (suggested) | Date | IST | Venue | Address |
|---|---|---|---|---|---|
| Haldi | Coloured in sunshine | Saturday 23 January 2027 | 12:00 pm–3:00 pm | Lower Lawn, Hotel Samrat | Kautilya Marg, Chanakyapuri, New Delhi |
| Sangeet | A night of rhythm and revelry | Saturday 23 January 2027 | 6:30 pm onwards | The Kautilya, Hotel Samrat | New Delhi |
| Wedding / Shaadi | The beginning of forever | Sunday 24 January 2027 | 10:00 am–3:30 pm | Lilly Pool Lawn, The Ashok | 50-B Chanakyapuri, New Delhi |

Store all copy, scene labels, dates, UTC timestamps, venue queries, parents, optional RSVP (enabled=false), music and playback settings in one strict typed config. Sangeet has no supplied end time; do not invent one. Render IST and guest-local date/time with timezone label using Intl.DateTimeFormat; handle date rollover. Directions opens Google Maps search with encoded venue/address. Generate .ics client-side with unique UID, DTSTAMP, UTC DTSTART and DTEND where supplied, escaped text and CRLF; omit DTEND for Sangeet. No backend.

## Engineering
React + TypeScript strict + Vite; GSAP ScrollTrigger and Lenis. One component per scene; shared scroll engine and asset manifest. Suggested structure: src/scenes/{TwoSkies,Delhi,Haldi,Sangeet,Shaadi,Countdown}.tsx; src/config/wedding.ts; src/engine/{scroll,choreography,autoplay}.ts; src/components/{navigation,characters,effects,shared}; src/utils/{calendar,timezone}.ts; public/assets/{characters,backgrounds,birds,effects,audio}; docs/character-art-prompts.md. Keep rig transforms independent of art files. No backend. Vercel-ready static deployment, include README and lockfile.

Typography: Pinyon Script antique gold for names/event titles; Cormorant Garamond body and italic taglines; Marcellus small widely spaced capitals for labels/dates. Dark olive for readable small text. Preserve airy letterpress aesthetic.

Desktop left numbered index with progress line and dove marker; mobile right slim dot rail with current label and invisible 44px hit areas. Click glides to scene. Play/Pause, 0.5x/1x/2x, pauses at cards; wheel/touch/key input cancels playback immediately (do not cancel on playback control itself). Music preference on by default but audio starts only after explicit permitted gesture; provide mute toggle, original/licensed placeholder Indian instrumental, no copyrighted track without rights. Live countdown updates once per second and clamps at zero. Keyboard accessible controls, visible focus, no scroll traps.

## Delivery gates
Build skeleton first internally, then replace all art placeholders before delivery. Test 360/390/430px and 1440px; desktop extends garden into margins, never stretches characters. Reduced motion disables pinning, autoplay and heavy effects while preserving every detail. Loading dove with bounded duration; lazy load later scenes and reserve dimensions. OG image 1200x630, title, description, favicon; final absolute OG URL configurable by host. Run npm install, typecheck, production build, browser smoke tests and Lighthouse mobile. Target 60 fps mid-range Android, performance/accessibility >=90, CLS 0; report actual results and limitations, never fabricate. Check event data, timezone rollover, ICS, navigation, audio consent, countdown, touch and keyboard. Deliver full source, assets, build instructions and QA report. If a tool cannot generate layered art or verify a target, state the gap explicitly rather than silently flattening or claiming success.
