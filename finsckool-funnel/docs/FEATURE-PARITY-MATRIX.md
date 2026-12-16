# Feature parity matrix

Status key: **Kept**: same behaviour and contract. **Improved**: same contract, better UX or fix. **Changed (review)**: deliberate change that needs sign-off. **Removed (review)**: dropped, with the reason. **Blocked**: cannot be verified from here.

"Verified" names the automated test that covers the row (`tests/*.spec.ts`), with all network calls intercepted.

## Landing page

| Feature (live) | Status | New implementation | Verified |
|---|---|---|---|
| URL `/finance-career-advancement-and-placement-track` | Kept | Same route | landing: renders |
| Header nav (Home, About, Programs dropdown, Blogs, Contact, Apply) | Improved | Programs dropdown links fixed (live links were off by one) | landing: programs menu |
| "Soft Skills" menu item | Removed (review) | Its live link goes to a 404. Restore it when a page exists | landing: programs menu |
| Hero copy, 3 benefit bullets, 40K+ students, 87% placed | Kept | Verbatim; 87% has no published methodology (flagged) | landing: renders |
| Hero sign-up form: fields, validation, payload, redirect | Kept | Same fields, rules, `createLead` payload and webhook `{type:"sign-up"}`; `pt-prefill` written | landing: sign-up success |
| Sign-up double submit | Improved | In-flight guard | landing: double-click |
| Sign-up API failure | Improved | Stays on the page with a toast, no prefill written | landing: API failure |
| UTM / click-id carry-through | Improved | Captured once per session, appended to funnel links and `sourceOfLead` | landing: sign-up success, apply CTAs |
| Hiring partner logos (8) | Kept | Same official assets, marquee paused for reduced motion | screenshots |
| Placed students (Prasoon, Anurag), CTC and companies | Kept | Same names, roles, CTC and logos | screenshots |
| "Who this is for" and "How we are different" | Kept | Verbatim, restyled | screenshots |
| Comparison vs Imarticus / Meritshot / TWSS | Kept | Same rows and values; note added that this is Finsckool's own comparison (not independently verified) | screenshots |
| Admission steps and mentor checks | Kept | Same 4 steps and 4 checks | screenshots |
| Benefits (6), skills (14) | Kept | Verbatim | screenshots |
| 7-phase / 20-week roadmap | Improved | Tabs on desktop, accordion on mobile; the duplicated phase-2 bullet removed | screenshots |
| Certificate image | Changed (review) | The live image says "Soft Skills Development Program". Replaced with a designed certificate card naming this program; the real certificate artwork is needed | screenshots |
| Fee ₹55,000 + GST, one-time / 6-month EMI, EMI needs CIBIL 680+ | Kept | Verbatim; no EMI amounts invented | landing: renders |
| "Limited seats available" | Removed (review) | No evidence of a seat limit, so it is unsupported urgency | landing: renders |
| Outcomes: avg 9 LPA, highest 12 LPA | Kept | Verbatim | screenshots |
| Lead mentor (Nikhil Agarwal) | Kept | Verbatim | screenshots |
| FAQ (7) | Kept | Verbatim; accordion is keyboard operable and collapsed panels are `inert` | landing: FAQ |
| "Book Free Counselling" modal | Kept | Same fields, validation and `formTitle`, `?source=` override, then `/thankyou` | landing: enquiry modal |
| "Request a callback" modal | Kept | Same, with `CALLBACK_TITLE` | covered by the same component |
| "Join the Program" buttons (opened the enquiry modal) | Changed (review) | Now go to the application, which is the funnel's primary path. The counselling modal stays available as "Talk to us" | landing: apply CTAs |
| Brochure download from the modal | Blocked | The live code downloads a PDF for some programs, but none for this one. Not reproduced | — |
| Footer links, legal links, contact, socials, partners | Improved | "Placements" → `#outcomes`, "Student Success" → `#stories` (the live links went to "/") | screenshots |
| Mobile sticky CTA | Improved (new) | Shown only mid-page, hidden while typing | landing: sticky bar |
| Meta / OG tags | Changed (review) | Live description said "free eligibility test", which contradicts "No entrance test"; corrected. OG now describes this page | — |
| Structured data | Improved (new) | Organization, Course and FAQPage JSON-LD | — |
| GTM / Meta Pixel | Kept | Same IDs via env vars (empty in preview); dataLayer events added without PII | Blocked (third-party hosts not reachable) |

## Application `/lp/placement-track/apply`

| Feature | Status | Notes | Verified |
|---|---|---|---|
| 6 sections, 34 questions, options, conditions | Kept | Ported 1:1 (`questions.ts`) | apply: conditional |
| Validation messages and regexes | Kept | Identical | apply: validation |
| Prefill from sign-up | Improved | Shown as a confirmed summary with Edit | landing: sign-up success |
| Answers lost on refresh | Improved | Draft autosaved (`pt-application-draft`) and restored with a toast | apply: refresh |
| Browser Back left the form | Improved | `#section-n` history entries | apply: back/forward |
| Progress counter wrong | Improved | Counts only visible required questions | — |
| EMI + credit score < 680 | Kept + Improved | Same `lowScore`/`emiEligible` logic; warning shown inline | apply: EMI low score |
| Submit: `createLead` "Apply – …" then webhook `{answers, emiEligible, sourceUrl}` then `pt-application` then portal | Kept | Same order and payloads; draft cleared | apply: full submit |
| Double submit | Improved | Guarded | apply: full submit |
| Submit API failure | Improved | Error toast; answers kept | apply: API failure |
| Already submitted → portal | Kept | Same redirect | apply: already submitted |
| 48-hour review window | Kept | Shown as "Submit within …" from `startedAt` | screenshots |
| noindex | Improved | `X-Robots-Tag` header and robots.txt | thank-you test (header) |

## Portal `/lp/placement-track/dashboard`

| Feature | Status | Notes | Verified |
|---|---|---|---|
| Guard: no application → apply | Kept | | dashboard: redirect |
| Under review state | Kept | Timeline explained | dashboard: under review |
| `?result=selected` client flag | Kept (flagged) | Same as live. Anyone can set it, so it needs a server-side decision (see KNOWN-LIMITATIONS) | dashboard: book |
| Slot picker: 15 fixed times, Mon–Sat | Kept + Improved | IST labelled, grouped; same date key format sent to the webhook | dashboard: book, Sundays |
| Webhook `{type:"slot-booking"}` | Kept | | dashboard: book |
| Reschedule | Improved | "Choose a different slot" | dashboard: book |
| Support tickets + webhook `{type:"support-ticket"}` | Kept | Ticket list filter | dashboard: ticket |
| Profile edit | Changed (review) | Live edits were saved locally only, silently. Now labelled as local, with a button that opens a ticket to tell admissions | — |
| Refer (WhatsApp / copy), share on LinkedIn | Kept | | dashboard: referral |
| Fee card, low-score note | Kept | | dashboard: low score |
| Sign out | Kept | Clears `pt-application` and `pt-prefill` | dashboard: sign out |

## Thank-you `/thankyou`

| Feature | Status | Notes | Verified |
|---|---|---|---|
| Confirmation page | Improved | "Finskool" typo fixed, next steps, links back | thank-you test |

## Flows that do not exist in the live funnel

OTP or login, assessment or test, online payment, server-side scheduling and a real student account do not exist today. They were **not** added. Each is listed in `KNOWN-LIMITATIONS.md` as a backend dependency.
