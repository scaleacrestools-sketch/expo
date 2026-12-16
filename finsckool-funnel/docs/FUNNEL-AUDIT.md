# Funnel Audit — Finance Career Advancement & Placement Track

Audited 16 Dec 2026 in Chromium (Playwright) at 1440×900 and 390×844, plus a read of the shipped client
bundles. See [EXISTING-ROUTES.md](EXISTING-ROUTES.md) for the route and API reference and
`screenshots/before/` for full captures.

## How the audit was done (and its limits)

- Every funnel page was rendered and scrolled; every link, button, input and image was extracted.
- The application was walked through all 6 sections with dummy data. **Every non-GET request was blocked at
  the browser level** and the final "Submit application" was never pressed, so no production lead, webhook,
  WhatsApp message or email was triggered. (The audit log shows zero blocked requests: "Save & continue" makes
  no network call.)
- Dashboard states (submitted / shortlisted / call booked) were rendered by writing the same `localStorage`
  object the app writes, without any server call.
- GTM, Meta Pixel, Clarity, LinkedIn and X tags were blocked by this environment's network policy, so no
  analytics hits were sent.
- **Not inspectable:** the Finsckool source repository (not in this workspace), the server implementation of
  `/api/placement-application`, `api.finsckool.com` behaviour, CRM / WhatsApp automations, GTM container
  contents. There is no login, OTP, assessment, payment gateway or scheduling backend to test (verified absent).

## Page inventory

### 1. Landing — `/finance-career-advancement-and-placement-track`

**Purpose:** convert people who have already learned finance into free applicants.

| Section (in order) | Components | Actions |
|---|---|---|
| Header | Logo, All Programs dropdown (5 programs), Research Reports, Blogs, About Us, Apply Now | Apply Now → `/lp/placement-track/apply` |
| Hero | Eyebrow "New program · Applications open", H1, subhead, "Mentored by analysts from" TPG + MarketOne logos, 3 benefit bullets, 2 placed-student cards (Prasoon Agarwal ₹12 LPA, Anurag Giri ₹6.2 LPA), "40K+ students trained · 87% placed", "Talk to us first" | Talk to us first → enquiry modal |
| Sign-up form card (`#signup`) | Name, WhatsApp number (+91), Email, Gender (Male/Female chips), "Sign up & start my application" | createLead + webhook → `pt-prefill` → `/lp/placement-track/apply` |
| Hiring logos marquee | J.P. Morgan, HSBC, MSCI, Aranca, eClerx, WNS, Oracle, Wipro | — |
| Real story | Anurag Giri quote, Sundae Capital logo, "Just placed · ₹6.2 LPA" | — |
| Who this track is for | 2 audience cards + "New to finance?" link | → `/programs/ib-program` |
| How we're different | "Finsckool mein ulta hai" — Most institutes vs Placement Track | — |
| Compare | Table vs Imarticus, Meritshot, The WallStreet School (+ disclaimer) | — |
| Selection process | "No entrance test", "selective on purpose", 4 mentor criteria cards | Start My Free Application |
| Roadmap | 20 weeks / 7 phases, 13 skill chips, 7 expandable phases with 10 modules, stock images | Join the Program (modal) ×4, Request a callback (modal) |
| How it works | 4 steps | — |
| What you get | 6 benefit cards | — |
| Get certified | Certificate image + 3 bullets, "Limited seats available" | Join the Program (modal) |
| Fee | ₹55,000 + GST, one-time / 6-month EMI, CIBIL 680 rule | Start My Application |
| Job title / packages | Avg ₹9 LPA, highest ₹12 LPA | — |
| Mentor | Nikhil Agarwal, 7+ yrs, 100K+ students, MBA (Finance), TPG Capital, MarketOne | Join the Program (modal) |
| Final CTA | "Pehle apply karo, phir decide karo." | Start My Free Application |
| FAQ | 7 questions (first open) | Apply Now, Know More About Us |
| Footer | About, links, contact, GST, address, legal links, socials | |
| Floating | Scroll-to-top; mobile sticky bar "Start my free application" (scrolls to `#signup`) | |

**Hero sign-up validation:** name ≥ 2 chars; email `^[^\s@]+@[^\s@]+\.[^\s@]+$`; phone `^[6-9]\d{9}$`;
gender required. Errors: "We need your name", "That email doesn't look right", "Enter a 10-digit mobile number",
"Pick one". API failure → toast "Something went wrong on our side. Please try once more."

### 2. Enquiry modal (shared)

Fields: Full Name (letters, space, `.` `-` only), Email, Phone (10 digits, 6–9 start), Highest Education (text),
College Name, Gender (radio), Field of Interest (Investment Banking / Equity Research). All required.
On success → `/thankyou`. Title passed by the opener becomes `formTitle` (e.g. "Join the Program - Tech-Enabled Finance",
"Request a Callback for IB & Equity Research Program.", "Join the Program - Get Certified").

### 3. Application — `/lp/placement-track/apply`

Layout: progress header (4 admission stages), sidebar (highlights, selective admission, fees & EMI), form card
with "Section n of 6", "x of 34 answered", "Estimated time 10 mins", "Submit in 48h" countdown.

