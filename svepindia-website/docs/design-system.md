# Design system

All tokens are CSS custom properties in `src/app/globals.css` (`:root`). Components use only these tokens.

## Colour

Brand colours are the three found in SVEP's existing stylesheet. One darker coral tint is derived for accessibility; no new hue is introduced.

| Token | Value | Source | Use |
|---|---|---|---|
| `--navy` | `#010162` | SVEP CSS | Primary brand colour: dark sections, primary buttons, headings on light |
| `--navy-deep` | `#00003d` | navy, darkened | Footer, hero overlay |
| `--coral` | `#fe4e64` | SVEP CSS (buttons, card headings) | Accent: rules, numbers, CTA on dark, focus ring |
| `--coral-ink` | `#d6304a` | coral, darkened for 4.79 : 1 on white | Coral text and links on light backgrounds |
| `--teal` | `#11c0b4` | SVEP CSS (title spans) | Small accent on dark only (7.8 : 1 on navy) |
| `--ink` | `#111111` | SVEP footer colour | Body text |
| `--muted` | `#5c5c70` | neutral | Secondary text (5.9 : 1 on paper-alt) |
| `--paper` | `#ffffff` | neutral | Main background |
| `--paper-alt` | `#f6f4ef` | neutral off-white | Alternate sections |
| `--line` | `rgba(1,1,98,.14)` | navy at 14% | Borders, dividers |

Contrast checks (WCAG 2.2): navy on white 17.8; coral on navy 5.5; coral-ink on white 4.8; white on coral 3.2 (so **white text is never placed on coral**; coral buttons carry navy text).

Button states: primary = navy fill / white text, hover = coral fill / navy text. Secondary = 1px outline, hover fills. Focus = 3px coral outline, 3px offset. Links: underline offset 0.2em, coral-ink on hover.

## Typography

One family: **Manrope** (Google Fonts, self-hosted by `next/font`), weights 400–800. Fluid sizes use `clamp()`:

| Token | Range | Use |
|---|---|---|
| `--fs-hero` | 44 → 120px | Home hero |
| `--fs-display` | 40 → 80px | Section headings, page titles |
| `--fs-h2` | 32 → 56px | Project titles |
| `--fs-h3` | 22 → 32px | Sub-headings |
| `--fs-lead` | 18 → 24px | Intro paragraphs |
| `--fs-body` | 16 → 18px | Body |
| `--fs-label` | 12 → 14px | Kickers, meta (uppercase, 0.14em tracking) |

Headlines: weight 700, line-height 0.98–1.05, letter-spacing −0.03em. Body: 1.6 line height, max 68ch. `text-wrap: balance` on headings, `overflow-wrap: anywhere` as an overflow guard on phones.

## Space and layout

- Spacing scale `--s-1 … --s-10` (4 → 160px). Sections use `--section` = clamp(72px, 11vw, 176px) vertical padding.
- Container: `min(100% - 2 × gutter, 1440px)`, gutter clamp(20px, 4vw, 56px).
- 12-column CSS grid for editorial compositions; stacks to one column below 900px.
- Radius: 0 for images and cards (editorial), 999px only on pill buttons.
- No drop shadows, no gradients except a single dark scrim on photographs for text legibility.

## Motion

- `[data-reveal]` elements fade and rise 24px once when 15% visible (IntersectionObserver, 700ms, `cubic-bezier(.2,.7,.2,1)`). Content is visible without JavaScript (the hidden state is only applied after the script adds `.js` to `<html>`).
- Image reveal: a clip-path wipe on featured project images.
- Service list: hovering or focusing a service swaps the adjacent image (desktop only).
- Header: transparent over the hero, solid after 40px of scroll.
- `prefers-reduced-motion: reduce` disables every transition and animation.

## Components

`Header`, `Footer`, `Hero`, `SectionIntro`, `FeaturedProject`, `ProjectCard`, `ServiceList`, `EventCard`, `GalleryGrid` (+ lightbox), `Testimonials` (hidden when empty), `ClientLogos` (hidden when empty), `ContactCta`, `EnquiryForm`, `Button`, `Breadcrumbs`, `Picture` (responsive WebP `srcset`), `Reveal`.
