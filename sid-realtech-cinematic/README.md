# Ellington 86 — cinematic virtual experience

A single full-screen, scene-driven journey for SID Realtech's Ellington 86: sky → flight → approach → tower reveal → floor explorer → fly-in → residence tour → floor plans. It is not a scrolling page; the page never scrolls. One persistent `100dvh` stage changes state.

## Run

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build
npm run lint         # type-check
npm run audit:assets # every clip + poster the controller can request exists
```

Node 20.9+. Regenerating the clips needs Python 3 with Pillow and NumPy, and FFmpeg:

```bash
bash scripts/fetch-source-assets.sh   # downloads the originals listed in asset-manifest.json into source-assets/
npm run videos                        # renders every clip, desktop and mobile
```

## How it is built

| Part | File |
| --- | --- |
| Scene state machine (Zustand) | `src/scene/store.ts` |
| Scene → clip mapping, matched cuts, preload prediction | `src/scene/media.ts` |
| Floor geometry measured on the official render | `src/scene/floors.ts` |
| Two-layer video transition engine | `src/components/stage/VideoEngine.tsx` |
| Stage, scroll / touch / keyboard input | `src/components/stage/` |
| Site header and full-screen menu (shared by the experience and the pages) | `src/components/nav/SiteHeader.tsx`, `src/data/nav.ts` |
| Bottom sheet / side panel used by every scene | `src/components/ui/Sheet.tsx` |
| Information pages | `src/app/{residences,amenities,location,about,specifications,gallery,contact,privacy-policy,disclaimer}/` |
| Enquiry form (validated, demo mode) | `src/components/enquiry/EnquiryForm.tsx` |
| Per-scene panels and the SVG floor selector | `src/components/overlays/` |
| Verified project facts and feature flags | `src/data/project.ts` |
| Clip renderer | `scripts/render_experience.py` |

**Scene states:** `INTRO`, `CLOUD_FLIGHT`, `CITY_APPROACH`, `TOWER_REVEAL`, `BUILDING_EXPLORER`, `FLOOR_SELECTION`, `FACADE`, `FLOOR_FLY_IN`, `INTERIOR_TOUR`, `FLOOR_PLATE`, `UNIT_DETAILS`, `LIFESTYLE`, `LOCATION`, `ABOUT`, `CONTACT`.

**Video engine.** Two `<video>` elements stay mounted for the life of the page, over a poster layer. While one plays, the other preloads the clip most likely to come next. A scene change starts the idle layer and either crossfades or, where the previous clip's last frame equals the next clip's first frame (flight → approach → reveal → explorer, fly-in → arrival → living room), cuts on the first decoded frame. Only the desktop or the mobile file is ever requested, and only for scenes the visitor reaches.

**Input.** Scroll, swipe, arrow keys, Enter and Escape all drive the controller: start the journey, skip ahead, step floors, change rooms, go back. Floor selection and the fly-in are click-triggered. Deep links: `#explore`, `#tower`, `#residences`, `#tour`, `#tour-<room>` (living, dining, bedroom, balcony, view), `#plans`, `#lifestyle`, `#lifestyle-<amenity>`, `#aerial`. `#location`, `#about` and `#contact` redirect to their pages. Hash changes apply without a reload, and returning to the building never replays the intro.

**Layout.** The experience is one fixed full-screen stage (`100dvh`, safe-area aware); the information pages scroll normally. Scene panels are a bottom sheet (open / minimised / hidden) on portrait phones, portrait tablets and short landscape phones, and a side panel elsewhere. Phones in portrait get the 9:16 clips; every landscape screen gets the 16:9 clips. Text is at least 12px (body 14–16px), touch targets at least 44px, and panels are opaque enough to keep WCAG AA contrast over the brightest frame.

**Time of day.** Morning, Sunset and Evening are colour grades over the original render and are labelled as illustrative lighting. Afternoon is the render as published.

**Fallbacks.** With reduced motion or data saver on, no video is requested: the flight is skipped and scenes change as stills. If a clip fails to load, its still is shown and the journey continues. Ultra-wide and near-square screens letterbox instead of cropping, so the whole tower stays in frame.

## Clips

All in `public/videos/{desktop,mobile}/`, H.264 MP4, 30 fps, 1920×1080 and 1080×1920, with nothing baked in (no text, logos or buttons).

