# Competitor Research: Admissions Funnels for Career-Track EdTech

Prepared for the redesign of the Finsckool **Finance Career Advancement & Placement Track** funnel:
free application → 1:1 mentor profile review call → honest verdict + custom plan → enrol (₹55,000 + GST, one-time or 6-month EMI).

Research date: 16 Dec 2026. Method: headless Chromium (Playwright) at 1440×900 (desktop) and 390×844 (mobile), deviceScaleFactor 1. DOM extraction of headings, CTAs, form fields and fixed/sticky elements, plus full-page screenshots. All screenshots are in `screenshots/research/`.

> **Use rule:** This document records *patterns* only. We must **not** clone any competitor's branding, copy, imagery, illustrations, logos, data visualisations or other assets. Every outcome, salary or placement number quoted below is an **observation of what the competitor claims**. We have not verified any of them, and none of them can be reused as a Finsckool claim.

Legend: **[Observed]** = seen directly in the DOM or screenshots. **[Inferred]** = our interpretation, not stated by the site.

---

## 0. Capture limitations (read first)

| Issue | Effect |
|---|---|
| `www.masaischool.com` sends a **302 to `/program/iit-roorkee/fde`** to every browser user agent from our (non-Indian) egress IP. A plain `curl` user agent gets the real homepage (HTML 200). | We captured the Indian homepage, and the `/iit-patna/…`, `/program/axis-bank/…` and `/domain/finance-technology` pages, by fetching the HTML with curl and injecting it into Chromium (CSS and JS were still loaded live from `www.masaischool.com`). Layout and copy are faithful. Any **geo-personalised** content may differ from what an Indian visitor sees. |
| `https://www.masaischool.com/application` **redirects to the same FDE program page** (an international cohort, priced in US$) for our IP. | The "application page" we observed is the FDE program landing page plus the `/signup` account-creation form it links to. The real multi-step application lives on `admissions.masaischool.com`, which is **not on the allowlist**, so it was not reached. |
| `cdn.masaischool.com`, `cdn.corporatefinanceinstitute.com`, `i.ytimg.com` and similar hosts are blocked. | Many photos, logos and icons render as broken-image alt text in the screenshots. Layout, type and colour are still visible. |
| `www.greatlearning.in` returns a **301 to `www.mygreatlearning.com`** (not allowlisted). | **Great Learning could not be captured.** It is excluded from the comparison. |
| `www.upgrad.com` sends browsers from our IP to `/us/`. | The Indian homepage was captured with the same curl-inject method. The program page `/management-program/financial-analysis/` loaded directly. |
| Scroll-reveal animations leave sections blank in native full-page screenshots. | We re-captured every page with **scroll-and-stitch** (one viewport per frame; fixed and sticky elements hidden after the first frame). Some sections that animate on scroll, and some hero images that need blocked CDNs, still appear blank. The `*-fold.jpg` files show the true first viewport, including sticky bars. |
| Each very long page (CFI home, TWSS program on mobile) was capped at 30,000 px. | The page tails are truncated. |

---

## 1. Masai School (primary)

Screenshots:
- Homepage (India): `screenshots/research/masai-home-desktop-part1.jpg`, `…-part2.jpg`, `masai-home-mobile.jpg`, `masai-home-mobile-fold.jpg`
- FDE program, i.e. what `/` and `/application` redirect to for our IP: `masai-fde-program-desktop-part1..4.jpg`, `masai-fde-program-mobile-part1..3.jpg`, `masai-fde-program-mobile-fold.jpg`
- IIT Patna Software Development Engineering with Applied AI (Indian, ₹-priced, admissions + fee table): `masai-iitpatna-se-desktop-part1..3.jpg`, `masai-iitpatna-se-mobile-*.jpg`
- Axis Bank Bharat Banking Programme (a job-linked banking programme, the closest topic to finance): `masai-axis-banking-desktop-part1..3.jpg`, `masai-axis-banking-mobile-*.jpg`
- Finance & Technology domain listing: `masai-fintech-domain-desktop.jpg`
- Sign-up form (the "Apply now" target): `masai-signup-desktop.jpg`, `masai-signup-mobile.jpg`
- Fold overview: `contact-sheet-mobile-folds.jpg`

