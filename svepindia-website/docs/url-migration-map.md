# URL migration map

The old site has one working URL (`/`). Every other path it links to already returns 404. Redirects below are permanent (308 from Next.js, which search engines treat like 301) and live in `next.config.ts`; `public/_redirects` is not needed on Netlify because the Next.js runtime applies them.

## Old → new

| Old URL | Status today | New URL | Redirect |
|---|---|---|---|
| `/` | 200 | `/` | — (kept) |
| `/#about` | anchor | `/about-us` | anchors cannot redirect server-side; menu now links to pages |
| `/#services` | anchor | `/services` | — |
| `/#blog` | anchor | `/insights` | — |
| `/#contact` | anchor | `/contact-us` | — |
| `/index.php`, `/index.html` | — | `/` | 308 |
| `/privacy-policy.php` | 404 | `/privacy-policy` | 308 |
| `/send-mail` (form handler) | POST | `/api/enquiry` | not redirected; the new form posts to the new endpoint |
| `/artist-management` | 404 | `/services/bollywood-artists-and-entertainment` | 308 |
| `/bollywood-singers` | 404 | `/services/bollywood-artists-and-entertainment` | 308 |
| `/celebrity-management` | 404 | `/services/bollywood-artists-and-entertainment` | 308 |
| `/entertainment` | 404 | `/services/bollywood-artists-and-entertainment` | 308 |
| `/reality-show-performers` | 404 | `/services/bollywood-artists-and-entertainment` | 308 |
| `/destination-wedding-planner` | 404 | `/services/weddings-and-celebrations` | 308 |
| `/luxury-wedding-planners-in-delhi` | 404 | `/services/weddings-and-celebrations` | 308 |
| `/wedding-organizers-in-delhi` | 404 | `/services/weddings-and-celebrations` | 308 |
| `/wedding-photographers` | 404 | `/services/weddings-and-celebrations` | 308 |
| `/wedding-planners` | 404 | `/services/weddings-and-celebrations` | 308 |
| `/hospitality` | 404 | `/services/weddings-and-celebrations` | 308 |
| `/about`, `/contact`, `/blog`, `/services.php`, `/about-us.php`, `/contact-us.php` | 404 | matching new page | 308 (common guesses) |

## New URL set

| URL | Template |
|---|---|
| `/` | Home |
| `/about-us` | About |
| `/services` | Services listing |
| `/services/{slug}` (10) | Service detail |
| `/our-work` | Portfolio |
| `/our-work/{slug}` (5) | Case study |
| `/events` | Events (upcoming / past split by date) |
| `/events/{slug}` (2) | Event detail |
| `/gallery` | Gallery |
| `/insights` | Insights listing |
| `/contact-us` | Contact |
| `/privacy-policy` | Legal |
| `/sitemap.xml`, `/robots.txt` | Generated |

Every new URL is in `sitemap.xml`. Canonical URLs use `NEXT_PUBLIC_SITE_URL` (default `https://svepindia.com`).

## Linked properties (not changed)

- `http://expo.svepindia.com/` — Smart Franchise Expo (linked from the past-event page).
- `https://schoolexpo.svepindia.com/` — School Admission Expo microsite (linked from the upcoming-event page).
