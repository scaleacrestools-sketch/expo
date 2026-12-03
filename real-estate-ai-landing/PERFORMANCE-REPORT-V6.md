# Performance Report — V6

**Measured:** 3 Dec 2026, Lighthouse 12 (default simulated throttling: mobile = slow 4G and 4× CPU; desktop preset), on the production build served locally (`vite build` + `vite preview`). Lab data only; re-measure after deploying.

## Results after the fixes below

Scores are Performance / Accessibility / Best practices / SEO.

| Route | Device | Scores | LCP | FCP | TBT | CLS | Bytes |
|---|---|---|---|---|---|---|---|
| `/v6/site` | mobile | 90 / 100 / 100 / 100 | 3.4 s | 2.1 s | 0 ms | 0 | 370 KB |
| `/v6/site` | desktop | 100 / 100 / 100 / 100 | 0.7 s | 0.5 s | 0 ms | 0 | 370 KB |
| `/v6/concept-01` | mobile | 89 / 100 / 100 / 100 | 3.5 s | 2.1 s | 10 ms | 0 | 370 KB |
| `/v6/concept-01` | desktop | 100 / 100 / 100 / 100 | 0.7 s | 0.5 s | 0 ms | 0 | 370 KB |
| `/v6/concept-02` | mobile | 92 / 100 / 100 / 100 | 3.1 s | 2.1 s | 10 ms | 0 | 296 KB |
| `/v6/concept-02` | desktop | 100 / 100 / 100 / 100 | 0.6 s | 0.5 s | 0 ms | 0 | 296 KB |
| `/v6/concept-03` | mobile | 92 / 100 / 100 / 100 | 3.0 s | 2.0 s | 0 ms | 0 | 296 KB |
| `/v6/concept-03` | desktop | 100 / 100 / 100 / 100 | 0.6 s | 0.5 s | 0 ms | 0 | 296 KB |
| `/v6/concept-04` | mobile | 93 / 100 / 100 / 100 | 3.0 s | 2.0 s | 0 ms | 0 | 296 KB |
| `/v6/concept-04` | desktop | 100 / 100 / 100 / 100 | 0.6 s | 0.5 s | 0 ms | 0 | 296 KB |
| `/v6/concept-05` | mobile | 92 / 100 / 100 / 100 | 3.0 s | 2.0 s | 0 ms | 0 | 296 KB |
| `/v6/concept-05` | desktop | 100 / 100 / 100 / 100 | 0.6 s | 0.5 s | 0 ms | 0 | 296 KB |
| `/v6` (review page) | mobile | 90 / 100 / 100 / 100 | 3.4 s | 2.1 s | 0 ms | 0 | 680 KB |
| `/v6` (review page) | desktop | 100 / 100 / 100 / 100 | 0.8 s | 0.5 s | 0 ms | 0 | 1,062 KB |
| `/` current site | mobile | 96 / 100 / 100 / 100 | 2.1 s | 1.7 s | 180 ms | 0 | 242 KB |
| `/` current site | desktop | 100 / 100 / 100 / 100 | 0.4 s | 0.4 s | 10 ms | 0.001 | 242 KB |

Repeat mobile runs were within ±0.1 s LCP and ±2 points. The first measurement of `/v6/site`, before any change, happened to read 3.1 s LCP; every run since (with and without the font changes) reads 3.3–3.8 s, so that first run looks like an outlier. Preloading only the sans fonts was also tried: LCP was the same (3.3–3.4 s) and FCP worse (2.4–2.6 s), so the serif preload was kept.

## Against the targets used since V4

| Target | V6 result |
|---|---|
| Desktop performance ≥ 95 | **Met** on every route (100) |
| Mobile performance ≥ 90 | **Met** on five of seven V6 routes; `/v6/concept-01` is 89 and `/v6/site` 89–90 |
| LCP ≤ 2.5 s (mobile) | **Not met** on the V6 routes (3.0–3.5 s). Met on desktop (0.6–0.8 s). |
| CLS ≤ 0.1 | **Met** (0 on mobile) |
| TBT | 0–60 ms; lower than the current site |

## Why mobile LCP is higher, and what was done

The V6 pages are a **review build**: they are a separate chunk loaded after the current site's main bundle, so a phone downloads the main bundle, then the V6 chunk, then the V6 fonts, before it can paint the headline (the LCP element on every route). On the current site the hero is in the main bundle, which is why `/` reaches 2.1 s.

Fixes made in V6:

| Change | Effect |
|---|---|
| V6 fonts are requested at page start on `/v6` routes only (a small inline script in `index.html`), instead of after the V6 chunk; Concepts 02–05 skip the serif they do not use | FCP 2.4–3.3 s → 2.0–2.1 s on every V6 route. LCP on Concepts 02–05 did not change (2.9–3.1 s before and after); it is set by the chunk chain, not the fonts |
| Fraunces (serif, upright and italic) reduced to the weights used (300–600) at a fixed optical size | 149 KB → 74 KB; Concept 01 LCP 3.9 s → 3.3–3.5 s, bytes 442 → 370 KB |
| Colour-contrast and table-role fixes | Accessibility 91–97 → 100 |

**When a concept is chosen,** building it into the main bundle (as the current hero is) removes the extra round trip and is expected to bring mobile LCP back to the 2.1–2.5 s range of the current site. That is the main remaining step, and it is part of finalising, not of this review.

## Bundle and media

| Asset | Size before compression (gzip) |
|---|---|
| V6 chunk (all five concepts, review page, full page) | 134 KB (34 KB) |
| V6 CSS | 5.5 KB (1.9 KB) |
| V6 fonts | Geist 29 KB, Geist Mono 23 KB, Fraunces 33 KB + italic 41 KB |
| Main JS / React / Motion (shared with the current site) | 173 KB / 142 KB / 53 KB |
| Review images (`/v6/shots`, `/v6/ref`) | 1.7 MB, loaded only on `/v6`, lazily |

- Sample-call audio loads only when play is pressed (or for the silent preview's waveform, which uses pre-computed timings, not the audio file).
- Animations pause when off-screen; the Concept 02 canvas stops when hidden and renders once with reduced motion.
- **Not in the site bundle:** all 12 review videos (99 MB) and the moodboards. They are in `preview/v6/` and in the review package only.
