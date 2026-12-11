# Smart Mega School Admission Expo & Kids Carnival: website

A multi-city school admission exhibition website for **Smart Vision – Event & Promotions**. Agra 2027 is the first edition and the only city shown on the site. Delhi, Gurugram, Ghaziabad, Lucknow and Ahmedabad are defined in the data but hidden; set `SHOW_PLANNED_CITIES = true` in `src/data/events.ts` to show them again (menu dropdown, cities section, footer, city pages and sitemap all follow).

Built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4 and Motion.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run typecheck
npm run lint
npm test           # 29 unit tests
npm run build
```

No environment variables are needed. Without them the site runs in **demonstration mode**.

## Demonstration mode and live mode

| | Demonstration (default) | Live |
|---|---|---|
| Switch | nothing set | `DEMO_MODE=false` and `MONGODB_URI` set |
| Forms | validated, then the visitor is told nothing was submitted and offered WhatsApp | stored in MongoDB |
| QR entry pass | not issued | issued with a signed token |
| Payments | no online payment possible | Razorpay order + verified webhook, once keys are set |
| WhatsApp / email | not sent | sent when credentials are set |
| Conversion tracking | not fired | fired only after a submission is stored |
| Staff area | six demo accounts, fictional records flagged "Demo" | accounts from `ADMIN_USERS` |
| Floor plan | status hidden ("Ask the organiser") | live stall status |

Staff area: `/admin/login`. In demonstration mode the login page lists the demo accounts.

## Where things live

| Path | What |
|---|---|
| `src/data/events.ts` | Cities, editions, stall packages, schedule, booking policy, floor-plan layout. **Add a city or edition here.** |
| `src/data/content.ts`, `site.ts`, `images.ts` | Page copy, organiser contact and navigation, image list |
| `src/app/` | Pages and API routes |
| `src/components/` | UI: `sections.tsx` (home/event sections), `FloorPlan.tsx`, `forms/`, `admin/` |
| `src/server/` | Store (demo + MongoDB), auth and roles, security helpers, integrations |
| `src/lib/` | Validation schemas (shared by browser and server), tracking, SEO helpers |
| `tests/` | Unit tests |
| `docs/` | Design analysis, design system, images, database, deployment, QA report |
| `deliverables/` | `final-website-walkthrough.mp4` (1920×1080), `mobile-website-walkthrough.mp4`, page screenshots, reference comparison screenshots |

## Adding the next city

1. In `src/data/events.ts`, add an `EventEdition` for the city (copy `agra2027`), with confirmed dates and venue, and add it to `events`.
2. Add its stall layout to `stallLayouts` if it has a floor plan.
3. The city page, event pages, sitemap, `llms.txt`, admin filters and exports pick it up automatically.

## What still needs the organiser

See the "Open items" section of `docs/qa-report.md`. In short: official logo, brochure PDF, approved floor plan, approved cancellation policy, production credentials, and a Netlify project to deploy to.

## Static drag-and-drop preview (Netlify Drop)

`scripts/build-static-preview.sh <output-dir>` builds a static copy of the public site that can be dragged onto
<https://app.netlify.com/drop>. It needs the app running locally on port 3100 once (for the calendar file).

The static preview is for review only: it has no server, so the API routes and admin panel are left out, every form
only validates and shows the "Preview mode — nothing was submitted" notice, and canonical/Open Graph URLs point at
a placeholder address. For production, deploy the full project (Netlify: base directory `smart-mega-expo`).
