# Deploy the landing page on Netlify

The site is plain HTML/CSS/JS in the folder `school-expo-landing/`. There is no build step.
`school-expo-landing.zip` (in this folder) contains the same files.

## Option A: drag and drop (quickest)

1. Unzip `school-expo-landing.zip` on your computer. You get a folder with `index.html` at its top level.
2. Log in at https://app.netlify.com.
3. Go to **Sites → Add new site → Deploy manually**.
4. Drag the **unzipped folder** (not the zip) onto the drop area.
5. Wait for "Published". Netlify gives you a `*.netlify.app` address.
6. Open **Site configuration → Forms** and click **Enable form detection** if it is off, then
   **deploy again** (drag the folder again). Netlify only finds forms during a deploy.
7. Check **Forms**: you should see three forms: `visitor-registration`, `book-a-stall`, `become-a-sponsor`.

## Option B: from Git

1. In Netlify: **Add new site → Import an existing project →** pick this GitHub repository.
2. Branch: the branch that holds this work.
3. **Base directory:** `school-expo-landing`. **Build command:** leave empty. **Publish directory:** `school-expo-landing`.
4. Deploy, then enable form detection as in step 6 above and redeploy.

## After the first deploy

1. **Test each form for real.** Submit one test entry in each of the three forms on the live site,
   then open **Forms** in Netlify and confirm all three entries arrived. Delete the test entries after.
2. **Email alerts:** Forms → Form notifications → Add notification → Email, for each form.
3. **Domain:** Domain management → Add a domain (e.g. `schoolexpo.svepindia.com`), then add the
   CNAME record Netlify shows at your DNS provider. HTTPS turns on automatically.
4. If the domain is not `schoolexpo.svepindia.com`, change that address in `index.html`
   (canonical, `og:url`, `og:image`, JSON-LD) and in `robots.txt` and `sitemap.xml`.

## Turning on tracking and the Google Sheet copy

Edit `js/config.js` and redeploy:

```js
GA4_ID: 'G-XXXXXXXXXX',
META_PIXEL_ID: '123456789012345',
SHEET_WEBHOOK_URL: 'https://script.google.com/macros/s/.../exec'
```

These are public IDs, not secrets. The "Lead" event (Meta) and `generate_lead` (GA4) fire only
after Netlify confirms a submission was stored.

## Adding the brochure content

Search `index.html` for `TODO(` to find the three places waiting for brochure / experience.pdf content:
floor plan (brochure page 5), exhibitor benefits (page 2), marketing plan (page 3), and the
gallery photos from experience.pdf.
