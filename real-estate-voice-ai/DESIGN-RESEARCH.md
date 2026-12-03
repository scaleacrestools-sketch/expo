# Design research

This note records what was actually inspected, what could not be inspected from the build
environment, and the decisions taken as a result. Nothing below is invented: where a reference
could not be opened in a real browser, that is stated and the fallback is explained.

## 1. References requested

| Reference | Role in brief | Inspected? | Notes |
|---|---|---|---|
| attio.com | Primary design + typography reference | **No** | Blocked by the environment's outbound network policy (`ERR_TUNNEL_CONNECTION_FAILED` / proxy 403). Could not be loaded in Playwright or fetched. |
| huvo.ai | Functionality reference | **Yes** | Loaded in headless Chromium at 1440×900 and 390×844; computed styles extracted (see §2). Screenshots kept in the research folder. |
| agenly.framer.ai | Purple / motion reference | **No** | Blocked by the same network policy (403 from the proxy). |
| Reference image 1 (architectural hero) | Hero inspiration | **No** | The image was not present in the session uploads. |
| Reference image 2 (voice sphere) | Voice visual inspiration | **No** | Same as above. |

Because Attio could not be opened, **no Attio typography, colour or spacing values were
"recovered" from memory**. The brief says not to invent values in that case, so the type system
below is derived from the brief's own constraints (fluid clamp scale, 58–72px desktop H1,
34–42px mobile H1) and from the one reference that could be measured (HUVO).

## 2. HUVO (huvo.ai) measurements

Measured with `getComputedStyle` on the live page:

| Element | Font | Size | Weight | Letter-spacing | Line-height |
|---|---|---|---|---|---|
| Body | Satoshi, ui-sans-serif | 18px | 400 | normal | — |
| H1 | Satoshi | 68px | 600 | −2.38px (−0.035em) | 74.8px (1.10) |
| H2 | Satoshi | 48px | 600 | −1.44px (−0.03em) | 51.84px (1.08) |
| H3 | Satoshi | 28px | 600 | −0.56px | 24px |

Structure observed: dark hero (`rgb(14,14,16)`) with a product dashboard directly under the
headline; a "how it works" strip with four steps; a "real calls, not a demo voice" audio section;
an omnichannel section; a mobile-app section; a comparison ("Huvo vs. the old way") table; and an
FAQ titled for real-estate teams. These confirmed the functional pattern the brief asks for
(call → qualify → book → CRM), and informed the order of proof points on the page.

What was **not** copied: HUVO's font (Satoshi is a commercial font), its dark-first hero, its
copy, and its layout. The brief asks for a light-first page with an original architectural hero.

## 3. Decisions

### Typography
- **Inter** (body, 400/500/600) and **Inter Display** (headings, 500/600), self-hosted as
  subset WOFF2 files in `public/fonts`, loaded with `next/font/local` (no layout shift, no
  third-party request). Inter is the brief's named fallback when the Attio font is unavailable.
- Fluid scale in `styles/globals.css`:
  - `.t-display` 36px → 66px (`clamp`), weight 500, letter-spacing −0.028em, line-height 1.04.
    This lands inside the brief's 58–72px desktop / 34–42px mobile window.
  - `.t-h2` 28px → 46px, `.t-h3`, `.t-h4`, `.t-lead` 17px → 20px, `.t-eyebrow` 12px uppercase.
- Negative tracking on headings follows the measured HUVO ratio (≈ −0.03em) rather than a guess
  at Attio's.

### Colour
Exactly the palette supplied in the brief, as Tailwind theme tokens: purple `#6542F5`
(primary), `#8056DE` (secondary), `#A78BFA` (accent), `#F1EDFF` (lavender), dark `#0D0B16`,
text `#17171B` / `#62626B`, surfaces `#FFFFFF` / `#F7F6F3` / `#F7F8FA`, border `#E5E5E9`.
Section mix: 13 of 18 sections are light (≈72%); the dark sections are Voice Agents,
Omnichannel, Integrations and Final CTA, plus the Footer.

### Layout
- 12-column mental grid, content max-width 1320px (`.container-x`), 24px gutters on mobile.
- Cards use 1px `#E5E5E9` borders, 16–20px radii and very soft shadows (no heavy drop shadows).
- Bento feature grid spans 5/3/4 · 4/4/4 · 3/3/3/3 on desktop and collapses to a single column
  on mobile.

### Hero
- Asymmetric split: copy left, original **procedural SVG high-rise** right (`components/architecture/Tower.tsx`),
  drawn in code: 22 floors, glazed core, balconies, podium, two hazed background towers, trees.
  No stock imagery, no cartoon style.
- Three white overlay cards only (AI Conversation, Buyer Qualification, Site Visit) plus a small
  notification chip, driven by a 27-second looping timeline (`useStoryTimeline`).
- Mobile: the tower becomes a cropped backdrop and the cards stack beneath it.

### Voice sphere
- Canvas-drawn Fibonacci point sphere with perspective and waveform rings
  (`components/voice/VoiceSphere.tsx`). It is driven by a real Web Audio `AnalyserNode` when an
  audio file exists, and by a scripted, clearly labelled "simulated transcript playback" when
  it does not. It pauses when off-screen or when the tab is hidden, and renders a static frame
  under `prefers-reduced-motion`.

### Motion
- `motion/react` with `MotionConfig reducedMotion="user"`; reveals are short (0.5s), eased,
  and only on first entry. Long-running product animations (hero story, funnel, workflow,
  mobile CRM) are requestAnimationFrame timelines that stop when not visible.

## 4. Open items for the client
- Supply brand name, logo and the two reference images; the brand mark in `components/ui/Logo.tsx`
  is an original placeholder.
- If Attio-style typography is still wanted, inspect attio.com from a network that allows it and
  adjust the four `clamp()` values in `styles/globals.css`.
