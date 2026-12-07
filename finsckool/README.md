# Finsckool Assessment and Career Management Tool (V2)

An internal product for Finsckool, The School of Finance: candidate registration, a paid
proctored screening assessment, a career report, counselling, and the staff tools that run
it. There is no marketing website in this application. The root route goes straight to the
registration form; campaign pages live elsewhere and link in with UTM and click-id parameters.

> **Preview, not production.** Payments, messaging, question generation by a language model
> and webcam analysis are simulated or not connected. Demo data is stored **in your browser
> (localStorage)**, so it is per device and can be reset. Do not use the preview with real
> candidates, real payments or real examinations. The exact status of every feature is in
> [docs/FEATURE_STATUS.md](docs/FEATURE_STATUS.md).

## Three separate portals

| Portal | Path | Who | What it is for |
| --- | --- | --- | --- |
| Student Assessment Portal | `/register`, `/checkout`, `/student/*` | Candidates | Registration (4 steps), payment, instructions, device check, full-screen exam, results, career report, counselling, career pathway, payments, profile, support |
| Admin Operations Portal | `/admin/*` | Operations staff | Candidate operations, assessment management (builder, question bank, AI question generator, documents), security (active examinations, events, proctoring reviews, reassessment), career operations (counselling, CRM pipeline, training, placement), communication logs, tags |
| Super Admin Business Portal | `/super-admin/*` | Business owner | Executive overview, funnel, revenue, attribution, outcomes, admin users, teams, roles and permission matrix, products and pricing, payments, refunds, automations, templates, integrations, security and governance, audit logs, settings |
| Employer (unchanged scope) | `/employer` | Hiring partners | Consented candidate profiles for their own openings |

Admin and Super Admin have different navigation, data and permissions. `/super-admin/*`
returns HTTP 403 to every role except Super Admin, and privileged actions (refunds, employee
management, settings, integrations) are checked on the server by `/api/admin/authorize`
against the signed session, not by hiding buttons.

What runs for real, on the server, even in the preview: payment signature verification,
the assessment access window, paper selection without answer keys, the examination clock,
scoring, role and permission checks and upload validation. See
[docs/SECURITY.md](docs/SECURITY.md) for what that does and does not guarantee.

Design screenshots of every major screen are in [docs/screenshots](docs/screenshots).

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
| Super Admin | `/super-admin/dashboard` | Business portal; can switch to Operations from the profile menu |
| Admin | `/admin/dashboard` | Candidates, assessments, question bank, security, career operations. No revenue, refunds, staff or settings |
| Student | `/student/dashboard` | The candidate journey |
| Counsellor | `/admin/dashboard` | CRM pipeline, bookings, follow-ups, enrolments |
| Placement Manager | `/admin/dashboard` | Employers, openings, placement tracking |
| Employer | `/employer` | Consented candidates for their openings |

There are no passwords for these accounts. They exist only while
`NEXT_PUBLIC_DEMO_MODE=true`; with demo mode off the demo login route returns 404.

To walk the candidate journey from the start, open `/` (it redirects to
`/register/personal-details`), pay through the simulated checkout and begin the assessment.
"Reset demo data" in the profile menu restores the sample data in your browser.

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
app/                 Routes: (public) funnel, student, admin, super-admin, employer, api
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

- The logo is a temporary wordmark. Set the approved logo URL in Super Admin, Settings, Organisation.
- Sample candidates, companies, mentors and outcomes are fictional and labelled as such.
- The training programme fee is not set. Enter an approved figure in Super Admin, Products, Training.
- Privacy policy, terms, refund policy and consent wording are drafts that need review by a
  qualified adviser.
- Work through the go-live checklist in [docs/SECURITY.md](docs/SECURITY.md).

Finsckool offers placement assistance. Nothing in this product promises a job, an interview
or a salary.
