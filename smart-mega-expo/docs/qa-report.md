# QA report

Date: 11 December 2026. All results below were measured on a production build (`next build` + `next start`) on the build machine. Nothing here was measured on a deployed URL, because the site is not deployed yet.

## Automated checks

| Check | Result |
|---|---|
| `npm run typecheck` | Pass, 0 errors |
| `npm run lint` | Pass, 0 errors, 0 warnings |
| `npm test` | Pass, 27 of 27 unit tests |
| `npm run build` | Pass; 41 routes generated |
| Browser sweep: 27 routes × 8 widths (360, 390, 430, 768, 1024, 1280, 1440, 1920) | No horizontal overflow, no console errors, correct status codes (custom 404 returns 404) |
| Internal links (36 unique) | All resolve |
| Functional browser tests | 50 of 50 pass (list below) |

### Functional tests (headless Chromium)

- **Parent registration:** empty submit shows field errors and moves focus to the first one; invalid mobile rejected; valid submit returns the demonstration response; the page says nothing was submitted; no entry pass or QR code is shown; UTM and gclid values travel with the form.
- **Stall enquiry:** stall number and package prefilled from the floor plan link; demonstration response.
- **Floor plan:** 50 stalls; click and keyboard (Enter) open the detail panel with the right package and price; zone filter works.
- **Other UI:** FAQ accordion, schedule tabs (mobile), gallery lightbox open and Escape, mobile menu, sticky mobile bar with WhatsApp and phone, buttons at least 40px tall.
- **Multi-city:** Delhi page shows planned status and no date; `/events/agra` redirects to the 2027 edition.
- **SEO files:** `sitemap.xml`, `robots.txt`, `llms.txt`, calendar `.ics`, Event structured data on the Agra page, one `h1` on the home page.
- **API hardening:** cross-origin POST refused (403); invalid body 422; honeypot rejected; payment order, check-in and export refused without a staff session; unsigned payment webhook refused; rate limit returns 429.
- **Staff area:** redirect when signed out; wrong password rejected; role restrictions enforced in navigation, pages and exports; forged QR pass rejected; all 17 modules render for a super admin; exhibitor report contains only consenting parents; stage change appears in the audit log; pages are `noindex`.

### Lighthouse 12 (local production server)

| Page | Mode | Performance | Accessibility | Best practices | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Home | Mobile | 91 | 100 | 100 | 1.4 s | 0 | 380 ms |
| Home | Desktop | 100 | 100 | 100 | 0.4 s | 0 | 10 ms |
| Agra 2027 | Mobile | 93 | 100 | 100 | 1.5 s | 0 | 330 ms |
| Agra 2027 | Desktop | 100 | 100 | 100 | 0.5 s | 0 | 10 ms |

Lighthouse SEO reads 69 on the preview configuration for one reason: `robots.txt` blocks indexing on purpose. It was not re-measured with indexing switched on. Scores on a deployed site will differ with network and hosting.

## Manual review

Full-page screenshots of 21 pages at 1440px and 390px were reviewed (`deliverables/screenshots/`). Issues found and fixed during QA:

1. Button styles overrode Tailwind's `hidden` utility, which widened the mobile header. Component classes moved into the CSS `components` layer.
2. Header too wide at 430px and at 1280px. Register button hidden below 640px (the sticky bar carries it); navigation tightened.
3. Sponsorship form overflowed by 6px at 360px because of a long select option. Grid children may now shrink.
4. City grid left one card alone on a row. Layout changed and a "Your city next?" card added.
5. A stat wrapped onto two lines on small phones.
6. Floor-plan stalls announced "Available" to screen readers in demonstration mode. Status is now announced only when live.
7. Logo link's accessible name did not match its visible text.

## Not tested

- Real MongoDB, Razorpay, WhatsApp, email and Meta Conversions API calls (no credentials; see `deployment.md` for the staging checklist).
- Real devices, Safari and Firefox. Testing used Chromium only, including mobile emulation.
- Screen readers (VoiceOver, TalkBack, NVDA). Checks were automated plus keyboard.
- Load and concurrency.
- The deployed Netlify build.

## Open items for the organiser

| Item | Effect until resolved |
|---|---|
| Netlify project | No preview URL yet. Steps in `deployment.md`. |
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
- Phase 2 cities are labelled "Planned Expansion" and Phase 3 "Future Edition".
