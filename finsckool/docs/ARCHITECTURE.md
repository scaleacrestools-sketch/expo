# Architecture

Finsckool Career Accelerator is an assessment-first finance career platform: a candidate
registers, pays a small fee, takes a proctored online assessment inside a rolling 24-hour
window, receives a career readiness report and is then guided to counselling, optional
training and placement screening.

This document describes the **interactive preview** that is in this repository and how it maps
to the production system. Anything simulated is called out as simulated.

## 1. System overview

| Layer | Preview (this repository) | Production target |
| --- | --- | --- |
| Web app | Next.js 15 App Router, React 19, TypeScript, Tailwind CSS | Same |
| Hosting | Netlify (Next.js runtime, serverless functions, edge middleware) | Netlify or a container host for the web app |
| Business data | Browser demo store (`services/mock`, localStorage). Not a secure database. | PostgreSQL via Prisma (`prisma/schema.prisma`) |
| Security-critical logic | Stateless route handlers with HMAC-signed tokens (`app/api`, `lib/token.ts`) | Same handlers backed by database transactions and unique constraints |
| Payments | Simulated checkout that uses the real Razorpay signature scheme | Razorpay Orders, Checkout, Payments API and webhooks |
| Messaging | Notification outbox in the demo store | WhatsApp Business (Meta Cloud API or AiSensy) and transactional email through queue workers |
| Question generation | Deterministic generator (`features/ai/generator.ts`) | FastAPI service calling an LLM, with the same validation pipeline |
| Documents | Parsed in memory and discarded | Private object storage, malware scan, signed URLs |
| Proctoring | Real browser events, webcam and microphone checks with consent. Sample AI flags are labelled. | Evidence storage, optional AI analysis, Safe Exam Browser verification |
| Background work | A 30-second reconcile loop in the browser | BullMQ workers on Redis, outside Netlify Functions |

## 2. The hybrid demo architecture

A preview hosted on serverless functions has no shared memory and no database, but the
platform's core promises are server-side promises: access only after verified payment, the
answer key never in the browser, scoring on the server, the timer on the server clock.

The preview keeps those promises without a database by splitting responsibility:

```
Browser                                            Server (Next.js route handlers)
---------------------------------------------      ----------------------------------------------
Demo data service (services/mock)                  Stateless, security-critical decisions
 - students, payments, attempts, CRM, tags,         - sessions, role checks, CSRF, rate limiting
   notifications, questions drafted in the UI        - order creation and payment verification
 - persisted to localStorage                         - access window calculation
 - seeded with clearly labelled sample data          - paper generation from the server-only bank
 - reset with "Reset demo data"                      - deadline enforcement and scoring
                                                     - document validation and extraction
        |                                            - question generation and validation
        |  HTTPS, same-origin, HTTP-only cookie              |
        +------------------ signed tokens ------------------+
```

The server never trusts what the browser stores. Each decision the server makes is returned
as an HMAC-signed, expiring token. The browser holds the token and must present it for the
next step, where the server verifies it again.

Because settings edited in the admin area live in the browser store, the server accepts a
small, schema-validated and bounded `demoConfig` override (duration, blueprint, categories,
fee, access hours) **only while demo mode is on**. In production those values are read from
PostgreSQL and the override is ignored.

Known limits of this design, stated plainly:

- Browser storage is not a database. Each visitor has their own copy of the sample data.
- Idempotency and single-session guards in `lib/server/state.ts` live in process memory, so
  they are best effort across serverless instances. Production enforces them with unique
  constraints and transactions.
- Questions created or published in the admin area are stored in the browser. The live
  examination draws from the server's seeded bank, because the server cannot read the
  browser store.

## 3. Signed-token flow

Tokens are `base64url(JSON payload) + "." + base64url(HMAC-SHA256)`. The HMAC key is derived
from `SESSION_SECRET` and a **purpose** string, so a token issued for one purpose cannot be
replayed as another. Every payload carries an `exp`. Implementation: `lib/token.ts`
(Web Crypto, so it runs in Node route handlers and in edge middleware).

