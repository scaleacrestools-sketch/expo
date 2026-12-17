# Verification checklist (final zip)

Tested on 17 Dec 2026 in a cloud container with Chromium (Playwright) and Lighthouse 12, against the files
**extracted from `smart-mega-school-expo-2027-netlify.zip`**, served by a local server. Not deployed to Netlify yet.

**Sources:** the exhibitor brochure (`Smart_Mega_School_Admission_Expo_2027_Brochure.pdf`, 7 pages, image-only) was
received and read page by page at 300 dpi. **COMPANY_PROFILE.pdf and experience.pdf were not received** (only the
brochure was in the upload), so rows that need them stay ❌.
✅ = checked and passed, with proof. ❌ = not verified (or failed), reason given.

| # | Check | ✅/❌ | Proof |
|---|---|---|---|
| 1 | Only three CTA labels | ✅ | Code scan of the built `index.html`: "Book a Stall" ×10, "Visitor Registration" ×6, "Become a Sponsor" ×2 (1 CTA button + the sponsor form heading). No "Register Free/Now", "Enquire", "Send Enquiry", "Exhibit With Us", "Get Started". Submit buttons use the exact 3 labels. |
| 2 | Prices "₹X + 18% GST = ₹Y", match brochure | ✅ | Brochure p4 table and p6 "Pay later" row read against the page: Basic ₹33,898 + 18% GST = ₹40,000, balance ₹35,000; Premium ₹38,136 → ₹45,000, balance ₹40,000; Double ₹67,796 → ₹80,000, balance ₹75,000; Customised price on request; token ₹5,000 for all. All match (`02-brochure-page4-prices.png`, `02-brochure-page6-balances.png`). |
| 3 | Token ₹5,000, 7-day hold, 15 January 2027, non-refundable | ✅ | Matches brochure p6 ("held for 7 days once the token amount is received", "complete by 15 Jan 2027", "All payments are non-refundable"). Shown in How to book, Payment Details, FAQ, Terms and Refund modals. |
| 4 | No Networking Lunch, nominations, panels, talent show, testimonials, invented schools/sponsors | ✅ | `grep -iE "networking lunch|nomination|panel discussion|talent show|testimonial"`: no matches. No school or sponsor names. |
| 5 | "1,000+" always a target | ✅ | 3 mentions (`index.html` trust strip, why exhibit, marketing), all say "Target". |
| 6 | Hero form fields + consent | ✅ | Same 3 fields as the live hero form (Parent's Full Name, Mobile Number, Admission Sought For), checked against the live page on 17 Dec. The live form has two consent boxes; this page has the single required box from the master prompt. |
| 7 | Booking form fields, price line, consent | ✅ | Fields exactly as listed in the master prompt, with the price line on each stall option and the consent box. The live site's booking form has more fields (Board, Classes offered, WhatsApp, GST, payment option/reference, uploads); on 17 Dec you chose to keep the prompt's list. |
| 8 | Sponsor form fields, consent, no prices | ✅ | Fields as listed in the master prompt (the live form also has "Preferred event city: Agra"; prompt list kept by your decision). No sponsor price anywhere; "Packages shared on request by our team." |
| 9 | Consent required, links open modals, error if unticked | ✅ | `09-consent-error.png`; test log: submit is `aria-disabled` until ticked, privacy modal opened, error text exact. |
| 10 | Validation tested | ✅ | `10a-validation-name-mobile.png`, `10b-validation-email-stall.png`. +91/91/0 prefixes accepted; 5xxxxxxxxx and short numbers rejected. |
| 11 | Real Netlify submission per form | ❌ | **Not deployed.** Against a mock server, all 3 forms posted the right fields with `form-name` (`visitor-registration`, `book-a-stall`, `become-a-sponsor`) and the honeypot; the success message shows only on HTTP 200, the honest failure message on an error (`05-honest-failure-message.png`). The HTML has `data-netlify="true"` on all 3 forms so Netlify can detect them at deploy. |
| 12 | Package buttons pre-select the stall | ✅ | Test log: Basic→Basic, Premium→Premium, Double→Double, Customised→Customised. |
| 13 | Payment box matches brochure; copy buttons work | ✅ | Brochure p7 at 300 dpi, digit by digit: UPI `9634126260@idbi`; A/C `0080651100000709` (16 digits); IFSC `IBKL0000080`; Smart Vision Event and Promotions, IDBI Bank, Sanjay Place, Agra. All identical on the page (`13-brochure-page7-bank.png`, `13-brochure-page7-upi.png`, `13-payment-box.png`). Copy buttons: clipboard read back `9634126260@idbi` and `0080651100000709`. |
| 14 | Floor plan matches brochure page 5 | ✅ | Compared stall by stall with brochure p5 (`14-brochure-page5-floor-plan.png` vs `14-floor-plan.png`): same 45 numbered stalls in the same positions, stage & meeting area, gaming zone, registration desk, two entry/exits. Red premium stalls on the brochure: 7, 17, 18, 21, 22, 25, 26, 29, 30, 33, 34, 35, 36, 43, 44, 45 (16), same as the page. Wording restored to the brochure: "50 stalls of 2 m × 2 m (5 stalls in reserve)". |
| 15 | About uses only profile/website facts, "27+ years" | ❌ | Page says "27+ years" only (no "Since 2004", "22+" or "20+"), and the facts come from your brief and svepindia.com. But **COMPANY_PROFILE.pdf was not received**, so they are not checked against it. |
| 16 | Gallery: real photos, exact PDF event names, local, no logos | ❌ | **experience.pdf was not received**, so the gallery could not be rebuilt from it. It still shows 8 svepindia.com photos (local WebP, lightbox works, no logos) (`16-gallery.png`). |
| 17 | Screenshots 360 / 390 / 1440 | ✅ | Built site: `final-1440-hero.png`, `final-1440-full.jpg`, `final-390-hero.png`, `final-390-form.png`, `final-390-full.jpg`, `17-mobile-360-hero.png`. No horizontal overflow at 360/390/768/1024/1440. Self-hosted fonts load (Manrope, Rajdhani 600/700). |
| 18 | Lighthouse mobile ≥ 90 | ✅ | Built site, local server: **93 / 100 / 100 / 100**; LCP 2.9 s, CLS 0 (`18-lighthouse-mobile.png`, report HTML). Re-run on the live URL after deploy. |
| 19 | Event JSON-LD validates | ❌ | Parses as valid JSON with `@type` Event, dates, venue, organiser and a free offer, but **not run through Google's Rich Results Test** (not reachable from here). Run it after deploy. |
| 20 | No secret keys | ✅ | `grep -iE "api[_-]?key|secret|password"`: no matches. `js/config.js` holds only empty public-ID slots. |

**Score: 16 ✅, 4 ❌.** Rows 15 and 16 need COMPANY_PROFILE.pdf and experience.pdf; rows 11 and 19 need the live Netlify site.

## Other checks on the built zip
- No hotlinked images or fonts: every image and font loads from the zip (browser request log). The only outside requests are the Google Maps embed on the Contact section (an iframe, not an image) and the GA4 / Meta scripts, which load only if you fill in `js/config.js`.
- No 404s, no JavaScript errors.
- Hero slider advances after 6 s; package buttons pre-select the stall; modals, lightbox and scroll-spy work.
- The Google Maps embed could not be tested here (the container blocks maps.google.com). Check it after deploy.

## Brochure changes made on 17 Dec 2026
- For schools: brochure p2 benefits (Direct parent interaction, On-the-spot registrations, Verified parent database, Premium brand visibility, Perfect timing) and the 5 "Who should exhibit" groups with their lines (added School product & service companies; removed "Other education institutions").
- Stalls (p4): customised stall line, "1 table and 4 chairs (2 for your staff, 2 for parents)", "Backdrop branding (back wall print)", the "Important" note (interior fabricated by the exhibitor; only fascia branding provided) and "Additional fabrication and power charges apply separately" (p6).
- Floor plan (p5): "5 stalls in reserve" wording restored; note says "as per the brochure".
- Programme (p5): Day 2 "After 7:00 PM Pack-up" added. All other times already matched.
- Kids Carnival (p3): passport card at entry, and "lucky draw open to parents with a school-going child who collect stamps from at least 5 school stalls".
- Marketing (p3): the 6 channels and the "Also" line replace the placeholder.

## Phone number: switched on your instruction
On 17 Dec 2026 you confirmed **+91 70171 69215**. It now replaces +91 96502 47210 everywhere: top bar, contact,
call and WhatsApp links, payment-screenshot line, privacy policy, form failure message and JSON-LD. Note: the brochure
itself prints +91 96502 47210 on all 7 pages; the page now differs from the printed brochure on purpose. The contact
name is still "Mohit Sharma"; change it if this number belongs to someone else.
