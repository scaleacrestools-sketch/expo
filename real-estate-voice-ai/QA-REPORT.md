# QA report

Date: 2026-12-03. Build: `next build` (static export) from this repository state.
Everything listed as "measured" was run in this environment; nothing is estimated.

## 1. Functional test suite (Playwright)

Command: `npx playwright test --trace off` against `out/` served by `scripts/serve.js`.
Projects: **desktop** (Chromium 1440×900) and **mobile** (Pixel 7 emulation, 390×844, touch).

Result: **28 passed, 4 skipped (viewport-specific), 0 failed.**

| Test | Desktop | Mobile |
|---|---|---|
| All 18 sections render, no horizontal scroll, no console/page errors, fonts/poster load | ✅ | ✅ |
| Navigation dropdowns open on click, close on Escape | ✅ | skipped |
| Mobile menu opens/closes, anchor links work | skipped | ✅ |
| Demo form: validation errors, consent required, loading → success (simulated label) | ✅ | ✅ |
| "Watch Product Demo" opens video modal, no autoplay, poster present, Escape closes | ✅ | ✅ |
| Voice player: play/pause, language switch, seek, transcript highlights, fallback label | ✅ | ✅ |
| "Hear a Sample Call" modal | ✅ | ✅ |
| Product screen selector (5 dashboard screens) | ✅ | ✅ |
| How-it-works step selector / mobile list | ✅ | ✅ |
| Use-case tabs with keyboard (Arrow keys / Home / End) | ✅ | ✅ |
| FAQ accordion (`aria-expanded`) | ✅ | ✅ |
| Comparison table horizontal scroll on mobile | skipped | ✅ |
| Integrations + Omnichannel layout (desktop graph / mobile list) | ✅ | ✅ |
| Hero story animation advances (call → qualification → site visit) | ✅ | ✅ |
| Keyboard focus trap in modals, Escape | ✅ | ✅ |
| `prefers-reduced-motion`: static frames, no timers | ✅ | ✅ |

Known, expected console noise filtered by the suite: the voice player's `HEAD` probe for
`/assets/audio/*.mp3` returns 404 because no audio is bundled (see §5).

## 2. Responsive checks

Viewports checked by screenshot (`scripts/capture-preview/capture.js`) and by the overflow test:

| Viewport | Horizontal overflow | Notes |
|---|---|---|
| 320×568 | none | H1 36px, wraps to 3 lines; comparison table scrolls horizontally |
| 360×780 | none | |
| 375×812 | none | |
| 390×844 (primary mobile) | none | all screenshots in `preview/screenshots/mobile-*` |
| 430×932 | none | |
| 768×1024 | none | two-column feature grid, desktop nav appears at ≥1024 |
| 1440×900 (primary desktop) | none | all screenshots in `preview/screenshots/desktop-*` |
| 1920×1080 | none | used for the review videos |

Measured by `scripts/test-website/viewports.js` (results in `preview/viewports.json`): `window.scrollX` stays 0 after a forced horizontal scroll at every viewport, 0 page errors, H1 36px at 320–390px wide and 66px at ≥1440px.

## 3. Review recordings (measured with ffprobe)

| File | Resolution | Length | Content |
|---|---|---|---|
| `preview/videos/hero-desktop-preview.mp4` | 1920×1080, 25 fps, H.264 | 58 s | one full 27 s hero story loop, button hovers, demo form open/fill/validate/close, second loop |
| `preview/videos/hero-mobile-preview.mp4` | 780×1688 (real 390×844 viewport at 2×), portrait | 60 s | hero story, stacked cards under the building, scroll, demo form |
| `preview/videos/full-website-desktop-preview.mp4` | 1920×1080, 25 fps | 10 min 45 s | all 18 sections top to bottom with slow eased scrolling; nav dropdowns; funnel stages; 5 dashboard screens; 5 workflow steps; voice player play/language/pause + 4 conversation tabs; use-case tabs; FAQ (all 7); demo form open/close; back to top |
| `preview/videos/full-website-mobile-preview.mp4` | 780×1688 (390×844 at 2×), portrait | 13 min 34 s | mobile menu open/close, every section with in-section scrolling, comparison table horizontal scroll, FAQ, demo form |
| `public/assets/videos/product-walkthrough.mp4` / `.webm` | 1920×1080, H.264 / VP9 | 80 s | 11 captioned scenes recorded from the live site, ends with the demo form and a Book a Demo end card; opened by "Watch Product Demo", poster shown, no autoplay |

