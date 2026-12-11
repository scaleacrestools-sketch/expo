# QA report

Date: 11 December 2026. All results below were measured on a production build (`next build` + `next start`) on the build machine. Nothing here was measured on a deployed URL, because the site is not deployed yet.

## Automated checks

These were all re-run after the redesign.

| Check | Result |
|---|---|
| `npm run typecheck` | Pass, 0 errors |
| `npm run lint` | Pass, 0 errors, 0 warnings |
| `npm test` | Pass, 27 of 29 unit tests |
| `npm run build` | Pass |
| Browser sweep: 27 routes × 8 widths (360, 390, 430, 768, 1024, 1280, 1440, 1920) | No horizontal overflow, no console errors, correct status codes (custom 404 returns 404) |
| Internal links (36 unique) | All resolve |
| Functional browser tests | 57 of 57 pass (list below) |

### Functional tests (headless Chromium)

- **Hero registration form (home):** three fields (name, mobile, class) plus consent, like the reference; fully visible above the fold at 1280×900; empty submit shows field errors; valid submit is validated by the API and returns the demonstration response; the card says nothing was submitted.
- **Parent registration page:** field errors with focus moved to the first one; invalid mobile rejected; demonstration response; no entry pass or QR code shown; UTM and gclid values sent with the form.
- **Stall enquiry:** stall number and package prefilled from the floor plan link; demonstration response.
- **Floor plan:** 50 stalls; click and keyboard (Enter) open the detail panel with the right package and price; zone filter works.
- **Other UI:** FAQ accordion, schedule day cards, gallery lightbox open and Escape, mobile menu, sticky mobile bar with WhatsApp and phone, buttons at least 40px tall.
- **Cities:** future cities are hidden: `/events/delhi` returns 404 and no future city is named on the home page, header, footer or sitemap; `/events/agra` redirects to the 2027 edition.
- **SEO files:** `sitemap.xml`, `robots.txt`, `llms.txt`, calendar `.ics`, Event structured data on the Agra page, one `h1` on the home page.
- **API hardening:** cross-origin POST refused (403); invalid body 422; honeypot rejected; payment order, check-in and export refused without a staff session; unsigned payment webhook refused; rate limit returns 429.
- **Staff area:** redirect when signed out; wrong password rejected; role restrictions enforced in navigation, pages and exports; forged QR pass rejected; all 17 modules render for a super admin; exhibitor report contains only consenting parents; stage change written to the audit log.

### Lighthouse 13.8 (local production server)

| Page | Mode | Performance | Accessibility | Best practices | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Home | Mobile | 83 and 91 (two runs) | 97 | 100 | 1.7–2.5 s | 0 | 320–660 ms |
| Home | Desktop | 100 | 97 | 100 | 0.7 s | 0 | 30 ms |
| Agra 2027 | Mobile | 90 | 97 | 100 | 1.5 s | 0 | 400 ms |
| Agra 2027 | Desktop | 100 | 97 | 100 | 0.5 s | 0 | 10 ms |

- **Accessibility is 97, not 100, for one reason:** white text on the orange call-to-action (`#f07a3f`) has a contrast ratio of 2.77, and the orange kicker text (`#c8531c`) on white is 4.45. Both colours are the reference site's exact values and were kept as instructed. Darkening the button to about `#c8531c` would pass WCAG AA; this is a decision for the organiser.
- Lighthouse SEO reads 69 on the preview configuration because `robots.txt` blocks indexing on purpose.
- Scores on a deployed site will differ with network and hosting.

## Comparison with the reference

Both sites were opened in the same browser at 1920, 1440, 1280, 768 and 390 px (`deliverables/comparison/`). Measured values that match at every width: header height (62px pinned, 56px on phones), heading font and size (h1 65.6 / 63.5 / 46.1 / 34.9px), body font and size, button height (42px), text and background colours. Known differences are listed in `reference-design-analysis.md`.

## Manual review

Full-page screenshots of 21 pages at 1440px and 390px were reviewed (`deliverables/screenshots/`). Issues found and fixed in this pass:

1. Eight menu items overflowed the header between 1280 and 1440px. The desktop menu now starts at 1360px; below that the hamburger is used.
2. Banner buttons on the exhibitor page sat under the stats band. Banner padding added when a stats band follows.
3. Three buttons used a class with no style after the colour change. Fixed.
4. The six city cards made a very long column on phones. They are now a swipe row, as on the reference.
5. Logo link's accessible name did not match its visible text.
6. After review feedback: hero form shortened to three fields; hero copy tightened to the reference's structure; light section backgrounds now fade into each other; School Passport section rebuilt around the "5 stamps = 1 lucky draw entry" idea with its own call to action.

## Not tested

- Real MongoDB, Razorpay, WhatsApp, email and Meta Conversions API calls (no credentials; see `deployment.md` for the staging checklist).
- Real devices, Safari and Firefox. Testing used Chromium only, including mobile emulation.
- Screen readers (VoiceOver, TalkBack, NVDA). Checks were automated plus keyboard.
- Load and concurrency.
- The deployed Netlify build.

## Open items for the organiser

| Item | Effect until resolved |
|---|---|
| Netlify project | No preview URL yet: the Netlify connector again refused to create a project on 11 December 2026 (see `deployment.md`). |
| Brochure PDF (not found in the repository or the connected Drive) | "Download brochure" falls back to a WhatsApp request; brand colours follow the written brief; floor plan could not be compared with the brochure |
| Approved floor plan | Plan is schematic. Stall count (50), zones and corner stalls (16, 20, 21, 26, 30, 31) follow the brief; positions are a best layout |
| Official logo | Interim wordmark in use |
| Cancellation and postponement policy, privacy policy, terms | Pages are working drafts and say so |
| Office address and social profiles | None shown |
| Award categories, sponsorship packages and prices, session times | None shown; pages say they will be published |
| Participating schools | None listed; the directory shows the "announced soon" state |
| Production credentials | Site stays in demonstration mode |

## Assumptions made

- Event times are India Standard Time (UTC+5:30).
- Balance for each package = price − ₹20,000 booking amount (₹20,000 basic, ₹25,000 corner), as given in the brief.
- Zone assignment of stalls on the floor plan (day schools on the walls, boarding and preschool islands, sponsor column) is a layout assumption.
- Future cities (Delhi, Gurugram, Ghaziabad, Lucknow, Ahmedabad) are hidden at the organiser's request until an edition is announced; one switch in `src/data/events.ts` shows them again.

## Update: awards section, city check and static preview package

- School Excellence Awards section rebuilt as a dark indigo and gold showcase (home page and `/school-excellence-awards`). No award categories, jury, winners or criteria are stated; the trophy image is labelled a concept visual.
- City check: every public route, `sitemap.xml` and `llms.txt` was fetched and searched for the five hidden cities; none appear. `/events/delhi` returns 404. The cities remain in `src/data/events.ts` behind `SHOW_PLANNED_CITIES`.
- Static preview package (`scripts/build-static-preview.sh`): 31 internal pages crawled with no failed request or page error; the hero form shows the preview-mode notice and sends nothing.
- Walkthrough videos and screenshots were re-recorded from the running site after these changes.
- Not re-measured in this round: Lighthouse scores. Still not tested: real devices, Safari/Firefox, screen readers, live integrations, a deployed build.
