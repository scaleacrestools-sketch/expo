# Reference design analysis

**Primary reference:** `https://friendly-profiterole-7b465d.netlify.app/` (page title "STFE 2027 — Smart Trade Fair & Expo…").
**Method:** opened in headless Chromium with Playwright at 1440×900, 768×1024 and 390×844; captured top-of-page and full-page screenshots; read computed styles and the `:root` custom properties; read the page's CSS for keyframes and transitions.

**Secondary reference:** `https://premierschoolsexhibition.com/delhi/index.php`, read for business understanding only (which sections a school exhibition site carries: participating schools, boards, registration, attractions, reasons to visit, gallery). No design, wording, image or logo was taken from it.

What was reproduced is the reference's **design language**. All code, copy, illustrations and images here were written or generated for this project.

## What the reference does

### Structure, top to bottom
Hero · stats band · about · why exhibit · categories · pricing · floor plans · programme · downloads · enquiry form · venue · FAQ · footer.

### Measured values

| Property | Reference value |
|---|---|
| Heading font | Rajdhani 600/700 |
| Body font | Manrope 400–700 |
| Body text | 17px, line-height 1.6 |
| H1 | 65.6px, weight 700, two lines with the second in an accent colour |
| H2 | 46.4px, uppercase, two-tone |
| Nav links | 15.68px, weight 600, uppercase, letter-spacing 0.08em |
| Container | 1200px max |
| Section padding | `clamp(3.25rem, …, 5rem)` |
| Header height | 74px rendered, sticky, white |
| Button radius | 6px |
| Card radius | 10px and 14px |
| Scroll reveal | opacity 0→1 with translateY(14px), 0.55s, via IntersectionObserver |
| Hero image | slow zoom keyframes |
| Reference palette | plum `#8f1d6d`, indigo `#36315f`, orange `#f07a3f`, gold `#c6a14b` |

### Recurring patterns
1. Thin gradient utility bar above a white sticky header with uppercase, letter-spaced navigation.
2. Photographic hero under a dark overlay, with a lead/enquiry card on the right.
3. A gradient statistics band that overlaps the bottom edge of the hero.
4. Small eyebrow label with a leading rule above each section heading.
5. Two-tone uppercase section headings.
6. Numbered benefit lists inside a dashed-border card.
7. Split sections: image or colour block on one side, numbered pill list on the other.
8. Pricing cards with a coloured top border.
9. A tabbed floor-plan viewer.
10. Programme day cards with gradient headers.
11. Two-column FAQ accordion with "+" markers.
12. Footer with two gradient contact cards, link columns, a skyline illustration and a dark bottom bar.
13. On mobile, a sticky bottom bar: primary CTA, WhatsApp, phone.

## How it was applied here

| Reference pattern | This site |
|---|---|
| Fonts | Same families (both open-source Google Fonts), loaded with `next/font` |
| Palette | Structure kept, colours replaced with the brand's navy, royal blue, yellow and magenta (see `design-system.md`) |
| Utility bar + sticky header | `Header.tsx`: announcement bar with the next edition, dropdowns, city selector |
| Hero + overlapping stats band | `NationalHero`, `EventHero`, `StatsBand` |
| Eyebrow + two-tone headings | `Eyebrow`, `SectionHeading` in `ui.tsx` |
| Numbered lists in dashed card | Why Parents, exhibitor benefits |
| Split sections with pill lists | Education boards, sponsors, Kids Carnival |
| Pricing cards | `StallPackages` with original isometric stall diagrams |
| Tabbed floor-plan viewer | Rebuilt as an interactive SVG with zone filter and stall detail panel |
| Day cards | `Programme`, `ScheduleTabs` |
| FAQ accordion | `FaqList` (native `<details>`, two columns) |
| Footer | `Footer.tsx`, with an original skyline SVG |
| Mobile sticky bar | `StickyCta.tsx` |
| Reveal animation | `Reveal.tsx`: same distance and duration, disabled for reduced-motion users |

## Deliberate differences
- **Multi-city.** The reference is a single-event page. This site has a national home page, a city layer and an edition layer.
- **Honesty labels.** Target figures, concept images and the indicative floor plan are labelled as such.
- **Accessibility.** Focus styles, keyboard-operable floor plan, form error focus, minimum 40px touch targets.
