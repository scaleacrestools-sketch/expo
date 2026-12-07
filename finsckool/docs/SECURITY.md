# Security

This document separates four things that are easy to blur:

1. controls that are **implemented and running** in the preview,
2. behaviour that is **simulated** in the preview and labelled as such in the interface,
3. protections that **cannot be delivered by a web page** and need a native secure browser,
4. controls that depend on **production infrastructure** that is not connected yet.

Nothing in category 2, 3 or 4 should be described to candidates, employers or auditors as a
working production protection.

## What the preview is, in security terms

The preview is a demonstration with sample data. Records created in it are stored in the
visitor's own browser (`localStorage`) so the journeys can be clicked through without a
database. **Browser storage is not a secure database**: anyone using the browser can read
and edit it. No real candidate data, payment or examination should go through the preview.

A "Demo mode" indicator is shown on the assessment, payment, question generation and
security screens, and the admin integrations screen lists every external system as not
connected.

## Threat model

| Actor | What they want | Main defences (production design) |
| --- | --- | --- |
| Candidate | Sit the assessment without paying | Access is created only by the server after it verifies the payment with the gateway. The browser callback alone grants nothing. |
| Candidate | See the answer key | Correct options, explanations, difficulty and topic never leave the server during an attempt. Scoring is server-side. |
| Candidate | More time, or a second try | Deadline fixed by the server at start; server clock drives the timer; late saves rejected; one attempt in progress and one final submission enforced by unique keys. |
| Candidate | Outside help during the examination | Detection and human review, plus an optional native secure browser. See "Limits of browser proctoring". This risk can be reduced, not eliminated. |
| Candidate | Another candidate's result or report | Ownership checks on every read; signed, expiring links; no sequential public identifiers. |
| Outsider | Forge a payment or webhook | HMAC signature checks with constant-time comparison; webhook verified against the raw body; events de-duplicated by event id. |
| Outsider | Take over an account | OTP with expiry, attempt limits and rate limits; HTTP-only cookies; MFA for staff. |
| Outsider | Upload a malicious file | Extension allow-list, size limit, magic-byte check, macro formats rejected, parsing in memory; malware scanning in production. |
| Document author | Steer the question generator with hidden instructions | Document text is treated as data. Instruction-like lines are screened and reported, and nothing is published without human approval. |
| Staff member | Read or change more than their role allows | Role checks in middleware and in every route; field-level projection; append-only audit log. |
| Staff member | Fail a candidate, or alter a score, to sell training | Results are immutable in the database. Screening thresholds are configuration, versioned and audited. A security decision needs a named reviewer and a reason, and candidates can appeal. |
| Employer | Candidate contact details or scores without consent | Profiles are shared only with recorded consent, through a projection that omits contact details, exact scores, salary history and all proctoring data. |
| Advertising platforms | Sensitive data via tracking pixels | Only funnel events with non-sensitive parameters are sent. Answers, evidence, profiles and skill-gap reports are never sent. |

## Controls implemented in the preview

These run on the server in the deployed preview and are covered by tests where noted in
`docs/FEATURE_STATUS.md`.