### 1.1 Homepage (India): a catalogue / router page
**Section order [Observed]:**
1. Nav pill bar (black, rounded): "Our Courses" mega-menu, For Students, For Graduates, For Professionals, Masai Live (NEW), MIT UAI (NEW), Masai Business, and a red **"Login / Sign up"** pill.
2. Hero (black, centred): H1 "Your AI Powered Future, Starts at Masai" (Poppins 62px/700), sub "India's Top Job-Ready Certification Platform", one red pill CTA "Explore Now".
3. Three stat cards on a black-to-red gradient: "40,000+ Active Learners", "10,000+ Masai Graduates Placed in Top Companies", "16+ Institutes of National Importance such as IITs, IIMs, XLRI & BITS".
4. Hiring-company logo marquee.
5. "Popular & Trending Courses": a 3×2 grid of white cards (institute name in red, course title, duration, mode, "Batch Starts on <date>" or "Qualifier Test Date <date>", "learn more").
6. "Find the right program for you": 9 domain tiles with course counts (e.g. "Finance and Technology · 7 Courses").
7. "Choose from the best institutes of India": a **sticky** horizontal tab strip of 28 institute names, each with a course card carousel, then "View All Courses".
8. "Be A Part Of Our Thriving Community" (photo strip).
9. "Shaping Success Stories Since 2019": long-form learner stories (name + "Fresher to SDE1 at …").
10. "Why AI & Why Now?": cards citing third-party publishers (McKinsey, Adobe, Stanford HAI, Grand View Research).
11. "Masai In Spotlight": press headlines.
12. Footer.

**Why this order [Inferred]:** The homepage serves many programmes, so it works as a router. It goes promise, then scale proof (stats), then "pick a course" three different ways (by trending, by domain, by institute), then emotional proof (stories), then market rationale and press. Proof comes *before* the catalogue so that the catalogue reads as trustworthy. Market data and press go last because they serve sceptics who scroll that far.

**Sticky / mobile [Observed]:** On mobile, a **fixed full-width red "Start Learning →" bar** is pinned to the bottom (84px tall). The nav collapses to a hamburger plus an "Our Courses" pill.

### 1.2 Program landing page (FDE, via iHUB DivyaSampark IIT Roorkee): the strongest reference
This page is a modern, single-programme admissions page, which is structurally closest to what Finsckool needs.

**Section order [Observed]** (H2 sizes 46px, Plus Jakarta Sans 500; dark navy-black background; blue accent; each H2 is a two-line headline whose second line is set in the accent colour):
1. Thin announcement bar: "Admissions open for January 2027 batch".
2. Sticky header (68px): partner lockup + anchor nav (The role · Curriculum · Faculty · Fees · FAQ) + blue pill "Apply now".
3. Hero: eyebrow "Certified by …", H1 "Forward Deployed Engineer" (104px), a one-sentence promise ("Seven months, instructor-led, online."), primary pill **"Apply Now →"** and secondary ghost pill **"Get the Brochure"**, then "Batch starts 19 Jan 2027". Below that is a product-like visual (cards: faculty, a "what you build" pipeline mock, a certificate card).
4. **Fact strip** of 4 cells: 7 Months · 8–10 Hrs/Week · 12th pass and above (Eligibility) · 8–10 PM weekdays.
5. "Faculty from" logo row.
6. THE ROLE, "Half engineer, half consultant.": a role diagram, then 3 market stats, **each with a source chip** (e.g. "Indeed via the FT, Jan–Sep 2025").
7. WHO IT'S FOR: 4 persona cards (Students / Graduates / Working professionals / Career starters) + a 3-cell requirement strip (coding background, classes, time).
8. CURRICULUM, "Seven months. Six modules. One real engagement.": a horizontal module tab rail (01–06 + ★ Capstone). Each module shows a description, "Client skills you'll practise" and "Tools you'll use" chips.
9. WHAT YOU'LL SHIP: 5 project cards with mini UI mocks ("Visuals are illustrative").
10. THE DIFFERENCE, "Not another AI course.": a two-column ✓ / ✕ comparison table.
11. TOOL STACK icon grid.
12. FACULTY carousel (photo, title, employer, one-line credential, tags) + a **disclaimer that instructors may change**.
13. CERTIFICATION: certificate image + "To earn it: 65% attendance / 30% cumulative score" + "A certification program, not a degree."
14. CAREERS: role list (CORE / RELATED tags), industries, "Companies hiring FDEs today" with the disclaimer "**Not hiring partners of this program**", and regions.
15. **ADMISSIONS, "Four steps to the January 2027 batch."**: a horizontal 4-step stepper (Register: "Start your application for US$5", status chip "Open now" · Submit your SOP: "Open now" · Get your result: "After the Application" · Secure your seat: "Before 19 Jan 2027"), then a card with a **countdown** ("34 days until the batch starts") and "Register for the programme →".
16. THE INSTITUTE: campus card with 3 stats + 4 icon facts.
17. **FEES, "One clear fee, in US dollars."**: left card shows the total fee large ("US$1,500 · Paid in three parts"), then line items (Application fee US$5 "Not part of the total fee", Registration fee US$100 "To be paid in admissions call", Program fee US$1,400 "Once admitted · paid upfront") and "Register Now". The right card lists "What's included" with check bullets. A refund-policy link sits below.
18. FAQ: category pill tabs (Program Overview / Eligibility & Admissions / Fees / Class Schedule / Student Support) + accordion. The footer line is "Anything else? Message the admissions team on WhatsApp".
19. Closing CTA band: headline + "Apply now" + "Talk to admissions" (a WhatsApp deep link).

