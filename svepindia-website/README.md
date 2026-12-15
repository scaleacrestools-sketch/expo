# svepindia.com — redesign (Smart Vision Event & Promotions)

A full redesign of svepindia.com as a Next.js 15 site. It has an editorial, image-led layout, SVEP's own navy, coral and teal brand colours, and only content taken from SVEP's current site and the School Expo microsite.

This folder is a self-contained project. It is not part of the Expo framework code around it.

## Quick start

```bash
cd svepindia-website
npm install
npm run dev        # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build (33 pages, mostly static) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (`next/core-web-vitals` + TypeScript) |
| `npm run typecheck` | `tsc --noEmit` |

Node 20 or later is needed (22 is recommended). No environment variables are required to build or run. See `.env.example` for the optional ones.

## Where things live

| Path | Contents |
| --- | --- |
| `src/content/*.ts` | **All site copy and data**: company details, services, projects, events, gallery, insights. Edit these to change content. `testimonials.ts`, `clients.ts` and `team.ts` are empty on purpose, so their sections stay hidden until verified entries are added. |
| `src/app/**` | Routes (App Router), `sitemap.ts`, `robots.ts`, `api/enquiry/route.ts` |
| `src/components/**` | Header, footer, form, gallery, lightbox, shared blocks |
| `src/app/globals.css` | Design tokens and all styles (see `docs/design-system.md`) |
| `src/lib/` | Image helper, SEO helpers, enquiry validation schema |
| `public/assets/**` | Responsive WebP derivatives (generated) |
| `assets-source/original/**` | Untouched originals downloaded from svepindia.com (backup) |
| `scripts/build-images.py` | Regenerates the derivatives, logo variants and OG image (`python3 scripts/build-images.py`, needs Pillow) |
| `next.config.ts` | 301/308 redirects from old URLs, security headers, caching |
| `docs/` | Audit, inventories, URL map, design system, plan, QA, deployment, final report, screenshots |

## Common edits

- **Add an upcoming event:** add an entry to `src/content/events.ts`. Pages work out upcoming vs past from the dates, and event pages revalidate hourly.
- **Add a project:** add an entry to `src/content/projects.ts`, and put images through `scripts/build-images.py`.
- **Turn on testimonials or client logos:** add verified entries (with permission) to `testimonials.ts` or `clients.ts`. The sections then appear on their own.
- **Analytics:** set `NEXT_PUBLIC_GTM_ID` (preferred), or `NEXT_PUBLIC_GA4_ID` / `NEXT_PUBLIC_META_PIXEL_ID`. Nothing loads while these are unset.
- **Enquiry delivery:** set `ENQUIRY_WEBHOOK_URL` and/or the `EMAIL_*` variables. With neither set, the API answers 503 and the form shows the phone and email instead.

Deployment and rollback: see `docs/deployment.md`. Results and open items: `docs/implementation-report.md`.
