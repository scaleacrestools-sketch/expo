# Known limitations, open questions and items for review

## A. How this was built

1. **The Finsckool source repository was not available.** This session had access only to `scaleacrestools-sketch/expo` (an unrelated Expo monorepo). The funnel was rebuilt as a standalone Next.js app in `finsckool-funnel/`, matching the live routes, `localStorage` keys and API payloads. These were read from the live site's production JS bundles; see `EXISTING-ROUTES.md`. It is designed as a drop-in, but **merging it into the real codebase is still to be done** (see `DEPLOYMENT-GUIDE.md`).
2. **The live `/api/placement-application` server handler could not be read.** It is server code. This repo includes a preview handler with the same request shape. The real app should keep its existing handler; only the client files need to move.
3. **No production integration was exercised.** Following the brief, no real lead, application, webhook, CRM entry, WhatsApp message or payment was created. During the audit every non-GET request to finsckool.com was blocked in the browser. Tests intercept the lead API and the webhook. The following are therefore **Blocked, not Passed**:
   - `api.finsckool.com/api/v1/lead/create` accepting the payloads (payload shape verified against the live bundle only)
   - the webhook target behind `/api/placement-application` (Google Sheet / CRM / WhatsApp, unknown)
   - GTM, Meta Pixel, Clarity, LinkedIn and X tags firing (third-party hosts were not reachable from this environment)
   - email or WhatsApp follow-ups after sign-up
4. **Visual research limits.** Great Learning and Masai's real application form (`admissions.masaischool.com`) could not be reached, and Framer templates were reviewed from marketplace gallery images only. See `COMPETITOR-RESEARCH.md` and `FRAMER-DESIGN-REFERENCES.md`.

## B. Content conflicts on the live site (flagged, not resolved)

These were left as published, or neutralised, rather than choosing a version. Each needs an owner's decision.

| # | Conflict | What the new page does |
|---|---|---|
| 1 | "40K+ students trained" (hero) vs "100K+ Students Trained" (mentor block) | Both kept verbatim where they appear. Please confirm one figure. |
| 2 | Meta description says "free eligibility test"; page and FAQ say "No entrance test" | Meta description rewritten to match the page (no test claim). |
| 3 | "Placement in 3–4 months" vs a 20-week (~5 month) roadmap | Both kept. Clarify whether the roadmap is the maximum plan and 3–4 months the typical one. |
| 4 | Certificate image reads "Soft Skills Development Program" | Image not used; a designed card names this program. Supply the real certificate artwork. |
| 5 | "87% placed": no cohort, period or methodology published | Kept verbatim (existing claim). Add a footnote with the basis. |
| 6 | "Limited seats available": no seat cap published | **Removed** as unsupported urgency. Restore only if a real cap exists. |
| 7 | Menu label variations of the program name | The page title from the live page is used. |
| 8 | Comparison table values for Imarticus, Meritshot and TWSS | Kept from the live page; labelled "Comparison prepared by Finsckool". Values were not re-verified against those institutes. |

## C. Behaviour that needs a backend decision (unchanged from live)

1. **Shortlisting is client-side.** The portal shows the "selected" state when `?result=selected` is in the URL, exactly as live. Anyone can set it. A real decision should come from the server (for example a signed token or a status endpoint).
2. **The portal is device-local.** Application status, slot, tickets and profile live in `localStorage`. Clearing the browser or switching devices loses them. There is no login (and none was added).
3. **Slots are not real availability.** 15 fixed times, Mon–Sat, as live. Two applicants can pick the same slot, and nothing confirms it in a calendar. Needs a scheduling backend or calendar integration.
4. **Profile edits are not sent anywhere** (as live). The UI now says so and offers to raise a ticket.
5. **Duplicate leads.** A visitor who signs up and then applies creates two leads (sign-up plus application), as live. Dedupe in the CRM by phone or email.
6. **Webhook failures are silent to the user** for the application payload (as live, logged only), because the lead is already created. Consider a server-side retry queue.
7. **Soft Skills program** has no page (the live link 404s), so it was left out of the menu.
8. **Brochure download** in the enquiry modal applies only to other programs on the live site, so it is not reproduced here.

## D. Not implemented, because it does not exist in the live funnel

OTP verification, login, assessment or eligibility test, online payment or checkout, EMI application, and email notifications. Adding any of these changes the backend or the admission conditions and needs explicit approval.

## E. Technical

- Performance on throttled mobile (Lighthouse "Slow 4G") is mid-90s. LCP (~2.7–3.2s) is dominated by the Outfit web font and the hero. On real Indian 4G this should be better, but measure it on the production CDN.
- The mock lead API (`/api/mock/...`) returns 404 in production unless `ENABLE_MOCK_API=true`. Never set that flag in production.
- `npm audit` was not run against an internal registry. Dependencies are the latest stable releases at build time.
- Screenshots of competitor sites in `docs/screenshots/research/` are for internal design research only. Do not publish them.
- The full set of research captures (179 images, about 32 MB) is in the delivery ZIP. Only the two contact sheets are committed to git.
