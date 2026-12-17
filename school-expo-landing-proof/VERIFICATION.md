# Verification checklist

Tested on a local server in a cloud container on 17 Dec 2026, with Chromium (Playwright) and Lighthouse 12.
The site has **not** been deployed to Netlify yet. Design updated to match the schoolexpo.svepindia.com home page (logo and photos downloaded from that site and stored locally). The three PDFs (brochure, company profile, experience)
were **not** attached, so nothing could be checked against them.

| # | Check | ✅/❌ | Proof |
|---|---|---|---|
| 1 | Only three CTA labels | ✅ | Code scan: CTA links are "Book a Stall" ×9, "Visitor Registration" ×4, "Become a Sponsor" ×1. No "Register Free/Now", "Enquire", "Send Enquiry", "Exhibit With Us", "Get Started". Other buttons are controls, not CTAs: 3 submit buttons (exact labels), Copy ×2, Programme day tabs, gallery filters and photo buttons, menu, modal Close. |
| 2 | Prices "₹X + 18% GST = ₹Y", match brochure | ⚠️ | Match this brief's table (`index.html` stall cards and booking radio cards). **Not checked against the brochure** (not supplied). |
| 3 | Token ₹5,000, 7-day hold, 15 January 2027, non-refundable | ✅ | How to book, Payment Details, FAQ, Terms modal, Refund modal. |
| 4 | No Networking Lunch, nominations, panels, talent show, testimonials, invented schools/sponsors | ✅ | `grep -iE "networking lunch|nomination|panel discussion|talent show|testimonial"`: no matches. No school or sponsor names. |
| 5 | "1,000+" always a target | ✅ | 3 mentions (`index.html` trust strip, why exhibit, marketing), all say "Target". |
| 6 | Hero form fields + consent | ✅ | Same 3 fields as the live hero form (Parent's Full Name, Mobile Number, Admission Sought For), checked against the live page on 17 Dec. The live form has two consent boxes; this page has the single required box from the master prompt. |
| 7 | Booking form fields, price line, consent | ✅ | Fields exactly as listed in the master prompt, with the price line on each stall option and the consent box. The live site's booking form has more fields (Board, Classes offered, WhatsApp, GST, payment option/reference, uploads); on 17 Dec you chose to keep the prompt's list. |
| 8 | Sponsor form fields, consent, no prices | ✅ | Fields as listed in the master prompt (the live form also has "Preferred event city: Agra"; prompt list kept by your decision). No sponsor price anywhere; "Packages shared on request by our team." |
| 9 | Consent required, links open modals, error if unticked | ✅ | `09-consent-error.png`; test log: submit is `aria-disabled` until ticked, privacy modal opened, error text exact. |
| 10 | Validation tested | ✅ | `10a-validation-name-mobile.png`, `10b-validation-email-stall.png`. +91/91/0 prefixes accepted; 5xxxxxxxxx and short numbers rejected. |
| 11 | Real Netlify submission per form | ❌ | Not deployed. Tested against a mock server: all 3 forms posted the right fields with `form-name`; success message shown only on HTTP 200, honest failure message on HTTP 405 (`05-honest-failure-message.png`). |
| 12 | Package buttons pre-select the stall | ✅ | Test log: Basic→Basic, Premium→Premium, Double→Double, Customised→Customised. |
| 13 | Payment box matches brochure; copy buttons work | ⚠️ | Copy tested: clipboard read back `9634126260@idbi` and `0080651100000709` (`13-payment-box.png`). Matches this brief; **not checked against the brochure**. |
| 14 | Floor plan matches brochure page 5 | ⚠️ | Redrawn as SVG from the floor plan on schoolexpo.svepindia.com, which says "as per the exhibitor brochure": 45 numbered stalls + 5 in reserve, the 16 premium stalls match this brief exactly (`14-floor-plan.png`). **Not checked against brochure page 5 itself** (not supplied). |
| 15 | About uses only profile/website facts, "27+ years" | ✅ | Facts from this brief and svepindia.com only. No "Since 2004", "22+" or "20+ years" in the code. |
| 16 | Gallery: real photos, exact PDF event names, local, no logos | ⚠️ | 8 svepindia.com photos, stored locally as WebP, lazy-loaded, lightbox (`16-gallery.png`, `16b-lightbox.png`). Only the BUSY photos carry a PDF event name (visible on the banner). Other captions describe what is visible. **experience.pdf photos missing.** No client logos. |
| 17 | Screenshots 360 / 390 / 1440 | ✅ | After the design fix: `17a-mobile-360-hero.png`, `17b-mobile-390-hero.png`, `17b-mobile-390-form.png`, `17c-desktop-1440-hero.png`, full pages `17d`, `17e`; side-by-side with the live hero: `compare-hero-1440.jpg`, `compare-hero-390.jpg`. No horizontal overflow at 360/390/768/1024/1440. |
| 18 | Lighthouse mobile | ✅ | After the design fix: 95 / 100 / 100 / 100 on the local server (`18-lighthouse-mobile.png`, full report HTML). Re-run on the live URL after deploy. |
| 19 | Event JSON-LD validates | ⚠️ | Parses as valid JSON with `@type` Event, dates, venue, organiser and a free offer. Not run through Google's Rich Results Test (not reachable from here). |
| 20 | No secret keys | ✅ | `grep -iE "api[_-]?key|secret|password"`: no matches. `js/config.js` holds only empty public-ID slots. |
