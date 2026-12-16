# Deployment guide

> Nothing here has been deployed. Production deployment needs explicit approval from the Finsckool team (see the brief).

## 1. Run locally

```bash
cd finsckool-funnel
npm ci
cp .env.example .env.local      # defaults use the local mock lead API
npm run build
ENABLE_MOCK_API=true npm start  # http://localhost:3100/finance-career-advancement-and-placement-track
```

Development server: `npm run dev`.

## 2. Environment variables

| Variable | Preview value | Production value |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `/api/mock/` | `https://api.finsckool.com/` (the live value) |
| `NEXT_PUBLIC_MAIN_SITE_URL` | `https://www.finsckool.com` | same (or empty when served from the main app) |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3100` | `https://finsckool.com` |
| `NEXT_PUBLIC_GTM_ID` | empty | `GTM-KHCGBV72` (live) |
| `NEXT_PUBLIC_META_PIXEL_ID` | empty | `35605020182475689` (live) |
| `PLACEMENT_WEBHOOK_URL` | empty (logs only) | server-side secret, **never** `NEXT_PUBLIC_` |
| `ENABLE_MOCK_API` | `true` locally | **unset** |

No credentials are committed. `.env.local` is git-ignored.

## 3. Option A (recommended): merge into the existing Finsckool Next.js app

The live site is already Next.js (App Router) with Tailwind, so the files map directly:

1. Copy `src/lib/placement-track/*`, `src/content/placement-track.ts`, `src/components/{ui,landing,apply,dashboard,placement-track}` and the page files under `src/app/` for the four routes.
2. Merge the `@theme` tokens from `src/app/globals.css` into the app's Tailwind v4 CSS. The token names are prefixed (`ink-`, `gold-`, `cream-`) to avoid clashes.
3. **Keep the existing `/api/placement-application` handler** and drop this repo's preview version, unless the team approves replacing it. The client sends the same shapes.
4. Replace `Header`/`Footer`/`Logo` with the app's own if they are shared site-wide, or keep these for the funnel only.
5. Delete `src/app/api/mock/` and the root redirect `src/app/page.tsx`.
6. Keep the `X-Robots-Tag` headers for apply, dashboard and thank-you (see `next.config.ts`), or add the equivalent `metadata.robots`.

## 4. Option B: deploy standalone behind the same domain

Deploy this app (Vercel, or `next start` behind Nginx) and route only these paths to it:
`/finance-career-advancement-and-placement-track`, `/lp/placement-track/*`, `/thankyou` (only if it is not shared with other funnels), `/api/placement-application`, `/_next/*` (with an `assetPrefix` to avoid clashes) and `/assets/image/*`.
The `localStorage` keys only work if the app is served on the **same origin** as today.

## 5. Pre-launch checklist

- [ ] Content owner resolves the conflicts in `KNOWN-LIMITATIONS.md` §B
- [ ] Real certificate artwork supplied
- [ ] `PLACEMENT_WEBHOOK_URL` set server-side; one end-to-end submission with an **authorised test lead** in staging, confirmed in the CRM and the sheet, then deleted
- [ ] GTM preview mode: `pt_*` dataLayer events visible, Meta Pixel `Lead` event mapped if wanted
- [ ] `npm run test:e2e` green against staging (`BASE_URL=https://staging… npm run test:e2e`)
- [ ] Lighthouse on staging (real CDN) ≥ 90 on mobile performance
- [ ] Rollback plan: keep the previous build or route ready to switch back

## 6. Rollback

With option A, revert the merge commit. With option B, point the routes back at the existing app. No database or schema changes were made, so there is nothing to migrate back.
