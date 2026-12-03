# Deploying the preview to Netlify

## Option A — Netlify Drop (fastest, no git)
1. Open https://app.netlify.com/drop (sign in or create a free account).
2. Drag `netlify-preview.zip` onto the drop zone. The zip has `index.html` at its root, which is
   what Drop expects. (Alternatively unzip it and drag the folder.)
3. Netlify returns a `*.netlify.app` URL within a few seconds. Rename the site under
   *Site configuration → Site details → Change site name*.
4. To update later, open the site → *Deploys* and drop a new zip.

## Option B — Git-connected site
1. Push this repository and import it in Netlify (*Add new site → Import an existing project*).
2. Build settings are read from `netlify.toml`: build command `npm run build`, publish `out`.
3. To enable the live demo form, set the environment variable `NEXT_PUBLIC_FORM_MODE=netlify`
   and enable *Forms* for the site. The form is named `demo-request`.

## Option C — Netlify CLI
```bash
npm run build
npx netlify-cli deploy --dir=out --prod
```

Headers in `netlify.toml` set long-lived immutable caching for `/assets/*` and `/_next/static/*`.