The hero-mobile clip was trimmed to exactly 60 s at encode time. Recordings are real-time
Playwright captures (not slideshows); scroll speed is deliberately slow, as requested.

All recordings were watched by sampling frames at fixed timestamps (contact sheets kept in the
scratch folder during QA) to confirm that the page, not a slideshow, is shown and that
interactions (tabs, modals, voice playback, FAQ) occur on screen.

## 4. Accessibility checks
- Landmarks: `header`, `main`, `section` with headings, `footer`.
- Tabs follow the WAI-ARIA tabs pattern (roving tabindex, arrow keys, `aria-selected`,
  `aria-controls`).
- Modals: `role="dialog"`, `aria-modal`, labelled title, focus trap, Escape, focus returned.
- Accordion buttons carry `aria-expanded` and control their panels.
- Colour contrast: body text `#17171B` on `#F7F6F3` ≈ 15.6:1; secondary `#62626B` on white
  ≈ 5.6:1; white on purple `#6542F5` ≈ 6.4:1 (all pass WCAG AA).
- Reduced motion honoured globally (`MotionConfig reducedMotion="user"` + CSS rule + timeline hooks).

## 5. Limitations and honest disclosures
1. **No real AI voice audio is bundled.** Generating licensed voice clips with the ElevenLabs
   connector was attempted; one clip was produced (flow `gO9V14s7vDkzGLPnSt62`) but the file could
   not be downloaded because the hosts that serve it (`elevenlabsusercontent.com`, `api.elevenlabs.io`)
   are blocked by this environment's network policy, and a request for an API credential was
   declined. The player therefore runs in **"Simulated transcript playback"** mode, which is
   labelled in the UI and in the amber notice under the player. The sphere's motion in that mode is
   scripted, not audio-derived, and the site never claims otherwise. Dropping the MP3s listed in
   README.md switches it to real audio-reactive playback with no code change.
2. **Integrations are "planned"**, as stated in the section's disclosure text. No integration is
   operational; icons are official marks (simple-icons) or wordmark badges, never letter placeholders.
3. **Demo form is simulated** by default (success state says so). Switch to Netlify Forms via
   `NEXT_PUBLIC_FORM_MODE=netlify`.
4. **All metrics, names and conversations are illustrative** and labelled "Product preview /
   demo data" in the UI; no client results are claimed.
5. **Attio and Agenly could not be inspected** from this environment (see DESIGN-RESEARCH.md).
6. **Reference images were not available** in the session; the hero building and voice sphere are
   original interpretations of the brief's descriptions.
7. **Netlify deployment**: a Netlify project named `real-estate-voice-ai-preview`
   (https://app.netlify.com/projects/real-estate-voice-ai-preview, URL
   `https://real-estate-voice-ai-preview.netlify.app`) was created through the Netlify connector,
   but the upload step could not run: the build environment's network policy blocks the Netlify
   upload host, so the `@netlify/mcp` deploy command failed with `fetch failed`. **The site is
   therefore still empty and the URL above is not live yet.** Either drop `netlify-preview.zip`
   onto that project's *Deploys* page, or run `npx netlify-cli deploy --dir=out --prod --site c76475a5-356d-405e-ab47-bfbb19be1519`
   from a machine with normal network access (see NETLIFY-DROP.md).

## 6. Performance
See PERFORMANCE-REPORT.md for measured Lighthouse results.
