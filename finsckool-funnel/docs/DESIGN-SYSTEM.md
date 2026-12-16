# Design system: Finsckool Placement Track funnel

The tokens live in `src/app/globals.css` (Tailwind v4 `@theme`). Every colour comes from the live finsckool.com CSS. The extra tonal steps exist only to meet WCAG 2.2 AA contrast. No new brand colours were introduced.

## 1. Principles

1. **Honest by default.** The page shows only facts Finsckool already publishes. No timers, scarcity or invented numbers.
2. **One primary action per screen.** "Start my free application" in gold or ink. The secondary actions ("Talk to us", "Request a callback") use outline or link styles.
3. **Quiet confidence.** Cream surfaces, ink bands for proof and money, gold only where it carries meaning. No glassmorphism and no stacked gradients.
4. **Spreadsheet character.** A faint ledger grid (`.bg-ledger`) and tabular numerals nod to financial models.
5. **Content first, motion second.** Content is never hidden behind an animation. Reveal effects need JS (`html.js`) and turn off under `prefers-reduced-motion`.

## 2. Colour

| Token | Hex | Use |
|---|---|---|
| `ink-950` | #0A0A0A | Hero, header and dark bands (brand ink) |
| `ink-900` | #141414 | Primary buttons, headings on light (brand) |
| `ink-600` | #4B4B4B | Body text on light (8.6:1 on cream) |
| `ink-500` | #5F5F5F | Muted text (6.3:1 on cream) |
| `gold-500` | #EFB701 | Brand primary gold: gold buttons, final CTA band, check marks |
| `gold-400` | #FBBD0D | Brand bright gold: hover |
| `gold-300` | #EBD673 | Brand pale gold: accent text **on dark only** |
| `gold-600` | #B88A00 | Brand deep gold: borders, icons |
| `gold-700` | #8A6A00 | Gold **text on light** (4.9:1 on cream) |
| `cream-50/100/200` | #FFFDF7 / #FBFAF6 / #F6F3EA | Page and section surfaces |
| `line` / `line-soft` | #E8DFC2 / #F0EAD8 | Hairline borders |
| `success-600` / `danger-600` | #0F7A4F / #B42318 | Validation and status |
| `whatsapp` | #128C4B | Darker WhatsApp green so white text passes |

Rules: never put gold text on cream except `gold-700`, and never put pale gold (`gold-300`) on light surfaces. The hero sign-up card overrides the `.on-dark` eyebrow colour for exactly this reason.

## 3. Typography

- **Outfit** (`--font-sans`): UI and headings, weights 400–700, loaded with `next/font` (self-hosted, no layout shift).
- **Noto Serif italic 500** (`--font-serif`, class `.accent`): one emphasised phrase per headline, as on the live site ("*& Placement Track*", "*your placement*").
- Scale (mobile → desktop): H1 40→64px, tracking −0.03em; H2 32→44/56px; H3 18–20px; body 15–17px; meta 11–13px. Eyebrows are 11px, uppercase, tracking 0.22em.
- Numbers use `.tabular` (tabular-nums).

## 4. Spacing, radius and elevation

- Container: `.container-x`, max-width 1200px, 20px gutters on mobile and 32px on desktop.
- Section rhythm: `py-20` on mobile, `sm:py-28` on desktop.
- Radius: cards `--radius-card` 20px, fields `--radius-field` 12px, buttons are pills.
- Shadows: `shadow-card` (resting), `shadow-lift` (hover or focus card), `shadow-gold` (gold CTA only).

## 5. Components (`src/components/ui`)

| Component | Notes |
|---|---|
| `Button` / `ButtonLink` | Variants: `primary` (ink with gold text), `gold`, `outline`, `outline-dark`, `ghost`, `link`. Sizes `md` (44px) and `lg` (52px). `loading` shows a spinner and blocks double submits. |
| `Field` | Label above the input, with help or error text linked through `aria-describedby`. `group` renders a `fieldset`/`legend`. Errors use `role="alert"` with an icon, not colour alone. |
| `Select`, `inputClass` | 48px+ targets, gold focus ring (4px). |
| `ChoiceChips` | Real radio or checkbox inputs inside labels, so the keyboard and screen readers work. The selected chip is shown as ink with gold text. |
| `Scale` | Rating from 1 to 5 built on radios. |
| `Modal` | Portal dialog with a focus trap, Esc to close, scroll lock and focus returned to the opener. It becomes a bottom sheet on mobile. |
| `Toast` | Polite live region for success and error messages. |
| `Stepper` | Compact segmented bar on mobile, labelled rail on desktop. |

Landing-specific pieces: `Accordion` (FAQ; collapsed panels are `inert`), `Roadmap` (tabs on desktop, accordion on mobile), `StickyApplyBar` (mobile only; hidden at the top, at the final CTA and while typing; `inert` when hidden), and the compare table (sticky first column and horizontal scroll on mobile).

## 6. Motion

- `rise` (0.6s, ease-out-expo) for section reveals, `fade` for overlays, `sheet` for modals and menus, `marquee` (40s) for the hiring logos.
- `prefers-reduced-motion: reduce` turns off reveals, the marquee animation and its edge mask, and smooth scrolling.

## 7. Accessibility checklist (WCAG 2.2 AA)

- Skip link, one `h1` per page, landmark regions, and `aria-current` on the stepper.
- Focus is always visible (gold ring) and targets are at least 44×44px (2.5.8).
- Errors are announced, the first invalid field is focused, and messages explain the fix.
- Sticky UI never covers the focused field (2.4.11): the sticky bar hides while an input has focus.
- Colour contrast is verified with Lighthouse and axe (see `QA-TEST-REPORT.md`).
