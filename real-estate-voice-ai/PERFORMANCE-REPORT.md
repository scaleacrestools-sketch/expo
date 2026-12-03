# Performance report

All numbers below were **measured** with Lighthouse 13.7.0 (bundled Chromium, headless) against the
static export in `out/`, served by `scripts/serve.js` with gzip enabled (the same compression
Netlify applies). Mobile uses Lighthouse's default simulated throttling (Moto G Power class
CPU 4× slowdown, slow 4G); desktop uses the `desktop` preset. Reports (HTML + JSON) are in
`preview/lighthouse/`. Re-run with `bash scripts/test-website/lighthouse.sh`.

## Scores (final build, best of three consecutive runs; range in brackets)

| Category | Mobile | Desktop |
|---|---|---|
| Performance | **98** (96–98) | **100** |
| Accessibility | **100** | **100** |
| Best Practices | **100** | **100** |
| SEO | **100** | **100** |

## Core metrics

| Metric | Mobile | Desktop |
|---|---|---|
| First Contentful Paint | 1.1 s | 0.3 s |
| Largest Contentful Paint | 1.1 s | 0.3 s |
| Total Blocking Time | 160–230 ms | 0 ms |
| Cumulative Layout Shift | 0 | 0 |
| Speed Index | 1.1 s | 0.4 s |
| Time to Interactive | 3.6 s | 0.3 s |

## Transfer budget (15 requests, 433 KiB total, gzipped)

| Type | Size |
|---|---|
| Document (HTML) | 53 KiB |
| Scripts | 235 KiB |
| Fonts (5 subset WOFF2) | 134 KiB |
| Stylesheet | 11 KiB |

No third-party requests, no images in the critical path (hero visual is inline SVG), no video
loaded until "Watch Product Demo" is clicked (`preload="none"` + poster JPEG).

## What was done to get here

1. **Static export** (`output: "export"`): no server, no client-side data fetching.
2. **Self-hosted subset fonts** via `next/font/local` (Latin subset, ~27 KB each) with
   `font-display: swap` equivalents handled by Next; zero layout shift measured.
3. **Lazy hydration of below-the-fold sections** (`components/animations/LazyHydrate.tsx`).
   The server HTML is kept; React hydrates a section when it comes within 800 px of the viewport,
   is targeted by a hash link, is focused or clicked (the click is replayed), and otherwise one
   section at a time in idle time after load. This cut mobile Total Blocking Time from ~310 ms to
   ~160–230 ms and raised the mobile performance score from 93 to 96–98.
4. **Animations are rAF timelines that pause when off-screen** or when the tab is hidden
   (hero story, funnel, workflow, mobile CRM, voice sphere), so they add no main-thread work until
   visible.
5. **No heavy animation library work at load**: `motion/react` is used only for short reveal
   transitions; the sphere is a hand-written canvas renderer.
6. **Compression parity**: the local server gzips HTML/JS/CSS like Netlify does. Before this,
   the uncompressed 450 KB HTML document alone pushed mobile FCP to 3.2 s and the score to 83.

## Remaining opportunities (not required for targets)
- `unused-javascript` reports ~120 KiB of React/Next runtime that a marketing page never
  exercises; removing it would require moving off React, which the brief does not ask for.
- The HTML document (53 KiB gzipped) includes both desktop and mobile hero/section variants.
  Splitting by route would halve it for each device class but adds build complexity.
- Real audio files (not bundled; see QA-REPORT.md) will add ~1–2 MB only on demand (the player
  probes with `HEAD` and loads an MP3 only when played).
