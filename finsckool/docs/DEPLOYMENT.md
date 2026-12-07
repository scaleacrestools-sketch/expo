# Deployment

The application is a Next.js 15 project in the `finsckool/` folder of this repository. All
commands below are run from that folder.

## Local development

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

Open http://localhost:3000. With the default `.env.local` the app runs in demo mode: no
database, payment gateway or messaging provider is needed.

Other scripts:

| Command | Purpose |
| --- | --- |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | TypeScript, no emit |
| `npm run lint` | ESLint |
| `npm run test` | Unit tests (Vitest) |
| `npm run test:e2e` | End-to-end tests (Playwright) |

To check the production data model without installing Prisma into the project:

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/finsckool" npx --yes prisma@6 validate --schema prisma/schema.prisma
```

## Environment variables

`.env.example` is the full list. Only variables prefixed `NEXT_PUBLIC_` are sent to the
browser. Never put a secret in a `NEXT_PUBLIC_` variable, in source code or in a commit.

### Needed for the preview

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_DEMO_MODE` | `true` |
| `NEXT_PUBLIC_APP_URL` | The site URL |
| `SESSION_SECRET` | Recommended: 32 or more random characters. If omitted, demo mode signs with a development secret that is public in the source. |
| `ASSESSMENT_FEE_PAISE` | Optional. Defaults to `5900` (₹59). |

Generate a secret locally and paste it into the hosting dashboard, not into a file that is
committed:

```bash
openssl rand -base64 48
```

### Needed for production (not used by the preview)

