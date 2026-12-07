# API

All routes live under `app/api` and are implemented as Next.js route handlers. This document
has two parts: the routes that exist in the preview, described from the source, and the
production contracts that are planned but not built.

## Conventions

- **Transport.** JSON over HTTPS, same origin. Responses carry `Cache-Control: no-store`.
- **Authentication.** An HTTP-only, `SameSite=Lax` cookie named `fs_session` holding a signed
  session token valid for 8 hours. `Secure` is set in production builds.
- **Authorisation.** Each route lists the roles it accepts. Ownership is checked against the
  session: tokens that belong to another candidate are rejected.
- **CSRF.** State-changing routes reject requests whose `Origin` host differs from the
  request host (`403 CSRF`). Requests without an `Origin` header (server-to-server) pass this
  check and still need a valid session.
- **Rate limiting.** Per route and client IP, per minute. In the preview the counter is held
  in process memory and is best effort across serverless instances.
- **Validation.** Request bodies are parsed with zod. JSON bodies over 512 KB are rejected
  (5 MB for question generation).
- **Errors.** One envelope everywhere:

```json
{ "error": { "code": "VALIDATION_FAILED", "message": "Please correct the highlighted fields." } }
```

Common codes: `UNAUTHENTICATED` (401), `FORBIDDEN` (403), `CSRF` (403), `RATE_LIMITED` (429,
with `retryAfterSec`), `INVALID_REQUEST` (400), `VALIDATION_FAILED` (422), `NOT_AVAILABLE`
(404, demo-only route called with demo mode off), `ADAPTER_NOT_CONFIGURED` (503, the
production integration is not connected).

## Routes in the preview

### Health

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | none | Liveness. Returns `{ status, demoMode, time }`. |

### Authentication

| Method | Path | Auth | Limit/min |
| --- | --- | --- | --- |
| GET | `/api/auth/session` | none | none |
| POST | `/api/auth/logout` | none | 30 |
| POST | `/api/auth/otp/request` | none | 5 |
| POST | `/api/auth/otp/verify` | none | 8 |
| POST | `/api/auth/demo-login` | none, **demo mode only** | 20 |

**GET `/api/auth/session`** returns `{ session: { role, userId, name, email, exp } | null, demoMode }`.

**POST `/api/auth/logout`** clears the cookie. Returns `{ ok: true }`.

**POST `/api/auth/otp/request`** body `{ email }`. In demo mode returns
`{ sent, channel: "EMAIL", simulated: true, demoOtp, expiresInSec }`: the code is shown on
screen because no email provider is connected. In production mode returns
`503 ADAPTER_NOT_CONFIGURED` until the email adapter exists, and must never return the code.

**POST `/api/auth/otp/verify`** body `{ email, otp, candidateId, name }`. Sets the session
cookie and returns `{ redirect }`. Errors: `401 INVALID_OTP`. In the preview the browser
supplies the candidate id because candidate records live in the browser store; in production
the candidate is looked up by email in the database and the browser supplies only the email
and the code.

**POST `/api/auth/demo-login`** body `{ role, student?: { id, name, email } }`. Signs in as a
built-in demo account and returns `{ role, name, userId, redirect }`. Returns
`404 NOT_AVAILABLE` when demo mode is off, so it is not an authentication bypass in a
production build.

### Students

**POST `/api/students/register`** (no auth, 10/min). Body
`{ personal, education, interest, consent, attribution? }` validated by
`features/students/validation.ts`. Returns `201 { candidateId, phone, registeredAt, simulated }`
and sets a `STUDENT` session. Errors: `422 VALIDATION_FAILED` with
`issues: [{ path, message }]`; `503 ADAPTER_NOT_CONFIGURED` in production mode.

### Payments

All three require role `STUDENT`.

**POST `/api/payments/order`** (15/min). Body `{ purpose?: "ASSESSMENT" | "TRAINING", demoFeePaise? }`.
The amount is decided on the server: `ASSESSMENT_FEE_PAISE` (default 5900), or in demo mode
the admin-configured fee passed as `demoFeePaise` (bounded, ignored in production). Returns
`201 { order: { id, amountPaise, currency, purpose }, orderToken, simulated }`. The order
token expires after 30 minutes.

**POST `/api/payments/simulate`** (15/min, **demo mode only**). Body
`{ orderToken, outcome: "success" | "failure" | "pending" }`. Stands in for Razorpay
Checkout. No money moves.

- `success`: `{ status: "captured", razorpay_order_id, razorpay_payment_id, razorpay_signature, gatewayRecord }`
  where the signature is `HMAC_SHA256(order_id|payment_id, key_secret)`, the scheme Razorpay uses.
- `failure`: `{ status: "failed", razorpay_order_id, razorpay_payment_id, error: { code, description } }`
- `pending`: `{ status: "pending", razorpay_order_id, razorpay_payment_id, description }`

Errors: `400 ORDER_INVALID`, `403 NOT_OWNER`.

