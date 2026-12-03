# [Product Name] — AI voice agents for real estate (marketing site)

Static, fully responsive marketing website built with Next.js (App Router, static export),
TypeScript, Tailwind CSS 4 and Motion. Ships as a plain `out/` folder that deploys to Netlify Drop.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export to ./out
node scripts/serve.js   # serve ./out on http://localhost:4173 (used by tests/recordings)
```

## Deploy

**Netlify Drop (no account wiring needed):** build, then drag the *contents* of `out/` (or the
provided `netlify-preview.zip`) onto https://app.netlify.com/drop. `index.html` must be at the zip
root, which is how `npm run package` creates it.

**Netlify Git deploy:** `netlify.toml` sets `npm run build` and publish dir `out`.

## Configuration

| What | Where |
|---|---|
| Product name, agent name, contact details, social links | `config/brand.ts` |
| All section copy (18 sections) | `data/content.ts` |
| Demo dashboard / conversation data | `data/demo-data.ts` |
| Integrations list and status | `data/integrations.ts` |
| Colours, type scale, utilities | `styles/globals.css` (`@theme` tokens) |

### Demo form modes
`NEXT_PUBLIC_FORM_MODE` controls the form in `components/forms/DemoForm.tsx`:
- `simulated` (default) — validates, shows loading/success states, and labels the success
  message "Preview mode — this submission was simulated". No data is sent anywhere.
- `netlify` — posts to Netlify Forms (`form-name=demo-request`). Enable Forms on the site.

### Audio (AI voice samples)
No voice audio is bundled (see QA-REPORT.md). To enable real audio-reactive playback, drop MP3
files in `public/assets/audio/` named:

```
qualification-en.mp3   qualification-hi.mp3   qualification-hinglish.mp3
site-visit-en.mp3      site-visit-hi.mp3      site-visit-hinglish.mp3
reactivation-en.mp3    reactivation-hi.mp3    reactivation-hinglish.mp3
follow-up-en.mp3       follow-up-hi.mp3       follow-up-hinglish.mp3
```

The player probes each file; if present it plays it through Web Audio and the sphere follows the
real signal. If absent it falls back to a labelled "Simulated transcript playback". Transcript line
timings live in `data/demo-data.ts`.

### Product walkthrough video
`public/assets/videos/product-walkthrough.mp4` (+ optional `.webm`) opens from "Watch Product
Demo". Poster: `product-walkthrough-poster.jpg`. No autoplay.

## Scripts

| Command | Purpose |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Playwright functional suite (desktop 1440×900 + Pixel 7 390×844) |
| `npm run capture` | Full-page + 18 per-section screenshots → `preview/screenshots` |
| `npm run record -- <mode>` | Slow review recordings: `hero-desktop`, `hero-mobile`, `full-desktop`, `full-mobile` → `preview/raw/*.webm` |
| `node scripts/render-video/walkthrough.js` | Records the 60–90s product walkthrough |
| `npm run package` | `netlify-preview.zip` + `source-code.zip` → `preview/deliverables` |

Convert recordings with ffmpeg, e.g.
`ffmpeg -i preview/raw/full-desktop.webm -c:v libx264 -pix_fmt yuv420p -crf 20 full-website-desktop-preview.mp4`.

## Project structure

```
app/                 layout, page, providers
components/
  ui/                Button, Section, Tabs, Modal, Logo, Reveal
  sections/          the 18 page sections
  product/           dashboard, cards, video modal
  voice/             VoiceSphere, VoicePlayer, useVoicePlayer
  architecture/      procedural SVG tower
  animations/        timelines, providers
  charts/            SVG charts
  forms/             demo form + modal
config/brand.ts      brand + form + audio config
data/                content, demo data, integrations, brand icons
public/assets/       svg, images, audio (empty), videos, fonts
scripts/             serve, capture-preview, render-video, package-preview
tests/               Playwright suite
```

## Accessibility & motion
Semantic landmarks, keyboard-operable tabs (roving tabindex + arrow keys), focus-trapped
modals with Escape, visible focus rings, `aria-expanded` accordions, and full
`prefers-reduced-motion` support (animations freeze on a meaningful frame).

## Licences
Inter (SIL OFL) self-hosted. Brand icons for Meta, Google Ads, HubSpot, Gmail and WhatsApp use
simple-icons paths (CC0). Lucide icons (ISC). All illustrations and the building are original code.
