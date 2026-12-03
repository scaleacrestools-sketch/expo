#!/usr/bin/env bash
# Re-download the ORIGINAL official assets listed in asset-manifest.json into
# source-assets/ (git-ignored). These are the only inputs to the scene videos.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p source-assets
node -e '
const m = require("./asset-manifest.json");
for (const a of m.assets) if (a.sourceFile && a.sourceUrl) console.log(a.sourceFile + "\t" + a.sourceUrl);
' | while IFS=$'\t' read -r file url; do
  if [ ! -s "source-assets/$file" ]; then
    echo "fetch $file"
    curl -fsSL -A "Mozilla/5.0 (asset-sync)" -o "source-assets/$file" "$url"
  fi
done
echo "done"
