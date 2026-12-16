# QA test report

Date: 16 Dec 2026. Build: `next build` (production) served with `next start` on port 3100. Browser: Chromium (Playwright 1.63).

**Safety:** every test blocks all third-party hosts and intercepts the lead API (`/api/v1/lead/create`) and the webhook (`/api/placement-application`). No real lead, message, booking or payment was created. Test data uses `test.applicant@example.com` and `9876543210`.

## 1. Summary

| Area | Result |
|---|---|
| Type check (`tsc --noEmit`) | Pass |
| Production build | Pass, all 9 routes |
| E2E (Playwright), desktop 1440×900 + Pixel 7 | **52 passed, 0 failed, 4 skipped**. The skips are viewport-specific tests that run on the other project. Final run after the last code change: 52/52; the four runs before it were also green. |
| Responsive, 9 widths (320–1920) | No horizontal overflow and no page errors on any page or state (`scripts/screenshots.mjs`) |
| Lighthouse accessibility | 100 on every page, mobile and desktop |
| Lighthouse best practices | 100 on every page |
| Real API / webhook / CRM / tracking | **Blocked** (see §5) |

## 2. E2E scenarios (`tests/`)

| # | Scenario | Type | Result |
|---|---|---|---|
| L1 | Landing renders all sections, facts, one h1, alt text, no overflow, no console errors | Happy | Pass |
| L2 | Sign-up empty and invalid submit: inline errors, focus on the first field, no API call | Negative | Pass |
| L3 | Sign-up success: exact live payload, webhook `sign-up`, `pt-prefill`, redirect keeps `utm_*` + `gclid` | Happy | Pass |
| L4 | Sign-up API 500: error toast, stays on the page, nothing stored | Negative | Pass |
| L5 | Double-click sign-up: exactly 1 lead | Negative | Pass |
| L6 | Enquiry modal: validation, Esc closes, `?source=` used as `sourceOfLead`, then `/thankyou` | Happy + negative | Pass |
| L7 | Every apply link carries UTMs after hydration; click lands on apply with UTMs | Happy | Pass |
| L8 | FAQ accordion keyboard operable, one panel open | A11y | Pass |
| L9 | Programs menu: corrected links, no dead Soft Skills link (desktop) | Regression | Pass |
| L10 | Mobile sticky bar: hidden at the top, visible mid-page, hidden at the final CTA | Mobile | Pass |
| L11 | Mobile menu opens and closes | Mobile | Pass |
| A1 | Section cannot continue while invalid | Negative | Pass |
| A2 | Direct visit without prefill: contact fields validated | Negative | Pass |
| A3 | Conditional questions (Studying vs Working) | Logic | Pass |
| A4 | Draft survives refresh; Back and Forward move between sections with answers kept | Recovery | Pass |
| A5 | EMI + score below 680: inline warning, consent required, `emiEligible:false`, `lowScore:true`, draft cleared | Logic | Pass |
| A6 | Full submit: 1 lead on double click, portal URL keeps UTMs, record stored | Happy + negative | Pass |
| A7 | Submit API 500: error shown, not marked submitted, draft kept | Negative | Pass |
| A8 | Already submitted: redirected to the portal | Guard | Pass |
| D1 | Portal without an application: redirected to apply | Guard | Pass |
| D2 | Under review state, no console errors | Happy | Pass |
| D3 | Selected: Book disabled until a time is chosen; webhook `slot-booking` with the live date format; reload; reschedule | Happy | Pass |
| D4 | No Sunday slots | Logic | Pass |
| D5 | Support ticket: Create disabled until valid; webhook `support-ticket`; ticket stored | Happy + negative | Pass |
| D6 | Low credit score note | Logic | Pass |
| D7 | Sign out clears `pt-application` and `pt-prefill` and leaves the portal | Happy | Pass |
| D8 | Referral link copied to the clipboard (desktop) | Happy | Pass |
| T1 | Thank-you: `X-Robots-Tag: noindex`, correct "Finsckool" spelling | Regression | Pass |

Run with:

```bash
npm run test:e2e
```

To test an already-running server instead, set `BASE_URL`:

```bash
BASE_URL=http://localhost:3100 npm run test:e2e
```

