# Deployment, staging and rollback

**Nothing has been deployed.** The live svepindia.com was not touched. This document covers what SVEP, or whoever holds the hosting and DNS access, needs to do.

## 1. Local

```bash
cd svepindia-website
npm ci
npm run build
npm start            # http://localhost:3000
```

## 2. Backup of the current site (do this first)

The current site is a static Bootstrap page plus a PHP mail script, behind Cloudflare. Before any change:

1. Download the full web root from the current host (FTP or the control panel), **including `send-mail` / any PHP files**, and keep it as a dated zip.
2. Export the Cloudflare DNS zone (DNS → Advanced → Export) and note the current origin IP / A records.
3. The public images are already backed up in `assets-source/original/`. That copy does not replace step 1.

## 3. Staging (recommended: Netlify; Vercel works the same way)

1. Create a new site from the Git repository and branch.
2. **Base directory:** `svepindia-website`. Build command `npm run build`. `netlify.toml` already sets Node 22 and `@netlify/plugin-nextjs`.
3. Environment variables (Site settings → Environment):

| Variable | Staging | Production |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | staging URL | `https://svepindia.com` |
| `NEXT_PUBLIC_ALLOW_INDEXING` | `false` | `true` |
| `ENQUIRY_WEBHOOK_URL` | a test endpoint SVEP approves | SVEP's CRM or automation webhook |
| `EMAIL_API_KEY`, `EMAIL_FROM`, `ENQUIRY_EMAIL_TO` | optional | optional (a verified sending domain is needed) |
| `NEXT_PUBLIC_GTM_ID` (or `GA4_ID` / `META_PIXEL_ID`) | leave empty | SVEP's own IDs |

   Secrets go only in the host's environment settings, never in the repository.
4. Deploy, then check: all pages, the form against the **test** endpoint, `robots.txt` (should disallow on staging), and the redirects in `docs/url-migration-map.md`.

## 4. Production cutover (only with SVEP's explicit approval)

1. In the host, add the custom domains `svepindia.com` and `www.svepindia.com`. Choose one as primary (the canonical URL is `https://svepindia.com`).
2. Set production environment variables (table above), with `NEXT_PUBLIC_ALLOW_INDEXING=true`, and redeploy.
3. In Cloudflare DNS, point the apex and `www` records to the new host as it instructs (CNAME/flattened CNAME or A records). Set SSL mode to Full (strict). **Leave the `expo` and `schoolexpo` subdomain records untouched.**
4. Purge the Cloudflare cache.
5. Check right away: home page, one service page, form (one real enquiry), `https://svepindia.com/index.php` → redirects home, `/privacy-policy.php` → `/privacy-policy`, `robots.txt` allows crawling, `sitemap.xml`.
6. Google Search Console: add or verify the property, submit `https://svepindia.com/sitemap.xml`, and inspect the home URL.
7. The old site sent no analytics data, so there is no history to keep. If tags are added, check them in GTM preview or GA4 DebugView.

## 5. Rollback

The old site keeps running on its current host the whole time, because the cutover only changes DNS.

1. In Cloudflare, restore the old DNS records (from the zone export in step 2) and purge the cache. Propagation behind Cloudflare's proxy is near-instant.
2. If the old host's files were changed, restore them from the dated zip.
3. Within the new host, rollback is one click: "Publish" an earlier deploy (Netlify Deploys list / Vercel Instant Rollback).

## 6. After launch

- Watch Search Console coverage and 404s for 2–4 weeks. Add any missed old URLs to `next.config.ts`.
- Keep `src/content/events.ts` up to date. Past events move to "Past" by themselves based on their dates.