**POST `/api/payments/verify`** (20/min). Body
`{ orderToken, razorpay_order_id, razorpay_payment_id, razorpay_signature, gatewayRecord?, demoAccessHours? }`.
This is the only route that grants assessment access. It checks, in order: the order token,
the checkout signature, that the order belongs to the signed-in candidate, that the payment
is captured, and that the captured amount equals the order amount. Returns

```json
{
  "status": "VERIFIED", "duplicate": false, "simulated": true,
  "payment": { "id": "pay_...", "orderId": "order_...", "amountPaise": 5900, "method": "Simulated UPI", "capturedAt": "2026-12-07T10:00:00.000Z" },
  "access": { "token": "...", "start": "2026-12-07T10:00:00.000Z", "expiry": "2026-12-08T10:00:00.000Z" }
}
```

`access.start` is the capture time and `access.expiry` is start plus the validity window
(24 hours). Verifying the same payment again returns the same grant with `duplicate: true`.
Errors: `400 ORDER_INVALID`, `400 BAD_SIGNATURE`, `403 NOT_OWNER`, `400 NOT_CAPTURED`,
`400 AMOUNT_MISMATCH`, `503 ADAPTER_NOT_CONFIGURED` (production mode without live keys).
In production the gateway record is replaced by a server-to-server fetch of the payment from
Razorpay.

### Webhooks

**POST `/api/webhooks/razorpay`** (no session, 120/min). Authenticated by
`x-razorpay-signature`, an HMAC-SHA256 of the **raw** request body with the webhook secret.
Idempotent on `x-razorpay-event-id`. Handles `payment.captured`, `payment.failed` and
`refund.processed`; other events are acknowledged and ignored. Returns
`{ received, duplicate, handled, action, ... }`. Errors: `401 BAD_SIGNATURE`,
`400 INVALID_REQUEST`, `503 ADAPTER_NOT_CONFIGURED`. In the preview the handler verifies and
de-duplicates but does not persist; the production transaction is described in the route source.

### Assessment access

**POST `/api/assessment-access/extend`** (roles `SUPER_ADMIN`, `ADMIN`, `ASSESSMENT_MANAGER`,
`SECURITY_REVIEWER`; 20/min). Body
`{ candidateId, kind: "EXTENSION" | "REASSESSMENT", hours (1 to 168), reason (10 to 500 chars), currentStart? }`.
Returns `{ token, start, expiry, kind, hours, reason, grantedBy, grantedAt }`. A reason is
mandatory and is written to the audit log by the caller. Errors: `422 VALIDATION_FAILED`,
`503 ADAPTER_NOT_CONFIGURED` in production mode.

**POST `/api/assessment-access/demo-grant`** (role `STUDENT`, 10/min, **demo mode only**).
Body `{ start, expiry }`. Issues an access token for a seeded sample candidate whose payment
exists only in the sample data. Windows longer than 8 days or starting in the future are
rejected with `400 INVALID_WINDOW`.

### Attempts

All require role `STUDENT` except the clock.

**GET `/api/attempts/time`** returns `{ now }`, the server clock in milliseconds. The
examination timer is driven by this, not by the device clock.

**POST `/api/attempts/start`** (10/min). Body
`{ accessToken, audience: "FRESHER" | "PROFESSIONAL", demoConfig? }`. The server checks the
access window, that the grant has not already been used and that the candidate has no active
attempt, then selects the paper and fixes the deadline. Returns

```json
{
  "attemptId": "ATT-...", "attemptToken": "...",
  "startedAt": "...", "deadline": "...", "serverNow": 1796640000000, "durationMinutes": 45,
  "questions": [{ "qid": "Q-ACC-001", "n": 1, "subject": "...", "text": "...", "type": "SINGLE", "options": ["..."], "marks": 2 }]
}
```

Questions never include correct options, explanations, difficulty or topics. Errors:
`403 ACCESS_INVALID`, `403 NOT_OWNER`, `409 NOT_STARTED`, `410 EXPIRED`, `409 ATTEMPT_LIMIT`,
`409 ACTIVE_SESSION` (with `attemptId`), `422 BLUEPRINT_UNSATISFIABLE`.

**POST `/api/attempts/save`** (240/min). Body `{ attemptToken, answers: { [qid]: number[] } }`.
Returns `{ savedAt, serverNow, remainingMs, persisted: "browser-demo" }`. The preview
acknowledges the save and validates the deadline; the answers themselves are kept in the
browser until submission. Errors: `403 ATTEMPT_INVALID`, `403 NOT_OWNER`,
`409 ALREADY_SUBMITTED`, `410 TIME_EXPIRED`.

**POST `/api/attempts/submit`** (20/min). Body `{ attemptToken, answers, auto? }`. Scores on
the server against the server-only answer key and returns `{ result }` with totals, subject
and difficulty breakdowns, a per-question outcome (`CORRECT`, `INCORRECT`, `UNANSWERED`), the
screening category and a `resultToken`. Correct options are not returned. Time taken is
capped at the server deadline. A second submission returns `409 ALREADY_SUBMITTED`; the first
one stands.

