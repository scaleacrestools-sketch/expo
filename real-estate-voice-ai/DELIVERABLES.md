# Deliverables index

All paths are relative to `real-estate-voice-ai/`. Review videos and zips are generated files and
are not committed to git (see `.gitignore`); regenerate them with the scripts listed in README.md,
or take them from the session's `preview/` folder.

| Deliverable | Path | Notes |
|---|---|---|
| Netlify-ready static site (zip, `index.html` at root) | `preview/deliverables/netlify-preview.zip` | `npm run package` |
| Source code (zip, no node_modules / out / videos) | `preview/deliverables/source-code.zip` | `npm run package` |
| Hero desktop preview video | `preview/videos/hero-desktop-preview.mp4` | 1920×1080, see QA-REPORT §3 for measured length |
| Hero mobile preview video | `preview/videos/hero-mobile-preview.mp4` | real 390×844 viewport recorded at 2× (780×1688), portrait |
| Full website desktop walkthrough | `preview/videos/full-website-desktop-preview.mp4` | 1080p, slow, all 18 sections + interactions |
| Full website mobile walkthrough | `preview/videos/full-website-mobile-preview.mp4` | portrait, mobile nav, table scroll, form |
| Product walkthrough (in-site video) | `public/assets/videos/product-walkthrough.mp4` + `.webm` | opens from "Watch Product Demo"; poster `product-walkthrough-poster.jpg`; no autoplay |
| Full-page screenshots | `preview/screenshots/full-desktop.png`, `full-mobile.png` | 1440×900 and 390×844 at 2× |
| 18 per-section screenshots × 2 | `preview/screenshots/desktop-NN-<section>.png`, `mobile-NN-<section>.png` | `npm run capture` |
| Lighthouse reports | `preview/lighthouse/*.report.html` | mobile + desktop |
| Test results | `preview/test-results.json`, `preview/viewports.json` | Playwright + viewport probe |
| Design research | `DESIGN-RESEARCH.md` | |
| QA report | `QA-REPORT.md` | |
| Performance report | `PERFORMANCE-REPORT.md` | |
| Netlify Drop instructions | `NETLIFY-DROP.md` | |
| README | `README.md` | |
| Deployed URL | see QA-REPORT.md §5 item 7 | site created, upload blocked from this environment |
