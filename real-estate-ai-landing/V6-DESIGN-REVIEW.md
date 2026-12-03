# V6 — Five Hero Concepts and an Improved Full Page

**Status:** for review and selection. Nothing here replaces the current website: `/` and every earlier route are unchanged, and the live site (clever-lily-314dde.netlify.app) was not touched.

## Where everything is

| What | Route (in the preview package or `npm run dev`) | Files in the repository |
|---|---|---|
| Design review page (all five concepts, previews, palettes, type, motion, references, links) | `/v6` | `src/v6/Review.tsx` |
| Concept 01 — Premium Editorial Voice AI | `/v6/concept-01` | `src/v6/Hero01.tsx` |
| Concept 02 — Immersive Voice Experience | `/v6/concept-02` | `src/v6/Hero02.tsx`, `VoiceSphere.tsx` |
| Concept 03 — Real Estate Meets Voice AI | `/v6/concept-03` | `src/v6/Hero03.tsx`, `Skyline.tsx` |
| Concept 04 — Interactive Product Story | `/v6/concept-04` | `src/v6/Hero04.tsx` |
| Concept 05 — Premium Enterprise SaaS | `/v6/concept-05` | `src/v6/Hero05.tsx` |
| Improved full page, all 18 sections (Concept 01 hero) | `/v6/site` | `src/v6/Site.tsx`, `src/v6/site/*` |
| The same page under another hero | `/v6/site?hero=2` … `?hero=5` | |
| Current website (unchanged) | `/` | |

All V6 code is one lazily loaded chunk (134 KB, 34 KB compressed). The homepage never downloads it.

## Review media (`preview/v6/`)

| Folder | Contents |
|---|---|
| `heroes/` | `hero-concept-0N-desktop.png` (1920 × 1080), `hero-concept-0N-mobile.png` (390 × 844 at 2×), `hero-concept-0N-mobile-full.png` (whole hero on a phone) |
| `moodboards/` | `moodboard-0N.jpg`: three reference captures with what was taken from each, the result on desktop and phone, palette and type |
| `reference/` | First-screen captures of the ten reference sites that could be opened (desktop and phone) |
| `site/` | `full-website-desktop-v6.jpg`, `full-website-mobile-v6.jpg`, and each of the 18 sections as its own PNG in `desktop/` and `mobile/` |
| `review-page-desktop.jpg`, `review-page-mobile.jpg` | The `/v6` review page |
| `videos/` | Ten hero videos and two full-page videos (below) |

## Videos

Recorded from the working pages in a real browser, in real time: every frame keeps the time the browser drew it and the video is rebuilt at a constant 30 fps, so nothing is sped up. Each opens on the untouched design (about 6 seconds) before anything is touched.

**They have sound.** Whenever the page played a sample call, the same licensed recording was placed in the video's audio track at that moment, with its start point, pauses and language switches. Silent stretches are the parts where no call was playing.

| File | Size | Length | What happens |
|---|---|---|---|
| `hero-concept-01-desktop.mp4` | 1920 × 1080 | 57 s | Hover on the three actions; play the call; captured fields fill; Site Visit Booking call; Hinglish; result card; Database Reactivation |
| `hero-concept-01-mobile.mp4` | 390 × 844 at 2× | 49 s | Scroll to the voice card; play; result card; site-visit call in Hindi |
| `hero-concept-02-desktop.mp4` | 1920 × 1080 | 54 s | Hover on actions; press the sphere; captions follow the voice; another scenario; Hindi; reactivation |
| `hero-concept-02-mobile.mp4` | 390 × 844 at 2× | 45 s | Sphere played; another scenario in Hinglish; actions below |
| `hero-concept-03-desktop.mp4` | 1920 × 1080 | 53 s | Call pill played; windows light; qualification card; site-visit card picks day, slot, confirms |
| `hero-concept-03-mobile.mp4` | 390 × 844 at 2× | 42 s | Banner call played; copy; qualification and site-visit cards |
| `hero-concept-04-desktop.mp4` | 1920 × 1080 | 61 s | The six scenes run by themselves; the call scene is played; scenes picked by hand; CRM record grows |
| `hero-concept-04-mobile.mp4` | 390 × 844 at 2× | 48 s | Stage runs; call played; WhatsApp, visit and CRM scenes tapped; record |
| `hero-concept-05-desktop.mp4` | 1920 × 1080 | 56 s | Capability index outlines each tile; inbox filters; call played; Hinglish |
| `hero-concept-05-mobile.mp4` | 390 × 844 at 2× | 50 s | Call tile played in Hindi; inbox filter; site visits; reactivation |
| `full-website-desktop-v6.mp4` | 1920 × 1080 | 5 min 2 s | All 18 sections in order, each entered, held and walked; demo form; call played; funnel, range, steps, voice tabs and language, channels, features, use cases, integrations, FAQ |
| `full-website-mobile-v6.mp4` | 390 × 844 at 2× | 6 min 6 s | The same on a phone: menu, demo form, every section, phone tabs, the "vs Basic IVR" switch, FAQ, final form |

The videos are not in the website bundle. They are in `preview/v6/videos/` and in the review package.

## Preview package (Netlify-ready)

`deliverables/v6-preview-package.zip` is a complete site folder: drop it on Netlify (or any static host) and the routes above work. It is the production build plus `/v6/videos/` (the ten hero videos) and `/v6/moodboards/`, so every link on the review page plays. The two full-page videos are in `deliverables/v6-full-page-videos.zip` (GitHub's 100 MB file limit); unzip them into the package's `v6/videos/` folder to make the "Full page video" links work too.

Deploy it to a **new** Netlify site (or a branch deploy) so the existing site stays as it is.

## Reports

- `DESIGN-RESEARCH-V6.md` — what was inspected, what could not be, and what each concept took from which reference
- `CONTENT-CORRECTIONS-V6.md` — content audit and the changes made
- `QA-REPORT-V6.md` — visual QA, tests and what was fixed
- `PERFORMANCE-REPORT-V6.md` — Lighthouse results and bundle sizes

## Recommendation

**Concept 01 for the page, with Concept 04 as the How It Works section.** 01 is the clearest and most distinctive: the visitor hears the agent and sees the buyer qualified in the first screen, with a premium editorial feel no competitor in the research uses. 03 has the strongest real-estate identity and is the alternative if that matters more than voice; it would benefit from a licensed photograph in place of the illustration. 02 is the most memorable but shows no product. 05 is the safest enterprise option.

`/v6/site` already shows the full page under 01, and `?hero=2…5` shows it under any other, so the choice can be made on the whole page, not only the first screen.