### Questions, documents and generation

Roles for all three: `SUPER_ADMIN`, `ADMIN`, `ASSESSMENT_MANAGER`, `CONTENT_MANAGER`.

**GET `/api/questions`** returns `{ questions }`, the seeded bank **including answer keys**.
This is the only route that returns answers and it is never called from the student portal.

**POST `/api/documents/extract`** (20/min). `multipart/form-data` with a `file` field.
Allowed: PDF, XLSX, XLS, CSV, DOCX, TXT up to 4 MB. The server checks the extension
allow-list, size and magic bytes, rejects macro-enabled formats, parses in memory and
discards the file. Returns `{ document, preview, meta, storage: "not-retained-in-preview" }`.
Errors: `400 INVALID_REQUEST`, `400 EMPTY_FILE`, `400 UNSUPPORTED_TYPE`, `400 MACRO_FILE`,
`400 SIGNATURE_MISMATCH`, `413 TOO_LARGE`, `422 NEEDS_PRODUCTION_SERVICE` (legacy `.xls`),
`422 EXTRACTION_FAILED`.

**POST `/api/ai/generate-questions`** (20/min). Body `{ document, config, existingTexts }`.
Returns `{ engine: "deterministic-demo", drafts, rejected, warnings, stats, externalAiConnected: false, note }`.
Every draft is returned for human review. Nothing is saved or published by this route.
Document text is treated as data: lines that look like instructions are screened out and
reported in `warnings`.

### Proctoring

**POST `/api/proctoring/events`** (role `STUDENT`, 240/min). Body
`{ attemptToken, events: [{ type, at, detail? }] }` with 1 to 50 events. Returns
`{ accepted, attemptId, receivedAt, persisted: "browser-demo" }`. Events are untrusted input:
the server binds them to the verified attempt and stamps its own receive time. In the
preview they are stored in the browser store for the admin screens.

## Production API contracts (planned, not built)

In the preview, pages read and write the browser demo store through
`services/mock/actions.ts`. Each action is the stand-in for one production endpoint. These
contracts are the target; none of them exists as a route today.

| Group | Endpoints | Notes |
| --- | --- | --- |
| `/api/v1/students` | `GET /` (staff, paginated, filtered), `GET /:id`, `PATCH /:id`, `POST /:id/notes` | Field-level projection by role. |
| `/api/v1/payments` | `GET /`, `POST /:id/refund` | Refund requires a reason and an idempotency key. |
| `/api/v1/assessments` | `GET /`, `PUT /:id/configurations` | New configuration version on every change. |
| `/api/v1/questions` | `GET /`, `POST /`, `PUT /:id`, `POST /bulk`, `POST /:id/review`, `POST /:id/publish` | Publish requires `APPROVED`. Edits write `question_versions`. |
| `/api/v1/documents` | `POST /` (signed upload), `GET /:id`, `DELETE /:id` | Private storage, malware scan. |
| `/api/v1/ai/generation-jobs` | `POST /`, `GET /:id` | Asynchronous; drafts land as pending review. |
| `/api/v1/proctoring` | `GET /events`, `GET /evidence/:id/url` | Evidence access is audited. |
| `/api/v1/security-reviews` | `GET /`, `POST /:id/decision`, `POST /:id/appeal` | A decision requires a named reviewer. |
| `/api/v1/results`, `/api/v1/career-reports` | `GET /:attemptId`, `GET /:id/pdf` | Owner or authorised staff only; held while under review. |
| `/api/v1/counselling` | `GET /slots`, `POST /bookings`, `PATCH /bookings/:id` | Unique counsellor and slot. |
| `/api/v1/crm` | `GET /leads`, `PATCH /leads/:id/stage` | Stage guard enforced on the server. |
| `/api/v1/tags` | `GET /`, `POST /`, `POST /assign`, `POST /remove` | System tags cannot be assigned by hand. |
| `/api/v1/automation`, `/api/v1/notifications` | rules and templates CRUD, `GET /logs`, `POST /logs/:id/retry` | |
| `/api/v1/programs` | `GET /`, `POST /:id/enrollments` | |
| `/api/v1/placements` | companies and jobs CRUD, `POST /applications`, `PATCH /applications/:id` | Employer responses use the consent-gated projection. |
| `/api/v1/analytics` | `GET /funnel`, `GET /revenue`, `GET /marketing` | Aggregates only. |
| `/api/v1/settings` | `GET /`, `PUT /:key`, users and roles management | Super Admin; every change audited. |

Production rules for every endpoint: session and role check, ownership check, zod validation,
Redis-backed rate limiting, the error envelope above, structured logs with personal data and
secrets redacted, and an audit log entry for every state change by staff. New versions are
added under `/api/v2` rather than changing a published contract.