| # | Clip | Made from |
| --- | --- | --- |
| 01 | `c01-cloud-opening` (loop) | Procedural sky, illustrative |
| 02 | `c02-cloud-flight` | Procedural sky, illustrative |
| 03 | `c03-aerial-approach` | Cloud descent onto the official aerial render |
| 04 | `c04-tower-reveal` | Official aerial render |
| 05 | `c05-building-idle` (loop) | Official aerial render, light drift only |
| 06 | `c06-building-closeup` | Official elevation render |
| 07 | `c07-flyin-z1` … `z5` | Aerial render pushed to the chosen storeys, window mask into the official interior render |
| 08 | `c08-interior-arrival` | Official interior render |
| 09 | `c09-room-living`, `-dining`, `-view`, `-bedroom`, `-balcony` (loops) | Official interior render (living, dining, window); caption-free frames of the official film (bedroom, balcony) |
| 10 | `c10-amenity-*` (11 loops) | Official renders; caption-free frames and one real camera move from the official film; gym, seniors' lounge and parking from the official amenities gallery (flagged on screen for client confirmation) |
| — | `c11-location-aerial`, `c12-closing-evening`, `c13-about-street` | Official renders |

No frame is AI-generated and no architecture is redrawn: every building and interior shot is a camera move (crop, push, pan, blur, mask) over an original image. WebM is not produced; every target browser plays H.264 and a second format would double the deploy.

## Content rules

- Facts live in `src/data/project.ts` with their source. The RERA block was read from the Haryana RERA portal on 3 December 2026.
- `flags.unitBoundariesConfirmed` and `flags.floorPlansAvailable` are off: the only published plan image is blurred, and no floor-plate drawing is public. The plan viewer shows the published image as released and hides per-apartment outlines.
- The floor selector is labelled a concept preview. Its 14 levels are the balcony levels counted on the render, not official floor numbers.
- The enquiry form validates every field but runs in demonstration mode: a valid submission says plainly that nothing was sent and offers call and WhatsApp. It only posts when `NEXT_PUBLIC_LEAD_CAPTURE_ENABLED=true` and a real `NEXT_PUBLIC_LEAD_ENDPOINT` are set. It never shows a fake confirmation.
- Rooms with no official visual (entrance foyer, kitchen, additional bedrooms, bathroom) are listed but locked. Conflicts between the website and RERA (carpet areas, possession date, RERA wording, contact details, promoter name) are flagged for client review on `/residences`, `/specifications`, `/privacy-policy` and `/disclaimer`.
- `asset-manifest.json` lists every source file, where it is used, and what is still unverified or missing.

## 360° tour

`INTERIOR_TOUR` is a real spherical viewer (`src/components/pano/PanoramaViewer.tsx`, three.js). Each screen pixel is turned into a view ray and looked up in a 2:1 equirectangular panorama, so the view turns a full 360° horizontally and to the ceiling and floor. Two panoramas, each with its own camera, are blended: a lighting change keeps the viewing direction, a room change looks at the doorway, moves in and dissolves into the next room.

- Input: mouse drag, touch swipe, inertia, pinch, wheel, arrow keys, +/− buttons, reset, auto-rotate, full screen, optional device motion (asks permission on iOS).
- Rooms and doorways: `src/scene/content.ts` (`ROOMS`) plus `src/scene/panoramas.json`, which the renderer writes so doorway markers always match the pictures.
- Panoramas: `node scripts/panoramas/render.mjs` renders the nine rooms × four lighting states to `public/panoramas/` (4096×2048 and 2048×1024). `python3 scripts/panoramas/thumbs.py` makes the room thumbnails. Needs `source-assets/`.
- Three rooms (living room, master bedroom, balcony) show an official visual in the forward view inside a generated surround. Six rooms are generated concept rooms. All are labelled on screen; see `asset-manifest.json` → `panoramas`.
- Only the two blended panoramas plus a few recent ones stay on the GPU; neighbouring rooms are pre-fetched into the browser cache.

## Testing

`node scripts/qa/e2e.cjs <url> <outdir> <profile> [record]` clicks through the whole experience in Chromium (profiles: desktop, mobile, tablet, landscape, w320 … w430). Set `SITE_PW` for a password-protected preview.

Browser checks were run with Playwright (Chromium; Firefox and WebKit could not be downloaded in the build environment): a full journey test on desktop 1440×900, iPhone 13 portrait and landscape and a 768×1024 tablet, plus a layout audit (horizontal overflow, text under 12px, WCAG contrast, targets under 40px, console and HTTP errors) of every scene and page at 320, 360, 375, 390, 393, 414, 430, 768×1024, 1024×768, 844×390, 1440×900 and 1920×1080.

## Deploy (Netlify)

`netlify.toml` builds with `@netlify/plugin-nextjs`. The preview is not indexed (`NEXT_PUBLIC_ALLOW_INDEXING=false`) and should stay behind Netlify password protection until the client approves release.

For a drag-and-drop deploy, `bash scripts/build-drop.sh` writes a static copy to `Ellington-86-Netlify-Ready.zip`. A dropped site is public until a password is set in Netlify.
