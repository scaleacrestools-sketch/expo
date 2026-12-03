#!/usr/bin/env bash
# Build a static copy of the site for Netlify Drop (drag-and-drop deploy, no build step).
# Output: Ellington-86-Netlify-Ready.zip containing index.html, _next/, videos/, assets/, _headers.
set -euo pipefail
cd "$(dirname "$0")/.."
# The Basic-auth gate needs a server; static hosting can't run it. Restore it afterwards.
mv src/proxy.ts /tmp/e86-proxy.ts.bak
trap 'mv /tmp/e86-proxy.ts.bak src/proxy.ts' EXIT
rm -rf out
STATIC_EXPORT=1 NEXT_PUBLIC_ALLOW_INDEXING=false npx next build
cat > out/_headers <<'H'
/*
  X-Robots-Tag: noindex, nofollow
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
/videos/*
  Cache-Control: public, max-age=604800, stale-while-revalidate=86400
/assets/*
  Cache-Control: public, max-age=604800, stale-while-revalidate=86400
H
rm -f Ellington-86-Netlify-Ready.zip
(cd out && zip -qr -9 ../Ellington-86-Netlify-Ready.zip . -x '*.DS_Store')
ls -la Ellington-86-Netlify-Ready.zip
