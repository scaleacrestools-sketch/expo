# Deployment

## Current status

**Not deployed.** A Netlify preview could not be created from the build session: Netlify's connector refused to create a new project (it answered "name already taken" for every name tried, including random ones), and the session had no other way to create one. Nothing was deployed to any existing project. The app builds cleanly and is ready to deploy; the steps below take a few minutes.

## Deploy a preview on Netlify

1. In Netlify: **Add new project → Import an existing project**, choose this repository and the branch.
2. Set **Base directory** to `smart-mega-expo`. `netlify.toml` supplies the rest (build command `npm run build`, Next.js runtime, Node 22, `DEMO_MODE=true`).
3. Deploy. No environment variables are required for the preview.

The preview runs in demonstration mode and tells search engines not to index it.

## Going live: checklist

Do these in order. Until all are done, keep `DEMO_MODE=true`.

1. **Organiser approvals:** final cancellation and postponement policy, privacy policy and terms; official logo; brochure PDF; approved floor plan.
2. **Database:** create a MongoDB database, set `MONGODB_URI` and `MONGODB_DB`. Run the staging test below.
3. **Secrets:** set `SESSION_SECRET` and `QR_SECRET` (24+ random characters each). Changing `QR_SECRET` later invalidates issued passes.
4. **Staff accounts:** set `ADMIN_USERS` (see below).
5. **Domain:** set `NEXT_PUBLIC_SITE_URL` to the production URL and `NEXT_PUBLIC_ALLOW_INDEXING=true` on production only.
6. **Messaging:** WhatsApp Cloud API token, phone number id and an approved template; email API key and sender.
7. **Payments:** Razorpay keys and webhook secret. Point the Razorpay webhook to `/api/payments/webhook`.
8. **Tracking:** GTM, GA4, Meta Pixel, Google Ads ids; Meta Conversions API token; Search Console verification.
9. Set `DEMO_MODE=false` and redeploy.

All variables are listed in `.env.example`. Server-only values must be added in Netlify as environment variables and never prefixed with `NEXT_PUBLIC_`.

### Create a staff password hash

```bash
node -e "const c=require('crypto');const s=c.randomBytes(16).toString('hex');console.log('scrypt$'+s+'$'+c.scryptSync(process.argv[1],s,64).toString('hex'))" 'the-password'
```

Then:

```
ADMIN_USERS=[{"email":"name@example.com","name":"Full Name","role":"super_admin","passwordHash":"scrypt$…"}]
```

### Staging test before live (not yet done)

These paths have unit tests for their logic but have not been run against real services:

| Area | What to check on staging |
|---|---|
| MongoDB adapter | Submit each form; records appear; indexes exist; two simultaneous reservations of one stall give one success |
| QR pass | Register, receive the pass, scan at `/admin/checkin`, scan again (shows "already checked in") |
| WhatsApp / email | Registration message arrives; a failure is logged in Communications |
| Razorpay | Create an order as staff; pay in test mode; webhook marks the payment captured and updates the booking |
| Meta Conversions API | Event appears in Events Manager test events, deduplicated with the browser pixel |

## Operations notes

- **Rate limiting** is in-memory per server instance. Add platform-level rate limiting or a shared store for high traffic.
- **Sessions** are signed cookies, 8 hours, `httpOnly`, `secure` in production.
- **Security headers** are set in `next.config.ts`. A Content-Security-Policy is not set yet; add one once the list of tag domains is final.
- **Exports** are permission-checked and written to the audit log.
- **Images** are served through `next/image` (AVIF/WebP, responsive sizes).
