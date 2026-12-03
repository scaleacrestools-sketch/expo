# Design Research — V6

**Date:** 2–3 Dec 2026. **Method:** every site was opened in Playwright Chromium (a real browser) at 1440 × 900 and as an iPhone 13 (390 × 844), scrolled through, and captured at several viewports. First-screen captures are in `preview/v6/reference/`; the per-concept moodboards are in `preview/v6/moodboards/`, and the same references with links appear on the `/v6` review page.

Nothing was copied: no code, layouts, images, illustrations, recordings, logos or text. The notes below are observations that informed an original design. HUVO's recordings, customer logos, testimonials and code were not used, and no voice was cloned.

## What could be inspected

| Site | Result |
|---|---|
| huvo.ai | Inspected |
| agenly.framer.ai | Inspected |
| bland.ai | Inspected |
| vapi.ai | Inspected |
| attio.com | Inspected |
| elevenlabs.io/agents | Inspected |
| retellai.com | Inspected (it failed to style in V5; it rendered correctly this time) |
| synthflow.ai | Inspected |
| linear.app | Inspected (also failed in V5; rendered this time) |
| framer.com/marketplace | Inspected |
| dribbble.com/shots/26699720 and /27472640 | **Not inspected.** Dribbble's firewall answered the automated browser with a challenge page (HTTP 202) and never served the shot. |
| saaspo.com | **Not inspected.** Rate-limited the browser (HTTP 429). |
| lapa.ninja | **Not inspected.** Refused the browser (HTTP 403). |
| awwwards.com | **Not inspected.** The server returned an error (HTTP 502). |

No conclusions were drawn from the four blocked sites, and no reference in this report or on the review page comes from them. If the two Dribbble shots matter, a screenshot sent in chat would let them be reviewed against the concepts.

## Observations by site

- **Bland** — warm off-white page; the hero visual is a single player card; one restrained accent. A clickable orb represents "hear the product".
- **Vapi** — dark, atmospheric field behind left-set type; a call control sits inside the hero rather than a dashboard.
- **Retell AI** — light, large serif headline set left; image-led hero with small call chips on the photograph.
- **ElevenLabs Agents** — off-white with hairline column rules; light headline weight; people on calls instead of dashboards.
- **Synthflow** — very large left-aligned headline with actions at the right of the same row; a call told as outcome chips over a photograph.
- **Linear** — strict type scale, hairlines, restraint; real, readable product UI as the hero, in a clear order of events.
- **Attio** — a list that selects the diagram beside it; logo and feature cells divided by hairlines.
- **HUVO** — black page with a wave-like mesh; real-estate qualification fields and site-visit booking as product content.
- **Agenly** — dark violet ground, inset-lit cards (the direction of V2–V5; V6 deliberately moves away from it).
- **Framer Marketplace** — template patterns: bento grids, centred hero over a dashboard, floating cards. Useful mainly as a list of what to avoid repeating.

## What each concept took, and from where

| Concept | Reference | What was taken (as an idea, redrawn from scratch) |
|---|---|---|
| 01 Premium Editorial Voice AI | Bland | Warm off-white ground; one player card as the hero visual; one accent colour |
| | Retell AI | A light, large serif headline set left |
| | ElevenLabs Agents | Hairline rules as structure; a light headline weight |
| 02 Immersive Voice Experience | Vapi | A dark atmospheric field behind left-set type, with the call control in the hero |
| | HUVO | A wave-like mesh as the only decoration on a dark page |
| | Bland | An orb you press to hear the product |
| 03 Real Estate Meets Voice AI | Retell AI | An image-led hero with small call chips on the picture |
| | Synthflow | A call told as outcome chips on an image |
| | HUVO | Qualification fields and site-visit booking as the overlay content |
| 04 Interactive Product Story | Linear | Readable product UI in a clear order of events |
| | Bland | A call pathway drawn as connected steps |
| | HUVO | The enquiry-to-booked-visit sequence as the narrative |
| 05 Premium Enterprise SaaS | Linear | Type scale, hairlines and restraint |
| | Attio | A list that selects the tile beside it; hairline cells |
| | Synthflow | Headline on the left with actions at the right of the same row |

## How the brief's problems were addressed

| Problem in the brief | What V6 does |
|---|---|
| Repeated centred headings | No V6 hero is centred. Section headings on `/v6/site` alternate between left-set, split (heading left, text right), and full-width editorial. |
| Oversized CRM dashboard in the hero | No hero shows a dashboard. 05 shows four fragments at readable size; 04 shows one component at a time. |
| Over-reliance on white dashboard cards | 02 has no cards; 01 has one; 03 uses an artwork plate; 04 a dark stage. On `/v6/site` only Performance and Use Cases use a product screen. |
| Repetitive illustrations | Each Problem scenario, the funnel, the channels timeline and the skyline are separate original drawings. |
| Large unused spaces | Heroes were sized to fill 1440 × 900 and 1920 × 1080 (the larger screen scales the layout up). |
| Weak section differentiation | Section backgrounds alternate paper, white, lilac and ink, and each section has its own layout (ledger, bento, stage, table, list). |
| Insufficient conversational-AI emphasis | Every concept has a playable sample call with real audio; 01, 02 and 03 make the call the hero. |
| Generic purple SaaS look | Violet is now an accent only; grounds are paper, stone, neutral grey or near-black. Three type systems (Fraunces serif, Geist, Inter Display). |
| Interfaces too small to read | Main product text in the heroes is 13–20 px at 1440 px (small labels 10.5–12 px) and everything scales up 25 % at 1920 px. |
| Limited real-estate identity | 03 is built on an architectural illustration; all copy uses property terms (BHK, budget, site visit, launch). |
| Similar animation patterns | Each concept has its own motion idea: type rising (01), canvas sphere reacting to audio (02), windows lighting and leader lines (03), film-strip scenes (04), status advancing (05). |

## Imagery

The brief allowed original or licensed architectural imagery. A licensed stock photograph could not be obtained in this environment (the image search was not available to the automated browser, and the image-generation account had no credits), so Concept 03 uses an **original SVG illustration** of a residential tower at dusk. It is labelled "Illustrative architecture · not an actual project" on the page and in its alt text, so it is not presented as a client property. A licensed photograph can replace it later without changing the layout.
