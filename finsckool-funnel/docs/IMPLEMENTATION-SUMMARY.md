# Implementation summary

## What was delivered

A complete redesign of the Finsckool **Finance Career Advancement & Placement Track** funnel, rebuilt as a Next.js 16 / React 19 / Tailwind v4 app in `finsckool-funnel/`. It is a drop-in for the live routes, keeping the same URLs, `localStorage` keys, lead API payloads and webhook events.

| Route | Purpose |
|---|---|
| `/finance-career-advancement-and-placement-track` | Landing page with the hero sign-up |
| `/lp/placement-track/apply` | 6-section application (noindex) |
| `/lp/placement-track/dashboard` | Applicant portal (noindex) |
| `/thankyou` | Enquiry confirmation (noindex) |
| `/api/placement-application` | Preview webhook proxy (keep the real one in production) |
| `/api/mock/api/v1/lead/create` | Local mock of the lead API (404 in production) |

## Process followed

1. **Audit**: the live funnel was walked in Chromium on desktop and mobile with every non-GET request blocked. The production JS bundles were read to recover exact payloads, validation and storage. Output: `FUNNEL-AUDIT.md`, `EXISTING-ROUTES.md`, 24 "before" screenshots.
2. **Research**: Masai School (primary), Scaler, upGrad, Wall Street Prep, CFI and The WallStreet School were reviewed, along with 12 Framer education templates. Output: `COMPETITOR-RESEARCH.md`, `FRAMER-DESIGN-REFERENCES.md`. Patterns were adapted, never copied. No competitor or template code, copy or assets were used.
3. **Design system**: built from the existing brand tokens (`DESIGN-SYSTEM.md`) and a proposed journey (`PROPOSED-USER-JOURNEY.md`).
4. **Build**: all pages, modals and states.
5. **QA**: 28 Playwright scenarios × 2 devices, screenshots at 9 widths, and Lighthouse on every page (`QA-TEST-REPORT.md`).

## Key changes

**Conversion and clarity**
- A single primary action ("Start my free application") repeated at decision points, with the counselling modal kept as a secondary path.
- "No entrance test", the mentor review and "pay only after you are selected" are explained *before* the ask, using only the live page's own facts.
- A facts-only fee block (₹55,000 + GST, one-time or 6-month EMI, CIBIL 680+ for EMI) and a designed certificate card.
- Compare table: a real table on desktop, and on mobile a scrollable table with a sticky first column.
- Mobile sticky apply bar that hides at the top, at the final CTA and while typing.

**Application**
- Prefill shown as a confirmed summary; answers autosaved and restored; Back and Forward work through `#section-n`.
- Accurate progress; completed sections can be revisited; the EMI ineligibility warning is shown inline.
- Guarded submits; errors are kept on the page; attribution is preserved.

**Portal**
- Clear stages (Under review → Shortlisted → Call booked), an IST-labelled slot picker with grouped times, and rescheduling.
- Tickets, referral, LinkedIn share, fee card; local-only profile edits are labelled honestly.

**Fixes to live defects** (see `FUNNEL-AUDIT.md` §5): off-by-one program menu links, answers lost on refresh, wrong progress counter, UTMs dropped, the duplicated roadmap bullet, footer links pointing to "/", the "Finskool" typo, misleading meta and OG tags, no noindex on private pages, and the certificate image naming another program.

**Accessibility**: semantic landmarks, one h1, real radios and checkboxes behind chips, a focus-trapped modal, announced errors with the first invalid field focused, 44px targets, reduced-motion support, `inert` on hidden UI, and AA contrast. Lighthouse accessibility is 100 on every page.

**Security and privacy**: no secrets in code (env-driven, and the webhook URL is server-only); security headers (`nosniff`, `Referrer-Policy`, `X-Frame-Options`); request-size and shape checks on the preview API route; analytics events carry no PII; the mock API is disabled in production.

## What was deliberately not changed

Program fee, duration, eligibility, the EMI rule, refund and job-guarantee terms, testimonials, placement figures, hiring partners and the mentor bio are all taken verbatim from the live page. No new claims, timers or scarcity were added. Conflicts are flagged in `KNOWN-LIMITATIONS.md` §B rather than resolved.

## File map

```
src/app/…                      routes, layout (fonts, GTM/Pixel via env, JSON-LD), robots
src/lib/placement-track/       config, questions (1:1 port), storage keys, API client, attribution, analytics, slots
src/content/placement-track.ts all landing copy (verbatim from the live page)
src/components/ui/             Button, Field/Select/ChoiceChips/Scale, Modal, Toast, Stepper
src/components/landing/        Sections, Roadmap, Interactive (enquiry, apply link, sticky bar, accordion)
src/components/apply/          ApplicationForm
src/components/dashboard/      Dashboard (portal, slot picker, tickets, referral, profile)
src/components/placement-track SignupForm, EnquiryModal
tests/                         Playwright e2e (network fully intercepted)
scripts/screenshots.mjs        "after" screenshots at 9 widths
docs/                          all reports, screenshots and Lighthouse reports
```
