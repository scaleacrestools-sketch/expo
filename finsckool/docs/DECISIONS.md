# Decisions

Short records of the choices that shaped the preview, why they were made and what they cost.
Newest decisions are added at the end.

## 1. The application lives in `finsckool/` inside this repository

**Context.** The working repository is a fork of the Expo monorepo. The brief asked for a
Next.js web application.
**Decision.** Build it as a self-contained project in `finsckool/` with its own
`package.json`, lockfile, TypeScript and ESLint configuration. It does not import from, or
add to, the Expo workspaces.
**Consequence.** Hosting must set the base directory to `finsckool`. The folder can be moved
to its own repository without changes.

## 2. A hybrid demo: real server logic, browser-stored sample data

**Context.** The preview has to be clickable end to end without a database, payment account
or messaging provider, and it must not misrepresent itself as production.
**Decision.** Security-relevant logic runs on the server even in the preview: payment
signature verification, access windows, paper selection, timing and scoring. Records (leads,
payments, attempts, tags, logs) are kept in the visitor's browser through a small store in
`services/mock/`.
**Consequence.** Journeys work and the trust boundaries are demonstrable. Data is per
browser, is not secure and is not shared between visitors. Every screen that depends on this
says so.

## 3. Signed tokens instead of server state

**Context.** Without a database the server cannot remember an order, an access grant or an
attempt between requests.
**Decision.** The server issues HMAC-signed, expiring tokens for orders, access and attempts
and verifies them on the next request. The browser stores them but cannot alter them.
**Consequence.** The server remains the authority on amounts, windows and deadlines. True
single-use guarantees still need the database constraints described in `DATABASE.md`.

## 4. Assessment fee set on the server; training fee left unset

**Decision.** The assessment fee comes from `ASSESSMENT_FEE_PAISE` (default ₹59) and is
never read from the browser in production mode. The training programme fee is `null` by
default and shown as "shared during counselling" until an administrator enters an approved
figure.
**Why.** The brief fixed the assessment fee and did not approve a training fee.

## 5. Deterministic question generator, not a language model

**Context.** No model provider credentials are available to the preview, and unreviewed
generated content must not reach candidates.
**Decision.** The generator in `features/ai/generator.ts` builds draft questions from the
uploaded text with rules and templates. The interface describes it as a deterministic, rule-based sample generator
and the API reports `externalAiConnected: false`. Every draft goes to a review queue.
**Consequence.** Draft quality is limited. The review workflow, duplicate checks, source
references and prompt-injection screening are real and carry over when a model is connected
behind `QuestionGenerationProvider`.

## 6. Browser monitoring is described as detection, not prevention

**Decision.** The examination records tab switches, focus loss, full-screen exits, clipboard
and context-menu attempts, reloads, duplicate tabs, network loss and inactivity. Copy says
"monitored and recorded for review". The application does not claim to block screenshots,
screen recording, developer tools or screen sharing, and it does not invent Safe Exam
Browser APIs.
**Why.** A web page cannot do those things, and saying otherwise would mislead the business
and candidates. See `SECURITY.md`.

## 7. Flags lead to human review, never to an automatic fail

**Decision.** Event thresholds can warn, pause or hold a result for review. Only a named
reviewer can record an outcome, with a reason, and candidates can appeal.
**Why.** Browser signals have many innocent causes. An automatic penalty would be unfair and
hard to defend.

## 8. Screening categories come from configuration, applied the same way to everyone

**Decision.** Score bands and the recommendation text are derived from the result by fixed
rules in `features/reports/recommendation.ts`. There is no mechanism to adjust a
score or a band for an individual, and no path that lowers a result to promote training.
**Consequence.** A strong candidate is told they are strong, including when that means no
training is recommended.

## 9. Placeholder logo and brand assets

**Context.** The Finsckool website could not be reached from the build environment, so the
official logo could not be fetched.
**Decision.** Use a clearly labelled placeholder wordmark and the brand colours given in the
brief. The logo URL is editable in Admin, CMS.
**Consequence.** Replace the placeholder with the approved asset before any public use.

## 10. Sample data is labelled; no invented proof points

**Decision.** Seeded candidates, companies, mentors, outcomes and logs are fictional and
marked as sample data. Companies are named "Sample ...". Mentor and outcome entries carry a
"verified" switch that defaults to off, and unverified entries are not presented as real
testimonials or partnerships. Copy says "placement assistance" and never promises a job or
a salary.

## 11. Employers see a consent-gated projection

**Decision.** A candidate appears in the employer portal only when both their profile-level
consent and the application-level consent are recorded. The employer view contains name,
candidate type, city, qualification, experience, domains and a score band. It omits phone,
email, exact scores, salary history and all proctoring information.
**Where.** `features/placements/stages.ts` (`canShareWithEmployer`, `employerView`).

## 12. Hand-written UI kit on Tailwind CSS

**Context.** shadcn/ui components are normally added with a CLI that downloads from a
registry.
**Decision.** Write the small set of components the app needs (buttons, dialogs, tabs, data
table, form fields) in `components/ui/` using Tailwind, following the same accessibility
patterns.
**Consequence.** No network dependency at build time and a small bundle. Fewer components
than the full library.

## 13. Self-hosted fonts

**Decision.** Inter and Manrope are bundled through `@fontsource-variable` packages rather
than loaded from a font CDN.
**Why.** Builds work offline, no third-party request is made from candidates' browsers, and
there is no layout shift from late font loading.

## 14. Polling instead of sockets for the examination

**Decision.** The timer synchronises with `GET /api/attempts/time` and answers are saved
with periodic requests.
**Why.** The preview runs on serverless functions, which cannot hold WebSocket connections.
Polling is also a sound fallback in production when sockets are blocked by a network.

## 15. Production adapters are typed stubs that fail loudly

**Decision.** `services/production/` declares the interfaces for the payment gateway,
WhatsApp, email, question generation, storage, proctoring evidence and repositories. Each
stub throws `ADAPTER_NOT_CONFIGURED` and names the environment variables it needs, even if
those variables are set, because the implementation is not part of the preview.
**Why.** A stub that quietly returned success would look like a working integration.

## 16. Prisma schema as the data contract, without a database connection

**Decision.** Ship a validated `prisma/schema.prisma` covering every table in the brief, and
document the constraints Prisma cannot express as SQL. Do not add Prisma to the preview's
dependencies or generate a client.
**Why.** The schema can be reviewed now, and the preview build stays free of a database
requirement.

## 17. Demo login is a route that does not exist in production mode

**Decision.** One-click role logins are served by `POST /api/auth/demo-login`, which returns
404 when `NEXT_PUBLIC_DEMO_MODE=false`. There are no hardcoded credentials elsewhere.
**Consequence.** Turning demo mode off removes the bypass, the simulated checkout and the
demo access grant together.

## 18. Marketing attribution without third-party scripts

**Decision.** The preview captures campaign parameters only (UTM values and ad click ids,
first and last touch, in `features/students/attribution.tsx`) and stores them with the
registration. No pixel or analytics script is loaded. In production, conversions are sent
server-side as funnel events (registration, payment, assessment completed, booking).
**Rule.** Assessment answers, scores by subject, proctoring evidence, profile fields and
report content are never sent to an advertising or analytics platform.