| # | Section | Questions (conditional in *italics*) |
|---|---|---|
| 1 | About you | Full name (as on ID), Email, Mobile (WhatsApp), Gender, City and state |
| 2 | Where you are today | Status (select); *Which year (if Studying)*; *Company & role*, *Is work in finance* (if Working…); *Situation (if Neither)*; Experience; Monthly income; Expected salary |
| 3 | Education | Highest qualification, College, Graduation year (19xx/20xx), Certifications (multi) |
| 4 | Your finance skills | Learned (multi), Where (multi), Excel 1–5 scale, Built 3-statement/DCF |
| 5 | Your goals | Target roles (multi), Location, Device (help text), Hours/week, Why (≥ 40 chars), LinkedIn (optional, https://) |
| 6 | Fees and payment | Pay mode; Who pays; *CIBIL score* and *PAN + bank* (if EMI); Budget; Decision stage; Discussed with family; consent checkbox |

Rules: all required except LinkedIn; per-section validation on "Save & continue" with scroll to first error;
CIBIL "Below 680" shows a warning and sets `lowScore`; "I don't know" shows help text. Submit = createLead →
answers webhook (failure only logged) → `pt-application` → `/lp/placement-track/dashboard`.

### 4. Dashboard — `/lp/placement-track/dashboard`

Redirects to apply if no `submittedAt`. Header with avatar menu (My Profile, My Application, Refer a Friend,
My Tickets, Sign out). Home: 4-stage tracker; status banner (Under review — "hear from us by submittedAt+48h" /
Shortlisted / Call booked); slot picker (next 6 non-Sunday days × 15 fixed slots, 30 min) when shortlisted;
"What to expect"; "Before your mentor call" checklist; share on LinkedIn; refer via WhatsApp / copy link;
fee card (with low-CIBIL note). Floating Support button → ticket modal (Category: Application / Mentor review call /
Fee & EMI / Enrolment & classes; Title > 3 chars; Description). Profile edit (local only). Tickets list with
All / Open / Resolved filter.

### 5. Thank-you — `/thankyou`

"Submission received · Thank you! Our Finskool team will connect with you shortly…" + "Go back home".

## UX and content problems found

### Defects
1. **All Programs menu links are shifted by one** (see EXISTING-ROUTES.md); Soft Skills has no page.
2. **Application answers are not saved.** The button says "Save & continue" but a refresh or accidental back
   loses every answer (only `startedAt` is stored).
3. **Progress counter can never reach 100 %.** Denominator is all 34 questions including conditional ones;
   a typical applicant finishes at "29 of 34 answered".
4. **Shortlisting is a client-side URL flag** (`?result=selected`). Anyone can unlock slot booking; it also
   means status is lost on another device/browser.
5. **Profile edits are never sent to Finsckool** — only localStorage changes, so the team keeps calling the old number.
6. **UTM parameters are lost** between landing and application: internal links drop the query string, so the
   final `sourceOfLead` / `sourceUrl` usually carries no campaign data.
7. **Duplicate leads:** sign-up and final submit both call `lead/create` for the same person (likely deliberate
   as stage tracking; flagged for CRM dedupe confirmation).
8. Hard-coded slots with no timezone label, no server-side availability and no conflict check.
9. Roadmap phase 2 lists "Roles and responsibilities of Analysts & Associates" under *Technical Analysis* (copy-paste from module 1).
10. Footer "Placements" and "Student Success" both link to `/`.
11. Thank-you page typo "Finskool".
12. `og:title`/`og:description` describe the generic IB course, not this track; `og:url` is the homepage.
13. Apply/dashboard pages carry no `noindex`.

### Content conflicts (flagged, not resolved — need business confirmation)
| Topic | Statement A | Statement B |
|---|---|---|
| Students trained | Hero: "40K+ students trained" | Mentor block: "100K+ Students Trained" |
| Test | Meta description: "take a free eligibility test" | Page & FAQ: "No entrance test" |
| Duration | "placement in 3–4 months", "Most learners finish in 3–4 months" | Roadmap: "20 Weeks · 7 Phases" (≈ 5 months) |
| Certificate | "Finance Career Advancement & Placement Track certificate" | Image shows "Soft Skills Development Program" |
| Urgency | "Limited seats available — secure yours today" | No seat count or cohort date anywhere |
| "87% placed" | Hero stat | No methodology/time frame given |
| Program name in menu | "Financial Modeling Certification" points here | Page is the Placement Track |

### UX weaknesses
- Hero is dense: 9 distinct pieces of information before the form; two placed-student cards compete with the form.
- Very long page (≈10,900 px desktop) with repeated "Join the Program" modal CTAs that pull users *away* from the
  primary free-application path into a different lead form (different fields, different destination).
- Two lead forms with different validation rules and different field sets for the same intent.
- Generic stock photography (Unsplash campus, stock woman, phase illustrations).
- The roadmap duplicates the 6-month IB program curriculum; for a "custom, only your gaps" track it needs framing.
- Application asks name/email/phone again even though the hero form collected them (prefilled, but still shown as editable inputs in a full section).
- Native `<select>`s inside an otherwise custom chip UI; small 24 px step dots on mobile; stage tracker needs horizontal scroll on mobile.
- Dashboard: no visible timezone, booking not cancellable/reschedulable with a reason, tickets only stored locally.

## Proposed improvements (implemented — see FEATURE-PARITY-MATRIX.md)

Content-preserving redesign, fixed menu mapping, draft autosave, accurate progress, contact-detail
confirmation instead of re-asking, UTM persistence across the funnel, one primary CTA path, mobile sticky CTA
with keyboard/footer awareness, noindex on private pages, IST labels on slots, accessible custom controls,
non-PII `dataLayer` events, and all conflicts listed above surfaced in KNOWN-LIMITATIONS.md instead of being
silently "fixed".

## Testing requirements

E2E coverage for: landing navigation and CTAs, sign-up validation + success + API failure, enquiry modal,
application section navigation/validation/conditional questions/EMI rules/draft restore/refresh/back,
submit success + failure + double-submit guard, dashboard redirect guard, slot booking, reschedule, profile
edit, tickets, referral, sign-out, thank-you, UTM carry-through, mobile sticky CTA, no horizontal overflow at
320–1920 px. All network calls to production must be mocked.
