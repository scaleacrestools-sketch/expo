#!/usr/bin/env bash
# Runs Lighthouse (mobile + desktop) against the static server. Requires lighthouse in LH_DIR.
set -euo pipefail
LH_DIR="${LH_DIR:-$HOME/lh}"; URL="${BASE_URL:-http://localhost:4173/}"; OUT="${OUT_DIR:-preview/lighthouse}"
mkdir -p "$OUT"
FLAGS="--headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage"
for preset in mobile desktop; do
  extra=""; [ "$preset" = desktop ] && extra="--preset=desktop"
  CHROME_PATH=/opt/pw-browsers/chromium "$LH_DIR/node_modules/.bin/lighthouse" "$URL" $extra \
    --chrome-flags="$FLAGS" --output=json --output=html --output-path="$OUT/$preset" --quiet
done
node -e '
const fs=require("fs");for(const p of ["mobile","desktop"]){const r=JSON.parse(fs.readFileSync(process.argv[1]+"/"+p+".report.json"));
const c=r.categories;const a=r.audits;console.log(p,{performance:Math.round(c.performance.score*100),accessibility:Math.round(c.accessibility.score*100),bestPractices:Math.round(c["best-practices"].score*100),seo:Math.round(c.seo.score*100),FCP:a["first-contentful-paint"].displayValue,LCP:a["largest-contentful-paint"].displayValue,TBT:a["total-blocking-time"].displayValue,CLS:a["cumulative-layout-shift"].displayValue,SI:a["speed-index"].displayValue});}' "$OUT"
