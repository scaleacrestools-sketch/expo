# Deploy the landing page on Netlify

**Deploy file:** `smart-mega-school-expo-2027-netlify.zip` (in this folder). It holds the finished site:
`index.html` at the top level, plus `css/`, `js/`, `img/`, `fonts/`, `favicon.svg`, `robots.txt`, `sitemap.xml`
and `_headers` (security and cache headers). No build step. All images and fonts are inside; nothing is hotlinked.

## Drag and drop (Netlify Drop)

1. Download the zip and **unzip it** on your computer. You get a folder whose top level shows `index.html`,
   `css`, `js`, `img`, `fonts` (if you see one more folder level first, open it until `index.html` is visible).
2. Log in at https://app.netlify.com.
3. Go to **Sites → Add new site → Deploy manually** (or open https://app.netlify.com/drop).
4. Drag **that folder** onto the drop area. Wait until it says **Published**; Netlify gives you a `*.netlify.app` address.
5. Turn on form detection: **Site configuration → Forms → Enable form detection**.
   Netlify only finds forms during a deploy, so:
6. Go to **Deploys** and drag the **same folder** onto "Drag and drop your site output folder here" to deploy again.
7. Open **Forms**. You should see 3 active forms: `visitor-registration`, `book-a-stall`, `become-a-sponsor`.
   If they are not there, form detection was off during the deploy: repeat step 6.

## Option B: from Git

1. In Netlify: **Add new site → Import an existing project →** pick this GitHub repository.
2. Branch: the branch that holds this work.
3. **Base directory:** `school-expo-landing`. **Build command:** leave empty. **Publish directory:** `school-expo-landing`.
4. Deploy, then enable form detection as in step 5 above and redeploy.

## After the first deploy

1. **Test each form for real (checklist row 11).** Submit one test entry in each of the three forms on the live site,
   then open **Forms** in Netlify and confirm all three entries arrived. Delete the test entries after.
2. **Email alerts:** Forms → Form notifications → Add notification → Email, for each form.
3. **Domain:** Domain management → Add a domain (e.g. `schoolexpo.svepindia.com`), then add the
   CNAME record Netlify shows at your DNS provider. HTTPS turns on automatically.
4. Run the live URL through Google's Rich Results Test (row 19), Lighthouse mobile (row 18), and check the map on the Contact section loads.
5. If the domain is not `schoolexpo.svepindia.com`, change that address in `index.html`
   (canonical, `og:url`, `og:image`, JSON-LD) and in `robots.txt` and `sitemap.xml`.

## Turning on tracking and the Google Sheet copy

Edit `js/config.js` in the unzipped folder and drag the folder onto **Deploys** again:

```js
GA4_ID: 'G-XXXXXXXXXX',
META_PIXEL_ID: '123456789012345',
SHEET_WEBHOOK_URL: 'https://script.google.com/macros/s/.../exec'
```

These are public IDs, not secrets. The "Lead" event (Meta) and `generate_lead` (GA4) fire only
after Netlify confirms a submission was stored.

## Adding the brochure content

Search `index.html` for `TODO(` to find the four places waiting for brochure / experience.pdf content:
floor plan (brochure page 5), exhibitor benefits (page 2), marketing plan (page 3), and the
gallery photos from experience.pdf.