| Purpose | Issued by | Carries | Verified by |
| --- | --- | --- | --- |
| `session` | login, OTP verify, registration | role, user id, name, email | `middleware.ts`, every guarded route |
| `order` | `POST /api/payments/order` | order id, candidate id, amount, purpose | simulate, verify |
| `gateway` | `POST /api/payments/simulate` (demo stand-in for Razorpay's Payments API) | payment id, order id, amount, status, capture time | verify |
| `access` | `POST /api/payments/verify`, extend, demo-grant | candidate id, start, expiry, nonce | `POST /api/attempts/start` |
| `attempt` | `POST /api/attempts/start` | attempt id, candidate id, frozen paper, start, deadline, marking rules | save, submit, proctoring events |
| `result` | `POST /api/attempts/submit` | attempt id, candidate id, score, submit time | result receipt |

```mermaid
sequenceDiagram
    participant B as Browser
    participant S as Route handlers
    B->>S: POST /api/students/register
    S-->>B: candidate id + session cookie
    B->>S: POST /api/payments/order
    S-->>B: order + orderToken (amount decided by server)
    B->>S: POST /api/payments/simulate (demo only)
    S-->>B: payment id, Razorpay-style signature, gatewayRecord
    B->>S: POST /api/payments/verify
    Note over S: signature, ownership, captured, amount == order
    S-->>B: accessToken (start = capture time, expiry = start + 24h)
    B->>S: POST /api/attempts/start (accessToken)
    Note over S: window open, grant unused, no active attempt
    S-->>B: attemptToken + questions without answers
    loop every answer change
        B->>S: POST /api/attempts/save
        S-->>B: server time, remaining ms
    end
    B->>S: POST /api/attempts/submit
    Note over S: score against server-only answer key
    S-->>B: result (no correct options) + resultToken
```

## 4. Data flow by journey

**Registration and payment.** The four-step form is validated with zod in the browser and
again in `POST /api/students/register`. Attribution (UTM parameters and click ids) is
captured on first and last touch. Checkout calls order, simulate and verify in turn. Only the
response of `verify` is applied to the candidate record (`applyVerifiedPayment`), which opens
the access window and fires the payment confirmation rule.

**Assessment.** The device check requests camera and microphone only after the purpose is
explained and consent is given. `start` freezes the paper. The exam screen takes its clock
from the server, autosaves, records focus, visibility, full screen and clipboard events, and
auto-submits at the deadline. `submit` scores on the server. If the event thresholds are met
the attempt goes to a human security review and the report is held; nothing fails a candidate
automatically.

**Report and recommendation.** `features/reports/recommendation.ts` builds the readiness
summary from the actual result and the stated profile. Training is recommended only where the
evidence supports it and is always described as optional.

**CRM, tags and automation.** `services/mock/lifecycle.ts` derives lifecycle tags and the CRM
stage from authoritative state after every change. `features/automation/engine.ts` turns
triggers into outbox messages, applies quiet hours and cancels reminders that are no longer
relevant.

**Placement.** A candidate appears in the employer portal only when both the profile consent
and the application consent are present, and only through the projection in
`features/placements/stages.ts`, which omits contact details, compensation and exact scores.

## 5. Folder structure

```
finsckool/
  app/
    (public)/            root redirect, 4-step register, checkout, payment result, login, legal (no marketing pages)
    student/             student portal (dashboard, assessment flow, report, counselling, ...)
    admin/               Admin Operations portal (candidates, assessments, question bank, AI generator, security, CRM, ...)
    super-admin/         Super Admin Business portal (BI, organisation, products, finance, automation, integrations, governance)
    employer/            employer portal (consented candidates, openings, help)
    api/                 route handlers (see docs/API.md)
  components/
    ui/                  design system: buttons, cards, dialogs, tabs, data table, toasts
    layout/              wordmark, portal shell (light for Admin, charcoal for Super Admin)
    funnel/ student/ assessment/ admin/ super/ dashboard/ ops/
  config/                app constants, permissions, navigation, default settings
  features/
    assessments/         paper generation, scoring, access window rules
    payments/            Razorpay signature and payment validation, receipt
    ai/                  question generation, validation, duplicate detection
    crm/                 derived tags and stage guard
    automation/          rules engine and outbox
    reports/             recommendation engine
    placements/          application stages and the employer-safe candidate projection
    questions/           server-only seeded question bank
    students/            registration validation, attribution capture
  hooks/                 session, tab state, student record
  lib/                   utilities, tokens, sessions; lib/server = server-only helpers
  services/
    mock/                demo data service: store, seed, lifecycle, actions
    production/          adapter contracts and stubs for real integrations
  prisma/schema.prisma   production PostgreSQL schema
  middleware.ts          server-side route protection by role
  tests/                 unit (Vitest) and end-to-end (Playwright)
  docs/                  this documentation
```

## 6. Roles and route protection

`config/permissions.ts` is the single source of truth. `middleware.ts` enforces it on the
server for every request to `/student`, `/admin` and `/employer`; the sidebar only hides what
the middleware would refuse anyway. API routes repeat the check with `requireRole` and verify
resource ownership against the session (for example, an order or attempt token for another
candidate is rejected with `NOT_OWNER`).

## 7. Demo mode

`DEMO_MODE` is on unless `NEXT_PUBLIC_DEMO_MODE=false`. When it is off:

- `POST /api/auth/demo-login`, `POST /api/payments/simulate` and
  `POST /api/assessment-access/demo-grant` return 404.
- Routes that need a database or a provider return 503 `ADAPTER_NOT_CONFIGURED`.
- `SESSION_SECRET` of at least 32 characters is mandatory; there is no fallback secret.
- The `demoConfig`, `demoFeePaise` and `demoAccessHours` overrides are ignored.

A visible Demo Mode indicator is shown in every portal header and on the payment,
assessment, AI generation and security screens.

## 8. From preview to production

The swap points are deliberate and few:

1. Implement `services/production/database.ts` with Prisma and point the route handlers at it.
2. Replace the simulated gateway record with `PaymentGateway.fetchPayment` and register the webhook.
3. Replace the browser store calls in pages with API calls; `services/mock/actions.ts`
   function names map one to one to the endpoints in `docs/API.md`.
4. Move reminders and retries to queue workers.

See `docs/DEPLOYMENT.md` for the full roadmap and `docs/SECURITY.md` for the threat model.
