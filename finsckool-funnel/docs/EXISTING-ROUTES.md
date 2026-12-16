# Existing Routes — Finance Career Advancement & Placement Track (live, audited 16 Dec 2026)

Source of truth: the live site `https://finsckool.com` (Next.js App Router, Turbopack build). The Finsckool
source repository was **not available** in this workspace; everything below was established by rendering the
live pages in Chromium (Playwright) and reading the shipped client bundles. Server-side code (route handlers,
backend) could not be inspected.

## Funnel routes

| Route | Type | Purpose | Auth | Indexable |
|---|---|---|---|---|
| `/finance-career-advancement-and-placement-track` | Public page | Landing page + hero sign-up form | None | Yes (canonical `https://www.finsckool.com/finance-career-advancement-and-placement-track`) |
| `/lp/placement-track/apply` | Client page | 6-section, 34-question application ("Admissions portal") | None (localStorage only) | No robots directive found → **should be noindex** |
| `/lp/placement-track/dashboard` | Client page | Post-submission portal: status, mentor-call booking, profile, application summary, referral, support tickets | None — gated only by `localStorage["pt-application"].submittedAt` | Same as above |
| `/lp/placement-track/dashboard?result=selected` | Query flag | Marks applicant as shortlisted (client-side) and unlocks slot booking | None | — |
| `/thankyou` | Public page | Generic "Submission received" page after the enquiry modal | None | Should be noindex |
| `/api/placement-application` | Next.js route handler (server code not visible) | Receives sign-up, full application answers, slot booking and support-ticket events | None | — |

## External API

| Call | Endpoint | Used by |
|---|---|---|
| `createLead` | `POST https://api.finsckool.com/api/v1/lead/create` (axios `publicApiClient`) | Hero sign-up, final application submit, enquiry modal |
| other `apiUrls` in bundle | `auth/login`, `blog/*`, `lead`, `lead/:id`, `lead/update/:id/status`, `report/*`, `upload/image` | Admin CMS / content — **not part of the student funnel** |

### Payloads (must be preserved exactly)

```jsonc
// 1. Hero sign-up  (landing)
POST api/v1/lead/create
{ "formTitle": "Sign up - Career Advancement & Placement Track", "sourceOfLead": "<location.href>",
  "fullName", "email" (lowercased), "phoneNumber", "highestQualification": "Not provided",
  "collegeName": "Not provided", "gender": "male" | "female", "fieldOfInterest": "investment-banking" }
POST /api/placement-application   (fire-and-forget, keepalive)
{ "type": "sign-up", "name", "phone", "email", "sourceUrl" }

// 2. Application submit  (apply page, last section)
POST api/v1/lead/create
{ "formTitle": "Apply - Career Advancement & Placement Track", "sourceOfLead": "<location.href>",
  "fullName", "email", "phoneNumber", "highestQualification": <qualification>, "collegeName": <college>,
  "gender": "male" | "female", "fieldOfInterest": "investment-banking" }
POST /api/placement-application
{ "answers": { "<question label>": "<answer, arrays joined with ', '>" ... visible questions only },
  "emiEligible": true | false | null, "sourceUrl" }

// 3. Dashboard events
POST /api/placement-application { "type": "slot-booking", "name", "phone", "email", "date", "time", "sourceUrl" }
POST /api/placement-application { "type": "support-ticket", "name", "phone", "email",
  "id": "T<timestamp>", "category", "title", "description", "createdAt", "status": "Open", "sourceUrl" }

// 4. Enquiry modal ("Talk to us first", "Join the Program", "Request a callback")
POST api/v1/lead/create
{ "formTitle": <modal title>, "sourceOfLead": <?source= param or location.href>, "fullName", "email",
  "phoneNumber", "highestQualification", "collegeName", "gender", "fieldOfInterest": "investment-banking" | "equity-research" }
→ router.push("/thankyou")   (or opens /assets/finsckool-ib-equity-program.pdf if title contains "download brochure")
```

## Browser storage

| Key | Written by | Shape | Read by |
|---|---|---|---|
| `pt-prefill` | Hero sign-up | `{fullName,email,phone,gender:"Male"|"Female"}` | Apply page (prefills section 1) ; cleared on sign-out |
| `pt-application` | Apply page | before submit `{startedAt}`; after submit `{name,fullName,email,phone,submittedAt,lowScore}` + later `result`, `slot`, `tickets` | Apply (redirects to dashboard if submitted), Dashboard |

## Navigation links on the funnel pages

Header: `/` (logo), All Programs dropdown, `/reports`, `/blog`, `/about-us`, Apply Now.
Footer: `/about-us`, `/our-team`, "Placements" → `/` , "Student Success" → `/` , `/blog`, `/contact-us`,
`tel:+919149364923`, `mailto:finsckool@gmail.com`, `/privacy-policy`, `/job-guarantee-terms-and-conditions`,
`/refund-policy`, `/about-gyanyug`, Facebook, X, Instagram, LinkedIn.

### Defect: All Programs dropdown is shifted by one

| Label | Live href | Correct href (verified by page H1) |
|---|---|---|
| IB & Equity Research — Job Guarantee Program | `/programs/ib-program` | ✅ same |
| Financial Modeling Certification | `/finance-career-advancement-and-placement-track` ❌ | `/programs/certification-program` |
| Ratio Analysis — Crash Course | `/programs/certification-program` ❌ | `/programs/ratio-analysis` |
| Stock Market & Technical Analysis — Crash Course | `/programs/ratio-analysis` ❌ | `/programs/stock-market` |
| Soft Skills — Crash Course | `/programs/stock-market` ❌ | **no page exists** (`/programs/soft-skills` → 404) |

## Tracking

- Google Tag Manager `GTM-KHCGBV72` (all pages)
- Meta Pixel `35605020182475689` (`fbevents.js`, `ViewContent` noscript)
- Also requested on the apply page: Microsoft Clarity, LinkedIn Insight (`snap.licdn.com`), X/Twitter ads — presumably via GTM.
- No custom `dataLayer` events are pushed by the funnel code itself (none found in bundles).

## Not present in this funnel (verified in bundles)

User accounts / login / OTP / password reset, eligibility test or timed assessment, payment gateway or checkout,
real scheduling system (slots are a hard-coded list), server-stored application status.
