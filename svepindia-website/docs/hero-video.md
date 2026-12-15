# Homepage hero showreel

The homepage hero plays one continuous 26-second showreel built from
SVEP's own event photographs. There is no stock footage, no third-party
footage and nothing from imagination.com.

## Files

| File | Use | Spec |
|---|---|---|
| `assets-source/video/svep-hero-master.mp4` | Editing master (not served) | 1920×1080, 24 fps, H.264 CRF 17, 26.0 s, no audio |
| `public/video/svep-hero-desktop.webm` | Desktop, preferred | 1920×1080, VP9 CRF 45, ~3.3 MB |
| `public/video/svep-hero-desktop.mp4` | Desktop fallback | 1920×1080, H.264 CRF 30, faststart, ~4.2 MB |
| `public/video/svep-hero-mobile.mp4` | Portrait phones | 720×1280 centre crop, H.264, ~2.1 MB |
| `public/video/svep-hero-poster.webp` | Desktop poster / no-JS / reduced motion | 1920×1080 |
| `public/video/svep-hero-poster-mobile.webp` | Mobile poster | 720×1280 |
| `assets-source/video/clips/` | Raw Higgsfield clips and 16:9 start frames | — |

None of the files has a watermark, a baked-in headline, subtitles or audio.

## Scenes

The scene timing in `src/content/showreel.ts` must match the file: 4.2 s
per scene with 0.8 s crossfades.

| # | Start | Scene | Source photograph | Motion |
|---|---|---|---|---|
| 1 | 0.0 s | FMC Surge Conference | website banner (FMC Surge stage) | Higgsfield image-to-video |
| 2 | 4.2 s | Exhibition floor | home slider image | Ken Burns pan (ffmpeg) |
| 3 | 8.4 s | BUSY Partner Connect 2020 | BUSY stage photograph | Higgsfield image-to-video |
| 4 | 12.6 s | M.P. Products ceremony | lamp-lighting photograph | Ken Burns pan (ffmpeg) |
| 5 | 16.8 s | Smart Vision award ceremony | award group photograph | Higgsfield image-to-video |
| 6 | 21.0 s | Seminar audience | seminar audience photograph | Ken Burns pan (ffmpeg) |

On screen, the hero caption names each scene. Scenes animated with AI
carry the note "SVEP event photograph, motion added with AI". This way
AI-assisted motion is never presented as documentary footage.

## Higgsfield generation

- Access: the Higgsfield MCP integration authorised in this session. No
  API key is stored in the repository.
- Model: `grok_video_v15_lite`, image-to-video (start image), 5 s, 720p,
  16:9. Each clip cost 5 credits, so 15 credits were used. About 4.5
  credits remain on the account, which is not enough for another clip at
  1080p (20 credits).
- Prompts (all three end with "Realistic, natural lighting, no new
  people, no new text, no effects."):
  1. "Documentary footage of a corporate conference. Very slow, smooth cinematic dolly forward toward the stage. The presenter walks slowly across the stage, stage lights shimmer softly, the audience stays seated. Keep the stage, LED screens, logos and text exactly as they are."
  2. "Documentary footage of a business conference in a hotel ballroom. Very slow, smooth lateral camera slide from left to right. The speaker on stage gestures naturally, the seated audience listens with small natural movements. Keep the stage backdrop, screens, logos and text exactly as they are."
  3. "Documentary footage of an award ceremony group photo on stage. Very slow, smooth camera push-in. The award recipients hold their plaques, smile and shift slightly as for a photo, balloons sway gently. Keep faces, clothing, plaques, backdrop and text exactly as they are."

### Known limitations, for client review

- The Higgsfield clips are native 720p, upscaled to 1080p with Lanczos.
  They are a little softer than the Ken Burns scenes.
- In scene 1 (FMC Surge) the model added out-of-focus audience members
  in the foreground, one of them holding up a phone, despite the "no new
  people" instruction. The stage, screens and FMC branding are
  unchanged. If the client objects, replace this scene with a Ken Burns
  move on the same photograph (ffmpeg only, no credits).
- Screens, backdrops and logos were reviewed on sampled frames of the
  three clips. Small on-screen text in AI frames can soften or shimmer,
  so the client should review the clips before launch.
- A genuine filmed showreel from SVEP should replace these scenes when
  one is available. Keep the same file names and timings, or update
  `showreel.ts`.

## How the master was built

```bash
# Ken Burns scene (illustrative: 5 s, slow zoom from a 5760-wide upscale)
ffmpeg -loop 1 -i s4.jpg -vf "scale=5760:-1,zoompan=z='min(zoom+0.0006,1.08)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=120:s=1920x1080:fps=24" -t 5 -c:v libx264 -crf 16 kb4.mp4

# Join six 5 s clips with 0.8 s crossfades (offsets 4.2, 8.4, 12.6, 16.8, 21.0)
# then grade for headline legibility:
#   eq=contrast=1.05:saturation=0.92,curves=all='0/0 0.5/0.42 1/0.76'

# Web exports
ffmpeg -i svep-hero-master.mp4 -an -c:v libx264 -crf 30 -preset slow -movflags +faststart svep-hero-desktop.mp4
ffmpeg -i svep-hero-master.mp4 -an -c:v libvpx-vp9 -crf 45 -b:v 0 -row-mt 1 svep-hero-desktop.webm
ffmpeg -i svep-hero-master.mp4 -an -vf "crop=608:1080,scale=720:1280" -c:v libx264 -crf 30 -movflags +faststart svep-hero-mobile.mp4
```

## Player behaviour (`src/components/Hero.tsx`)

- The video autoplays muted, loops and plays inline, with `preload="metadata"`.
  The poster shows until the first frame is ready.
- The source is chosen at runtime. Portrait screens up to 760 px wide get
  the mobile MP4. Other screens get WebM VP9 when supported, otherwise MP4.
- Previous and next seek to the next scene's crossfade inside the one
  file, so a change never shows a blank frame. The counter follows the
  playhead.
- Pause and play use `aria-pressed`. The left and right arrow keys work on
  the control group. Manual scene changes are announced through a polite
  live region.
- `prefers-reduced-motion` and Save-Data turn off autoplay and show the
  poster with a play button. The video also pauses when it scrolls off
  screen, and a manual pause is never overridden.
