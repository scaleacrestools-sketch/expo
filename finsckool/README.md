# Finsckool Career Accelerator

A web platform for a paid screening assessment, career report, counselling and placement
assistance for finance careers. This repository folder contains a **working preview** built
with sample data, plus the design for the production system.

> **Preview, not production.** Payments, messaging, question generation by a language model
> and webcam analysis are simulated or not connected. Sample data is stored in your browser.
> Do not use the preview with real candidates, real payments or real examinations. The exact
> status of every feature is in [docs/FEATURE_STATUS.md](docs/FEATURE_STATUS.md).

## What is in the preview

| Portal | Path | Highlights |
| --- | --- | --- |
| Public site | `/` | Landing page, registration, simulated checkout, policies |
| Student | `/student` | Dashboard, device check, timed assessment, results, career report, counselling, placements |
| Admin | `/admin` | Students, CRM, payments, assessments, question bank, document upload and question drafting, proctoring and security reviews, results, tags, automation, notifications, enrolments, placements, companies, analytics, CMS, settings, audit logs |
| Employer | `/employer` | Consented candidate profiles for the employer's own openings |

What runs for real, on the server, even in the preview: payment signature verification,
the assessment access window, paper selection without answer keys, the examination clock,
scoring, role checks and upload validation. See [docs/SECURITY.md](docs/SECURITY.md) for
what that does and does not guarantee.

## Quick start

Requirements: Node.js 22 and npm.

```bash
cd finsckool
```

```bash
npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run dev
```

Open http://localhost:3000. No database or third-party account is needed in demo mode.

## Signing in to the preview

Go to `/login`. In demo mode the page offers one-click sample accounts:

| Role | Lands on | Can open |
| --- | --- | --- |
| Super Admin | `/admin/dashboard` | Everything, including settings, roles and audit logs |
| Admin | `/admin/dashboard` | Students, assessments, question bank, security, finance |
| Student | `/student/dashboard` | The candidate journey |
| Counsellor | `/admin/dashboard` | CRM pipeline, bookings, follow-ups, enrolments |
| Placement Manager | `/admin/dashboard` | Employers, openings, placement tracking |
| Employer | `/employer` | Consented candidates for their openings |

There are no passwords for these accounts. They exist only while
`NEXT_PUBLIC_DEMO_MODE=true`; with demo mode off the demo login route returns 404.

To walk the candidate journey from the start, use **Register** on the landing page, pay
through the simulated checkout and begin the assessment. "Reset demo data" under Admin,
Settings, System restores the sample data in your browser.

**Hosted preview URL:** none yet. No Netlify deployment has been generated. See `docs/DEPLOYMENT.md` for the steps.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npm run test` | Unit tests (Vitest) |
| `npm run test:e2e` | End-to-end tests (Playwright) |

## Stack

Next.js 15 (App Router), React 19, TypeScript (strict), Tailwind CSS, zod, React Hook Form,
Recharts, jsPDF. Hosted on Netlify with the Next.js runtime. The production design adds
PostgreSQL (Prisma), Redis with BullMQ workers, Razorpay, WhatsApp and email providers,
private object storage and a separate question generation service.

## Folder map

```
app/                 Routes: (public), student, admin, employer, api
components/          UI kit and portal layout
config/              Navigation, permissions, defaults, programme content
features/            Domain logic by area (assessments, payments, proctoring, reports, ...)
hooks/               Session, demo store and tab hooks
lib/                 Signed tokens, sessions, server-only helpers
services/mock/       Browser demo store, seed data and actions (preview only)
services/production/ Typed adapter interfaces and stubs for real integrations
prisma/              Production PostgreSQL schema (validated, not connected)
docs/                Documentation
tests/               Unit and end-to-end tests
```

## Documentation

| Document | Read it for |
| --- | --- |
| [docs/FEATURE_STATUS.md](docs/FEATURE_STATUS.md) | What is working, simulated or not built |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How the preview is put together and how it becomes production |
| [docs/API.md](docs/API.md) | Every server route, with requests, responses and error codes |
| [docs/DATABASE.md](docs/DATABASE.md) | The production data model and the rules it enforces |
| [docs/SECURITY.md](docs/SECURITY.md) | Threat model, implemented controls and honest limits of browser proctoring |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Local setup, environment variables, Netlify, production roadmap |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Why things were built this way |
| [services/production/README.md](services/production/README.md) | How to connect real integrations |

## Before any real use

- The logo is a placeholder. Replace it with the approved asset (Admin, CMS).
- Sample candidates, companies, mentors and outcomes are fictional and labelled as such.
- The training programme fee is not set. Enter an approved figure in Admin, Settings, Payment.
- Privacy policy, terms, refund policy and consent wording are drafts that need review by a
  qualified adviser.
- Work through the go-live checklist in [docs/SECURITY.md](docs/SECURITY.md).

Finsckool offers placement assistance. Nothing in this product promises a job, an interview
or a salary.