**Why this order [Inferred]:** It follows the questions a buyer asks, in order: *What is it and when does it start?* (hero, facts) → *Is the role real and worth it?* (role + sourced stats) → *Is it for me?* (personas) → *What will I learn and build?* (curriculum, projects) → *Why this over alternatives?* (comparison) → *Who teaches?* → *What do I get at the end?* (certificate, careers) → *How do I get in?* (admissions) → *Who stands behind it?* (institute) → *What does it cost?* (fees) → objections (FAQ) → last CTA. Price comes **after** the admissions steps and the institute credibility, so value and selectivity are established before the number appears.

**CTA inventory [Observed]:** "Apply now" (header, sticky) → "Apply Now" (hero) → "Register for the programme" (admissions) → "Register Now" (fees) → "Apply now" + "Talk to admissions" (closing). All primary CTAs are blue (#2F62FF) 999px pills, 48px tall. Secondaries are ghost pills on rgba(186,214,247,.06). Every primary CTA links to the same `/signup?dataKey=fde&returnTo=admissions…` URL.

**Mobile [Observed]** (`masai-fde-program-mobile-fold.jpg`): a **fixed bottom dock, 117px tall**, with a full-width "Apply now →" button over a 4-icon tab bar (Curriculum · Faculty · Fees · FAQ) that works as in-page navigation. The header stays sticky at the top.

### 1.3 Indian program page (IIT Patna SDE with Applied AI): the qualifier-test model
**Order [Observed]:** sticky header with "SIGN UP" → hero (title, 3 bullets, fact box: Course Duration / Time commitment / Learning Mode, "1.3K+ students have already registered", "Application Closed", "NOTIFY ME") → **sticky horizontal section-tab bar** (What Will You Learn? · Meet Our Instructor Team · Course Details · Why choose · Admission Process · Test Details · Fee Structure · Compare Programs · How Masai Helps · In the Spotlight · FAQs · Contact Us) → learn + toolkit → marquee ("10+ Tools · Capstone Project · IIT certified") → instructors (+ "may change" note) → course details (vertical numbered module list with a detail panel) → why choose (with the placement-assistance eligibility "7+ CGPA and 65% attendance") → **Admission Process** (3 vertical cards: Clear Qualifier Test → Attend Counselling ["Only shortlisted candidates"] → Start Learning) → **Qualifier test details** (3 numbered cards: topics / registration "Pay ₹49 and choose your slot" / rules) → **Fee Structure** table → "How is … different?" (Features / This Programme ✓ / Other Institutes ✕) → "How will Masai help you?" → press → FAQ tabs → Contact (WhatsApp / Email).

**Fee table [Observed]** (`masai-iitpatna-se-desktop-part2.jpg`): Qualifier Test Fee ₹49 (non-refundable) in its own row, then a 2-column comparison **Option 1 Upfront vs Option 2 EMI (Through Our NBFC Partners)**: Secure Seat Fee ₹2,499 / ₹2,499 ("To be paid during the counselling session"); Program Fee ₹23,500 / ₹8,303 × 3 months; Total ₹25,999 / ₹27,408, "(+ GST**)" with the footnote "GST at 18% extra, as applicable". *This shows the EMI premium openly.*

**Mobile [Observed]:** fixed bottom bar with "NOTIFY ME" (outline) + "SIGN IN" (filled). The section-tab bar sticks just above it.

### 1.4 Axis Bank Bharat Banking Programme (job-linked)
**Order [Observed]:** hero (H1, 3 bullets, "NOTIFY ME", 4 benefit chips: certification / experiential learning / "Earn from day 1, while you learn" / "Job assured on completion") → **job-spec strip**: Designation "Assistant Manager Sales" · Job Role · CTC "4.2–4.8 LPA" · Location "Pan India", with a footnote explaining that take-home ≈ ₹3 LPA and CTC is higher → what is it → course structure (3-month on-campus → 4-month internship → 5-month OJT) → why BMU → learning outcomes → **Selection Process, 6 steps** (Registration → Analytical Assessment → Personal Interview → Admission Letter → LOI → Fee Deposit) → why BBP → FAQ in three groups (General / Programme & Admission / Job, Role & Compensation) → "We are here to help".
**Notable [Observed]:** the take-home-vs-CTC footnote is an honest disclosure pattern relevant to Indian finance roles.

### 1.5 Sign-up / application entry form
Fields [Observed, not submitted] (`masai-signup-desktop.jpg`): "Create Account" · Full Name * · Email address * · Phone Number * (with a "+91 ▼" country-code prefix) · "What describes you best *" radio (Student / Working Professional) · **SIGN UP** (red pill, 54px) · "Already have an account? Sign in". All fields sit in one column with visible labels above each input and an asterisk for required fields. A stray error string "Failed to fetch course data" appeared because the admissions API host was blocked (an artefact of our capture). The form posts to an account, and the real application then continues on the admissions subdomain [Inferred from the `returnTo` parameter].

### 1.6 Trust elements used by Masai (observed claims; do not reuse)
Institute partner co-branding (IIT/IIM hubs) · counts (40,000+ learners, 10,000+ placed, 1.3K+ registered) · market stats with source chips · faculty with employer names · a certificate preview with earning criteria · hiring-company logos **with an explicit "not hiring partners" disclaimer** · press headlines · long-form learner stories · refund-policy links next to the fee · WhatsApp to admissions.

---

## 2. Secondary competitors (lighter pass)

### 2.1 Scaler (`scaler-home-*`, `scaler-program-*` = `/academy/` Software & AI Engineering)
- **Hero:** centred, light gradient. Eyebrow "SCALER ACADEMY | 12 MONTH PROGRAM", H1 74px, two square-cornered CTAs: "DOWNLOAD BROCHURE" (filled blue) + "PLACEMENT REPORT" (outline). "Next cohort starts January 2027". The home hero uses "PLACEMENT REPORT" + "REQUEST A CALLBACK".
- **Order (program):** 3 USP cards → "AI raised the bar" → role-by-experience cards (2–6 / 3–8 / 5–10+ years) → program change → **track selector** (Beginner / Intermediate / Advanced, with duration and prerequisites) + module accordion with CORE / SPECIALISATION / ELECTIVE labels → projects → instructors → a 6-part "system" narrative → certificate preview → role + stats band with **source captions** → "Real AI-era career moves" (before → now cards, "% Hike", "N OFFERS") → community → **pricing band** → free masterclass registration → press → blog → FAQ with category sidebar → final CTA.
- **CTA hierarchy:** "PLACEMENT REPORT" is always in the nav (filled). Brochure, callback and "Talk to advisor" are secondary. Square 0px radius, all-caps.
- **Fee presentation [Observed]:** "Starting at ₹9,791/month", with "Total ₹3,99,000*" in smaller text, "No-cost EMI available", "₹20,000 upfront commitment", and buttons "TALK TO ADVISOR" / "VIEW EMI". *The monthly figure leads and the total is secondary.*
- **Outcome claims (observed only):** median CTC figures, "% hike", the placement report.
- **Sticky:** a desktop bottom bar ("Talk to us at <phone> or Request a Call"). On mobile, a "TALK TO AN ADVISOR" bar sits below the viewport at load (it likely slides in on scroll, [Inferred]).
- **FAQ:** left category rail (Program / Curriculum / Mentorship / Outcomes & Salary / Fees…) + accordion.

### 2.2 upGrad (`upgrad-home-*` India via inject, `upgrad-program-*` = Financial Analysis category page)
- **Hero (home):** black block with a red italic display line ("For Your Every Next"), a search field ("Tell us what you're looking to learn…") and domain chips, then H1 "Master tomorrow's skills with India's top upskilling platform."
- **Order:** university logos → trending courses → popular programs carousel → leadership → study abroad (country cards) → Microsoft GenAI → young leaders → domains grid → video testimonials → instructors → "Your path to career success" 4 steps → awards → learner support → app download.
- **Program/category page:** a long SEO accordion (what / who / salary in India…), a program card list ("View Program" / "Syllabus"), an instructors carousel, success stories, learner support tabs, and a 17-question FAQ. **There is no single fee or admissions block**, because each card links out [Observed].
- **Pattern:** a marketplace and SEO-led catalogue. It is useful mainly as a **contrast** (dense, many paths, weak single-CTA focus).
- **Sticky:** a category nav strip sticks at the top.

### 2.3 Wall Street Prep (`wsp-home-*`, `wsp-program-*` = Premium Package)
- **Hero:** slate-grey block, H1 "Learn Real-World Finance Skills From Wall Street's Top Training Firm", 3 equal mint-green pill CTAs (Explore Online Courses / View Corporate Programs / Attend a Boot Camp) → stat tiles (300+ corporate clients, 150+ university clients, 500k+ learners).
- **Program page:** centred hero with an eyebrow product name, H1, a meta line (7 Courses • 45h 59m • 106,628 Students), **price "$499" + "Add to Cart" directly in the hero** → bank/client logo carousel → skill set → "What's Included" (6 modelling modules as image cards + BONUS items, "View Course TOC") → course sample videos → certification → highlights → prerequisites → trainee spotlight → learner feedback → CPE credits.
- **Sticky [Observed]:** a price + "Add to Cart" bar that is hidden at load and appears on scroll [Inferred from top:-400px]. There is also a promo banner ("15% off") and a chat widget.
- **Takeaway:** e-commerce, self-serve pricing; no gating or admissions step. The finance-specific curriculum vocabulary (3-statement, DCF, comps, LBO) is presented as tangible module cards.

### 2.4 Corporate Finance Institute (`cfi-home-*`, `cfi-program-*` = FMVA)
- **Hero:** white, serif H1 (navy), "Earn Your Certification" in a muted gold/bronze (rgb 148,113,49) square-ish button (4px radius). Rating line "4.9 (37,086 Ratings)" + "Rated #1 Finance Training Provider" badge. **"For Individuals / For Teams" toggle** with an inclusions checklist (certification program, 46 courses, self-paced, subtitles).
- **Order (FMVA):** hero → sticky in-page tab bar (Why Choose · Skills & Learning · Earning Your Certificate · AI Ready Skills · Career Paths · Pricing · FAQ) → "Go from reviewing models to building them" → skill domains (Financial Modeling, Accounting, Valuation, FP&A, Excel, Data Viz, Qualitative) → survey stat tiles (96% / 93% / 43%) → certificate → careers → pricing → FAQ.
- **Trust:** accreditation line ("LIBF-accredited, NASBA-registered, HLC-endorsed"), learner counts, employer logos, ratings.
- **Relevance:** the closest **visual-tone** cousin to Finsckool (finance, serif + gold accent on white). A good reference for the calm, credentialed feel. It uses a sharp-cornered button style.

### 2.5 The WallStreet School, TWSS (`tws-home-*`, `tws-program-*` = Investment Banking & Valuations): the closest business-model competitor
- **Hero (program):** dark navy. Stat pills (50,826+ students trained · 25,324+ placements achieved · 17+ years), H1 "Investment Banking & **Valuations**" (accent in amber), **fee disclosed in hero copy** ("Live training costs ₹50,000 + GST… A separate ₹75,000 placement fee applies only if you accept a placement through TWSS"), 4 check bullets, "Enrol Now" + "Download Brochure", and an amber pill "Call an Investment Banking Counsellor". On the right is an **inline lead form "Get Free Counselling"**: Name*, Email*, +91 Phone*, City*, Course (select), a consent checkbox, "Book Your Counselling", and "No spam. Your information is safe with us."
- **Order (program):** hero → logo strip → skill video cards → mentors → 15-module curriculum accordion (module number + topic count) → benefits → career opportunities → why TWSS → **Admission Process** (vertical 4-step timeline: Eligibility interview, a "telephonic interview with one of the faculty, ₹1,000 fee" → If you clear: "adjusted into your overall course fee" → If you don't clear: "fully refunded" → Reserve your seat) → videos → why IB → placement assistance (3 stats + 3 steps) → video testimonials (portrait cards with "placed at …" captions) → text testimonials → **Course Fee & Admissions** (plan cards: Full-Time Live "MOST POPULAR" ₹50,000 + GST, weekend, recorded) → other regions → final CTA → FAQ (30+ questions) → long SEO article.
- **Homepage specifics:** a "Which finance course actually fits you?" **six-question quiz** ("Six questions. Two minutes… tell you honestly which one to take"), a placement-outcomes dot chart ("25,324 offers. Here is exactly where they landed", track averages, highest package, "View the numbers as a table"), and "Get the full placement report" by email.
- **Interruptions [Observed]:** a seasonal promo top bar ("Christmas OFFERS… UNLOCK OFFER"), a vertical "BOOK A VISIT" side tab, **a timed modal counselling form** that covered content during capture (`tws-program-desktop-part3.jpg`), and on mobile a **fixed bottom bar: "Call an Investment Banking Counsellor" + Batches + WhatsApp** (105px).
- **Outcome claims (observed only):** "India's highest CFA pass rate — 91%", "highest recorded placement ₹77.5 LPA", track averages ₹8–12 LPA, "450+ hiring partners", "100% placement assistance", "India's only institute that shares contact details of placed candidates". **Not verified; not for reuse.**
- **Takeaway:** the *admission-interview with a refundable fee* and the *"honestly which course fits you"* quiz are conceptually close to Finsckool's mentor review + honest verdict. Its execution is heavy on interruptions.

### 2.6 Great Learning
Not captured: the domain redirects to `mygreatlearning.com`, which is outside the allowlist.

---

## 3. Comparison table

| Dimension | Masai (FDE / IIT Patna) | Scaler | upGrad | Wall Street Prep | CFI | TWSS |
|---|---|---|---|---|---|---|
| **Hero** | Centred, dark; huge H1 + 1-line promise; batch date; product-mock visual; 4-cell fact strip | Centred light gradient; eyebrow (programme · duration); 74px H1 | Black block, search + domain chips; catalogue-first | Slate block; H1 + 3 equal CTAs; stat tiles. Program: price in hero | White; serif navy H1; rating badge; Individuals/Teams toggle | Dark navy; stat pills; fee in copy; inline counselling form right |
| **Primary CTA** | "Apply now" (blue pill), repeated 5×, same target | "Download Brochure" / "Placement Report" (square, caps) | "View Program" / "Syllabus" per card | "Add to Cart" ($499) | "Earn Your Certification" / "Start Free" (gold, 4px radius) | "Book Your Counselling" / "Enrol Now" + call counsellor |
| **Admissions steps** | 4-step horizontal stepper with status chips + countdown (FDE); 3 steps Test → Counselling → Learn (Patna); 6 steps (Axis) | Not a visible stepper; advisor callback | None on page | None (checkout) | None (self-serve) | 4-step vertical timeline: faculty interview (₹1,000 refundable) → seat |
| **Trust elements** | Institute co-brand, faculty + employers, sourced stats, certificate rules, "not hiring partners" disclaimer, refund link | Placement report, before/after career cards, certificate, press, community photos | University logos, awards, video testimonials | Client logos, learner counts, trainee spotlight, CPE | Accreditations, ratings count, employer logos, survey stats | Big counts, placement dot chart, video testimonials, recruiter logos, "contact placed alumni" |
| **Outcome-claim style** | Market-level stats with source chips; few learner-outcome numbers on program page | Median CTC, % hike, report download | Testimonial quotes ("dream CTC") | Minimal | Learner survey %s | Aggressive: highest package, pass-rate comparisons, averages by track |
| **Curriculum** | Horizontal module tabs; each module shows skills + tools chips; capstone choice | Track selector (Beginner/Int/Adv) + accordion with CORE/SPECIALISATION/ELECTIVE | SEO accordion | Module image cards + "View TOC" | Skill-domain blocks | 15-module accordion with topic counts |
| **Fee presentation** | One total, large, then line items by *when* each is paid; "not part of total" tag; Upfront vs EMI table with GST footnote (Patna) | "₹9,791/month" first, total secondary, no-cost EMI | Absent on category page | Price in hero + sticky price bar | Separate Pricing tab/page | Plan cards with "MOST POPULAR"; ₹50,000 + GST + conditional placement fee |
| **Mobile pattern** | Fixed bottom dock: full-width Apply + 4-icon section nav; sticky section tabs (Patna) | Bottom advisor bar (slides in, inferred) | Sticky category strip | Hidden-then-sticky price bar | Hamburger; no dock | Fixed bottom: Call counsellor + Batches + WhatsApp; promo bar |
| **Form UX** | Separate page; 4 inputs in 1 column, labels above, +91 prefix, persona radio; no extra fields | Callback modal (not opened) | Search field | Cart/checkout | "Start Free" account | Inline 5-field form + consent checkbox; also a timed modal |

---

## 4. Patterns worth adapting for Finsckool (ranked)

1. **The "four steps to your seat" admissions stepper with live status chips** (Masai FDE). Render Finsckool's real funnel as 4 steps: *Apply free → Mentor profile review call → Honest verdict + custom plan → Enrol*. Give each step a status chip ("Open now", "Within 48h of applying", "On the call", "If it's a fit") [chip wording is ours]. *Why:* our funnel's differentiator *is* the process. Making it visible reduces "what happens after I click?" anxiety and makes the free application feel low-risk. Reuse the same component on the dashboard as a progress tracker.
2. **One clear fee card that explains *when* each rupee is paid** (Masai FDE + Patna). Show ₹55,000 large, "+ 18% GST" stated plainly, then a 2-column **One-time vs 6-month EMI** comparison with the exact monthly figure and the total under each. List "What's included" next to it, with the refund-policy link under it. *Why:* Indian buyers expect GST and EMI clarity. Showing the EMI total openly builds trust. Place it *after* the process and proof, as Masai does.
3. **A single, repeated primary CTA with one destination** ("Apply free →"). Put it in the header, hero, after the process, after the fees, and at the close, with one quiet secondary ("Talk to us on WhatsApp"). *Why:* Masai's FDE page repeats one action 5× with no competing primaries. upGrad and TWSS dilute attention across many CTAs.
4. **Mobile bottom dock** = a full-width gold "Apply free" + a small section nav (Process · Curriculum · Mentors · Fees · FAQ). *Why:* this is the most thumb-friendly pattern we observed (Masai FDE). It also replaces TWSS-style pop-ups.
5. **Fact strip directly under the hero** (duration · weekly hours · format · eligibility · next cohort date). *Why:* it answers the logistics questions in one glance, and every competitor buries some of them.
6. **"Who it's for / who it's not for" persona cards plus requirements.** *Why:* this matches Finsckool's "honest verdict" stance. Add a "not for you if…" column; that is our extension, which no competitor does explicitly.
7. **Sourced stats with visible source chips, and explicit disclaimers** ("employers shown are examples, not hiring partners"; "instructors may change"; "a certification, not a degree"). *Why:* this is credibility through restraint, and it suits a finance audience. It also keeps us out of TWSS-style unverifiable claims.
8. **Curriculum as horizontal module tabs, each with "skills you'll practise" and "tools you'll use" chips, plus tangible finance deliverables** (3-statement model, DCF, comps, pitch deck), combining Masai and WSP. *Why:* finance buyers trust concrete artefacts over topic lists.
9. **An honest-fit pre-qualifier inside the application** (inspired by the TWSS six-question "which course actually fits you" quiz and Scaler's experience-band selector). Ask about background, years of experience, target role and timeline as tappable choice chips, not free text. *Why:* it feeds the mentor call and supports the "honest verdict" promise.
10. **Before → now career cards** (Scaler) for testimonials: role and company *before*, role and company *now*, and a short quote. Show no salary unless it is verified. *Why:* this is a structured, scannable proof format.
11. **Two-column ✓ / ✕ comparison** ("Finsckool track vs typical certificate course"), from Masai FDE and Patna. Use it sparingly. Compare *approach*, never named competitors.
12. **Category-tabbed FAQ + "Anything else? WhatsApp us"** (Masai). *Why:* it keeps the FAQ short and scannable, and the escape hatch goes to a human.
13. **Form UX:** a single column, labels above inputs, a fixed "+91" prefix, a persona radio, and only 4–5 fields on the first screen (Masai). TWSS's "No spam. Your information is safe with us." microcopy under the button is worth echoing.
14. **The CTC vs take-home disclosure footnote** (Masai Axis). If Finsckool ever cites salary bands, explain CTC vs in-hand.

## 5. Patterns to avoid

- **Interruptive lead capture:** timed modals over content, seasonal promo bars, side "Book a visit" tabs and stacked sticky bars (TWSS). They compete with the single Apply CTA and hurt mobile reading.
- **Unverifiable superlatives and cherry-picked maxima** ("India's #1", "highest package ₹77.5 LPA", "100% placement assistance", pass-rate comparisons). We will not make claims we cannot substantiate, and we will not quote any competitor's numbers.
- **Leading with the monthly price and hiding the total** (Scaler: "₹9,791/month" vs "Total ₹3,99,000*"). Always show the total and the GST.
- **Catalogue / SEO sprawl on a conversion page** (upGrad category page: 17 SEO FAQs and long accordions before any offer). Keep SEO content on separate pages.
- **Several equal-weight CTAs in the hero** (WSP's 3 identical buttons; Scaler's brochure + report + callback).
- **Dependence on heavy hero imagery / CDN assets.** Several hero areas rendered empty when images failed (Masai Patna). Build heroes that read well with type alone.
- **Scroll-reveal that hides content until animation fires** (Masai FDE). It caused blank regions in our captures and is risky for low-end Android and reduced-motion users. Content must be visible by default.
- **All-caps square buttons and red/blue "urgency" palettes.** These conflict with the gold/ink/cream premium tone.
- **Account creation before value** (Masai routes "Apply now" to "Create Account"). Finsckool's application should *be* the first step, with no separate sign-up wall [Inferred risk].

---

## 6. Notes for the Finsckool design

- The brand palette (gold #EFB701/#FBBD0D, ink #0A0A0A, cream #FBFAF6) sits closest to **CFI's calm credential tone**. Masai FDE's structure is the best reference for the section system. Neither page's look should be copied.
- Proposed landing order, derived from the Masai FDE logic: Announcement (next cohort) → Hero + fact strip → Who it's for / not for → The process (4-step stepper) → What you'll build (curriculum + deliverables) → Mentors → Outcomes we *can* stand behind → Fees (one-time vs EMI) → FAQ → Final CTA.
- Dashboard: reuse the stepper as the applicant's progress tracker (Applied → Review call booked → Verdict & plan → Enrolled). Show the "custom plan" and the fee card in the same visual language as the landing page.
