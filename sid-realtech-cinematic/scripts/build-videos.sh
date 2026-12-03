#!/usr/bin/env bash
# Render every scene (desktop 1920x1080 + mobile 1080x1920, MP4 + WebM, 30 fps)
# from the original stills. Requires python3 with Pillow and ffmpeg (libx264, libvpx-vp9).
set -euo pipefail
cd "$(dirname "$0")/.."
bash scripts/fetch-source-assets.sh
python3 scripts/render_scenes.py "$@"
node scripts/check-assets.mjs
