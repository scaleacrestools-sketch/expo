# Homepage art direction upgrade, 15 December 2026

Scope: the SVEP homepage only, as the brief asks ("Complete the homepage first"). Nothing has been deployed.
The work is on branch `claude/peaceful-dijkstra-eyqdgz`, for review on a local or staging build.

## 1. What could not be done, and why

| Brief item | Status | Reason |
|---|---|---|
| New 30–35 s Higgsfield showreel (8 scenes) | **Not generated** | The Higgsfield account holds **0.56 credits**. One 5 s clip at 720p cost 5 credits last time, so no clip or image can be generated. The prompts are ready in section 5. |
| 4K master | **Not possible** | The only moving footage is native 720p. The master is 1080p, the honest ceiling for these sources. |
| New AI images for the 12 service categories and insight covers | **Not generated** | Same credit limit. Existing genuine SVEP photographs are used instead (section 3). |
| Study "Screen Recording 2026-12-15 130111.mp4", "homepage-preview-desktop(1).mp4", "homepage-walkthrough-desktop(1).mp4" | **Not received** | These files did not reach this session. Only earlier recordings made by Claude exist in the repositories. |
| Study imagination.com | **Blocked** | The host was added to this environment's network allowlist, but imagination.com itself answers automated browsers with 403 Forbidden. The direction in the brief was followed instead. |

## 2. Hero: the loop now contains moving footage only

- Every frame is moving footage. The earlier loop pans and zooms three still photographs (Ken Burns), which the brief rules out, so those scenes were removed.
- **Three scenes, 12.6 s, seamless.** FMC Surge Conference, then BUSY Partner Connect 2020, then the Smart Vision award ceremony, with 0.8 s crossfades. The last frame fades back into the first, so there is no jump and no black frame.
- **The 9:16 mobile version is composed separately.** In scene 1 the frame follows the presenter, and in scenes 2 and 3 it holds on the subject. It is not a centre crop.
- **One grade across all three venues.** Navy-leaning shadows and rolled-off highlights.
- **New WebM VP9 file for phones** (`svep-hero-mobile.webm`, 1.8 MB). The player now prefers WebM on every screen and falls back to MP4.
- **Playback verified in Chromium** on desktop (1920 and 1440 wide) and on a 390 px phone: the video plays, autoplays muted and loops.
- **Unchanged:** the headline, its two-line composition, the coral outline, the controls, reduced-motion and Save-Data handling, and the AI-motion caption.
- **Rebuilding:** `scripts/build-showreel.sh` reproduces every file. Details are in `docs/hero-video.md`.
- **Short of the brief:** 12.6 s, not 30–35 s, and 3 scenes, not 8. More length needs new footage (section 5) or SVEP's own filmed video.

Delivered files:

| File | Spec |
|---|---|
| `assets-source/video/svep-brand-showreel-master.mp4` | Master: 1080p, 24 fps |
| `public/video/svep-hero-desktop.mp4` | 1920 × 1080, 4.6 MB |
| `public/video/svep-hero-desktop.webm` | 1920 × 1080, 3.7 MB |
| `public/video/svep-hero-mobile.mp4` | 720 × 1280, 2.2 MB |
| `public/video/svep-hero-mobile.webm` | 720 × 1280, 1.8 MB |
| `public/video/svep-hero-poster.webp` | Poster frame |
| `public/video/svep-hero-poster-mobile.webp` | Poster frame |

## 3. Section by section

| Section | Change |
|---|---|
| Header, footer | Unchanged (custom SVEP). |
| Introduction / About | Unchanged. |
| Featured projects | Projects 1–3 are unchanged genuine photographs. Smart Franchise Expo has no event photograph, so its promotional banner is no longer shown as a large cover: it now sits framed on navy and labelled "Campaign artwork". |
| Services | The image stage is larger (half the width, 5:6) with the same hover and crossfade interaction. |
| **School Expo (new featured section)** | Replaces the coral date card. It has a full-width cinematic exhibition image with the event logo and large date typography, the facts (dates, timings, venue), four actions and two supporting images. The four actions are **Visitor Registration, Book Your Stall, Sponsorship Enquiry and Explore Event**, each linking to the live School Expo website (all four return HTTP 200). Every image carries a "Concept visual" label. |
| Experience (stats) | Unchanged. The figures come from SVEP's site. |
| Gallery | Same asymmetric layout. It no longer repeats the team photograph or any featured-project cover. |
| Insights | The Goa post now uses a single wedding photograph instead of a collage. No new covers could be generated. |
| Contact | New split layout: navy panel with the call to action, plus a unique stage photograph that no longer repeats a gallery image. |

