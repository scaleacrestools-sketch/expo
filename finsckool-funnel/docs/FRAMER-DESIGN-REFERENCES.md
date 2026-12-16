# Framer Design References: Education / Course / Academy Templates

Purpose: visual and UX reference for the Finsckool funnel redesign (gold #EFB701/#FBBD0D, ink #0A0A0A, cream #FBFAF6; Outfit + Noto Serif italic accents).
Research date: 16 Dec 2026.

> **Reference only.** The template preview images saved under `screenshots/research/framer-*-preview-*.jpg` were downloaded from the Framer Marketplace detail pages as reference screenshots. They are **not** to be reused, traced or shipped. We are not buying or remixing any template. Patterns below are abstracted; the copy, imagery and layouts of these templates must not be cloned.

## Sources reviewed
- Category listing: https://www.framer.com/marketplace/templates/categories/education/ (`screenshots/research/framer-edu-listing.jpg`)
- Paid listing: https://www.framer.com/marketplace/templates/categories/education/explore/paid/ (`framer-paid-listing.jpg`)
- Tag "course": https://www.framer.com/marketplace/templates/tags/course/ (`framer-course-listing.jpg`)
- 17 detail pages scraped (title, price, creator, description, tags, gallery images). The 12 shortlisted below include the three requested (Educare, Educate, EduOn).

## Limitations
- **Live previews were not reachable.** `*.framer.website` / `*.framer.app` are outside the network allowlist, so the "Show Preview" sites were never opened. All observations come from **marketplace gallery images (960px renditions) and the creator's description**. Font sizes, spacing values and motion are therefore **[Inferred]** from static images or **[Described]** by the creator, never measured.
- The gallery images are served via `www.framer.com/creators-assets/_next/image` (a proxy for `*.blob.vercel-storage.com`), **not** `framerusercontent.com` as expected. They were downloaded through the allowed framer.com proxy URL.
- Video assets (`image.mux.com`) were blocked, so marketplace preview videos were not seen.
- Prices and descriptions are as listed on 16 Dec 2026.

Legend: **[Seen]** visible in the gallery images · **[Described]** stated in the creator's description · **[Inferred]** our reading.

---

## The 12 shortlisted templates

### 1. Kiln Academy: dark, premium single-course sales page *(most relevant structure)*
- URL: https://www.framer.com/marketplace/templates/kiln-academy/ · $59 · tags: Education, Dark, Landing Page, Online Courses
- Files: `framer-kiln-academy-preview-1..4.jpg`, `framer-kiln-academy-detail-fold.jpg`
- **Hero [Seen]:** centred, a large light-weight sans headline with one word in an accent colour plus underline ("…actually *shipped* it."), a short sub-paragraph, a split CTA (primary filled ember pill with price + secondary "Watch the intro" ghost), a rating row with avatars, and a photo band below with a floating stat chip ("92%").
- **Sections [Described]:** announcement bar with cohort start date, **seats left and an enrollment countdown**; a "What's inside" bento grid (live sessions, weekly schedule chart, critique, community, lifetime updates); a **week-by-week curriculum timeline**; mentor cards (photo, company, experience, *the weeks they teach*); outcomes with featured + supporting testimonials; a **14-day refund guarantee block**; a pricing card with everything included, an **instalment option** and a **live seat counter**; FAQ; a final CTA with countdown. Pages include Checkout, Thank you and Refund policy.
- **Type / colour [Described/Seen]:** Geist + Geist Mono; warm black + ember orange. Thin-weight display headings, mono micro-labels.
- **Cards [Seen]:** dark charcoal cards with 1px hairline borders, ~16–20px radius [Inferred], small orange eyebrow labels, a bento layout.
- **Why it matters:** its section logic ("every section answers a question a buyer has before they pay") maps 1:1 onto our landing page. The instalment option inside the price card maps onto our EMI.

### 2. Lyceum Academy: editorial serif, cohort academy *(closest typographic tone)*
- URL: https://www.framer.com/marketplace/templates/lyceum-academy/ · $59 · Education, Online Courses
- Files: `framer-lyceum-academy-preview-1..4.jpg`
- **Hero [Seen]:** left-aligned **serif** display headline on warm off-white ("Build the skills. Become who's next."), with a small primary button (deep green) + a text button, and a large photo below. Presented on a deep green backdrop in the gallery.
- **Sections [Seen]:** "What you'll learn, module by module" as a **numbered serif list** with an "At a glance" sidebar card (dates, format, price, Apply button); "Next start dates" as a **table-like list** (date · course · format · price · link); "Choose how you want to learn" **3-plan comparison** (Single course / Full track / Team).
- **Features [Described]:** enrolment states per course (**Apply / Buy now / Waitlist / Closed**); Apply, Contact, Info-session and Newsletter forms; category filter tabs; a syllabus PDF; plan comparison; a design-system page.
- **Grid/spacing [Inferred]:** 12-col with generous margins and hairline dividers between rows; lots of whitespace; low-chroma palette.
- **Why it matters:** serif + cream + one strong accent is the direct analogue of Noto Serif italic + cream + gold. The "Apply / Waitlist / Closed" state model suits cohort enrolment.

### 3. Shiproom: cohort course with product-screen storytelling
- URL: https://www.framer.com/marketplace/templates/shiproom/ · $19 · Education, Online Courses
- Files: `framer-shiproom-preview-1..4.jpg`
- **Hero [Seen]:** cobalt full-bleed panel inside a rounded frame, a big white headline, 2 buttons, then a **4-cell fact row** (Starts · Format · Time · Group size) above a dashboard screenshot.
- **Sections [Described]:** hero with cohort facts → project showcase (interactive Sketch / Prototype / Release switch) → who it's for → **weekly curriculum, each week with date, deliverable and "review question"** → feedback format → instructor → **offer section with price, dates, time commitment, group size, access, tools and refunds in one place** → FAQ → closing CTA.
- **Type [Described]:** IBM Plex Sans; cobalt + warm cream + navy/mint.
- **Offer card [Seen]:** split card, with a dark navy left panel carrying a large price ("$390") + checklist + CTA, and a cream right panel holding a key/value list (Dates, Time, Group size, Access, Tools, Refunds).
- **Why it matters:** the **offer card with a key/value logistics table** is the best fee-block reference for "₹55,000 + GST, EMI, what's included, refund".

### 4. Cohort: light, friendly cohort school (free)
- URL: https://www.framer.com/marketplace/templates/cohort/ · Free · Education, Light, Online Courses
- Files: `framer-cohort-preview-1..4.jpg`
- **Hero [Seen/Described]:** centred headline "Learn the skills that change careers." with a **tilted yellow "Live, with a cohort." sticker**, a pill row "Applications close January 5", 2 buttons (Browse courses / Apply now), an avatar row, and a fanned trio of photos plus a floating course chip.
- **Sections [Described]:** alumni logo row → "how it works" cards that **stack as you scroll** → upcoming courses (start date, length, price, **seats left**) → full-width outcomes band → instructors → featured student story with quote cards → **pricing laid out as simple rows** → FAQ → bright yellow CTA with email signup → a giant footer wordmark.
- **Why it matters:** the sticker/marker accent and the "applications close" pill show urgency without dark patterns. Yellow on cream is close to our gold on cream.

### 5. LECURVE: editorial, high-contrast course academy
- URL: https://www.framer.com/marketplace/templates/lecurve/ · $79 · Education, Online Courses
- Files: `framer-lecurve-preview-1..4.jpg`
- **Hero [Seen]:** an oversized black stacked headline ("Learn. Practice. Evolve.") with tight leading, a lime accent dot, and a video card on the right, on a white/off-white ground with a thin nav and a lime pill CTA.
- **Features [Described]:** CMS course pages build themselves (curriculum, instructor, reviews, pricing); a **lesson player with free previews and student progress**; course library filters; "signature learning-curve animations and scroll reveals"; Pricing and Checkout pages.
- **Why it matters:** the **lesson player with progress** is a direct reference for the post-enrolment dashboard. The oversized stacked headline is a useful hero variant (with our Outfit + one serif-italic word).

### 6. Closers: coach-led cohort sales page (decision-sequence copy)
- URL: https://www.framer.com/marketplace/templates/closers/ · $9 · Education, Online Courses
- Files: `framer-closers-preview-1..3.jpg`
- **Structure [Described]:** "Credentials. Proof. Offer. Deadline. Every section follows how buyers decide on a cohort." A curriculum in 4 formats (accordion / timeline / roadmap / agenda); **one offer date drives the countdown, pop-up, stickers and price switch**; video testimonials, a testimonial wall, result cards, a logo ticker; a Waitlist page.
- **Coach card [Seen]:** "Meet your coach" handwritten-style label, portrait, name + LinkedIn icon, bio, and a **row of 5 stat tiles** (3M+, 60+, 1,200+, $14M, 4.9/5).
- **Why it matters:** the mentor/coach credential card + stat row suits Finsckool mentor profiles. We would use only verifiable stats (years in finance, firms).

### 7. Skillfunnel: dark VSL / webinar funnel
- URL: https://www.framer.com/marketplace/templates/skillfunnel/ · $49 · Education, Coaching, Landing Page
- Files: `framer-skillfunnel-preview-1..4.jpg`
- **Hero [Seen]:** near-black with a warm amber glow; a centred headline with the accent phrase in orange; a primary + secondary button; a large cinematic video thumbnail.
- **Sections [Seen]:** "What you'll learn", "Who this course is for", "Life before vs after funnels" comparison, "Meet your instructor", "What our students are saying", "Join the free training".
- **Why it matters:** a **before/after** framing and a warm glow on dark show how gold can glow on ink for a dark hero variant. Avoid its hard-sell VSL tone.

### 8. AISchool: bold dark-blue, 12-page school system
- URL: https://www.framer.com/marketplace/templates/aischool/ · $97 · Education
- Files: `framer-aischool-preview-1..3.jpg`
- **Look [Seen]:** deep navy-to-electric-blue gradient, very large uppercase condensed display type ("FINANCIAL LITERACY", "ADMISSIONS"), and a mono caption style ("\ 12 PAGES · 10 CMS · 3 BREAKPOINTS").
- **Features [Described]:** program detail pages with syllabus, teacher and an **enrollment block**; key dates; plans; "scroll-lit manifesto, count-up stats, hover previews, full-screen menu, video lightbox"; **switchable section layouts** (curriculum: index list / card grid / split sticky; method: sticky stack / horizontal steps).
- **Why it matters:** the alternative layouts give a section-variety vocabulary (index list, split sticky, sticky stack). It includes a dedicated Admissions page. Its "Financial literacy" demo shows finance content in an edu frame.

### 9. Educare: university/school portal (requested)
- URL: https://www.framer.com/marketplace/templates/educare/ · $49 · creator Framebite · Education, Animated, Colorful, Modern, Professional
- Files: `framer-educare-preview-1..2.jpg`
- **Look [Seen]:** a classic university homepage. Red logo block, a dense top nav with utility bar, a full-bleed photo hero with a left-aligned white headline ("A Global Campus for Global Students"), an announcement ticker, and "Trending on campus", "Upcoming events", "Faculty that truly cares" and "Campus life" grids.
- **Pages [Described]:** Home, About, Services, Pricing, Gallery, Blog/CMS, Contact. "Best-selling education template."
- **Assessment:** an institutional, news-portal density. **Not a fit** for a single-programme funnel; useful only as a counter-example (too many entry points). The announcement ticker under the hero is the one transferable idea.

### 10. Educate: dark course landing page (requested, free)
- URL: https://www.framer.com/marketplace/templates/educate/ · Free · creator Wize · Education, Business, Membership, Online Courses, Tutoring
- Files: `framer-educate-preview-1..4.jpg`
- **Look [Seen]:** a black page with a red/crimson silk-like 3D background; a top promo strip; a centred headline + a course-cover mock; a pricing comparison (2 tiers with feature checklists); and a **"Got Questions? Book a Call."** block with a 2×2 card grid of call types (pricing review, demo, account overview, discovery call).
- **Description [Described]:** a "comprehensive conversion funnel… from landing pages to seamless checkout".
- **Why it matters:** the **"Book a call" chooser** is a reference for scheduling the mentor profile-review call. The red silk background is off-brand.

### 11. EduOn: light, colourful learning platform (requested)
- URL: https://www.framer.com/marketplace/templates/eduon/ · $29 · Education, Animated, Coaching, Grid, Online Courses
- Files: `framer-eduon-preview-1..3.jpg`
- **Look [Seen]:** a white canvas with pastel colour-block cards (green, yellow, sky), a centred hero "Learn. Grow. Succeed with Eduon" with an inline icon in the headline, a mosaic of photo + colour tiles, stat counters ("85% Practical Learning Approach", "120+ Expert-Led Courses") with checkerboard progress bars, and course cards with tag chips.
- **Assessment:** playful and K-12 / marketplace leaning. **Too casual** for a ₹55k finance placement track. The transferable idea is stat-with-progress-bar visuals for the dashboard.

### 12. FUTURON: AI course landing page (free)
- URL: https://www.framer.com/marketplace/templates/futuron/ · Free · Education, Landing Page, Online Courses
- Files: `framer-futuron-preview-1..2.jpg`
- **Hero [Seen]:** a lavender/indigo split hero. The headline "Master AI in 6 Weeks. Make Your Next Move Count." has the duration highlighted in colour. The buttons are "Enroll Now — $499" (**price inside the button**) and "Explore the Curriculum". Small check badges (beginner friendly, practical projects…) and an avatar row sit below, with a portrait photo carrying floating UI chips on the right and a tool-logo strip underneath.
- **Why it matters:** **price-in-button**, duration-in-headline and check-badge microcopy are clean, compact hero devices.

*(Also scraped but not shortlisted: Learnora, Enrolla, Talkee, Handsel, Courseline. Their descriptions and images are not kept in the repo.)*

---

## Selected patterns: synthesis for a gold / ink / cream finance brand

### Typography scale (proposed; inferred from references)
- **Display (hero H1):** Outfit 500–600, **clamp(44px, 7vw, 96px)**, line-height 1.0–1.05, tracking −2% to −3%. Put **one phrase in Noto Serif italic** (e.g. "*honest* verdict"), not a whole line. This adapts Kiln's accent-word device and Lyceum's serif tone.
- **Section H2:** Outfit 500, 40–48px desktop / 30–34px mobile, line-height 1.1, max ~18 words. A two-line structure where line 2 or a key phrase is set in serif italic, ink on cream. (Masai FDE uses an accent colour for line 2; we would use the serif italic + gold underline instead.)
- **H3 / card titles:** Outfit 500, 20–24px.
- **Eyebrow labels:** Outfit 600, 12–13px, uppercase, +12% tracking, gold-dark (#B98900-ish for AA contrast on cream [Inferred need]), optionally flanked by hairlines (seen on Masai FDE and Kiln).
- **Body:** Outfit 400, 16–18px, line-height 1.6, max width ~64ch. Muted ink at ~70% opacity for secondary text.
- **Numerals:** tabular figures for fees and stats. Large price at 56–72px (Masai FDE fee card, Shiproom offer).

### Spacing rhythm
- 8px base unit. Section padding **120–160px desktop / 72–96px mobile** (Lyceum, Kiln). The gap between eyebrow → H2 → sub is 12 / 16px, and 48–64px before content.
- Container 1200–1280px with a 12-column grid and 24px gutters. Card internal padding 24–32px.
- Alternate section **backgrounds** for rhythm: cream (#FBFAF6) → white → ink (#0A0A0A) band (for proof and fees) → cream. Do not run more than 2 same-colour sections in a row.

### Card treatments
- **Light cards:** white on cream, 1px border rgba(10,10,10,.08), radius 16–20px, no heavy shadow (soft 0 1px 2px at most). Seen across Lyceum, Cohort and Shiproom.
- **Dark cards (on ink bands):** #141414 fill, 1px rgba(255,255,255,.08) hairline, gold eyebrow (Kiln).
- **Offer / fee card:** split layout, with an ink left panel (price, GST line, one-time vs EMI toggle, CTA) and a cream right panel holding a key/value list (Duration · Format · Next cohort · Mentor calls · Refund policy). Derived from Shiproom and the Masai FDE fee card.
- **Mentor card:** portrait, name, current/past firm, years in finance, a 3-stat mini row, and "sessions they lead" (from the Closers coach card and Kiln mentor cards). Stats must be verifiable.
- **Step cards:** numbered circles connected by a hairline, each with a status chip (Masai FDE stepper; TWSS vertical timeline on mobile).
- **Sticker accent:** a small tilted gold pill ("Free to apply") used once, near the hero (Cohort's sticker device).

### Section variety (vocabulary)
Hero (centred or split) · fact strip · persona cards (for / not for) · horizontal stepper · week-by-week or module timeline (Shiproom, Kiln) · bento "what's inside" grid (Kiln) · project/deliverable cards with mini mocks (Masai FDE) · mentor carousel · before → now proof cards · ✓/✕ comparison table · split offer card · plan rows (Cohort, Lyceum) · tabbed FAQ · closing CTA band with countdown to the cohort start.

### Navigation
- Slim sticky header (64–72px): logo, 4–5 anchor links (Process · Curriculum · Mentors · Fees · FAQ), and one gold pill "Apply free". It turns cream with a hairline on scroll.
- Optional thin announcement bar above it for the next cohort date, dismissible. Use one bar only.
- **Mobile:** a fixed bottom dock with a full-width gold "Apply free" + a compact section nav (from Masai FDE). No pop-ups.
- Application form: minimal header (logo + "Step 2 of 4" + save state). Remove the site nav to protect focus [Inferred best practice].

### Button styles
- **Primary:** gold (#FBBD0D) fill, ink text, 999px pill (or 12px radius if the brand prefers less round), 48–52px tall, Outfit 600 16px, a trailing arrow that shifts 2–4px on hover. Pressed state darkens to #EFB701.
- **Secondary:** ink outline (1.5px) on cream, or a white/10% ghost on ink bands.
- **Tertiary:** text link with a gold underline.
- Variants seen and worth testing: **price inside the button** (Futuron: "Apply — free") and the **split button** (Kiln: "Enrol · ₹55,000 + GST").
- Avoid all-caps square buttons (Scaler) and multiple equal-weight hero buttons (WSP).

### Background treatment
- Default **cream** canvas; **ink** bands for proof/fees; a faint gold radial glow behind the hero headline or the fee card (adapted from Skillfunnel's warm glow and Masai FDE's blue spotlight); optionally a very subtle grid or paper texture at 2–4% opacity (Masai FDE hero grid, Learnora pattern). No 3D/silk renders (Educate) and no busy pastel blocks (EduOn).

### Motion guidelines
- **Content is visible by default.** Animate with transform/opacity enhancements only, so nothing depends on scroll-reveal to appear. Our Masai captures showed blank regions when reveals did not fire.
- Entrance: 8–12px rise + fade, 300–450ms, ease-out, staggered 40–60ms, **once**.
- Count-up stats (AISchool [Described]) are allowed only for verified numbers, ≤800ms.
- Sticky-stack "how it works" cards (Cohort, AISchool [Described]) are a good fit for the 4-step process on desktop. Fall back to a static vertical list on mobile.
- Countdown to the cohort start (Kiln, Closers, Masai FDE): show it only while true, with no fake timers.
- Respect `prefers-reduced-motion` (disable rises, stacks and count-ups).
- Micro-interactions: arrow nudge on CTA hover, accordion height transition 200ms, stepper status-chip colour change on dashboard progress.

### Dashboard (post-application) cues
- The stepper is reused as the applicant's status tracker (Applied → Call booked → Verdict & plan → Enrolled).
- LECURVE's **lesson player with progress** and EduOn's stat + progress-bar tiles suit the enrolled-learner view.
- Use Educate's **"Book a call" chooser** card grid for scheduling the mentor review call.
- Reuse the fee/offer card from the landing page for the "Your plan" and payment step (one-time vs 6-month EMI).
