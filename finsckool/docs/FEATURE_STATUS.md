# Feature Status Report

Honest classification of every area of the Finsckool Assessment and Career Management Tool (V2) preview.
Demo data is stored in the browser (localStorage); it is not a database.
Nothing listed below "Fully Implemented" should be described as production-ready.

Categories

| Label | Meaning |
| --- | --- |
| Fully Implemented | Real logic, runs in this build, covered by automated tests or verified in a browser. |
| Functional Demo | Works end to end in the preview using sample data, browser storage or a simulated provider. |
| Integration Ready | Interfaces, environment variables and adapters exist. No live provider is connected. |
| Requires External Credentials | Needs keys or accounts that only Finsckool can supply. |
| Requires Native Secure Browser | Cannot be delivered by a website. Needs Safe Exam Browser or a native lockdown client. |
| Requires Production Infrastructure | Needs a database, queue workers, object storage or a long-running service. |
| Pending Development | Not built. |

## Fully Implemented

- V2 design system and three separate portals (Student, Admin Operations, Super Admin Business) with distinct navigation and data.
- No marketing pages: the root route redirects to a four-step registration with validation, saved draft, consent capture and UTM and click-id attribution.
- `/super-admin/*` refused with HTTP 403 for every other role; privileged actions checked server-side by `/api/admin/authorize` from the signed session.
- Role-based access control: signed HTTP-only session cookie, middleware route protection, per-role navigation, permission checks on admin APIs.
- Same-origin check and per-IP rate limits on every state-changing API route.
- Payment order, signature verification and webhook signature verification logic (HMAC, same algorithm as Razorpay).
- Access window rule: `access_start = verified capture time`, `access_expiry = access_start + 24 hours`, stored in UTC and displayed in Asia/Kolkata.
- Duplicate payment protection: a repeated verification returns the same grant.
- Assessment engine on the server: paper assembly by subject and difficulty blueprint, option shuffling, scoring, subject breakdown, score category.
- Answer keys, explanations and scoring metadata never reach the student browser. Verified by an automated test.
- Server-authoritative exam clock, autosave, late-save refusal, automatic submission at the deadline, single submission.
- Signed attempt tokens. A tampered token, another candidate's token and an expired access grant are all refused.
- Exam interface: timer, question palette, mark for review, calculator, review screen, confirmation.
- Browser event logging during the exam: tab switch, focus loss, fullscreen exit, copy, paste, context menu, refresh, offline, inactivity, duplicate tab.
- Camera and microphone device check with explanation and consent before the permission prompt.
- Career Readiness Report with score, subject bars, radar chart, strengths, gaps, role-fit and PDF download.
- Deterministic recommendation rules. Scores are never altered to sell training.
- Document upload validation: type, size, magic-byte check, macro-enabled files refused, no macro or script execution.
- Text extraction from PDF, DOCX, XLSX, CSV and TXT, with instruction-like content flagged as untrusted.
- Generated question validation: schema check, deterministic recalculation of numeric answers, duplicate detection, human approval required, nothing auto-published.
- Access extension and reassessment with a mandatory recorded reason.
- Audit log entries for administrative actions.
- Unit tests (Vitest) and end-to-end tests (Playwright) for payments, access, assessment integrity, uploads, roles and the full candidate journey.

## Functional Demo

- Demo login for Super Admin, Admin, Counsellor, Placement Manager, Employer and sample students. Disabled when `NEXT_PUBLIC_DEMO_MODE=false`.
- Simulated Razorpay checkout with success, failure and pending outcomes. No real money moves.
- Student dashboard and all student pages, driven by a demo data store in the browser.
- Admin Operations: dashboard, activity, candidate table (saved views, column visibility, bulk tag and assign), 11-tab candidate profile, attempts, results, assessment list and builder (draft, published, archived).
- Super Admin Business: executive overview, funnel, revenue, attribution, outcomes, candidate analytics, products and pricing, payments, reconciliation and refund decisions, all computed from demo data.
- Super Admin organisation: admin users, teams, roles, permission matrix, security settings. Custom role matrices and the security configuration are stored and audited in the browser demo store; the server decides from the built-in role in the signed session, and MFA, lockout and IP rules are not enforced by demo sign-in.
- Assessment status (draft, published, archived) is stored and audited but does not yet block new attempts.
- Automation rule conditions, recipient and retry policy are stored and shown; the demo engine does not evaluate them.
- Question bank: create, edit, version history, CSV import, publish and unpublish.
- AI question generator. In this preview a deterministic template engine produces the drafts. No external language model is called.
- Proctoring overview, active assessments, violation report, device verification and security review queue with human decisions.
- CRM Kanban board, lead profile, tags, counsellor management, bookings and follow-ups.
- Automation rules, WhatsApp and email templates, notification log. Messages are rendered and logged, not sent.
- Training candidates for the 90-Day Finance Career Accelerator, shown to a candidate only inside the personalised Career Pathway. The training fee is not set and shows as "Not configured".
- Placement management, companies and employers, and the employer portal with consent-based candidate visibility.
- Integrations screen showing only whether each provider's environment variables are set (never the values), settings, templates, audit logs.
- Device check: camera, microphone, browser, connection are real browser checks. Safe Exam Browser is a user-agent check reported as "not detected, not required for this preview".
- All people, companies, payments and results shown are sample data and are labelled as such.

## Integration Ready

- Razorpay live checkout: order, verify and webhook routes already use the Razorpay signature scheme.
- WhatsApp (Meta Cloud API or AiSensy) and transactional email adapters in `services/production`.
- Language model provider adapter for question generation in `services/production/llm.ts`.
- PostgreSQL schema in `prisma/schema.prisma` and repository interfaces in `services/production/database.ts`.
- Private object storage adapter for documents and proctoring evidence.
- ScaleTrack CRM and LMS hand-off points.

## Requires External Credentials

- Razorpay key id, key secret and webhook secret.
- WhatsApp Business API access and approved message templates.
- Email provider API key and a verified sending domain.
- Language model provider API key.
- Official Finsckool logo files. The wordmark in this build is a text placeholder because finsckool.com could not be reached from the build environment.
- Approved training fee, legal review of the privacy, terms and refund pages.

## Requires Native Secure Browser

- Blocking operating-system screenshots, screen recording, screen sharing, virtual machines, second monitors or developer tools.
- Safe Exam Browser configuration and verification of its request headers.
- Any lockdown that a web page cannot enforce. The preview states this openly on the device check and exam screens. JavaScript cannot provide these guarantees.

## Requires Production Infrastructure

- Server-side database. The preview keeps demo records in browser storage, which is not a secure database.
- Durable single-session and replay guards. The preview uses best-effort in-memory guards plus signed tokens.
- Queue workers for scheduled reminders and automation (BullMQ and Redis outside Netlify Functions).
- Long-running AI service for document processing and question generation.
- Encrypted storage and retention policy for webcam snapshots and identity photos. The preview keeps the identity snapshot in memory only and uploads nothing.
- Real-time proctor monitoring over WebSockets.
- OTP delivery by SMS or WhatsApp. The preview shows the code on screen.

## Pending Development

- AI analysis of webcam or audio (face count, gaze, voice). Only browser events are recorded today.
- Live video proctoring and recording.
- LMS content delivery (videos, quizzes, certificates) beyond the programme outline.
- Employer interview scheduling and offer tracking beyond interest and shortlist states.
- Advertising platform conversion APIs. Assessment answers, evidence and skill-gap reports are never sent to advertising platforms by design.
- Native mobile applications.
