#!/usr/bin/env bash
# Builds a static, drag-and-drop preview of the PUBLIC site for Netlify Drop (https://app.netlify.com/drop).
# The preview has no server: API routes and the admin panel are left out, and every form only validates
# and shows the "Preview mode — nothing was submitted" notice. Use the full project for production.
# Usage: scripts/build-static-preview.sh <output-dir>
set -euo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${1:?output directory required}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
cp -r "$SRC/src" "$SRC/public" "$SRC/package.json" "$SRC/package-lock.json" "$SRC/tsconfig.json" "$SRC/postcss.config.mjs" "$SRC/next-env.d.ts" "$WORK/"
ln -s "$SRC/node_modules" "$WORK/node_modules"
cd "$WORK"
rm -rf src/app/api src/app/admin src/components/admin
# Calendar download becomes a static .ics file.
mkdir -p public/calendar
node "$SRC/scripts/static-ics.mjs" public/calendar
grep -rl '/api/calendar?event=' src | xargs sed -i 's#/api/calendar?event=${ev.id}#/calendar/${ev.id}.ics#g'
# Query-string preselection needs a server; the static preview opens the booking page without it.
sed -i 's#const q = await p.searchParams;#const q: { stall?: string; package?: string } = {};#' 'src/app/events/[city]/[edition]/book-stall/page.tsx'
for f in src/app/robots.ts src/app/sitemap.ts src/app/llms.txt/route.ts; do grep -q "export const dynamic" "$f" || printf '\nexport const dynamic = "force-static";\n' >> "$f"; done
cat > next.config.ts <<'CFG'
import type { NextConfig } from "next";
import path from "node:path";
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  reactStrictMode: true,
  outputFileTracingRoot: path.join(__dirname),
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000", NEXT_PUBLIC_STATIC_PREVIEW: "1" },
};
export default config;
CFG
DEMO_MODE=true NEXT_PUBLIC_STATIC_PREVIEW=1 npx next build
cat > out/_headers <<'H'
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  X-Robots-Tag: noindex, nofollow
/_next/static/*
  Cache-Control: public, max-age=31536000, immutable
/images/*
  Cache-Control: public, max-age=604800
H
rm -f out/images/city-delhi.webp out/images/city-gurugram.webp out/images/city-ghaziabad.webp out/images/city-lucknow.webp out/images/city-ahmedabad.webp
rm -rf "$OUT"; mkdir -p "$(dirname "$OUT")"; cp -r out "$OUT"
echo "Static preview written to $OUT"
