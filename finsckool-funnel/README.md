# Finsckool: Placement Track funnel (redesign)

This is a redesign of the Finance Career Advancement & Placement Track funnel: the landing page, the 6-step application, the applicant portal and the thank-you page. It keeps the live routes, storage keys and API contracts.

```bash
npm ci
cp .env.example .env.local
npm run build && ENABLE_MOCK_API=true npm start   # http://localhost:3100
npm run test:e2e                                  # Playwright; all network intercepted
BASE_URL=http://localhost:3100 npm run test:visual # screenshots → docs/screenshots/after
```

Playwright is pinned to 1.63. Install its browser with `npx playwright install chromium` if it is not already present.

## Docs

| Doc | Contents |
|---|---|
| [FUNNEL-AUDIT](docs/FUNNEL-AUDIT.md) | Live funnel audit, defects, content conflicts |
| [EXISTING-ROUTES](docs/EXISTING-ROUTES.md) | Routes, payloads, storage, tracking (the contract to keep) |
| [COMPETITOR-RESEARCH](docs/COMPETITOR-RESEARCH.md) | Masai and 5 others: patterns to adapt and to avoid |
| [FRAMER-DESIGN-REFERENCES](docs/FRAMER-DESIGN-REFERENCES.md) | 12 education templates (reference only) |
| [DESIGN-SYSTEM](docs/DESIGN-SYSTEM.md) | Tokens, type, components, accessibility rules |
| [PROPOSED-USER-JOURNEY](docs/PROPOSED-USER-JOURNEY.md) | End-to-end flow and what changed |
| [FEATURE-PARITY-MATRIX](docs/FEATURE-PARITY-MATRIX.md) | Every live feature: kept, improved, changed or blocked |
| [IMPLEMENTATION-SUMMARY](docs/IMPLEMENTATION-SUMMARY.md) | What was built and why |
| [QA-TEST-REPORT](docs/QA-TEST-REPORT.md) | E2E, responsive, Lighthouse and blocked tests |
| [DEPLOYMENT-GUIDE](docs/DEPLOYMENT-GUIDE.md) | Env vars, merge or deploy options, launch checklist |
| [KNOWN-LIMITATIONS](docs/KNOWN-LIMITATIONS.md) | Open questions for the Finsckool team |

Nothing has been deployed to production, and no real lead, application or payment was created while building or testing this.
