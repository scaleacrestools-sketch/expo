# Reference Research — V5

**Date:** 2 Dec 2026.
**Method:** each site was opened in Playwright Chromium at 1440 × 900 and at 390 × 844 (iPhone 13 emulation). Five desktop and four mobile viewports were captured per site, and the headline's computed font, size, weight, tracking and alignment and the page background were read from the live page. First-viewport captures are in `preview/v5/reference/`.

Nothing was copied from any site: no code, components, images, recordings, logos or text. The findings below are observations that shaped an original design.

## What could be inspected

| Site | Result |
|---|---|
| huvo.ai | Inspected (in V2–V4 and again reachable now) |
| agenly.framer.ai | Inspected (in V2–V4 and again reachable now) |
| elevenlabs.io/agents | Inspected |
| synthflow.ai | Inspected |
| attio.com | Inspected |
| raycast.com | Inspected |
| magicui.design | Inspected |
| ui.aceternity.com | Inspected |
| motion.dev | Inspected |
| retellai.com | **Not inspected.** The HTML loaded, but its stylesheets come from a CDN this environment blocks, so the page rendered unstyled. No design conclusions were drawn from it. |
| linear.app | **Not inspected**, for the same reason (blocked asset hosts). |
| clay.com | **Not inspected**, for the same reason. |
| rive.app, lottiefiles.com | Not opened. Neither is used: every animation in the concepts is SVG, CSS or React. |

If Retell, Linear and Clay matter to the direction, their asset hosts can be allowed and the review repeated before Phase 2.

## Findings from each inspected site

### ElevenLabs Agents — voice-first experience
- **Hero:** left-aligned, not centred. The headline sits on the left and the description sits to its right on the same row. The headline is small for a hero (44 px) and light (weight 300) in a serif-like display face.
- **Page:** off-white `#FDFCFC` with thin hairline grid lines dividing the page into columns. Black pill buttons. Almost no colour.
- **Product presentation:** the product is shown through people on calls, with a small call-control chip over the image, rather than through a dashboard.
- **Mobile:** the same order, headline 36 px, buttons side by side.
- **Taken for V5:** lead with the voice experience instead of a dashboard; left-aligned headlines; hairline rules as structure (used in Concept C); restraint with colour.

### Synthflow — enterprise workflow presentation
- **Hero:** very large left-aligned headline (84 px, weight 500, tight tracking), with the description left and the buttons at the far right of the same row.
- **Product presentation:** floating conversation chips over a photograph: an inbound-call timer, one line of transcript, "Tracking link sent · WhatsApp", "Resolved without a human". The call is told as a short sequence of outcomes.
- **Page:** off-white `#FAFAFA`; a soft lilac gradient only behind the hero visual.
- **Mobile:** headline 38 px; buttons stacked full width.
- **Taken for V5:** telling a call as a sequence of small outcome chips (the "Captured in CRM" and "Call outcome" panels in Concept A; the step cards in Concept B); headline-left, buttons-right heading (Concept B).

### Attio — product clarity on a light page
- **Hero:** centred 64 px headline over a product window on a pale blue gradient.
- **Sections:** a logo grid drawn as hairline cells; a feature list on the left that swaps a small diagram on the right.
- **Taken for V5:** a list that selects the demo beside it (the numbered feature list in Concept C and the feature buttons in Concept A select the sample call). Attio's centred hero-over-dashboard is the pattern V5 is asked to avoid, so it was not followed.

### Raycast — dark page with one strong graphic motif
- **Hero:** near-black `#07080A`. One bold diagonal graphic sits behind a centred headline; there is no dashboard in the first viewport.
- **Navigation:** a compact floating bar with a hairline border, inset from the page edges.
- **Taken for V5:** one recognisable motif instead of generic glow (V5's is the voice ribbon: thin stacked sine lines); the compact floating navigation bar used on all three concepts.

### Agenly — brand colour and motion (from the earlier reviews)
- Dark `#080515`, violet `#8057FF`, inset-lit cards, short varied entrances.
- **Taken for V5:** the violet and the dark ground stay. The large glows are reduced to one soft field in Concept A and none in B and C.

### HUVO — product functionality (from the earlier reviews)
- White product screens on soft grounds; real-estate qualification fields; site-visit booking.
- **Taken for V5:** the functional content only (what the agent captures and books). The hero layout is deliberately different.

### Magic UI, Aceternity UI, Motion — component and animation references
- Common patterns seen: animated beams between nodes, marquees, bento grids, border highlights, tight display type (Magic UI's headline is 72 px with −3.6 px tracking).
- **Taken for V5:** the idea of a beam that fills along a path (the journey line in Concept B) and of a bento with unequal tiles (Concept C). Both were written from scratch in SVG and CSS. No component was installed or copied, and no dependency was added: Motion for React was already in the project.

## What this means for the V5 design system

| Decision | Source of the idea |
|---|---|
| Voice comes first; the full CRM dashboard leaves the hero | ElevenLabs, Synthflow, the V5 brief |
| Left-aligned, asymmetric heroes | ElevenLabs, Synthflow |
| One signature motif (voice ribbon) and a level-reactive voice orb | Raycast's single-motif approach; the forms are original |
| Controls that select the demo beside them | Attio |
| Outcome chips that fill in as the call progresses | Synthflow |
| Hairline rules and a serif-italic accent for an editorial variant | ElevenLabs |
| Compact floating navigation bar | Raycast |

## Fonts and assets used in the concepts

- **Inter** (already self-hosted) for text and display.
- **Instrument Serif Italic** (SIL Open Font License), self-hosted, 22 KB, used only for the accent words in Concept C and on the selection page. It loads only on the concept routes.
- **Icons:** Lucide (already in the project).
- **Audio:** the existing ElevenLabs recordings made with licensed stock voices. No new audio was generated in Phase 1.