## 3. Responsive and visual

`docs/screenshots/after/` holds 23 captures. The landing page is captured at 320, 375, 390, 414, 768, 1024, 1280, 1440 and 1920; apply (plus its error state), the portal (review, selected, booked) and thank-you at 390 and 1440. All captures were taken with reduced motion, and every capture reported `scrollWidth − innerWidth = 0` and no page errors.

The "before" set is in `docs/screenshots/before/` (24 captures of the live site).

Issues found during visual review and fixed:
- Compare table: TWSS's white logo was invisible on white; logos now sit on dark plates.
- Mobile page length cut from 20,079px to about 18,100px: a compact scrollable compare table, tighter benefit and step cards, 2-column placed-student cards and a smaller mentor photo.
- The FAQ "Still deciding?" card moved below the questions on mobile.
- The marquee edge fade is removed under reduced motion.
- The portal's floating "Support" button covered content and the sticky Book button on small screens. It is now desktop-only; the same help is in a card and the account menu.
- A low-contrast eyebrow (pale gold on white) in the sign-up card.

Bugs found by tests and fixed:
- **Apply links could miss UTMs** because child effects ran before attribution capture. Fixed by capturing on read.
- The sticky bar and closed accordion panels kept focusable content while hidden; they are now `inert`.

## 4. Lighthouse (local production build, default throttling)

| Page | Mode | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| landing | mobile | 91 | 100 | 100 | 100 | 3.3 s | 0 | 130 ms |
| landing | desktop | 100 | 100 | 100 | 100 | 0.7 s | 0 | 10 ms |
| apply | mobile | 95 | 100 | 100 | 66* | 2.8 s | 0.023 | 80 ms |
| apply | desktop | 100 | 100 | 100 | 66* | 0.6 s | 0 | 0 ms |
| dashboard† | mobile | 90 | 100 | 100 | 66* | 3.3 s | 0.023 | 190 ms |
| dashboard† | desktop | 100 | 100 | 100 | 66* | 0.7 s | 0 | 0 ms |
| thankyou | mobile | 96 | 100 | 100 | 58* | 2.7 s | 0 | 100 ms |
| thankyou | desktop | 100 | 100 | 100 | 58* | 0.6 s | 0 | 0 ms |

\* SEO is intentionally low: these pages are `noindex` (live defect fixed). † Without stored application data Lighthouse is redirected to the apply page, so this row largely measures that redirect. Full HTML reports are in `docs/lighthouse/`. Mobile performance varies by ±3 between runs. Measure again on the production CDN.

## 5. Blocked: not tested, and not claimed as passing

| Item | Why blocked |
|---|---|
| `api.finsckool.com` lead creation with the new client | Must not create production leads; no sandbox endpoint provided. Payload equality with the live bundle is verified instead (L3, L6, A5). |
| Real webhook target (sheet, CRM, WhatsApp) | Server handler and target unknown and not accessible |
| GTM / Meta Pixel / Clarity / LinkedIn / X firing | Third-party hosts not reachable from this environment; IDs are env-driven and empty in preview |
| Email or WhatsApp follow-ups | No access |
| OTP, login, assessment, payment, real scheduling | Do not exist in the live funnel (not added) |
| Real devices (iOS Safari, Android Chrome) | Only Chromium emulation (Pixel 7) was available. WebKit was not run. |
| Screen-reader walkthrough (NVDA / VoiceOver) | Not available. Covered by semantics, axe (via Lighthouse) and keyboard tests only. |

## 6. Other checks and what remains manual

Covered by automation or screenshots:
- Keyboard: FAQ accordion by keyboard (L8); modal closes with Esc (L6); the mobile menu's close button (L11).
- Reduced motion: every screenshot was taken with `prefers-reduced-motion: reduce`, and content was fully visible.
- Facts: prices, fee, EMI rule, durations, placement figures, testimonials and mentor copy were ported verbatim into `src/content/placement-track.ts` from the live page; L1 asserts ₹55,000 and the absence of "limited seats".

Still to do manually before launch, **not done**: a full keyboard tab-order pass on each page, a screen-reader pass, real-device testing on iOS and Android, and a line-by-line content sign-off by the Finsckool team.
