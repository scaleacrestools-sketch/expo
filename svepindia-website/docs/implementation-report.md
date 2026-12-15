# Implementation report

## Summary

svepindia.com has been rebuilt as a Next.js 15 site in `svepindia-website/`. It has 26 public pages: home, about, the services index and 10 service pages, our work and 5 project pages, events and 2 event pages, gallery, insights, contact and privacy. It also has an enquiry API, a sitemap, robots rules and permanent redirects from every old URL.

Every fact on the site comes from SVEP's current site, SVEP's own photos, or the School Expo microsite (for the Agra 2027 event). Anything that could not be verified is hidden or listed below. **Nothing has been deployed; the live site is unchanged.**

## Phase results

| Phase | Output |
| --- | --- |
| 1. Audit | `docs/website-audit.md`, `content-inventory.md`, `asset-inventory.md`, `url-migration-map.md` |
| 2. Strategy and design system | `docs/design-system.md`, `implementation-plan.md` |
| 3. Build | `src/**`, `next.config.ts`, `public/**`, `scripts/build-images.py` |
| 4. Forms, SEO, analytics | `src/app/api/enquiry/route.ts`, `src/lib/enquiry.ts`, `src/lib/seo.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/components/Analytics.tsx` |
| 5. QA | `docs/qa-report.md`, `docs/screenshots/` |
| 6. Deployment | `docs/deployment.md`, `netlify.toml`, `.env.example` |

Results: typecheck, lint and build pass. 26 routes × 8 widths show no overflow, no broken images and no console errors. Functional tests pass. Lighthouse home page: mobile 94 / 100 / 96 / 69*, desktop 100 / 100 / 100 / 69* (*the SEO score reflects the intentional noindex on preview builds).

## Design decisions to note

- **Reference site:** imagination.com returns HTTP 403 to automated access, and this was not bypassed. The design follows the brief's description of it (editorial scale, large type, image-led sections, scroll reveals). No code, text, imagery or brand elements were taken from it.
- **Header and footer** are original: transparent-to-solid header with a services dropdown and full-screen mobile menu; four-column navy footer with the offices.
- **Brand colours** are SVEP's own: navy `#010162`, coral `#fe4e64`, teal `#11c0b4`.
- **Hero headline** "Creating experiences. Connecting people." is a *proposed* line written for the redesign. SVEP should approve or replace it (`src/app/page.tsx`).
- **No AI images were generated.** All photos are SVEP's own. A prompt manifest for optional concept visuals is in `docs/asset-inventory.md`.
- **Project pages** are named from the branding visible in SVEP's own event photos (FMC Surge, BUSY Partner Connect 2020, Rotary District 3012, M.P. Products) plus the Smart Franchise Expo. The descriptions say only what the photos show.

## Hidden until SVEP supplies verified content

Testimonials, client logos and team. The components are built and appear on their own once entries are added to `src/content/`.

## Open items and blockers (need SVEP input)

**Content to confirm**
1. Approval of the proposed hero headline and of the rewritten service copy.
2. "Award-winning" is SVEP's own wording on the current site, but no award is named. Confirm it, or name the award(s).
3. Stats conflict: "400+ musical concerts" (counter) vs "400+ conference events" (banner). The counter is used.
4. "Over 20 years" (one place on the old site) vs "22+ years" (used).
5. A Mumbai mention on the old site has no address. It is not used.
6. The Agra map embed on the old site shows a different address from the written head office (Vimal Tower). The written address is used, with a Google Maps search link.
7. Permission to name the clients in the project titles (from photo branding).
8. Dates and details of past events; Smart Franchise Expo 2024 shows the year only.
9. Full text of the two blog posts. Only excerpts exist, so Insights has no detail pages.
10. Privacy policy: a drafted notice based on what the form collects. **Needs legal review.** There are no terms of use.

**Assets**
11. Vector logo, and approval of the navy logo variant (recoloured from the white logo).
12. More event photography per service, and any showreel video (the hero can take a video).
13. Client logos (with permission) and team photos.

**Accounts and access (not available to this project)**
14. Official social media profiles. The only links on the old site pointed to V3 Events, so none are shown.
15. WhatsApp number authorisation (no WhatsApp button until confirmed).
16. Enquiry delivery: a webhook or email API plus the receiving address (`ENQUIRY_*`, `EMAIL_*` env vars).
17. Analytics: GTM / GA4 / Meta Pixel IDs. The old site had none.
18. Hosting, Cloudflare DNS and email access for staging and cutover. See `docs/deployment.md`.

## Files

All files are new and inside `svepindia-website/`:

- Config: `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `netlify.toml`, `.env.example`, `.gitignore`
- App: `src/app/` (layout, home, about-us, services + `[slug]`, our-work + `[slug]`, events + `[slug]`, gallery, insights, contact-us, privacy-policy, not-found, sitemap, robots, api/enquiry, icons, `globals.css`)
- Components: `src/components/` (Header, Footer, EnquiryForm, GalleryGrid, ProjectGrid, ServiceList, Picture, Analytics, blocks, ui, client, icons)
- Content: `src/content/` (site, services, projects, events, gallery, insights, testimonials, clients, team, types)
- Lib: `src/lib/` (images, seo, enquiry, derivatives.json)
- Assets: `public/assets/**`, `public/og-default.jpg`, `assets-source/original/**` (backup of originals), `scripts/build-images.py`
- Docs: `README.md`, `docs/*.md`, `docs/screenshots/*.jpg`

## Homepage redesign round (December 2026)

Scope: the homepage only. The inner pages are untouched until the homepage is approved. Nothing has been deployed.

- **Hero** (`src/components/Hero.tsx`, `src/content/showreel.ts`):
  - Full-bleed 100svh showreel with no card, margin or radius.
  - Stationary two-line headline in Manrope 300: "Creating Experiences." in white, "Connecting People." in coral inside a 1px coral outline that runs to the left edge.
  - Coral previous, next and pause controls, an 01 / 06 counter and a scene caption. Keyboard and reduced-motion support.
  - Separate desktop and mobile video plus posters. Details in `docs/hero-video.md`.
- **Sections** (`src/app/page.tsx`, `src/app/home.css`):
  - Editorial intro.
  - Four featured projects in alternating layouts. The franchise expo banner is shown uncropped.
  - Ten-service showcase: sticky crossfading image on desktop, an accessible accordion on mobile (`src/components/ServicesShowcase.tsx`).
  - Upcoming event with large date typography (dates and venue unchanged).
  - Verified figures on navy.
  - Asymmetric gallery with a lightbox (`GalleryGrid` `variant="editorial"`).
  - Insights, and a "Let's create something extraordinary." call to action with a neutral overlay.
- **Global:** Manrope 300 added. The header gradient is now neutral instead of navy. The old hero CSS was removed.
- **Video:** three scenes are Higgsfield image-to-video from SVEP photographs and three are ffmpeg camera moves. AI scenes are labelled in the caption. Limitations are listed in `docs/hero-video.md`.
- **Approval files** in `deliverables/`:
  - `homepage-preview-desktop.mp4` (1920×1080, 52 s)
  - `homepage-preview-mobile.mp4` (390×844, 51 s)
  - `hero-preview.mp4` (1920×1080, 30 s, the controls in use)
  - `homepage-full-desktop.webp` (1440 wide)
  - `homepage-full-mobile.webp` (390 wide)
  - All recorded with Playwright from the local production build.
