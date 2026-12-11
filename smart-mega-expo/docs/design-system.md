# Design system

The visual system follows the reference site measured in `reference-design-analysis.md`. Tokens live in `src/app/globals.css` (`@theme` and `:root`); components use the classes below.

## Colour

| Token | Value | Use |
|---|---|---|
| `plum` | `#8f1d6d` | Primary brand, accents in headings, outline buttons |
| `indigo` | `#36315f` | Headings, navigation text |
| `orange` | `#f07a3f` | Primary call to action (hover `orange-deep` `#d9622f`, text `orange-text` `#c8531c`) |
| `peach` | `#ffb27a` | Accent line of headings on dark images |
| `magenta` / `violet` / `lilac` / `deep` | `#b13f85` / `#7a4a8c` / `#9c6bb3` / `#4b325f` | Gradients and dark panels |
| `gold` / `gold-lt` | `#c6a14b` / `#e8d49c` | 1px hairlines, kicker rules, form-card top border |
| `tint` / `tint-2` / `tint-plum` | `#f7f7f7` / `#fbf6f9` / `#f6edf3` | Alternating section backgrounds |
| `ink` / `ink-2` / `line` | `#333` / `#5b5866` / `#e9dce5` | Text and borders |

Gradients: `--grad-bar` (event strip), `--grad-stats` (stats band), `--grad-footer`, `--grad-panel`, `--gold-hair`.

## Type

- Headings: Rajdhani 600/700, uppercase for section titles (`.h-section`), accent word in plum (`.accent`).
- Body: Manrope, 17px desktop scaling to 15.2px on phones.
- Kicker: `.eyebrow` (Rajdhani, letter-spaced, orange text, 34px gold rule; `-both` centres it between two rules).

## Layout

- Light sections fade into white at their top and bottom edges (`.section-tint`, `.vr`, `.fade-edges`) so neighbouring sections merge without a hard line. Only full-bleed image and gradient bands have hard edges, as on the reference.
- `.container-site`: 1200px with 16 / 28 / 32px gutters. `.section` vertical rhythm; `.section-tint`, `.bg-geo` (cube pattern) and gradient bands alternate so no two neighbouring sections share a composition.
- Radius: 12px cards, 6px buttons, pill chips.

## Components

| Class | Purpose |
|---|---|
| `.hx`, `.hx-link`, `.hx-tog` | Sticky header, menu links with gold underline, hamburger |
| `.hero`, `.hero-shade`, `.hero-slide`, `.hero-dots`, `.qform` | Hero with slider and the registration form card |
| `.stats`, `.stats-band` | Gradient key-facts band overlapping the hero |
| `.btn` + `-primary` / `-outline` / `-plum` / `-glass` / `-wa` / `-indigo`, `-sm` / `-lg` / `-block` | Buttons (42px minimum, 48px large) |
| `.card`, `.icard`, `.res`, `.attraction`, `.day`, `.price`, `.action` | Card families used by different sections |
| `.dash-box` + `.reasons` | Numbered reason list in a dashed frame |
| `.opp`, `.cats` | Two-image split band with numbered category list |
| `.frame` + `.badge` | Image with offset gold frame and floating badge |
| `.vr`, `.vr-intro`, `.form-card` | Split panel: image introduction and form |
| `.vh4` | Inner-page banner |
| `.rows` | Definition rows (venue, pricing) |
| `.faq` | Two-column accordion |
| `.footer`, `.fpanel`, `.fgrid`, `.skyline` | Footer |
| `.wa-float`, `.mobile-bar` | Floating WhatsApp pill (desktop), bottom action bar (mobile) |
| `.field`, `.input`, `.status-ok` / `-info` / `-err` | Forms and submission states |
| `.swipe`, `.swipe-hint` | Mobile swipe rows |

## Motion

- Scroll reveal: fade with a 14px rise over 0.55s, once, no stagger (`Reveal.tsx`).
- Hero: 2s slides, 0.7s cross-fade, slow alternating zoom, progress dots.
- Header compacts after 40px of scroll. Buttons and cards lift slightly on hover.
- `prefers-reduced-motion` turns all of these off.

## Accessibility

- Skip link, landmarks, one `h1` per page, labelled form fields with inline errors and focus moved to the first invalid field.
- Visible focus rings; touch targets at least 40px.
- Colour pairs used for text meet WCAG AA (orange text uses the darker `orange-text` on light backgrounds).

## Admin

The staff area uses the same tokens with a plain, dense layout; it does not use the marketing components.
