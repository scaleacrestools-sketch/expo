# Ellington 86 · SID Realtech — cinematic website

A video-first, scroll-driven website for **Ellington 86 by SID Realtech** (Sector 86, Faridabad).
Every visual is an original official rendering. Scene videos are camera moves over those
stills: crops, pans, push-ins and cross-fades only. No architecture, interior or surrounding
is generated, altered or replaced.

Stack: Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · GSAP + ScrollTrigger ·
native HTML5 video · Lucide icons · FFmpeg · Netlify.

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build (type-checks)
npm run audit:assets # verifies every scene video, poster and referenced path exists
```

Node 20.9+ is required (Netlify uses Node 22).

## How the experience works

| Piece | File |
| --- | --- |
| Verified project facts and feature flags | `src/data/project.ts` |
| Scene order, scroll lengths and captions | `src/data/scenes.ts` |
| Full-screen scene: poster, lazy video, captions, dip-to-black | `src/components/cinematic/CinematicScene.tsx` |
| Scroll progress → `video.currentTime`, slow-seek fallback | `src/hooks/useScrollVideo.ts` |
| Desktop vs mobile composition, reduced motion, data saver | `src/hooks/useDeviceVideo.ts` |
| Camera paths per scene (source image + start/end framing) | `scripts/scenes.json` |
| Renderer (Pillow sub-pixel crops piped to FFmpeg) | `scripts/render_scenes.py` |

- **One ScrollTrigger per scene.** It drives both the video time and a single GSAP caption
  timeline, so there are no competing timelines. Everything is created in effects and
  killed or reverted on unmount.
- **Pinning.** Each scene's stage is `position: sticky` inside a tall section, and its
  progress comes from ScrollTrigger. Sticky pinning avoids the pin-spacer jumps that
  ScrollTrigger's `pin` causes with mobile browser address bars.
- **Seams.** Consecutive scenes overlap by one viewport and dip through the near-black
  stage colour, so there are no white flashes and no dead scroll between scenes.
- **Loading.** The first scene's poster is preloaded per breakpoint. Other scenes attach
  their video sources only when within about 1.5 viewports. Only the variant for the
  current screen shape is ever requested. MP4 (H.264) is listed first, WebM (VP9) second.
- **Fallbacks.**
  - Reduced motion or data saver: still posters only, captions still reveal.
  - Slow seeking (average seek latency above 220 ms): the scene switches to muted looped playback.
  - Video error: the poster stays.
- **Mobile.** Videos are `muted` and `playsInline`. They are primed with one `play()` and
  `pause()` so iOS Safari paints seeked frames. Mobile cuts are composed separately as 9:16
  framings of the same stills, not crops of the desktop video.
- **Skip intro.** The opening has *Explore* and *Skip intro*, and navigation scrolls to
  each scene with GSAP `ScrollTo`.

## Regenerating the scene videos

```bash
pip install pillow       # ffmpeg with libx264 and libvpx-vp9 must be on PATH
npm run videos           # fetches originals into source-assets/, renders all scenes, audits
python3 scripts/render_scenes.py s05-interior --variant mobile   # one scene / one variant
```

Output per scene and variant: `public/videos/{desktop|mobile}/<scene>.mp4` and `.webm`
(30 fps, GOP of 15 frames for responsive seeking, no audio) plus a WebP poster in
`public/assets/posters/`. Desktop is 1920×1080, mobile is 1080×1920.

To change a camera move, edit `scripts/scenes.json`. In each `from`/`to`, `cx` and `cy` are
the frame centre and `w` is the frame width, all as fractions of the source image. Keep
moves slow, and keep the full facade or crown in frame where the scene is about the tower.

## Content rules this codebase enforces

- Facts live only in `src/data/project.ts`, each traceable to `asset-manifest.json`.
  Travel times are exactly as published by SID Realtech.
- `flags.floorPlansAvailable` is **false**. The only published plan is blurred and is the
  same file for 3 BHK and 4 BHK. Add the client's plans to `floorPlans` and flip the flag
  to show the zoom-and-pan viewer.
- Lead capture is **off**. The enquiry form renders with disabled fields and points
  visitors to phone or WhatsApp. To enable it after approval, set both
  `NEXT_PUBLIC_LEAD_CAPTURE_ENABLED=true` and `NEXT_PUBLIC_LEAD_ENDPOINT`. A thank-you
  message appears only after that endpoint returns 2xx. UTM, `gclid` and `fbclid` are kept
  for the session and sent with the lead.
- Indexing is **off** (`noindex`, robots disallow) until `NEXT_PUBLIC_ALLOW_INDEXING=true`.

## Deploying to Netlify

The preview runs on the Netlify project `ellington-86-cinematic-preview` (team `scaleacres`)
at https://ellington-86-cinematic-preview.netlify.app.

- **Private access.** Netlify's site-level password protection is enabled for all deploys.
  The password is shared outside the repository. As a second, plan-independent option,
  setting the `PREVIEW_PASSWORD` environment variable turns on the HTTP Basic auth gate in
  `src/proxy.ts`.
- **Runtime.** `netlify.toml` pins `@netlify/plugin-nextjs`. Without it, upload-based
  deploys published the raw `.next` folder with no server runtime, and `/` returned 404.
- **Going public.** After client approval, turn off password protection, remove
  `PREVIEW_PASSWORD` if set, and set `NEXT_PUBLIC_ALLOW_INDEXING=true`.

To connect the repository for continuous deploys, set **Base directory** to
`sid-realtech-cinematic`; the build command and publish directory come from `netlify.toml`.
The CLI also works from this folder:

```bash
npx netlify-cli deploy --build             # draft deploy
npx netlify-cli deploy --build --prod      # production
```

Scene media is roughly 80–90 MB across both formats, well within Netlify's limits. Each
visitor downloads about 2–4 MB per scene they reach. If the media library grows, move
`public/videos` to a CDN and update `videoSources` in `src/lib/assets.ts`.

## Netlify Drop (drag-and-drop) package

```bash
bash scripts/build-drop.sh   # writes ellington-86-netlify-drop.zip
```

This makes a fully static export with no server. Drag the zip onto https://app.netlify.com/drop.
A static site cannot run the Basic-auth gate, so turn on Netlify password protection for
the new site straight after the drop (Site configuration > Access & security).

## Assets, gaps and fallbacks

`asset-manifest.json` lists every official file found, with its source URL, type, use or
exclusion reason, and local path, plus the list of assets still needed from the client.
Original source files are not committed. `scripts/fetch-source-assets.sh` downloads them
again.
