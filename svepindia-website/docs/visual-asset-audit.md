# Homepage visual asset audit, 16 December 2026

**How this was audited**
- Every image and video on the homepage was checked at its display size on a 1440 px wide desktop, and on a 390 px phone.
- The figures below were measured on the files themselves:
  - "Clipped" is the share of pixels at pure white, which is lost highlight detail that no edit can recover.
  - "Edge energy" is a relative sharpness figure (higher is crisper). It is only comparable between images of similar content.
- The scores are an internal benchmark, not an independent rating.

**Status labels**

| Status | Meaning |
|---|---|
| KEEP | Already meets the standard |
| ENHANCE | Genuine photo, now edited |
| REPLACE | Unsuitable for its current place |
| GENERATE | New concept visual needed (blocked: no Higgsfield credits) |
| SOURCE REQUIRED | A genuine, high-quality SVEP asset is missing |

## Blocker for every GENERATE item

**Credits**
- On 16 December 2026 the Higgsfield account held **0.56 credits**.
- Current quotes:
  - one 5 s video clip (default model `seedance_2_5`, 16:9): **35 credits**
  - one image (default model `gpt_image_2_6`): **1 credit**
- Nothing can be generated until credits are added.

**What the full brief needs, with 2 candidates per asset so the best one can be chosen**

| Asset | Count × candidates | Credits |
|---|---|---|
| Showreel clips | 8 clips × 2 | about 560 |
| Service images | 10 × 2 | about 20 |
| About image | 2 | about 2 |
| Contact image | 2 | about 2 |
| Insight covers | 2 × 2 | about 4 |
| School Expo images | 6 × 2 | about 12 |
| **Total** | | **about 600** |

The bare minimum (one candidate each) is **about 300 credits**.

**Missing references**
- These were not in this session: "Screen Recording 2026-12-15 130111.mp4", "homepage-preview-desktop(1).mp4" and "homepage-walkthrough-desktop(1).mp4".
- imagination.com returns 403 to automated browsers, so it could not be inspected.

## Video

| Asset | Section | Source | Resolution | Findings | Status |
|---|---|---|---|---|---|
| `public/video/svep-hero-*` (12.6 s loop) | Hero | 3 Higgsfield image-to-video clips made from SVEP photos | 1280×720 native, shown at 1920×1080 | Moving footage, seamless loop. But only 3 scenes, all conference or award stages. The upscale from 720p is soft. The BUSY scene is a bright white stage that weakens the headline. Below the 30–35 s, 8-scene brief. | **GENERATE**: 8 new scenes (prompts in `docs/art-direction-upgrade-report.md` §5) |
| — | Hero | Genuine filmed SVEP event footage | — | None exists in the repository or on svepindia.com | **SOURCE REQUIRED** |

## Images on the homepage

