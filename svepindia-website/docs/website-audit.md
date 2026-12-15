# Website audit — svepindia.com

Audit date: 15 December 2026. Source: the public site at `https://svepindia.com/`, fetched over HTTPS with a normal browser user agent (no security measure was bypassed), plus the separate repository `scaleacrestools-sketch/schoolexpo-svepindia` (the School Expo microsite built for the same organiser).

## 1. Where the existing site lives

| Item | Finding |
|---|---|
| Source code | **Not available.** No repository, hosting login, CMS export or database backup for svepindia.com was provided. The `scaleacrestools-sketch/expo` repository is the Expo framework fork used as a workspace; it contains no SVEP code. |
| Technology (observed) | Hand-built static site: Bootstrap 3.3.6/3.3.7, jQuery, AngularJS cloak styles, `animate.css`, a PHP mail handler (`send-mail`), served behind Cloudflare. No WordPress or other CMS markers. |
| Pages | **One working page: `/`.** Every other link returns a custom 404 ("This Page Does Not Exist"), including `/privacy-policy.php` and all eleven service slugs linked from the "360 Event Management" tiles. The menu (Home, About Us, Services, Our Blog, Contact Us) uses in-page anchors (`#about`, `#services`, `#blog`, `#contact`). |
| sitemap.xml | Returns 404. |
| robots.txt | Cloudflare-managed. `User-agent: * Allow: /` with `Content-Signal: search=yes, ai-train=no, use=reference`, and a block list of AI-training crawlers. |
| Title | `Best Event Management Company in Delhi NCR \| SMART VISION` |
| Meta description / Open Graph | None. |
| Canonical / structured data | None. |
| Favicon | `img/white logo.png` (the 10780 × 3109 px white wordmark). |
| Analytics / tags | **None found** in the page source: no Google Analytics 4, Tag Manager, Google Ads or Meta Pixel. (The School Expo microsite uses GTM container `GTM-TZB64HCW`; that is a separate property.) |
| Forms | (1) Sidebar "Enquiry Form": Full Name, Email Address, Phone No., Message → `POST send-mail`. (2) "Have a question? Send message" block. (3) A newsletter form with an empty action. No spam protection, no consent text. |
| Third-party embeds | Google Maps iframe (Block C-12, Shop No. 13, near AU Small Bank, Sanjay Palace, Agra 282002), Google Fonts (eight families), Bootstrap CDN. |
| Social links | Present only inside HTML comments (not visible). All point to **V3 Events** profiles (facebook.com/V3EventsIndia, twitter.com/V3EventsIndia, instagram.com/v3eventsandweddings, linkedin.com/company/v3events, a YouTube channel, in.pinterest.com/v3events). Not carried over — see open items. |
| Upcoming event link | The "Upcoming Event" banner links to `http://expo.svepindia.com/` (Smart Franchise Expo, Noida 2024). That host is outside this audit's network access and was not inspected. |
| Hosting / deployment | Unknown (Cloudflare in front). No credentials were provided. |

## 2. Brand identity found

- **Logo:** "SMART VISION — EVENT & PROMOTIONS" wordmark with an eye in the final "O", supplied as a white PNG. It is the only Smart Vision logo file on the site. `images/logo.png` is a gold **V3 Events** monogram (`www.v3events.in`) — a different brand, not used.
- **Colours in the CSS:** `#010162` deep navy (confetti/brand accents), `#fe4e64` coral (buttons, headings on cards, labels), `#11c0b4` teal (title spans), `#111111` (footer), `#fff1ed` (blink highlight). Everything else is neutral grey.
- **Typefaces:** a mix of eight Google families (Poppins, Open Sans, Playfair Display, Oswald, Roboto, Dancing Script, Great Vibes, Merienda). No licensed brand font.

## 3. Content issues observed (kept factual, not "fixed" silently)

| Issue | Treatment in the redesign |
|---|---|
| Stats conflict: counter says "Musical Concerts 400+", banner says "Conference Events — we delivered 400+". | Both numbers shown only as the site states them is ambiguous; the redesign shows **22+ years, 800+ corporate events, 250+ weddings, 400+ musical concerts** (the counter block) and the 1,200+ events statement from the "360" paragraph. The conference banner figure is listed as unverified. |
| "20 years" (about text) vs "22 years" (counter and banner). | 22+ used (the newer, repeated figure); flagged for confirmation. |
| "Delhi & Mumbai based" (about) vs offices in Agra and Delhi (contact). | Offices shown as Agra (head) and Delhi (branch). Mumbai not shown — flagged. |
| Testimonials attributed to "Samantha Patel, Brand Manager, Coca Cola", "Rajesh Kumar, IFC", "Priya Singh, Samsung". The wording and names read like template text. | **Not published.** Moved to the unverified list. The testimonials section is built but hidden until SVEP supplies verified quotes. |
| About text says "We at V3 conceive, arrange…" | "V3" replaced by "Smart Vision" in the paraphrase; flagged. |
| Wedding and couple photographs in the CSS backgrounds are generic stock (Western couples, rings, roses). | Not used. |
| Three slider photos (t2, t3, t4) show international conferences with no SVEP link. | Not used; listed as unverified. |
| Blog: two posts, excerpts only; the posts themselves are not reachable. | Excerpts kept on the Insights page without detail pages. |
| Address mismatch: text says "2nd Floor, Vimal Tower, Sanjay Palace, Agra 282005"; the map embed points to "Block C-12, Shop No. 13, near AU Small Bank, Sanjay Palace, Agra 282002". | Text address shown; map link uses the text address. Flagged. |
| Landline numbers +91-11-6464-2222 / 3333 appear only in commented-out HTML. | Not shown. |

## 4. Design reference

`https://imagination.com/` answers automated clients (curl and headless Chromium) with **HTTP 403 Forbidden** from the site itself. It was not bypassed. The design direction (editorial scale, full-bleed photography, generous whitespace, restrained motion, alternating large-format project compositions) is implemented from the brief's description of the reference, with SVEP's own header, footer, colours and content. No code, text, imagery or assets from the reference were used.

## 5. Decision

There is no existing codebase to preserve, so a new site was built in `svepindia-website/` (Next.js 15, TypeScript, plain CSS with design tokens). It matches the stack of the organiser's School Expo microsite, so both can be maintained the same way. Content is kept in typed collections under `src/content/` so it can be moved to a headless CMS later without touching components.
