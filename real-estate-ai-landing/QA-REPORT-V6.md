# Visual QA and Testing — V6

**Date:** 3 Dec 2026. Production build (`vite build` + `vite preview`) in Playwright Chromium 1.63.

## Automated tests

`tests/v6.spec.ts` adds 21 tests; the whole suite was run after the last change: **115 passed, 4 skipped** (the 4 are existing mobile-only tests that skip themselves on the desktop project, as before). The current website's 94 tests are unchanged and still pass.

The V6 tests check:
- every V6 route loads with no console or page errors, and the homepage still renders its own hero and never loads V6;
- the review page has five concepts, each with a prototype link, desktop and phone previews and three reference images, and every image on the page loads;
- each concept: exactly one H1 with the approved headline, the approved description, all five capabilities, Book a Demo opens the form, Watch Product Demo opens the video, Hear a Sample Call starts the real recording;
- Concept 01: play, pause, language and scenario switch the recording and the captured fields; 02: scenario switches the audio and captions follow; 03: the artwork is labelled illustrative and the visit card confirms; 04: the story advances by itself and any step can be picked; 05: inbox filter and status advance;
- reduced motion shows the final states;
- the full page has the 18 sections in order, one H1, and the funnel toggle, date range, voice tabs, use-case tabs, 12 planned integrations, FAQ, comparison (table on desktop, switch on phones) and demo form all work;
- **no horizontal overflow and no text or control cut off** at 320, 360, 375, 390, 430, 768, 1280 and 1440 px on all seven V6 routes.

## Manual visual review

Each concept was inspected at 1440 × 900, 1920 × 1080 and 390 × 844, and the full page at 1440 and 390 px, section by section; then every video was checked frame by frame from contact sheets.

### Defects found and fixed during V6

| Defect | Fix |
|---|---|
| Dark hero headline invisible (a V6 colour rule overrode Tailwind's white) | Colour rule given zero specificity |
| Concept 01 result card overlapped the player | Result moved to a strip under the card's lower edge |
| Concept 01 qualification labels ran together ("ConfigurationBudget") at 1440 px | Wider first column; labels truncate rather than touch |
| Concept 02 sphere looked like a planet and was sparse | More points, rippling latitude lines, no orbits |
| Concept 02 blank with reduced motion | Repaints once on resize when the loop is not running |
| Concept 03 tower gradients missing on phones (duplicate SVG ids) | Unique ids per instance |
| Concept 03 navigation wrapped and squeezed the logo | Compact navigation; capability list no longer collides with the visit card |
| Concept 04 step labels collided on phones ("QualificationWhatsApp") | On phones only the current step is labelled |
| Concept 04 left an empty band under the stage at 1920 × 1080 | Taller stage and padding at that size |
| Concept 05 bento cut off below the fold at 1920 × 1080 | Denser scale at that size, tighter rows; it now fits in one screen |
| "Book a Demo" in the concept navigation clipped at 320 px | Smaller padding, arrow hidden below 360 px |
| Dark empty band under short heroes | Page background set per route |
| Features dark tile turned white | Explicit colour |
| A chip class overrode `hidden` | Important modifiers |
| Lighthouse colour-contrast failures (grey labels, dimmed rows, chip text) | Darker greys, no opacity dimming on text |
| Inbox table rows missing cell roles | `columnheader` and `cell` roles added |

### Known, not fixed

- In Mobile CRM, the existing ProfileScreen phone component (reused from the current site) truncates the "Visit booked" chip to "Visit book…" at its narrowest width. It is the current site's component and was left unchanged.
- The Concept 01 videos were recorded just before two small refinements (the qualification strip's first column was widened and its result line no longer dims before the call ends). The screenshots show the final version.
- Concept 02's videos are larger files (18–23 MB) because the particle sphere changes every frame.

## Accessibility

Lighthouse accessibility is **100** on every V6 route (mobile and desktop) after the fixes. Every control is a real button or link with a visible focus state; tabs and radio groups expose their selected state; the sample-call line is a polite live region; motion respects `prefers-reduced-motion`; nothing plays sound until the visitor presses a play control.

## Not done

- The project has no lint script, so linting was not run. Type checking runs as part of the build and passes.
- Browsers other than Chromium were not tested in this environment.
