# Design system

Tokens are defined once in `src/app/globals.css` (`@theme` block) and used through Tailwind utilities and a small set of component classes.

## Colour

| Token | Value | Use |
|---|---|---|
| `navy` | `#112b72` | Headings, primary dark surfaces |
| `navy-deep` | `#0a1c4f` | Footer, deepest surfaces, text on yellow |
| `royal` | `#1945bc` | Heading accent, links, stats gradient |
| `yellow` | `#ffd52a` | Primary call-to-action, highlights on dark |
| `yellow-deep` | `#f2c100` | Borders and hover on yellow |
| `magenta` | `#e71479` | Small accents: eyebrow rule, bullets, preschool zone |
| `magenta-text` | `#c40f66` | Magenta when used as text (passes contrast on white) |
| `tint` / `tint-2` | `#f1f4fc` / `#f7f8fc` | Alternating section backgrounds |
| `ink` / `ink-2` | `#172033` / `#4c566b` | Body text / secondary text |
| `line` | `#dfe5f3` | Borders |

Brand colours were taken from the brief's description because the brochure file was not available; adjust the six brand tokens if the brochure differs.

Gradients: `--grad-bar` (utility bar), `--grad-stats` (stats band), `--grad-footer` (contact cards, dark panels), `--hair-yellow` (hairline rule).

## Type

- Headings: **Rajdhani** 700, tight line-height. Section headings are uppercase and two-tone (`.h-section` with `.accent`).
- Body: **Manrope**, 17px, line-height 1.6.
- Fluid sizes with `clamp()`: `--text-h1`, `--text-h2`, `--text-h3`.
- Eyebrow: Rajdhani, uppercase, wide letter-spacing, leading rule (`.eyebrow`).

## Space and shape

- Container 1200px (`.container-site`); gutter 16px, 24px from 768px.
- Section padding `clamp(3.25rem, 2.5rem + 3vw, 5rem)` (`.section`).
- Radii: 6px buttons, 10px cards, 14px large panels.
- Shadows: `--shadow-card`, `--shadow-lg`, `--shadow-cta`.
- Breakpoints: Tailwind defaults plus `xs` at 400px. Tested at 360, 390, 430, 768, 1024, 1280, 1440, 1920.

## Components

| Class / component | Notes |
|---|---|
| `.btn` + `btn-primary` / `btn-navy` / `btn-outline` / `btn-glass`, sizes `btn-sm` / `btn-lg`, `btn-block` | Min height 44px (40px small). Yellow is reserved for the main action of a view. |
| `.card` | White, 1px border, soft shadow |
| `.input`, `.field-error` | Form controls; errors are linked with `aria-describedby` |
| `Eyebrow`, `SectionHeading`, `PageHero`, `Breadcrumbs`, `CheckList`, `ConceptNote` | `src/components/ui.tsx` |
| `Reveal` | Scroll reveal: fade + 14px rise, 0.55s |
| `StatsBand` | Gradient band overlapping the hero |
| `FloorPlan` | Interactive SVG |
| `StallIllustration`, `PassportVisual` | Original SVG illustrations |

Component classes sit in the CSS `components` layer so a utility class always wins over them.

## Motion

- Reveal on scroll (0.55s), hero slow zoom, hover lift on cards, dropdown fade (0.16s).
- All of it is switched off under `prefers-reduced-motion: reduce`.

## Accessibility rules followed

- One `h1` per page, ordered headings, landmarks, skip link.
- Visible focus ring (royal on light, yellow on dark surfaces).
- Colour is never the only signal: floor-plan corners carry a marker and a text label.
- Form errors are announced, and focus moves to the first invalid field.
- Images have descriptive alt text; decorative SVG is hidden from assistive technology.

## Wording rules

- "2,000+" is always called a **family registration target**.
- "50" is always **stalls**, never schools.
- Generated images are **concept visuals**.
- Planned cities show **no dates**.
- The floor plan is **indicative** until the organiser approves it.
