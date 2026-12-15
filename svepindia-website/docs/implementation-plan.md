# Implementation plan

| Phase | Work | Status |
|---|---|---|
| 1 Audit | Inspect live site, robots, sitemap, CSS colours, forms, tags; download original assets; inspect reference (blocked by 403); write audit docs | Done |
| 2 System | Tokens, Manrope type scale, layout grid, header, footer, buttons, picture component, reveal motion | Done |
| 3 Home | 11 sections: hero, introduction, featured work, services, upcoming events, achievements, clients (hidden, no verified logos), gallery, testimonials (hidden, none verified), insights, contact CTA | Done |
| 4 Inner pages | About, services listing + 10 detail pages, our work + 5 case studies, events + 2 detail pages, gallery, insights, contact, privacy, 404 | Done |
| 5 Function | Enquiry API (zod validation, honeypot, time trap, rate limit, origin check), webhook/email delivery by environment variable, redirects, sitemap, robots, JSON-LD (Organization, LocalBusiness, BreadcrumbList, Event), GTM/GA4/Meta hooks by environment variable | Done |
| 6 QA | Typecheck, lint, build, browser sweep at 8 widths, link check, form checks, Lighthouse | See `qa-report.md` |
| 7 Report | `implementation-report.md`, `deployment.md` | Done |

## Stack

Next.js 15 (App Router, static generation for every page, one API route), React 19, TypeScript, plain CSS with custom properties, `zod` for validation. No animation library: motion is CSS plus a small IntersectionObserver.

## Content model ("CMS")

There is no CMS on the old site. Content lives in typed collections in `src/content/` — `site.ts` (global settings), `services.ts`, `projects.ts`, `events.ts`, `gallery.ts`, `insights.ts`, `testimonials.ts`, `clients.ts`, `team.ts`. Components only read these. To move to a headless CMS (Sanity, Contentful, Decap on Netlify), replace each collection's export with a fetch that returns the same TypeScript type; pages and components do not change.
