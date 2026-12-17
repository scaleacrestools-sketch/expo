# DESIGN FIX PROMPT — make the landing page look like the schoolexpo.svepindia.com home page

Paste the text below into the same chat that is building the landing page. Attach the screenshot `live-home-hero.png` with it.

---

The design you built does not match what I want. Right now the hero is a flat purple gradient, with Smart Vision branding in the header and round pill buttons. That is wrong.

**The landing page must look like the HOME PAGE of https://schoolexpo.svepindia.com/.** Use the same visual style, layout and feel. Open that page (and the attached screenshot) and copy its design system section by section. Keep all content, button labels, forms and rules from my master prompt; change only the design.

## 1. Top info bar (above the header)
- A thin strip, about 34 px tall, with a gradient from plum #8f1d6d to indigo #36315f and white text.
- Left side: a calendar icon, "**30–31 January 2027** | Holiday Inn, MG Road, Agra".
- Right side: "Free entry for families", then a phone icon and **+91 96502 47210** as a click-to-call link.
- On mobile, show only the date and the phone.

## 2. Header (white, sticky)
- **White background** with a light bottom border. Not purple.
- Left: the **School Admission Expo logo**. Download it from `https://schoolexpo.svepindia.com/images/logo-header.webp`.
  - Do not use the Smart Vision logo in the header.
  - The Smart Vision logo goes only in the About Smart Vision section and the footer.
- Middle: nav links in **UPPERCASE**, 13–14 px, letter-spacing 0.08em, indigo #36315f, with an orange underline on hover and on the active link.
  - Links: About Expo · Stalls · Floor Plan · Programme · About Smart Vision · Contact.
- Right: one **orange (#f07a3f) "Visitor Registration" button** with a small radius (6 px), not a pill. "Book a Stall" can be a second, outlined indigo button.
- Mobile: hamburger menu.

## 3. Hero (the most important part)
- **Full-width photo background slider** with 3 slides that cross-fade every 6 seconds and small line indicators at the bottom. Use these images from the live site:
  - `https://schoolexpo.svepindia.com/images/hero-hall.webp`
  - `https://schoolexpo.svepindia.com/images/hero-consult.webp`
  - `https://schoolexpo.svepindia.com/images/hero-carnival.webp`
- Put a **dark gradient overlay** on the photo, stronger on the left (about 75% dark indigo), so the white text is readable.
- Bottom-right of the hero, small white text: "Concept visuals created for this exhibition, not photographs of a past event."
- **Left column, top to bottom:**
  1. A dark translucent pill badge with a small icon and "SMART MEGA SCHOOL ADMISSION EXPO & KIDS CARNIVAL 2027" (uppercase, letter-spaced).
  2. Headline in Rajdhani Bold, about 64 px on desktop:
     - "**Find the Right School.**" in white;
     - "**Shape a Brighter Future.**" in peach/orange #ffb27a on the next line.
  3. Sub-text in white, 18 px: "Meet leading educational institutions, explore admission opportunities and enjoy a fun-filled Kids Carnival — all under one roof."
  4. Bold line: "30–31 January 2027 | Holiday Inn, MG Road, Agra".
  5. A **white chip** with a gold left border, containing: "**Free Entry** for families" (with "Free Entry" in plum), then "10:00 AM – 6:00 PM · Play Group to Class 12" in orange.
  6. Two buttons, 6 px radius, Rajdhani font:
     - **"Visitor Registration"**, filled orange;
     - **"Book a Stall"**, transparent with a white border.
- **Right column:** the Visitor Registration form card.
  - White, 8 px radius, soft shadow, about 380 px wide.
  - Title "**Visitor Registration Form**" in indigo Rajdhani, about 30 px.
  - Small grey sub-line under the title.
  - Labels in indigo; the red * for required fields.
  - Inputs 44 px tall, with a light border and 6 px radius.
  - Then my required consent checkbox.
  - A full-width **orange** submit button "Submit Visitor Registration".
  - Under the button, small text: "Free Entry | 30–31 January 2027".
- Remove the countdown from the hero. Move it to the "About Expo" section below, as white bordered boxes (like the home page).

## 4. Stats band overlapping the hero
- A rounded card (8 px radius) that **overlaps the bottom edge of the hero** by about half its height.
- Gradient from orange #f07a3f through #d9622f to plum #8f1d6d, with white text and thin white dividers between the 4 stats:
  - **50** EXHIBITION STALLS
  - **2** DAYS IN AGRA
  - **PG–12** CLASSES COVERED
  - **Free** FAMILY ENTRY
- Under it, small grey text: "Figures as stated in the official event brochure. 50 is the number of stalls, not confirmed schools."
- Then a small row of chips: Day Schools · Boarding Schools · Play Schools & Preschools · Student Hostels.

## 5. Section style (use it for every section after the hero)
- **Eyebrow:** a short orange line followed by small uppercase orange text with letter-spacing, e.g. "— UPCOMING EXHIBITION · AGRA EDITION".
- **Heading:** Rajdhani Bold, UPPERCASE, about 44 px. The first line is indigo #36315f and the second line is plum #8f1d6d. Example: "SCHOOL ADMISSION EXPO / AGRA 2027".
- **Body text:** Manrope 16–17 px, grey #5b5866.
- **Backgrounds:**
  - Alternate white, the soft tint #fbf6f9, and the faint white hexagon pattern that the home page uses.
  - Some sections are **split colour blocks**: indigo on the left and orange on the right, as in "FOUR KINDS OF SCHOOLS. ONE EXHIBITION FLOOR."
- **Cards:** white, with a 1 px border #e9dce5, 8 px radius, a soft shadow, and an icon in a small tinted circle.
- **Buttons everywhere:** 6 px radius (no pills), Rajdhani 600.
  - Primary: orange filled.
  - Secondary: white with a 1.5 px indigo border.
- Use photos from the live site where a section needs an image:
  - `family-aisle.webp`, `exhibitor-stall.webp`, `counselling.webp`, `day-school.webp`, `preschool.webp`, `carnival-games.webp`, `creative-activities.webp`, `family-entertainment.webp`, `agra-hero.webp`;
  - all of them are under `https://schoolexpo.svepindia.com/images/`.
  - Download them into the project. Do not hotlink.
  - Do **not** use `networking-lunch.webp`, `talent-show.webp` or `sponsorship-edtech.webp`, because those items are not in the brochure.

## 6. Fonts and colours (same as the home page)
- **Headings:** Rajdhani 600/700. **Body:** Manrope 400–700 (Google Fonts).
- **Colours:**
  - indigo #36315f, plum #8f1d6d;
  - orange #f07a3f, deep orange #d9622f;
  - peach #ffb27a, gold #c6a14b;
  - ink #333333, grey #5b5866;
  - border #e9dce5, tints #fbf6f9 and #f7f7f7.

## 7. Do NOT change these (from my master prompt)
- **Button labels:** only "Visitor Registration", "Book a Stall" and "Become a Sponsor", plus the three submit labels. Do not copy "Register as a Visitor" or "Book Your School Stall" from the home page.
- **Consent checkbox:** one required checkbox, "I have read the Privacy Policy and Terms & Conditions and I agree to them".
- **Content:** all prices, payment details, About Smart Vision (27+ years), the gallery, the policies and the rules stay as in the master prompt.

## 8. Show me before you continue
After the change, send:
- screenshots at **1440 px** (hero plus stats band, then one full-page screenshot);
- screenshots at **390 px** (mobile hero and form);
- a side-by-side comparison of your hero with the live home page hero.

Tell me every place where your design still differs from the home page.