| Asset | Section | Source | Original | Shown at (1440 desktop) | Ratio | Exposure | Sharpness / quality | Authentic | Action | Status |
|---|---|---|---|---|---|---|---|---|---|---|
| `hero/smart-vision-team` | Introduction | SVEP banner w5.jpg | 5834×1750 (crop) | was full-bleed 1440 wide, now ~780 wide | 16:9 crop | Balanced, 0 % clipped | Good. Ordinary group composition | Yes | Reduced from dominant full-bleed to a captioned team image | **ENHANCE** (layout). **GENERATE** a premium production image for the dominant slot |
| `hero/conference-stage` → `enhanced/fmc-surge-stage` | Featured project 1 (full-bleed) | SVEP banner website_banner-03 | 4317×1475 crop of a 5834 banner | 1440 wide | 2.9:1 | Dark stage, 0.2 % clipped | Soft (edge energy 608). The banner photo itself is soft; no higher-resolution original exists | Yes | Exposure +4 %, highlight roll-off, local contrast, fine sharpening | **ENHANCE** (done). **SOURCE REQUIRED**: original camera file |
| `gallery/busy-partner-connect-stage` → `enhanced/busy-partner-connect-stage` | Featured project 2 | SVEP gallery b8.jpeg | 1280×853 | ~900 wide | 3:2 | **16.7 % clipped** (white stage set) | Crisp at this size | Yes | Exposure −10 %, highlight shoulder, mid-contrast, tighter crop. Pure-white areas cannot be recovered and were not reconstructed | **ENHANCE** (done) |
| `gallery/rotary-district-3012-ceremony` → `enhanced/district-3012-ceremony` | Featured project 3 | SVEP corporate1.jpg | 2806×2210 | ~900 wide | 4:3 | 6.3 % clipped (LED wall) | Good | Yes | Highlight roll-off, slight contrast, crop tightened on the line-up | **ENHANCE** (done) |
| `events/smart-franchise-expo-noida-2024` | Featured project 4 | SVEP promotional banner | 1728×527 | ~1000 wide, framed on navy | 3.3:1 | — | Sharp, but it is a poster with baked-in text | Yes (artwork) | Shown smaller as "Campaign artwork", not as a cover photo | **SOURCE REQUIRED**: genuine exhibition photographs |
| `services/*` (10 images) | Services | SVEP photos reused across services | various | ~700 wide | 5:6 crop | various | Reuse: the same conference photos stand in for unrelated services (MICE, Fashion, Virtual, Brand Promotion) | Yes | — | **GENERATE**: one concept per service (10) |
| `events/school-expo-hall` | School Expo | AI concept (event's own site) | 1920×1074 | 1440 wide | 21:10 crop | Balanced | Good, realistic | Concept, labelled | — | **KEEP** (labelled). **GENERATE** the 6 extra School Expo concepts in the brief |
| `events/school-expo-consult` | School Expo | AI concept | 1920×1074 | ~780 wide | 3:2 | Balanced | Slightly soft (453) | Concept, labelled | — | **KEEP** |
| `events/school-expo-carnival` | School Expo | AI concept | 1920×1074 | ~440 wide | 4:5 crop | Balanced | Good | Concept, labelled | — | **KEEP** |
| `gallery/awards-ceremony-smart-vision` | Gallery | SVEP b1 | 1600×1066 | ~820 wide | 3:2 | Balanced | Good | Yes | — | **KEEP** |
| `gallery/mp-products-lamp-lighting` | Gallery | SVEP b6 | 1024×683 | ~440 wide | 4:5 crop | Balanced | Fine at this size | Yes | — | **KEEP** |
| `gallery/district-training-camp` | Gallery | SVEP b7 | 1040×692 | ~600 wide | 5:4 | Dark, 1 % clipped | **Soft (402)**, dim hall | Yes | Move to the gallery page only | **REPLACE** on homepage when a better genuine image exists |
| `gallery/busy-partner-connect-group` | Gallery | SVEP b10 | 1600×1082 | ~700 wide | 3:2 | Balanced | Good, but a group photo | Yes | — | **KEEP** (small) |
| `gallery/venue-exhibition-floor` | Gallery | SVEP slider t1 | 1080×1080 | ~440 wide | 1:1 | Balanced | Soft (483), venue unknown | Yes | — | **KEEP** (small). **SOURCE REQUIRED**: venue name |
| `gallery/audience-seminar` | Gallery | SVEP b2 | 1600×1066 | ~820 wide | 3:2 | Balanced | Good, but casual audience snapshot | Yes | — | **KEEP** |
| `services/wedding-mandap` | Insights (Goa post) | SVEP banner | 4668×1400 | ~640 wide | 3:2 crop | Bright, 0 % clipped | Good, but generic décor rather than a Goa venue | Yes | — | **GENERATE** an editorial destination-venue cover (no named venue) |
| `gallery/wedding-decor-collage` | Insights | SVEP collage | 694×440 | ~640 wide | 3:2 | **15.8 % clipped** | Collage, low resolution | Yes | — | **REPLACE / GENERATE** |
| `gallery/venue-stage-setup` | Contact | SVEP slider t5 | 1080×1080 | ~720 wide | half-width | Dark, 3.6 % crushed | **Soft (263)** | Yes | — | **GENERATE** the closing-section visual from the brief |

## Summary

| Status | Count | Notes |
|---|---|---|
| KEEP | 9 | |
| ENHANCE | 4 | All done in this round |
| GENERATE | 21 | Blocked by credits |
| SOURCE REQUIRED | 4 | Filmed footage, FMC original files, Franchise Expo photographs, exhibition venue name |

`scripts/enhance-photos.py` re-creates every edit from the untouched originals.
