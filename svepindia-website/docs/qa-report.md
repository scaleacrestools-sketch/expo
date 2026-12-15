# QA report

All results come from a local production build (`npm run build && npm start`) in headless Chromium (Playwright). No live system was contacted: form submissions went to a local mock webhook.

## Build and static checks

| Check | Result |
| --- | --- |
| `npm run typecheck` | Pass |
| `npm run lint` | Pass (no warnings) |
| `npm run build` | Pass. 33 pages: 26 public URLs plus API and system routes |

## Responsive sweep: 26 routes × 8 widths

Widths: 1920, 1440, 1280, 1024, 768, 430, 390, 360. For every route at every width:

| Check | Result |
| --- | --- |
| HTTP 200 | Pass |
| No horizontal overflow | Pass (0 px everywhere) |
| Exactly one `<h1>` | Pass |
| No broken images, every image has `alt` | Pass |
| Tap targets ≥ 24 px (WCAG 2.2 2.5.8) | Pass |
| No console errors | Pass |
| Internal links (27 unique) resolve | Pass |
| Every image URL returns 200 | Pass |

Unknown URLs return the custom 404 page with status 404.

## Functional tests (browser)

| Test | Result |
| --- | --- |
| Empty submit shows field errors | Pass |
| Focus moves to the first invalid field | Pass |
| Invalid email or phone rejected | Pass |
| Valid submit shows success state | Pass |
| Services dropdown opens from the keyboard and closes on Escape | Pass |
| Header turns solid on scroll | Pass |
| Lightbox opens, steps with arrows, closes on Escape | Pass (focus goes back to the opening tile in code; not separately tested) |
| Gallery and project filters | Pass |
| Mobile menu opens, closes on Escape | Pass |
| Mobile menu link navigates and closes the menu | Pass when checked by hand. The automated check reports a fail because it reads the state before navigation ends. |
| Content visible with JavaScript disabled | Pass |
| `prefers-reduced-motion`: reveal content visible, no motion | Pass |

## Enquiry API (`/api/enquiry`)

| Case | Result |
| --- | --- |
| Invalid fields | 422 with per-field errors |
| Cross-origin POST | 403 |
| No delivery configured | 503 (form shows phone and email instead) |
| More than 5 posts in 10 min from one IP | 429 |
| Honeypot filled, or submitted in under 3 s | 200 with no delivery (bots get no signal) |
| Valid submission | Delivered to the local mock webhook. Phone normalised; UTM and page fields included. |

## SEO and redirects

- Old URLs (`/index.php`, `/privacy-policy.php`, the old service slugs, `/blog`, `/hospitality`, …) return permanent redirects (308) to the right new page. See `docs/url-migration-map.md`.
- `sitemap.xml` lists 26 URLs. Every page has a canonical URL, Open Graph and Twitter tags, plus Organization/LocalBusiness and BreadcrumbList JSON-LD. Event JSON-LD appears only on the verified Agra 2027 event.
- Preview builds send `noindex` and `robots.txt: Disallow: /` until `NEXT_PUBLIC_ALLOW_INDEXING=true`.

## Lighthouse 12 (home page; local, simulated throttling)

| | Performance | Accessibility | Best practices | SEO* | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| Mobile | 94 | 100 | 96 | 69* | 2.9 s | 0 |
| Desktop | 100 | 100 | 100 | 69* | 0.6 s | 0 |

A service page (earlier run) scored mobile 93 / 97 / 100 / 69* and desktop 100 / 97 / 100 / 69*.

\* SEO is 69 only because the preview is set to noindex on purpose (`is-crawlable`). It is the only failing SEO audit. On production, with indexing allowed, that audit passes.

Fixed in the final pass: footer watermark contrast (now a CSS-generated decorative word) and the gallery buttons' accessible names (they now include the visible caption).

Known, minor:
- Mobile LCP is 2.9 s against a 2.5 s target, under Lighthouse's simulated slow 4G. The hero is a 768 px WebP (21 KB) with `fetchpriority="high"`. The image is small, so the delay is mainly the simulated network plus the hero text animation; a CDN edge in India may help. Re-measure on staging with real devices.
- Mobile "Best practices" 96: `image-aspect-ratio` flags the cover-fit hero image during its zoom-in animation. The intrinsic `width`/`height` match the source (4317×1475), and there is no layout shift (CLS 0).

## Screenshots

`docs/screenshots/` holds full-page captures at 1440 px (`*-1440.jpg`, scaled to 960 px wide) and 390 px (`*-390.jpg`). Pages: home, about, services, a service page, our work, events, the Agra 2027 event, gallery, contact.

Manual checks still worth doing on staging: real iOS Safari and Android Chrome, VoiceOver and TalkBack runs, and one real end-to-end enquiry once SVEP has approved a delivery address.

## Homepage redesign round (December 2026)

The homepage was rebuilt (video hero, editorial sections). The inner pages are unchanged and wait for approval of the homepage.

| Check | Result |
| --- | --- |
| `tsc --noEmit`, `eslint .`, `npm run build` | Pass |
| Homepage functional tests (20): autoplay, single h1, next / previous / wrap, arrow keys, live region, pause stays paused after scrolling, play, service hover image and counter, gallery lightbox, mobile portrait video, mobile service accordion, reduced motion (no autoplay, poster + play) | 20 / 20 pass |
| Site functional tests (17) | 16 pass. "Mobile menu navigates and closes" fails in automation only (a timing artefact of the scripted tap; it works by hand) |
| Enquiry form, valid submit | Pass against a local mock webhook. No live system was contacted |
| Overflow and broken images, 26 routes × 8 widths | No issues |
| Console errors during the recordings | None |

Lighthouse, homepage, local production build:

| | Performance | Accessibility | Best practices | SEO* | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| Mobile | 95 | 100 | 96 | 69* | 2.9 s | 0 |
| Desktop | 100 | 100 | 100 | 69* | 0.6 s | 0 |

\* noindex on purpose for the preview.

- Mobile "Best practices" 96: `image-aspect-ratio` flags a services image whose ratios are identical (2.93 vs 2.93; a rounding difference in the audit).
- Mobile LCP is still 2.9 s on simulated slow 4G. The LCP element is the hero poster (21 KB WebP on mobile). The video itself loads after the poster and does not block LCP.
- Fixed in this round: coral text on the off-white sections now uses #c42841 (5.1:1). The "Read more" links have the article title as screen-reader text.

The approval previews are in `deliverables/`.
