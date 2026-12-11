# Reference design analysis

The reference site (`https://friendly-profiterole-7b465d.netlify.app/`) is the source of truth for the visual experience. The exhibition brochure is the source of truth for content. This document records what was measured on the reference and how it was reproduced. All code was written independently; no reference source code, photographs, logos or copy were reused.

## How it was inspected

- Loaded in headless Chromium (Playwright) at 1920, 1440, 1280, 768 and 390 px.
- Its two stylesheets and its script were read in full to take exact values rather than estimates.
- Computed styles were read from the live page (header, h1, h2, buttons, body) and compared with ours at each width.

## Measured tokens

| Token | Reference value | Ours |
|---|---|---|
| Plum (primary) | `#8f1d6d` | same |
| Indigo (headings) | `#36315f` | same |
| Orange (CTA) | `#f07a3f`, hover `#d9622f`, text `#c8531c` | same |
| Supporting | lilac `#9c6bb3`, violet `#7a4a8c`, deep `#4b325f`, magenta `#b13f85` | same |
| Gold hairlines | `#c6a14b`, light `#e8d49c` | same |
| Surfaces | `#f7f7f7`, `#fbf6f9`, `#f6edf3`, line `#e9dce5` | same |
| Text | `#333`, secondary `#5b5866` | same |
| Heading font | Rajdhani 600/700 | same (Google Fonts via `next/font`) |
| Body font | Manrope, 17px desktop, 15.2px at 390 | same |
| Container | 1200px, gutters 16 / 28 / 32px | same (header widens to fit eight menu items) |
| Radius | 12px cards, 6px buttons | same |
| Header | sticky white, 74px, 62px after 40px of scroll; logo scales down; gold 1px underline on hover/active | same |
| Event strip | 34px gradient bar with gold hairline | same |
| Hero h1 | 65.6px at 1440+, 63.5px at 1280, 46.1px at 768, 34.9px at 390; second line `#ffb27a` | same (measured identical) |
| Hero overlay | `linear-gradient(90deg,#0e0c16d6,#0e0c16bd 30%,#0e0c166b 50%,#0e0c1614 66%,transparent 76%)` | same |
| Hero slider | 2s interval, 0.7s cross-fade, alternating 2.7s zoom (1 ↔ 1.035), progress dots, pauses on hidden tab | same |
| Hero form card | white card, 3px gold top border, three fields, right of the copy; stacks under copy on tablet and mobile | same |
| Hero copy | kicker, two-line h1, date and venue line, white chip with gold edge, two buttons | same, plus one line of description |
| Mobile hero | image block (16:10) on top, light content block beneath | same |
| Stats band | `linear-gradient(95deg,#ee7440,#dc5560 48%,#a8307c)`, overlaps hero by 52px | same |
| Buttons | 42px, Rajdhani 15.2px, orange solid / plum outline / glass on images | same |
| Scroll reveal | opacity 0 + 14px rise, 0.55s ease, once, rootMargin −6%, no stagger | same |
| Mobile | swipeable card rows with a "swipe" hint; bottom action bar under 900px; WhatsApp pill on desktop | same |
| Footer | two gradient contact panels over an ornament band, five-column grid (1.25/.9/.95/1.35/1), plum headings with orange underline, skyline illustration, gradient legal bar | same structure, original skyline drawing |
| Inner pages | 400px centred banner with radial plum wash; split image + form panels; numbered dashed-border reason lists; gradient tile band | same |

## Deliberate differences

| Area | Why |
|---|---|
| Content, names, numbers | Replaced entirely with the School Admission Expo brochure content |
| Imagery | All original, AI-generated concept visuals, labelled as such. No reference photography reused |
| Logo | Interim typographic mark until the organiser supplies the official logo |
| Menu | Eight items plus a city dropdown as specified, so the desktop menu appears from 1360px and the hamburger below that (the reference has six items and switches at 1100px) |
| Hero form | Three fields and one consent control, the same length as the reference's form. The full registration page still collects locality, school type and preferred day |
| Page length | 24 homepage sections as specified, so the page is longer than the reference |
| Skyline, pattern, ornaments | Redrawn from scratch in the same style |

## Side-by-side check

Screenshots of both sites at 1920, 1440, 1280, 768 and 390 px are in `deliverables/comparison/`. Measured header height, heading font and size, body font and size, button height and colours match at every width.
