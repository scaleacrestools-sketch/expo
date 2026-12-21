Be quick, reply in max 10 lines when done.

Revamp the DLF The Virmont (Sector 28, Gurugram) landing page for Billionrise into an ultra-luxury design. Homes start at ₹25 Cr* and buyers are HNI/NRI. The client rejected the current design, so redo the full look and layout, with these rules:
- Keep every fact, price, phone number, WhatsApp link, form action/endpoint, tracking/pixel/GTM code and image already in the project. Don't invent numbers (towers, acres, sizes, RERA no.). Where a fact is missing, leave a visible placeholder like [CONFIRM: towers].
- Keep the current tech stack and hosting setup; no new frameworks.

DESIGN SYSTEM ("quiet luxury")
- Colours: deep charcoal #0E0E0E / #151515, warm ivory #F5F1EA, champagne gold #C8A96A for accents only (thin rules, small labels, button borders). No bright colours, no loud gradients, no heavy shadow cards.
- Fonts (Google Fonts, display=swap): Cormorant Garamond for headings (light weights, very large sizes); Manrope or Inter for body (16px, line-height 1.7). Small uppercase labels with 0.3em letter-spacing.
- Whitespace: section padding 120–160px desktop, 72px mobile; max width 1280px; full-bleed images.
- Motion: subtle only. Fade/rise on scroll (IntersectionObserver), slow zoom on the hero image, gold underline on link hover. Respect prefers-reduced-motion. No bouncy or fast auto-sliders.

SECTIONS (in order)
1. Header: transparent over hero, turns solid charcoal on scroll. Billionrise logo left; menu: Residences, Amenities, Location, Gallery, Contact; gold-outlined "Enquire" button. Hamburger on mobile.
2. Hero: full-screen image (or video if present) with dark overlay. Label "DLF PHASE IV · SECTOR 28 · GURUGRAM", headline "DLF The Virmont", line "Ultra-luxury 4 & 5 BHK residences", "Starting ₹25 Cr*". Buttons: "Request Private Preview" (opens form) and "Download Brochure" (opens form).
3. Key numbers strip (only facts already in the project).
4. Overview: two columns, large image + short editorial text.
5. Residences: 4 BHK and 5 BHK cards with size and "₹X Cr* onwards" or "Price on request"; "View Floor Plan" opens the enquiry form first.
6. Amenities: grid of 8–12 items with thin-line inline SVG icons.
7. Gallery: grid with lightbox.
8. Location: map + drive times from the existing content.
9. Why DLF Phase IV / Why Billionrise.
10. FAQ accordion (6–8 questions from existing content).
11. Final CTA band with the enquiry form: Name, Phone with country code (default +91, NRI-friendly), Email (optional), Configuration (4 BHK / 5 BHK), consent checkbox. Same submit endpoint as now; elegant thank-you state.
12. Footer: "Billionrise – Authorised Channel Partner", Billionrise RERA agent no. [CONFIRM], project RERA no. [CONFIRM or "registration awaited"], disclaimer: images are artistic impressions, prices indicative and exclusive of other charges (*), this is not the developer's official website.

LEAD CAPTURE
- Mobile: sticky bottom bar (Call | WhatsApp | Enquire). Desktop: small floating WhatsApp button.
- One popup form after 20 s or on exit intent, shown once per session.
- Brochure and floor plans only after the form is submitted.

COMPLIANCE
- Billionrise is the main brand; don't use the DLF logo as the site logo and never say "official website".
- Use "Register your interest / EOI" wording, not "Book now", until the project RERA number is confirmed.

PERFORMANCE & SEO
- WebP images, lazy-load below the fold, preload the hero image, set width/height on images.
- Title: "DLF The Virmont Sector 28 Gurgaon | 4 & 5 BHK from ₹25 Cr* | Billionrise"; meta description, Open Graph tags, JSON-LD schema.
- Target Lighthouse mobile 90+.

CHECK WHEN DONE
- No console errors; every form still submits to the same endpoint; tracking codes still present.
- Take screenshots at 1440px and 390px wide and fix any overflow or overlap.
- Change nothing else outside this landing page.
