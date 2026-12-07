# Production adapters

This folder holds the **contracts** for every external system the platform depends on in
production. Each file exports a typed interface and a stub implementation.

**Every stub throws `AdapterNotConfiguredError` (`code: "ADAPTER_NOT_CONFIGURED"`, HTTP 503).**
None of them contacts an external service, returns sample data or pretends to succeed. The
interactive preview never calls them: it uses the demo data service in `services/mock` and the
signed-token route handlers in `app/api`.

The error message names the environment variables the adapter needs and which of them are
missing. It never includes a value.

## What replaces what

| Adapter file | Interface | Replaces in the preview | Environment variables |
| --- | --- | --- | --- |
| `database.ts` | `PaymentRepository`, `AttemptRepository`, `AuditRepository` | `services/mock/*` (browser storage) and `lib/server/state.ts` (process memory) | `DATABASE_URL`, `SESSION_SECRET` |
| `payments.ts` | `PaymentGateway` | `app/api/payments/simulate` and the signed gateway record read by `app/api/payments/verify` | `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` |
| `whatsapp.ts` | `WhatsAppProvider` | Simulated outbox rows with channel `WHATSAPP` | `WHATSAPP_PROVIDER`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN` or `AISENSY_API_KEY` |
| `email.ts` | `EmailProvider` | Simulated outbox rows with channel `EMAIL`, and the on-screen demo OTP | `EMAIL_PROVIDER`, `EMAIL_API_KEY`, `EMAIL_FROM` |
| `llm.ts` | `QuestionGenerationProvider` | The deterministic generator in `features/ai/generator.ts` | `AI_SERVICE_URL`, `AI_SERVICE_TOKEN` (the FastAPI service itself reads `OPENAI_API_KEY`) |
| `storage.ts` | `PrivateObjectStorage` | In-memory document parsing with nothing retained | `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` |
| `proctoring-evidence.ts` | `ProctoringEvidenceStore`, `ProctoringAnalyzer`, `SecureBrowserVerifier` | Sample proctoring events and the `persisted: "browser-demo"` acknowledgement | Storage variables, `DATABASE_URL`, `SEB_CONFIG_KEYS` |

`index.ts` re-exports everything and provides `adapterStatuses()`, which lists required and
missing variable names for a status screen.

## How to implement an adapter

1. Keep the interface. Route handlers and feature code should depend on the interface only.
2. Replace the stub object with a real implementation in the same file, reading credentials
   from `process.env` inside the function body (never at module top level in a file that a
   client component could import; every file here starts with `import 'server-only'`).
3. Switch the route handler from the demo path to the adapter behind the existing
   `DEMO_MODE` check. The handlers already return `ADAPTER_NOT_CONFIGURED` in production
   mode where the demo path is disabled.
4. Add an integration test against the provider's sandbox before enabling it.

## Rules that must survive the swap

- Assessment access is created only inside `PaymentRepository.applyVerifiedPayment`, after the
  server has verified the signature and fetched the payment from the gateway. A browser
  callback alone grants nothing.
- Scoring happens inside `AttemptRepository.submit`. Answer keys and explanations are never
  selected by a candidate-facing query.
- Drafts returned by `QuestionGenerationProvider.generate` are untrusted. They pass through
  schema validation, deterministic numeric re-calculation and duplicate detection, and are
  stored as pending review. Nothing is published automatically.
- Evidence objects live in a private bucket and are reached only through short-lived signed URLs.
- Proctoring analysis returns signals for a human reviewer. It never invalidates an attempt.
- Queue workers, the FastAPI service and any socket server run on long-lived infrastructure,
  not inside Netlify Functions. See `docs/DEPLOYMENT.md`.
