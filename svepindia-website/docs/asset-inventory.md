# Asset inventory

Originals downloaded from `https://svepindia.com/` (the organiser's own site) on 15 December 2026 are kept unchanged in `assets-source/original/`. Optimised WebP derivatives are in `public/assets/` (several widths each; dimensions in `assets-source/derivatives.json`). No asset is hot-linked. No asset from the design reference was used. The only AI-generated stills are the three School Expo concept visuals listed below. They come from the event's own website, are labelled "Concept visual" wherever they appear, and never stand in for SVEP project photography.

| Derivative (`public/assets/…`) | Original | Size | Provenance | Use |
|---|---|---|---|---|
| `brand/smart-vision-logo-white.png` | `img/white logo.png` (10780 × 3109) | 1200 × 192 | SVEP logo | Header on dark, footer |
| `brand/smart-vision-logo-navy.png` | same, recoloured to `#010162` | 1200 × 192 | **Derived variant** (same mark, brand navy) — confirm with SVEP | Header on light |
| `hero/conference-stage-*` | `img/home/website banner-03.jpg`, cropped above the baked-in text | 4317 × 1475 | SVEP banner, FMC "Surge" conference | Home hero, Conferences |
| `hero/smart-vision-team-*` | `img/home/w5.jpg`, cropped above text | 5834 × 1750 | SVEP team with award | About hero |
| `services/wedding-mandap-*` | `img/home/website banner-02.jpg`, cropped above text | 4668 × 1400 | SVEP wedding banner | Weddings |
| `events/smart-franchise-expo-noida-2024-*` | `img/banner-noida.jpg` | 1728 × 527 | SVEP event creative (contains text) | Event page |
| `gallery/busy-partner-connect-stage-*` | `img/gallery/b8.jpeg` | 1280 × 853 | SVEP gallery | Work, gallery |
| `gallery/busy-partner-connect-group-*` | `b10.jpeg` | 1600 × 1082 | SVEP gallery | Work, gallery |
| `gallery/rotary-district-3012-ceremony-*` | `images/corporate1.jpg` | 2806 × 2210 | SVEP CSS background | Work, gallery |
| `gallery/mp-products-lamp-lighting-*` | `b6.jpeg` | 1024 × 683 | SVEP gallery | Work, gallery |
| `gallery/district-training-camp-*` | `b7.jpeg` | 1040 × 692 | SVEP gallery | Government projects |
| `gallery/awards-ceremony-smart-vision-*` | `b1.jpeg` | 1600 × 1066 | SVEP gallery | Gallery |
| `gallery/smart-vision-team-awards-*` | `b11.jpeg` | 1600 × 1066 | SVEP gallery | Gallery |
| `gallery/audience-seminar-*` | `b2.jpeg` | 1600 × 1066 | SVEP gallery | Seminars, gallery |
| `gallery/business-meet-banquet-*` | `b5.jpeg` | 1024 × 683 | SVEP gallery | Gallery |
| `gallery/womens-meet-audience-*` | `b12.jpeg` | 425 × 283 | SVEP gallery (low resolution) | Gallery (small tile only) |
| `gallery/womens-meet-stage-*` | `b13.jpeg` | 340 × 227 | SVEP gallery (low resolution) | Gallery (small tile only) |
| `gallery/venue-exhibition-floor-*` | `img/slider/t1.png` | 1080 × 1080 | SVEP slider — **venue not identified** | Exhibitions |
| `gallery/venue-stage-setup-*` | `img/slider/t5.png` | 1080 × 1080 | SVEP slider — **venue not identified** | Entertainment |
| `gallery/destination-wedding-collage-*` | `images/destination_wedding.jpg` | 692 × 492 | SVEP collage | Weddings |
| `gallery/wedding-decor-collage-*` | `images/unique.jpg` | 694 × 440 | SVEP collage | Weddings |
| `events/school-expo-hall-*` | School Expo site `public/images/hero-hall.webp` | 1920 × 1074 | **AI concept visual** (Higgsfield, made for the School Expo website) | Home: School Expo feature, labelled |
| `events/school-expo-consult-*` | School Expo site `hero-consult.webp` | 1920 × 1074 | **AI concept visual** | Home: School Expo feature, labelled |
| `events/school-expo-carnival-*` | School Expo site `hero-carnival.webp` | 1920 × 1074 | **AI concept visual** | Home: School Expo feature, labelled |
| `brand/school-expo-logo.webp` | School Expo site `logo-header.webp` | 586 × 221 | School Expo event logo (supplied artwork) | Home: School Expo feature |
| `/og-default.jpg` | built from hero + logo | 1200 × 630 | Derived | Social sharing |

## Not used

| File | Reason |
|---|---|
| `images/logo.png` | V3 Events logo, not Smart Vision |
| `img/slider/t2.png`, `t3.png`, `t4.png` | International conferences with no visible SVEP link; provenance unverified (deleted from `assets-source`) |
| `images/1_1.jpg`, `2_1.jpg`, `3_2.jpg`, `4_1.jpg`, `h2.jpg`, `h4.jpg`, `h5.jpg`, `inner-pagebg.jpg`, `counter-bg.jpg`, `testimonials.jpg` | Generic stock wedding photography |
| 20 PNG line icons (`images/*.png`) | Icon style conflicts with the editorial direction |
| `img/map.png`, `img/w1.jpg`, `img/w2.jpg`, texture backgrounds | Decorative |
| `images/color-icon/government.png`, `images/sidebarform.png`, `images/home/h1.jpg`, `h3.jpg` | 404 on the live site |

## Missing assets (needed for a stronger result)

- Vector logo (SVG/AI/EPS) and a dark-on-light version approved by SVEP.
- High-resolution, unbranded event photography per service (exhibitions, fashion shows, virtual shows, MICE, brand promotions, Bollywood artists).
- Any showreel or event video (none on the site). The hero therefore uses a still image; the component accepts a video source.
- Client logos with permission.
- Team photographs and names.

## AI image manifest (not generated)

No image-generation tool was used: authentic photographs covered every layout slot, and generating images would spend the account's credits without approval. If SVEP wants supplementary conceptual visuals, these are the prompts. Each must be labelled "Concept visual" wherever it appears and must never stand in for a real SVEP event.

| File | Ratio | Prompt |
|---|---|---|
| `generated/concept-fashion-runway.webp` | 3:2 | Photorealistic fashion runway in an Indian five-star hotel ballroom, long white runway, audience silhouettes, cool spotlights, cinematic depth, no text, no logos |
| `generated/concept-virtual-studio.webp` | 3:2 | Photorealistic broadcast studio for a hybrid corporate event, LED wall, two presenters at a desk, cameras in foreground, natural colour, no text, no logos |
| `generated/concept-exhibition-hall.webp` | 16:9 | Photorealistic exhibition hall in India, rows of modular stalls with blank fascias, visitors walking, daylight, no text, no logos |
| `generated/concept-mice-delegates.webp` | 3:2 | Photorealistic MICE delegate welcome desk in a resort lobby, Indian and international guests, warm natural light, no text, no logos |


## Homepage image map (15 December 2026)

| Section | Image | Notes |
|---|---|---|
| Hero | `public/video/svep-hero-*` | Moving footage only, see `docs/hero-video.md` |
| Introduction | `hero/smart-vision-team` | Genuine SVEP team photograph |
| Featured work 1–3 | `hero/conference-stage`, `gallery/busy-partner-connect-stage`, `gallery/rotary-district-3012-ceremony` | Genuine event photographs |
| Featured work 4 | `events/smart-franchise-expo-noida-2024` | No event photograph exists, so the promotional banner is shown framed on navy and labelled "Campaign artwork", not as a cover photo |
| Services | One image per service (`src/content/services.ts`) | Unchanged; enlarged display frame |
| Featured event | `events/school-expo-hall`, `-consult`, `-carnival` | Concept visuals, labelled |
| Gallery | awards ceremony, M.P. Products, district training, BUSY group, exhibition floor, seminar audience | No longer repeats the team photo or a featured-project cover |
| Insights | `services/wedding-mandap`, `gallery/wedding-decor-collage` | The Goa post now uses a single photograph instead of a collage |
| Contact | `gallery/venue-stage-setup` | Unique on the homepage; shown at half width because the source is only 1080 px |

## Concept images from the SVEP Premium Media Pack (16 December 2026)

AI-generated conceptual illustrations supplied by the client. Not documentation of real SVEP events; always shown with a "Concept visual" label.

| Key | Original | Derivatives | Used for |
|---|---|---|---|
| `concepts/event-entrance` | 1672×941 PNG | 768 / 1280 / 1672 WebP q88 | Hero poster, Brand Promotion service |
| `concepts/corporate-conference` | 1672×941 | same | Corporate Event Management service |
| `concepts/exhibition` | 1672×941 | same | Exhibition Management service |
| `concepts/school-expo` | 1672×941 | same | School Expo featured section |
| `concepts/awards` | 1672×941 | same | Contact section |
| `concepts/production-team` | 1672×941 | same | Introduction (event production) |

Originals, the manifest and the implementation notes are in `assets-source/concepts/`.