**Data correction.** The School Expo venue address now reads "MG Road (near Hari Parwat Crossing), Agra". This follows the client's latest instruction from the School Expo brief. The live School Expo site still says "Sanjay Place", so please confirm which is correct.

**Not changed:** URLs, SEO metadata, sitemap, tracking attributes (`data-track` on every event action), the enquiry form and the inner pages.

## 4. Checks run

- `tsc --noEmit`, `npm run lint` and `npm run build` all pass.
- No horizontal overflow at 390, 768 or 1440 px (`scrollWidth` equals the viewport each time).
- The hero video plays and loops in Chromium at desktop and mobile sizes.
- The School Expo links all return 200.
- No forms were submitted.

**Deliverables** in `deliverables/`:

| File | What it shows |
|---|---|
| `hero-preview-desktop-1920.mp4` | Hero with the real interface |
| `homepage-walkthrough-desktop-1440.mp4` | Full desktop walkthrough |
| `homepage-walkthrough-mobile-390.mp4` | Full mobile walkthrough |
| `homepage-full-desktop-1440.jpg` | Full-page desktop screenshot |
| `homepage-full-mobile-390.webp` | Full-page mobile screenshot |

**Known limitation:** the BUSY Partner Connect scene is a bright, white stage, so the white headline has less contrast there than in the other two scenes.

## 5. Ready to run once Higgsfield credits are added

**Cost estimate:** at the last observed price (5 credits per 5 s clip at 720p), 8 clips at 720p cost about 40 credits. At 1080p, where offered, expect about 160 credits.

**How to make the clips:**
- Generate image-to-video from a genuine SVEP photograph wherever one exists, so real projects stay authentic.
- Scenes 4, 5 and 8 have no SVEP source photograph. They would be conceptual and must be captioned as such on the site.

The master prompt is the one in the brief. Every scene prompt below ends with: "Realistic, natural lighting, no new text, no logos, no watermark, no effects."

| # | Source | Prompt |
|---|---|---|
| 1 | Text-to-video (concept) | Premium event entrance at night, architectural lighting in deep navy with soft coral-pink accents, slow forward dolly through the entrance towards a lit ballroom. |
| 2 | `hero/conference-stage` (FMC Surge) | Slow crane-up reveal of the conference stage and panoramic LED wall; presenter moves naturally; audience stays seated. |
| 3 | `gallery/venue-exhibition-floor` | Slow tracking shot along exhibition booths; visitors walk and talk naturally. |
| 4 | Text-to-video (concept) | Immersive brand activation: visitors interact with a navy LED installation, coral light accents, smooth lateral track. |
| 5 | `events/school-expo-hall` (already a concept) | Slow dolly down the exhibition aisle; parents and children talk with school representatives at stalls. |
| 6 | `gallery/awards-ceremony-smart-vision` | Close-up of a plaque, then a slow pull-back to the award group; gentle applause. |
| 7 | `gallery/busy-partner-connect-group` | Slow push-in on partners greeting one another; natural smiles and handshakes. |
| 8 | `gallery/rotary-district-3012-ceremony` | Wide crane reveal of the stage and LED backdrop, ending on a composition that matches scene 1 for the loop. |

**After generating:**
1. Add the clips to `scripts/build-showreel.sh` as more inputs (the same trim and crossfade pattern).
2. Extend `src/content/showreel.ts` with the new scenes.
3. Set the caption motion for each new scene.

## 6. Assets needed from SVEP

1. Any genuine filmed event footage (even phone video), ideally 1080p or 4K. This is the single biggest improvement available.
2. Original high-resolution photographs of the four featured projects, especially any real photographs of Smart Franchise Expo 2024.
3. High-resolution originals of `venue-stage-setup` and `venue-exhibition-floor`, which are only 1080 px today, and the name of the venue in each.
4. Photographs for services that have none of their own: MICE, Fashion Shows, Virtual Shows and Brand Promotion.
5. Confirmation of the School Expo venue line (Hari Parwat Crossing or Sanjay Place).
6. Higgsfield credits, if AI-generated supplementary footage and images are wanted (section 5).