| Group | Variables | Exposure |
| --- | --- | --- |
| Mode | `NEXT_PUBLIC_DEMO_MODE=false` | public |
| Signing | `SESSION_SECRET` | server |
| Database | `DATABASE_URL` | server |
| Queue | `REDIS_URL` | server |
| Razorpay | `NEXT_PUBLIC_RAZORPAY_KEY_ID` (public by design), `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | key id public, others server |
| WhatsApp | `WHATSAPP_PROVIDER`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`, `AISENSY_API_KEY` | server |
| Email | `EMAIL_PROVIDER`, `EMAIL_API_KEY`, `EMAIL_FROM` | server |
| Question generation | `AI_SERVICE_URL`, `AI_SERVICE_TOKEN`, `OPENAI_API_KEY` | server |
| Storage | `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | server |
| CRM and LMS | `SCALETRACK_API_URL`, `SCALETRACK_API_KEY`, `LEARNYST_API_KEY` | server |
| Secure browser | `SEB_CONFIG_KEYS` | server |
| Marketing | `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_GA4_MEASUREMENT_ID`, `NEXT_PUBLIC_GOOGLE_ADS_ID`, `NEXT_PUBLIC_LINKEDIN_PARTNER_ID` (public ids), `META_CAPI_ACCESS_TOKEN` (server) | mixed |

Setting these variables does not by itself turn a feature on. Each integration also needs
its adapter in `services/production/` to be implemented; until then the adapter throws
`ADAPTER_NOT_CONFIGURED` and the API answers 503.

## Netlify preview

The preview runs on Netlify with the official Next.js runtime (`@netlify/plugin-nextjs`,
declared in `netlify.toml`). Pages are static or server-rendered and API routes run as
Netlify Functions.

**Live preview URL:** none yet. No Netlify deployment has been generated. Creating a new Netlify project failed from the build session, so the site has to be created in the Netlify dashboard (Add new project, import `scaleacrestools-sketch/expo`, branch `claude/jolly-hawking-wl66d5`, base directory `finsckool`) or an empty project has to be supplied for the deploy.

### Deploy from Git (recommended)

1. In Netlify choose **Add new site**, then **Import an existing project**, and pick this
   repository and branch.
2. Set **Base directory** to `finsckool`. The build command (`npm run build`), publish
   directory (`.next`), Node version (22) and plugin are read from `finsckool/netlify.toml`.
3. Under **Site configuration**, **Environment variables**, add `NEXT_PUBLIC_DEMO_MODE=true`,
   `NEXT_PUBLIC_APP_URL` (the site URL) and a generated `SESSION_SECRET`. Mark
   `SESSION_SECRET` as secret.
4. Deploy. Check `/api/health`, which should return `{"status":"ok","demoMode":true,...}`.

### Deploy from the command line

```bash
npx netlify-cli login
```

```bash
npx netlify-cli deploy --build
```

```bash
npx netlify-cli deploy --build --prod
```

`login` opens a browser so the access token stays in your local Netlify configuration. Do
not paste a personal access token into source code, `netlify.toml` or a commit. In CI, store
it as an encrypted secret named `NETLIFY_AUTH_TOKEN`.

### What the Netlify preview does and does not do

- Runs the full interface and the server routes described in [API.md](./API.md).
- Keeps sample data in each visitor's browser. Two visitors do not see each other's changes,
  and "Reset demo data" in Admin, Settings, System restores the seed.
- Does not send messages, take payments, call a language model, or store uploads.
- In-memory rate limits and idempotency caches reset when a function instance is recycled.

Preview deployments must never be given production credentials. Use separate Netlify sites
(or deploy contexts with separate variables) for preview and production.

## Production roadmap

The order matters: each step removes one category of "simulated" from
`docs/FEATURE_STATUS.md`.

1. **Database.** Provision managed PostgreSQL. Add `prisma` and `@prisma/client`, create the
   first migration from `prisma/schema.prisma` and append the raw SQL block from the end of
   that file. Implement the repositories declared in `services/production/database.ts` and
   replace calls to the browser store (`services/mock/`) screen by screen.
2. **Authentication.** Email OTP through the email adapter for candidates; password or SSO
   with MFA for staff; server-side session records so sessions can be revoked. Turn demo
   mode off.
3. **Payments.** Razorpay live keys; implement `PaymentGateway` (order creation, payment
   fetch, refunds); register the webhook URL `/api/webhooks/razorpay`; reconcile daily.
4. **Queues and workers.** Redis with BullMQ for notifications, automation rules, report
   generation, auto-submit at the deadline and evidence clean-up.
5. **Messaging.** WhatsApp (approved templates) and transactional email adapters, with
   delivery status callbacks.
6. **Storage.** Private object storage for documents, reports and evidence, with signed
   URLs, encryption and lifecycle rules; malware scanning on upload.
7. **Question generation service.** A separate service for extraction, retrieval and
   drafting with a language model. Output stays in the review queue.
8. **Proctoring.** Choose between a vendor and an in-house service for webcam and audio
   evidence; build the Safe Exam Browser verification if device lockdown is required.
9. **Integrations.** CRM, LMS and advertising conversions (server-side, non-sensitive events
   only).
10. **Hardening.** Content Security Policy, Redis-backed rate limits, monitoring, backups
    with a tested restore, penetration test, legal review of policies and consent wording.

### What must not run inside Netlify Functions

Netlify Functions are short-lived and stateless. They start on a request, have an execution
time limit and keep nothing in memory between invocations. The following pieces of the
production design therefore need a long-running host (a container or VM platform such as
Render, Railway, Fly.io, AWS ECS or a small Kubernetes cluster):

| Component | Why it cannot be a function |
| --- | --- |
| BullMQ workers (notifications, automation, reports, auto-submit, retention jobs) | Workers hold a persistent Redis connection and poll continuously. |
| Redis | A stateful service. Use a managed Redis; do not try to embed it. |
| FastAPI question generation service (Python) | Long-running document parsing and model calls exceed function time limits, and the Python dependencies are large. |
| Socket.IO or other WebSocket servers (live invigilation, live dashboards) | Need connections that stay open for the length of an examination. |
| Proctoring media ingestion and analysis | Continuous upload and processing. |
| Scheduled reconciliation and clean-up | Use a scheduler on the worker host (or Netlify Scheduled Functions only for short, idempotent triggers that enqueue work). |

The web application and its request/response API can stay on Netlify and talk to those
services over HTTPS and Redis. The preview avoids all of them: the assessment timer uses
polling against `/api/attempts/time` and periodic saves rather than sockets, which also works
in production as a fallback.

### Suggested production topology

```
Browser
  |  HTTPS
  v
Netlify (Next.js pages + API routes)  ---->  Managed PostgreSQL
  |            |                      ---->  Managed Redis  <----  Worker host (BullMQ workers)
  |            |                                                     |-> WhatsApp / email providers
  |            +--> Razorpay (orders, payment fetch, webhooks)       |-> Report generation
  |            +--> Private object storage (signed URLs)             |-> Retention jobs
  +--> Question generation service (FastAPI, container)  ---->  Language model provider
```

## Rollback

Netlify keeps every deploy. To roll back the web application, publish the previous deploy
from the Deploys list. Database migrations must be written to be backward compatible with
the previous release (expand, then contract) so that a web rollback does not need a schema
rollback.
