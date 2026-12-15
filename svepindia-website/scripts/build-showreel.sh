#!/usr/bin/env bash
# Builds the homepage hero loop from the three genuinely moving clips in assets-source/video/clips.
# No still-photo pans: every frame comes from footage that moves. See docs/hero-video.md.
set -euo pipefail
cd "$(dirname "$0")/.."
C=assets-source/video/clips
A=$C/higgsfield-01-fmc-surge-conference.mp4
B=$C/higgsfield-02-busy-partner-connect-stage.mp4
D=$C/higgsfield-03-award-ceremony.mp4
OUT=public/video
MASTER=assets-source/video/svep-brand-showreel-master.mp4
GRADE="eq=contrast=1.06:saturation=0.9:gamma=0.96,colorbalance=bs=0.05:bm=0.02:rh=0.02,curves=all='0/0 0.5/0.44 1/0.84'"
F=0.8   # crossfade length (s)

# One graph builds both framings. Loop order: A(0.8→5) · B · C · A(0→0.8), so the last frame flows into the first.
build () { # $1 = per-clip framing filters (A;B;D), $2 = output size, $3 = output file
  ffmpeg -v error -y -i "$A" -i "$B" -i "$D" -filter_complex "
    [0:v]$(echo "$1" | cut -d'|' -f1),split[a1][a2];
    [a1]trim=0.8:5.0,setpts=PTS-STARTPTS,$GRADE,fps=24,format=yuv420p[at];
    [a2]trim=0:0.8,setpts=PTS-STARTPTS,$GRADE,fps=24,format=yuv420p[ah];
    [1:v]trim=0:5.0,setpts=PTS-STARTPTS,$(echo "$1" | cut -d'|' -f2),$GRADE,fps=24,format=yuv420p[b];
    [2:v]trim=0:5.0,setpts=PTS-STARTPTS,$(echo "$1" | cut -d'|' -f3),$GRADE,fps=24,format=yuv420p[d];
    [at][b]xfade=transition=fade:duration=$F:offset=3.4[x1];
    [x1][d]xfade=transition=fade:duration=$F:offset=7.6[x2];
    [x2][ah]xfade=transition=fade:duration=$F:offset=11.8,trim=0:12.6,setpts=PTS-STARTPTS[v]" \
    -map "[v]" -an -c:v libx264 -crf 15 -preset slow -pix_fmt yuv420p "$3"
}

# Desktop 16:9: cover 1920x1080 with Lanczos and a light sharpen (sources are 720p).
D169="scale=1964:1080:flags=lanczos,crop=1920:1080,unsharp=5:5:0.6"
build "$D169|$D169|$D169" 1920x1080 "$MASTER"

# Mobile 9:16, composed per scene: the frame follows the presenter in scene 1, holds on the
# speaker in scene 2 and on the centre of the award group in scene 3.
M1="crop=405:704:'min(max(0,iw*(0.30+0.045*t)-202),iw-405)':0,scale=720:1280:flags=lanczos,unsharp=5:5:0.5"
M2="crop=405:720:'iw*0.40-202':0,scale=720:1280:flags=lanczos,unsharp=5:5:0.5"
M3="crop=405:720:'iw*0.50-202':0,scale=720:1280:flags=lanczos,unsharp=5:5:0.5"
build "$M1|$M2|$M3" 720x1280 "${TMPDIR:-/tmp}/svep-mobile-master.mp4"

ffmpeg -v error -y -i "$MASTER" -an -c:v libx264 -crf 29 -preset slow -profile:v high -movflags +faststart "$OUT/svep-hero-desktop.mp4"
ffmpeg -v error -y -i "$MASTER" -an -c:v libvpx-vp9 -crf 46 -b:v 0 -row-mt 1 -deadline good "$OUT/svep-hero-desktop.webm"
ffmpeg -v error -y -i "${TMPDIR:-/tmp}/svep-mobile-master.mp4" -an -c:v libx264 -crf 27 -preset slow -movflags +faststart "$OUT/svep-hero-mobile.mp4"
ffmpeg -v error -y -i "$MASTER" -frames:v 1 -c:v libwebp -quality 82 "$OUT/svep-hero-poster.webp"
ffmpeg -v error -y -i "$OUT/svep-hero-mobile.mp4" -frames:v 1 -c:v libwebp -quality 82 "$OUT/svep-hero-poster-mobile.webp"
ls -la "$MASTER" "$OUT"
ffmpeg -v error -y -i "${TMPDIR:-/tmp}/svep-mobile-master.mp4" -an -c:v libvpx-vp9 -crf 40 -b:v 0 -row-mt 1 -deadline good "$OUT/svep-hero-mobile.webm"
