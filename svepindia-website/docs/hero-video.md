# Homepage hero showreel

The homepage hero plays one seamless 12.6-second loop of three moving scenes. Every frame comes from moving
footage: SVEP's own event photographs animated with Higgsfield image-to-video. Since 15 December 2026 the
loop contains **no still-photo pans or zooms** (the earlier Ken Burns scenes were removed). There is no stock
footage, no third-party footage and nothing from imagination.com.

Rebuild everything with `TMPDIR=<scratch dir> bash scripts/build-showreel.sh`.

## Files

| File | Use | Spec |
|---|---|---|
| `assets-source/video/svep-brand-showreel-master.mp4` | Editing master (not served) | 1920×1080, 24 fps, H.264 CRF 15, 12.6 s, no audio |
| `public/video/svep-hero-desktop.webm` | Desktop, preferred | 1920×1080, VP9, ~3.7 MB |
| `public/video/svep-hero-desktop.mp4` | Desktop fallback | 1920×1080, H.264, faststart, ~4.6 MB |
| `public/video/svep-hero-mobile.webm` | Portrait phones, preferred | 720×1280, VP9, ~1.8 MB |
| `public/video/svep-hero-mobile.mp4` | Portrait phones, fallback | 720×1280, H.264, faststart, ~2.2 MB |
| `public/video/svep-hero-poster.webp` | Desktop poster / no-JS / reduced motion | 1920×1080 |
| `public/video/svep-hero-poster-mobile.webp` | Mobile poster | 720×1280 |
| `assets-source/video/clips/` | Raw Higgsfield clips and their start frames | 1280×720 (scene 1: 1280×704), 24 fps, 5 s |

None of the files has a watermark, a baked-in headline, subtitles or audio. A 4K master is **not** possible
from these sources: the clips are native 720p, so 1080p is the honest ceiling.

## Scenes

The scene timing in `src/content/showreel.ts` must match the file (0.8 s crossfades).

| # | Fade-in starts | Scene | Motion |
|---|---|---|---|
| 1 | 0.0 s | FMC Surge Conference | Higgsfield image-to-video: slow dolly towards the stage |
| 2 | 3.4 s | BUSY Partner Connect 2020 | Higgsfield image-to-video: slow lateral slide |
| 3 | 7.6 s | Smart Vision award ceremony | Higgsfield image-to-video: slow push-in |
| — | 11.8 s | Fades back into scene 1 | The last frame matches the first, so the loop has no jump or black frame |

The loop is cut as: scene 1 from 0.8 s to 5 s, scene 2, scene 3, then scene 1 from 0 to 0.8 s. The final
crossfade therefore lands exactly on the opening frame.

**Mobile 9:16 is composed separately, scene by scene, not centre-cropped.** In scene 1 the frame follows the
presenter across the stage. In scene 2 it holds on the speaker. In scene 3 it holds on the centre of the award group.

**Grade:** slightly lifted contrast, lower saturation, navy-leaning shadows and highlights rolled off to 84 %, so
the three different venues read as one film and the white headline stays legible.

On screen, the hero caption names each scene and says "SVEP event photograph, motion added with AI". AI-assisted
motion is never presented as documentary footage.

## Higgsfield generation

- Access: the Higgsfield MCP integration authorised in this session. No
  API key is stored in the repository.
- Model: `grok_video_v15_lite`, image-to-video (start image), 5 s, 720p,
  16:9. Each clip cost 5 credits, so 15 credits were used. On 15 December
  2026 the account held 0.56 credits, not enough for any new clip or image.
- Prompts (all three end with "Realistic, natural lighting, no new
  people, no new text, no effects."):
  1. "Documentary footage of a corporate conference. Very slow, smooth cinematic dolly forward toward the stage. The presenter walks slowly across the stage, stage lights shimmer softly, the audience stays seated. Keep the stage, LED screens, logos and text exactly as they are."
  2. "Documentary footage of a business conference in a hotel ballroom. Very slow, smooth lateral camera slide from left to right. The speaker on stage gestures naturally, the seated audience listens with small natural movements. Keep the stage backdrop, screens, logos and text exactly as they are."
  3. "Documentary footage of an award ceremony group photo on stage. Very slow, smooth camera push-in. The award recipients hold their plaques, smile and shift slightly as for a photo, balloons sway gently. Keep faces, clothing, plaques, backdrop and text exactly as they are."

### Known limitations, for client review

- The Higgsfield clips are native 720p, upscaled to 1080p with Lanczos.
  They are softer than native 1080p footage.
- In scene 1 (FMC Surge) the model added out-of-focus audience members
  in the foreground, one of them holding up a phone, despite the "no new
  people" instruction. The stage, screens and FMC branding are
  unchanged. If the client objects, drop scene 1 from `scripts/build-showreel.sh`
  (the loop then runs scenes 2 and 3) or replace it with a new clip.
- Screens, backdrops and logos were reviewed on sampled frames of the
  three clips. Small on-screen text in AI frames can soften or shimmer,
  so the client should review the clips before launch.
- A genuine filmed showreel from SVEP should replace these scenes when
  one is available. Keep the same file names and timings, or update
  `showreel.ts`.

## How the master was built

See `scripts/build-showreel.sh`. It holds the exact trims, crossfade offsets, framing, grade and export settings.

## Player behaviour (`src/components/Hero.tsx`)

- The video autoplays muted, loops and plays inline, with `preload="metadata"`.
  The poster shows until the first frame is ready.
- The source is chosen at runtime. Portrait screens up to 760 px wide get
  the mobile file, other screens the desktop file, each as WebM VP9 when supported, otherwise MP4.
- Previous and next seek to the next scene's crossfade inside the one
  file, so a change never shows a blank frame. The counter follows the
  playhead.
- Pause and play use `aria-pressed`. The left and right arrow keys work on
  the control group. Manual scene changes are announced through a polite
  live region.
- `prefers-reduced-motion` and Save-Data turn off autoplay and show the
  poster with a play button. The video also pauses when it scrolls off
  screen, and a manual pause is never overridden.
