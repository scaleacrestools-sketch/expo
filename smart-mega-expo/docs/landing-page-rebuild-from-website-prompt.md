# REBUILD PROMPT — make the landing page from the real website code (exact same design)

Paste the text below into the chat that is building the landing page.

---

The hand-written HTML landing page (`school-expo-landing/`) does not look like the website. The forms and the price cards especially look worse. **Stop editing that version.** Do not re-create the design by eye. **Reuse the real website's source code**, so the forms, the price cards and every section look EXACTLY like the website.

## Where the website code is
- Repository: `scaleacrestools-sketch/expo`, branch **`claude/practical-cannon-awhzwl`**, folder **`smart-mega-expo/`**.
- It is a Next.js 15 + Tailwind v4 app. This branch already has every brochure change:
  - prices shown as base + 18% GST with the total;
  - "School Exhibitor Booking Form";
  - "Visitor Registration";
  - the new floor plan.
- Fetch it with `git fetch origin claude/practical-cannon-awhzwl` and work from a copy of that folder.
  - Commit on your own branch.
  - Do **not** push to `claude/practical-cannon-awhzwl`.
  - Do **not** change how the existing pages look.

## What to build
Add ONE new single-page route, `src/app/landing/page.tsx`, inside that app. Build it from the **existing components**, without restyling them. Then export it as a static site for Netlify.

Use these components in this order. Each one is already designed:

1. `Header`, reduced to a landing header:
   - logo;
   - anchor links About Expo · Stalls · Floor Plan · Programme · About Smart Vision · Contact;
   - buttons "Book a Stall" and "Visitor Registration".
   - No links to other pages, and no dropdowns.
2. `NationalHero` from `src/components/sections.tsx`: photo slider plus the Visitor Registration form card, exactly as on the home page.
3. `StatsBand`: 50 stalls · 2 days · PG–12 · Free entry.
4. `UpcomingExhibition`: event details and the countdown.
5. `WhyParents`.
6. `ForSchools`, plus the **"Who Should Exhibit?"** section from `src/components/Landings.tsx`.
7. `StallPricing`, `StallPackages` and `StallInclusions`. **These are the price designs I like. Use them as they are.**
8. `FloorPlan` from `src/components/FloorPlan.tsx`.
9. The **4-step booking section** from `ExhibitorLanding` in `Landings.tsx`, plus a new **Payment Details** box styled with the same card classes:
   - UPI 9634126260@idbi;
   - IDBI Bank, Sanjay Place, Agra, A/C 0080651100000709, IFSC IBKL0000080;
   - a copy button for the UPI ID and the account number;
   - the notes: bank transfer/UPI only, GST invoice, non-refundable.
10. `ExhibitorLeadSection` from `Landings.tsx`: the **School Exhibitor Booking Form**. **This is the form design I like. Use it as it is.**
11. `Programme`.
12. `KidsCarnival` and `Passport`. Remove any "more" links that go to other pages.
13. `FootfallPlan`.
14. `Sponsors` plus the `SponsorForm` (Become a Sponsor).
15. **About Smart Vision**: a new section built with the same classes as `AboutBrand`. Use the facts from my master prompt:
    - 27+ years;
    - 20 states;
    - 130+ vendors;
    - the services list;
    - the Agra head office;
    - no testimonials.
16. **Our Successful Events**: use the existing `Gallery` component's style, with photos cropped from `experience.pdf` and the event names exactly as printed. No logos.
17. `FaqSection`: brochure FAQs only.
18. `HomeVenue`: venue and map.
19. `Footer`, reduced to:
    - contact details;
    - Privacy Policy · Terms & Conditions · Cancellation & Refund, opening in modals or as anchors on the same page;
    - copyright.

Anything that links to another page of the website must become an anchor link on this landing page (`#visitor-registration`, `#book-a-stall`, `#become-a-sponsor`, etc.). Do not leave any link pointing to a page the landing page does not include.

## Changes allowed inside the components (landing page only)
- **Button labels:** use only "Visitor Registration", "Book a Stall" and "Become a Sponsor". Submit buttons: "Submit Visitor Registration", "Submit Booking Form", "Submit Sponsor Enquiry".
  - Where a component shows another label (e.g. "Register as a Visitor", "Book Your School Stall"), pass the new label through a prop, or create a landing variant.
  - Do not change the label on the main website pages.
- **Consent:** add one **required** checkbox to all 3 forms, using the existing `Consent` component from `FormKit.tsx`:
  - text: "I have read the **Privacy Policy** and **Terms & Conditions** and I agree to them";
  - both are links that open the policy text;
  - keep the existing optional "share my details with participating schools" box on the visitor form.
- **Form submission:** the static export has no `/api` routes. Make the landing forms post to **Netlify Forms**:
  - `data-netlify="true"`, a hidden `form-name`, and the honeypot;
  - POST as `application/x-www-form-urlencoded` to `/`;
  - show the success message only when the response is OK, and the honest error message otherwise.
  - Make sure each form exists in the exported HTML so Netlify detects it at deploy.

## Phone number
Use the contact number I confirmed to you last. Show it the same way everywhere: header bar, contact section, footer, error messages and WhatsApp link.

## Output I want
1. Build with a static export, like `smart-mega-expo/scripts/build-static-preview.sh` does, but containing **only the landing page**:
   - `index.html` at the zip root;
   - all CSS, JS, fonts and images inside the zip.
2. Give me **ONE zip** for Netlify drag-and-drop, and tell me its name and size.
3. Send screenshots at 1440 px and 390 px:
   - the hero;
   - the price cards;
   - the School Exhibitor Booking Form;
   - the Sponsor form;
   - the full page.
4. Send **side-by-side screenshots** of the landing page's price cards and booking form next to the same sections on the website, so I can see they are identical.
5. Fill in the 20-point checklist from the master prompt again, with proof.

If any component cannot be reused as it is, tell me which one and why **before** you restyle anything.
