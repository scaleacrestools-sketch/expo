# Verification checklist (final zip)

Tested on 17 Dec 2026 in a cloud container with Chromium (Playwright) and Lighthouse 12, against the files
**extracted from `smart-mega-school-expo-2027-netlify.zip`** (not the source folder), served by a local server.
The site has **not** been deployed to Netlify. The three PDFs (brochure, company profile, experience) were **not**
attached, so nothing could be checked against them: every row that needs the brochure is ❌ for that reason.
✅ = checked and passed, with proof. ❌ = not verified (or failed), reason given.

| # | Check | ✅/❌ | Proof |
|---|---|---|---|
| 1 | Only three CTA labels | ✅ | Code scan of the built `index.html`: "Book a Stall" ×10, "Visitor Registration" ×6, "Become a Sponsor" ×2 (1 CTA button + the sponsor form heading). No "Register Free/Now", "Enquire", "Send Enquiry", "Exhibit With Us", "Get Started". Submit buttons use the exact 3 labels. |
| 2 | Prices "₹X + 18% GST = ₹Y", match brochure | ❌ | Format is right and matches the master prompt's table (stall cards + booking options). **Not checked against the brochure** (not supplied). |
| 3 | Token ₹5,000, 7-day hold, 15 January 2027, non-refundable | ✅ | How to book, Payment Details, FAQ, Terms modal, Refund modal. |
| 4 | No Networking Lunch, nominations, panels, talent show, testimonials, invented schools/sponsors | ✅ | `grep -iE "networking lunch|nomination|panel discussion|talent show|testimonial"`: no matches. No school or sponsor names. |
| 5 | "1,000+" always a target | ✅ | 3 mentions (`index.html` trust strip, why exhibit, marketing), all say "Target". |
| 6 | Hero form fields + consent | ✅ | Same 3 fields as the live hero form (Parent's Full Name, Mobile Number, Admission Sought For), checked against the live page on 17 Dec. The live form has two consent boxes; this page has the single required box from the master prompt. |
| 7 | Booking form fields, price line, consent | ✅ | Fields exactly as listed in the master prompt, with the price line on each stall option and the consent box. The live site's booking form has more fields (Board, Classes offered, WhatsApp, GST, payment option/reference, uploads); on 17 Dec you chose to keep the prompt's list. |
| 8 | Sponsor form fields, consent, no prices | ✅ | Fields as listed in the master prompt (the live form also has "Preferred event city: Agra"; prompt list kept by your decision). No sponsor price anywhere; "Packages shared on request by our team." |
| 9 | Consent required, links open modals, error if unticked | ✅ | `09-consent-error.png`; test log: submit is `aria-disabled` until ticked, privacy modal opened, error text exact. |
| 10 | Validation tested | ✅ | `10a-validation-name-mobile.png`, `10b-validation-email-stall.png`. +91/91/0 prefixes accepted; 5xxxxxxxxx and short numbers rejected. |
| 11 | Real Netlify submission per form | ❌ | **Not deployed.** Against a mock server, all 3 forms posted the right fields with `form-name` (`visitor-registration`, `book-a-stall`, `become-a-sponsor`) and the honeypot; the success message shows only on HTTP 200, the honest failure message on an error (`05-honest-failure-message.png`). The HTML has `data-netlify="true"` on all 3 forms so Netlify can detect them at deploy. |
| 12 | Package buttons pre-select the stall | ✅ | Test log: Basic→Basic, Premium→Premium, Double→Double, Customised→Customised. |
| 13 | Payment box matches brochure; copy buttons work | ❌ | Copy buttons ✅: clipboard read back `9634126260@idbi` and `0080651100000709` (`13-payment-box.png`). Details match the master prompt, but **not checked against the brochure** (not supplied). |
| 14 | Floor plan matches brochure page 5 | ❌ | SVG plan with Basic = yellow, Premium = red and the 16 premium numbers from the brief (`14-floor-plan.png`). The **layout was redrawn from the plan on schoolexpo.svepindia.com**, which you said is an older version, so it **must be checked against brochure page 5**. Removed the live-site-only claims ("5 held in reserve", "as per the exhibitor brochure"). |
| 15 | About uses only profile/website facts, "27+ years" | ✅ | Facts from this brief and svepindia.com only. No "Since 2004", "22+" or "20+ years" in the code. |
| 16 | Gallery: real photos, exact PDF event names, local, no logos | ❌ | 8 svepindia.com photos stored locally as WebP, lightbox works (`16-gallery.png`, `16b-lightbox.png`), no client logos. But **experience.pdf was not supplied**, so its photos and exact event names are missing. |
| 17 | Screenshots 360 / 390 / 1440 | ✅ | Built site: `final-1440-hero.png`, `final-1440-full.jpg`, `final-390-hero.png`, `final-390-form.png`, `final-390-full.jpg`, `17-mobile-360-hero.png`. No horizontal overflow at 360/390/768/1024/1440. Self-hosted fonts load (Manrope, Rajdhani 600/700). |
| 18 | Lighthouse mobile ≥ 90 | ✅ | Built site, local server: **94 / 100 / 100 / 100** (Performance / Accessibility / Best Practices / SEO); LCP 2.9 s, CLS 0, TBT 0 ms (`18-lighthouse-mobile.png`, `18-lighthouse-mobile-report.html`). Re-run on the live URL after deploy. |
| 19 | Event JSON-LD validates | ❌ | Parses as valid JSON with `@type` Event, dates, venue, organiser and a free offer, but **not run through Google's Rich Results Test** (not reachable from here). Run it after deploy. |
| 20 | No secret keys | ✅ | `grep -iE "api[_-]?key|secret|password"`: no matches. `js/config.js` holds only empty public-ID slots. |

**Score: 14 ✅, 6 ❌.** Four ❌ (2, 13, 14, 16) need the brochure / experience.pdf; two (11, 19) need the live deploy.

## Other checks on the built zip
- No hotlinked images or fonts: every image and font loads from the zip (browser request log). The only outside requests are the Google Maps embed on the Contact section (an iframe, not an image) and the GA4 / Meta scripts, which load only if you fill in `js/config.js`.
- No 404s, no JavaScript errors.
- Hero slider advances after 6 s; package buttons pre-select the stall; modals, lightbox and scroll-spy work.
- The Google Maps embed could not be tested here (the container blocks maps.google.com). Check it after deploy.