| Area | Control |
| --- | --- |
| Sessions | Signed session token in an HTTP-only, `SameSite=Lax` cookie (`Secure` in production builds), 8 hour lifetime. Not readable by page scripts. |
| Route protection | `middleware.ts` guards `/student`, `/admin` and `/employer`. Admin paths are mapped to the roles allowed to open them. Every API route re-checks the role; the middleware is not the only gate. |
| CSRF | State-changing routes reject cross-origin requests by comparing `Origin` with the request host, in addition to `SameSite` cookies. |
| Rate limiting | Per route and client. In the preview the counters are in process memory, so the limit is best effort across serverless instances. |
| Input validation | zod schemas on every request body; body size limits; a single error envelope that does not leak stack traces. |
| Payment verification | Order amount decided on the server. Checkout signature verified with HMAC-SHA256 and a constant-time comparison. Ownership, captured status and amount are checked before access is issued. Repeat verification returns the same grant. |
| Webhook verification | Signature computed over the raw body; duplicate events ignored by event id. |
| Access window | Start and expiry are set by the server from the capture time and carried in a signed token. The browser cannot extend it. Extensions need a staff role and a written reason. |
| Answer secrecy | The question bank with answers is in a server-only module. The attempt payload contains question text and options only. This is asserted by a test. |
| Server timing | The deadline is inside the signed attempt token. Saves after the deadline are rejected and submission time is capped at the deadline. |
| Server scoring | Submission is scored on the server from the server-only key. The response carries outcomes per question, not the correct options. |
| Uploads | Allow-list, 4 MB limit, magic-byte verification, macro-enabled formats rejected, file parsed in memory and discarded. |
| Prompt injection | Extracted text is screened for instruction-like content before generation and the screened lines are reported to the reviewer. |
| Human review | Generated questions are drafts. Publishing requires approval by a permitted role. |
| Headers | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` limiting camera and microphone to this origin, HSTS. Portals send `X-Robots-Tag: noindex`. |
| Secrets | Read from environment variables on the server. Only `NEXT_PUBLIC_*` values reach the browser, and none of those is a secret. |
| Demo login | `POST /api/auth/demo-login` returns 404 when `NEXT_PUBLIC_DEMO_MODE=false`. There is no hardcoded account that works in production mode. |

### Limits of these controls in the preview

- **Single-use state is not durable.** "This payment was already verified" and "this access
  was already used" are remembered in process memory and in signed tokens, not in a
  database. A serverless cold start forgets the in-memory part. In production these are
  unique keys in PostgreSQL (see [DATABASE.md](./DATABASE.md)).
- **Records live in the browser.** After the server has verified or scored something, the
  record is written to the browser store so the admin screens can show it. A person can edit
  their own browser store. The signed tokens cannot be forged, but the surrounding sample
  records can.
- **OTP delivery is simulated.** The code is shown on screen in demo mode because no email
  provider is connected.
- **Demo signing secret.** If `SESSION_SECRET` is not set, demo mode uses a built-in
  development secret so the preview works out of the box. That secret is public in the
  source. With demo mode off, token signing throws unless `SESSION_SECRET` is at least 32
  characters. Set one on any deployment that is shared outside the team.

## Simulated in the preview

| Feature | What actually happens |
| --- | --- |
| Razorpay checkout | A simulated payment sheet. No money moves. The signature scheme is the real one, signed with a demo secret. |
| WhatsApp and email | Messages are rendered from templates and written to a log with status "simulated". Nothing is sent. |
| Question generation | A deterministic, rule-based generator. No language model is called and no document leaves the server. |
| Webcam and microphone | The device check opens the camera and microphone with the candidate's permission and shows a local preview. **Nothing is recorded, uploaded or analysed.** |
| Face, gaze, multiple-person and voice detection | Not implemented. Sample flags in the admin screens are seeded sample data, labelled as such. |
| Identity verification | Not implemented. |
| Proctoring evidence | Sample entries only. No images or audio exist. |
| CRM, LMS and advertising integrations | Not connected. |

## Limits of browser proctoring

A web page runs inside a sandbox that the candidate controls. The following is what browser
JavaScript can and cannot do, and the application's wording follows it.

**Can detect (and the preview does):** the tab being hidden, the window losing focus,
leaving full screen, copy, cut, paste and right-click inside the page, page reload, a second
tab of the examination in the same browser, loss of network, inactivity, and a camera or
microphone track ending.

**Can discourage inside the page:** text selection and the context menu, clipboard events on
the page, some keyboard shortcuts (print, save, view source).

**Cannot do, and the application does not claim to:**

- block or detect operating-system screenshots or screen recording;
- block or reliably detect developer tools;
- detect screen sharing, remote desktop or virtual machines;
- see other applications, other monitors or what is on the desk;
- detect a second device such as a phone;
- stop a determined candidate from reading questions aloud to someone else.

Candidate-facing copy says that activity is "monitored and recorded for review". It does not
say that cheating is impossible or that screenshots are blocked.

### What needs a native secure browser

Locking down the device (blocking other applications, screenshots, screen sharing, virtual
machines, a second display) requires software installed on the candidate's computer, such as
Safe Exam Browser or a commercial lockdown browser. The integration point is designed but
not built:

- the server would check the Safe Exam Browser request hash headers
  (`X-SafeExamBrowser-ConfigKeyHash`, and optionally the Browser Exam Key hash) against the
  keys in `SEB_CONFIG_KEYS` before serving the examination;
- `services/production/proctoring-evidence.ts` declares the `SecureBrowserVerifier`
  interface for this check.

No Safe Exam Browser JavaScript API is assumed or invented. Until this is built and tested
with real clients, the "secure browser" option in the admin settings is a configuration
placeholder and the interface says so. A secure browser also does not defend against a
second device; only human or camera-based invigilation addresses that.

## Fairness rules for automated flags

- A flag is a prompt for review. It is not proof of misconduct.
- No candidate is failed or disqualified automatically on the basis of a suspicion score or
  an event count. Thresholds can pause an attempt or hold a result for review; a person
  decides the outcome.
- Every decision records the reviewer, the reason and the evidence considered, and is
  audited.
- Candidates are told a review is open and can appeal. Results are withheld, not altered,
  while a review is open.
- Benign causes are common (notifications stealing focus, network drops, shared rooms,
  assistive technology). Reviewers are shown that guidance next to the evidence.
- Candidates consent to monitoring before the device check, and can ask for a reasonable
  accommodation.

## Requires production infrastructure

| Control | Needs |
| --- | --- |
| Durable single-use guarantees, immutable results, append-only audit | PostgreSQL with the constraints and triggers in `prisma/schema.prisma` |
| Rate limiting that holds across instances; OTP attempt counters | Redis |
| Real authentication for staff | Password or SSO with MFA, account lockout, session revocation list |
| Encrypted evidence and document storage | Private object storage with short-lived signed URLs and server-side encryption |
| Malware scanning of uploads | A scanning service in the upload pipeline |
| Webcam snapshots, audio analysis, face checks | A proctoring service or vendor, explicit consent, retention limits, and human review |
| Device lockdown | Safe Exam Browser or equivalent, verified on the server |
| Auto-submit at the deadline when the browser is closed | A worker process with a queue (not a serverless function) |
| Content Security Policy with nonces | To be added once third-party scripts (Razorpay Checkout, analytics) are final |
| Monitoring and alerting | Error tracking, structured logs with redaction, payment and webhook failure alerts |
| Backups and tested restores | Managed PostgreSQL with point-in-time recovery |

## Checklist before going live

- [ ] `NEXT_PUBLIC_DEMO_MODE=false`; confirm `/api/auth/demo-login`, `/api/payments/simulate`
      and `/api/assessment-access/demo-grant` return 404.
- [ ] `SESSION_SECRET` is at least 32 random bytes and unique per environment. Confirm the
      OTP helper (`lib/server/otp.ts`) also refuses to run without it.
- [ ] Preview and production use different databases, keys and webhook secrets. Preview
      deployments cannot reach production systems.
- [ ] Razorpay live keys are only in the server environment. Payment verification fetches
      the payment from Razorpay rather than trusting any client-supplied record.
- [ ] The first migration includes the raw SQL block from `prisma/schema.prisma`.
- [ ] Student-facing database role cannot select answer keys.
- [ ] Rate limiting is backed by Redis.
- [ ] Staff accounts use MFA; the Super Admin count is small and reviewed.
- [ ] Evidence bucket is private, encrypted, has a lifecycle rule and access is audited.
- [ ] Privacy policy, terms, refund policy and consent wording reviewed by a qualified
      adviser (Digital Personal Data Protection Act, 2023).
- [ ] Marketing tags reviewed: no assessment answers, evidence, profiles or individual
      reports in any event payload.
- [ ] Independent penetration test of the payment, access and assessment flows.
- [ ] Incident response contact and breach notification procedure documented.

## Reporting a vulnerability

Add a monitored security contact address here before launch. Do not publish a personal
email address.
