# Image asset manifest

## Summary

- **26 raster images**, all **AI-generated** for this project with the Higgsfield image service (model id `gpt_image_2_6`), then resized and converted to WebP by `scripts/optimise-images.mjs` (sharp). Total size on disk: about 3.6 MB.
- **None of them is a photograph of a real event, venue, school, or person.** The first edition has not happened yet. The website labels them as concept visuals wherever they appear (hero caption, city grid, school categories, gallery, experience preview, terms page).
- **No image, logo or text was taken from any other exhibition website.** The competitor site named in the brief was read for business understanding only.
- City images depict well-known public landmarks or generic skylines to identify the city. They are captioned as illustrative and not as the event venue.
- Vector artwork (stall diagrams, School Passport, footer skyline, interim logo, favicon) is original SVG written in code: `src/components/illustrations.tsx`, `src/components/Footer.tsx`, `src/components/Logo.tsx`, `public/icon.svg`.
- `public/images/og-default.jpg` (1200×630) is a crop of the `heroHall` image with a plum wash and an orange bar, used for link previews.

## Files

| Key | File | Size | Weight | Used on |
|---|---|---|---|---|
| `heroHall` | `public/images/hero-hall.webp` | 1920×1074 | 186 KB | Homepage hero slide 1, Open Graph image |
| `heroConsult` | `public/images/hero-consult.webp` | 1920×1074 | 118 KB | Homepage hero slide 2, About inset, registration panel |
| `heroCarnival` | `public/images/hero-carnival.webp` | 1920×1074 | 201 KB | Homepage hero slide 3 |
| `familyAisle` | `public/images/family-aisle.webp` | 1050×1313 | 119 KB | About the platform (portrait) |
| `hero` | `public/images/hero.webp` | 1344×752 | 72 KB | Home hero, page heroes, Open Graph image |
| `agraHero` | `public/images/agra-hero.webp` | 1344×752 | 116 KB | Agra event hero |
| `counselling` | `public/images/counselling.webp` | 1168×880 | 81 KB | About section, Why Parents, exhibitor landing |
| `exhibitorStall` | `public/images/exhibitor-stall.webp` | 1168×880 | 113 KB | About inset, For Schools card |
| `daySchool` | `public/images/day-school.webp` | 1168×880 | 203 KB | School categories, For Parents card |
| `boardingSchool` | `public/images/boarding-school.webp` | 1168×880 | 241 KB | School categories |
| `preschool` | `public/images/preschool.webp` | 1168×880 | 117 KB | School categories |
| `hostel` | `public/images/hostel.webp` | 1168×880 | 166 KB | School categories |
| `carnivalGames` | `public/images/carnival-games.webp` | 1168×880 | 145 KB | Kids Carnival section and page |
| `drawing` | `public/images/drawing-competition.webp` | 1168×880 | 152 KB | Kids Carnival |
| `creative` | `public/images/creative-activities.webp` | 1168×880 | 143 KB | Kids Carnival |
| `talentShow` | `public/images/talent-show.webp` | 1168×880 | 54 KB | Kids Carnival |
| `familyFun` | `public/images/family-entertainment.webp` | 1344×752 | 120 KB | Kids Carnival background, experience preview |
| `networking` | `public/images/networking-lunch.webp` | 1344×752 | 139 KB | Principals’ Networking section |
| `awards` | `public/images/awards-trophy.webp` | 880×1168 | 51 KB | School Excellence Awards |
| `sponsorship` | `public/images/sponsorship-edtech.webp` | 1344×752 | 94 KB | Sponsors section, For Sponsors card |
| `cityAgra` | `public/images/city-agra.webp` | 880×1168 | 111 KB | Agra city card |
| `cityDelhi` | `public/images/city-delhi.webp` | 880×1168 | 180 KB | Delhi city card |
| `cityGurugram` | `public/images/city-gurugram.webp` | 880×1168 | 186 KB | Gurugram city card |
| `cityGhaziabad` | `public/images/city-ghaziabad.webp` | 880×1168 | 176 KB | Ghaziabad city card |
| `cityLucknow` | `public/images/city-lucknow.webp` | 880×1168 | 166 KB | Lucknow city card |
| `cityAhmedabad` | `public/images/city-ahmedabad.webp` | 880×1168 | 115 KB | Ahmedabad city card |

## Assets still needed from the organiser

| Asset | Why | Where it goes |
|---|---|---|
| Official logo (SVG preferred) | The header currently shows an interim typographic wordmark | `src/components/Logo.tsx`, `public/icon.svg` |
| Official brochure PDF | Enables the brochure download button; lets the floor plan be checked against the brochure page | `public/downloads/`, then set `brochureUrl` in `src/data/events.ts` |
| Approved floor plan | The current SVG plan is schematic | `buildAgraStalls()` in `src/data/events.ts`, then set `floorPlanApproved: true` |
| Real event photographs and video | Replace concept visuals after the first edition | `gallery` array of the event in `src/data/events.ts` |
| Logos of confirmed schools and sponsors | Shown only once participation is confirmed, with permission | `schools` array per event |

## Replacing an image

1. Put the new source PNG in a working folder and run `node scripts/optimise-images.mjs <that-folder>`.
2. Keep the same file name, or update `src/data/images.ts` (path, alt text, width, height).
3. If the new image is a real photograph, remove the concept-visual caption next to it.

## Prompts

Every prompt asked for original people and places, no text, no logos and no watermarks.

### `hero`: `hero.webp`

- **Alt text:** Concept visual: parents and children speaking with a school admission counsellor at an exhibition booth in a hotel convention hall
- **Aspect ratio requested:** 16:9
- **Prompt:** Premium commercial editorial photograph of a school admission exhibition inside a sophisticated indoor hotel convention hall in India. Indian parents with school-aged children talking with professional school admission counsellors at clean modern white-and-navy exhibition booths with warm lighting, carpeted aisle, soft depth of field. Natural expressions, realistic skin texture, realistic anatomy. Left third of the frame darker and less busy for text overlay. No readable text, no logos, no signage lettering, no watermark.

### `agraHero`: `agra-hero.webp`

- **Alt text:** Concept visual: a family walking into a school admission exhibition hall lined with stalls
- **Aspect ratio requested:** 16:9
- **Prompt:** Premium commercial editorial photograph: an Indian family, mother, father and two children aged about 6 and 11, walking happily into a bright modern exhibition hall with rows of neat octanorm exhibition stalls in navy blue and white, yellow accent details, other families browsing in background, warm welcoming light, shallow depth of field. Natural expressions, realistic anatomy. No readable text, no logos, no watermark.

### `counselling`: `counselling.webp`

- **Alt text:** Concept visual: parents and their daughter discussing admissions with a school counsellor
- **Aspect ratio requested:** 4:3
- **Prompt:** Premium commercial editorial photograph: Indian mother and father seated at a small table in an elegant exhibition booth, discussing with a professional female school admission counsellor in a navy blazer who shows them a plain brochure, their young daughter beside them. Warm lighting, modern exhibition interior softly blurred, natural skin texture, realistic hands. No readable text, no logos, no watermark.

### `exhibitorStall`: `exhibitor-stall.webp`

- **Alt text:** Concept visual: school representatives greeting a visiting family at an exhibition stall
- **Aspect ratio requested:** 4:3
- **Prompt:** Premium commercial editorial photograph: a well-designed compact school exhibition stall, white octanorm panels with navy accents, one table and two chairs, two professional Indian school representatives in formal wear warmly greeting a visiting Indian couple with a child. Modern indoor exhibition hall, warm light, clean composition. No readable text, no logos, no signage lettering, no watermark.

### `daySchool`: `day-school.webp`

- **Alt text:** Concept visual: students in uniform walking through a landscaped day school campus
- **Aspect ratio requested:** 4:3
- **Prompt:** Premium editorial photograph of a modern Indian day school campus in morning light: contemporary school building, landscaped lawn and trees, Indian students in neat uniforms with backpacks walking and chatting on a pathway. Clean sky, warm natural colour grading. No readable text, no logos, no watermark.

### `boardingSchool`: `boarding-school.webp`

- **Alt text:** Concept visual: a residential school campus with academic buildings and playing fields
- **Aspect ratio requested:** 4:3
- **Prompt:** Premium editorial photograph of a prestigious Indian residential boarding school campus: stately academic building, wide green sports field with students playing football in the distance, tree-lined grounds, hills on the horizon, golden hour light. No readable text, no logos, no watermark.

### `preschool`: `preschool.webp`

- **Alt text:** Concept visual: young children learning through play in a bright preschool classroom
- **Aspect ratio requested:** 4:3
- **Prompt:** Premium editorial photograph of a bright thoughtfully designed Indian preschool classroom: small Indian children aged 3 to 5 doing age-appropriate activities with wooden blocks and puzzles at low tables, a caring teacher kneeling beside them, soft daylight, pastel shelves, tidy and calm. Natural expressions. No readable text, no logos, no watermark.

### `hostel`: `hostel.webp`

- **Alt text:** Concept visual: a tidy student hostel room with beds and study desks
- **Aspect ratio requested:** 4:3
- **Prompt:** Premium editorial interior photograph of a clean contemporary student hostel room in India: two neatly made single beds, wooden study desks with lamps and books, large window with daylight, an Indian teenage student studying at the desk. Comfortable, tidy, warm tones. No readable text, no logos, no watermark.

### `carnivalGames`: `carnival-games.webp`

- **Alt text:** Concept visual: children playing ring toss at an indoor kids carnival as parents look on
- **Aspect ratio requested:** 4:3
- **Prompt:** Premium editorial photograph of a cheerful indoor kids carnival at a family event in India: Indian children aged 5 to 10 playing ring toss and tin can carnival games at colourful stalls in yellow, blue and magenta, parents smiling behind them, festive bunting, warm light. Natural expressions, realistic anatomy. No readable text, no logos, no watermark.

### `drawing`: `drawing-competition.webp`

- **Alt text:** Concept visual: children drawing at long tables during a drawing competition
- **Aspect ratio requested:** 4:3
- **Prompt:** Premium editorial photograph of a children's drawing competition at a family event in India: Indian children aged 6 to 12 seated at long tables concentrating on colourful crayon and paint drawings, art supplies scattered, soft daylight, shallow depth of field. Natural expressions. No readable text, no logos, no watermark.

### `creative`: `creative-activities.webp`

- **Alt text:** Concept visual: children making paper and clay crafts with a facilitator
- **Aspect ratio requested:** 4:3
- **Prompt:** Premium editorial photograph of children's creative craft activities at a family event in India: Indian kids making paper crafts and clay models with a friendly facilitator, colourful materials on the table in yellow, blue and magenta, bright cheerful indoor space. Natural expressions, realistic hands. No readable text, no logos, no watermark.

### `talentShow`: `talent-show.webp`

- **Alt text:** Concept visual: a child performing on stage at a kids' talent show
- **Aspect ratio requested:** 4:3
- **Prompt:** Premium editorial photograph of a kids talent show at a family event in India: a confident Indian girl about 9 years old performing a classical dance pose on a small stage with warm stage lights and a plain navy backdrop, audience of parents and children seen from behind applauding. No readable text, no logos, no watermark.

### `familyFun`: `family-entertainment.webp`

- **Alt text:** Concept visual: families laughing together at a carnival performance
- **Aspect ratio requested:** 16:9
- **Prompt:** Premium editorial photograph of family entertainment at an indoor weekend carnival in India: Indian parents and children laughing together watching a friendly magician juggling, balloons in yellow and blue, festive lights, joyful candid atmosphere, shallow depth of field. Natural expressions. No readable text, no logos, no watermark.

### `networking`: `networking-lunch.webp`

- **Alt text:** Concept visual: school principals and education leaders talking at a networking lunch
- **Aspect ratio requested:** 16:9
- **Prompt:** Premium editorial photograph of a professional networking lunch in an elegant hotel banquet room in India: Indian school principals and education leaders, men and women in formal attire, conversing warmly around round tables with white linen and standing with plates, soft daylight. Natural expressions. No readable text, no logos, no watermark.

### `awards`: `awards-trophy.webp`

- **Alt text:** Concept visual: a gold trophy on a navy pedestal
- **Aspect ratio requested:** 3:4
- **Prompt:** Elegant studio product photograph of a premium education excellence award trophy: sleek golden star-topped trophy on a dark navy blue pedestal, deep navy background with soft golden bokeh lights, dramatic refined lighting, luxurious. No engraving text, no logos, no watermark.

### `sponsorship`: `sponsorship-edtech.webp`

- **Alt text:** Concept visual: a brand representative demonstrating an interactive classroom display to teachers
- **Aspect ratio requested:** 16:9
- **Prompt:** Premium editorial photograph of an education technology exhibition area in India: a large interactive smart classroom display panel showing abstract colourful diagrams, a professional Indian brand representative demonstrating it to two school teachers, modern clean booth in white and navy, warm lighting. No readable text, no logos, no watermark.

### `cityAgra`: `city-agra.webp`

- **Alt text:** Illustrative city visual: the Taj Mahal in Agra at sunrise
- **Aspect ratio requested:** 3:4
- **Prompt:** Premium editorial travel photograph of the Taj Mahal in Agra at soft sunrise, viewed across the reflecting pool with gardens, pastel sky, calm and elegant, architecturally accurate. No people in foreground, no text, no watermark.

### `cityDelhi`: `city-delhi.webp`

- **Alt text:** Illustrative city visual: India Gate in New Delhi
- **Aspect ratio requested:** 3:4
- **Prompt:** Premium editorial travel photograph of India Gate in New Delhi at golden hour, architecturally accurate sandstone war memorial arch, wide lawns, warm sky. No text, no watermark.

### `cityGurugram`: `city-gurugram.webp`

- **Alt text:** Illustrative city visual: office towers in Gurugram
- **Aspect ratio requested:** 3:4
- **Prompt:** Premium editorial cityscape photograph of the modern glass office towers skyline of Gurugram Cyber City, India, at blue hour with an elevated rapid metro line, contemporary corporate architecture, clean and aspirational. No readable signage, no logos, no text, no watermark.

### `cityGhaziabad`: `city-ghaziabad.webp`

- **Alt text:** Illustrative city visual: a residential skyline with an elevated metro line in Ghaziabad
- **Aspect ratio requested:** 3:4
- **Prompt:** Premium editorial cityscape photograph of a modern residential high-rise neighbourhood in Ghaziabad, National Capital Region, India, with an elevated metro viaduct and tree-lined road, soft evening light, clean and contemporary. No readable signage, no logos, no text, no watermark.

### `cityLucknow`: `city-lucknow.webp`

- **Alt text:** Illustrative city visual: the Rumi Darwaza gateway in Lucknow
- **Aspect ratio requested:** 3:4
- **Prompt:** Premium editorial travel photograph of the Rumi Darwaza gateway in Lucknow, India, architecturally accurate Awadhi monument, at golden hour with warm sky. No text, no watermark.

### `cityAhmedabad`: `city-ahmedabad.webp`

- **Alt text:** Illustrative city visual: the Sabarmati Riverfront in Ahmedabad
- **Aspect ratio requested:** 3:4
- **Prompt:** Premium editorial cityscape photograph of the Sabarmati Riverfront promenade in Ahmedabad, India, at dusk with the river, walkway, bridge and city skyline, calm reflections, warm sky. No text, no watermark.

## Added for the redesign (hero slider and About section)

Generated in the redesign pass with the same service and model (`gpt_image_2_6`). They carry no embedded text. Alt text in `src/data/images.ts` is authoritative.

### `heroHall`: `hero-hall.webp`

- **Alt text (summary):** Concept visual: families walking through a school admission exhibition in a hotel convention hall
- **Aspect ratio requested:** 16:9
- **Prompt:** Premium commercial photograph of a modern indoor school admission exhibition inside an upscale hotel convention hall in India. Wide cinematic view down a carpeted aisle lined with elegant white and wood exhibition booths with warm lighting and plants. Indian parents with their school-age children talking with friendly admission counsellors at booth counters, natural candid expressions, smart casual and formal clothing. Soft depth of field, warm ambient chandeliers and spotlights, high ceilings, polished professional atmosphere. Shot on full-frame camera, 35mm lens, realistic skin tones, editorial quality. Absolutely no text, no letters, no logos, no signage writing, blank booth fascias.

### `heroConsult`: `hero-consult.webp`

- **Alt text (summary):** Concept visual: parents and a child speaking with a school representative at an exhibition booth
- **Aspect ratio requested:** 16:9
- **Prompt:** Premium commercial photograph, close candid scene at a school admission exhibition booth in a hotel convention hall in India: a young Indian mother and father with their daughter aged about eight listening to a smiling female school counsellor in a blazer who is showing them a tablet across a clean white counter. Blurred exhibition booths, plants and other families in the background, warm professional lighting, shallow depth of field, natural expressions, realistic skin tones, 50mm lens editorial photography. No text, no letters, no logos, no writing anywhere.

### `heroCarnival`: `hero-carnival.webp`

- **Alt text (summary):** Concept visual: children playing carnival games beside the exhibition
- **Aspect ratio requested:** 16:9
- **Prompt:** Premium commercial photograph of a cheerful indoor kids carnival zone beside a school exhibition inside a hotel banquet hall in India: happy Indian children aged five to ten playing ring toss and craft activities at colourful but tasteful stalls, parents smiling nearby, balloons in orange, purple and white, warm lighting, soft depth of field, candid natural expressions, realistic skin tones, 35mm lens editorial photography. No text, no letters, no logos, no writing anywhere.

### `familyAisle`: `family-aisle.webp`

- **Alt text (summary):** Concept visual: a family walking down an exhibition aisle
- **Aspect ratio requested:** 4:5
- **Prompt:** Premium commercial portrait-orientation photograph inside a school admission exhibition in an Indian hotel convention hall: an Indian family, father, mother and a young son in a neat shirt, walking along a carpeted aisle between elegant exhibition booths, the mother holding a small brochure folder, all looking interested and relaxed, counsellors and other visitors softly blurred behind, warm lighting, natural expressions, realistic skin tones, 50mm lens, editorial quality. No text, no letters, no logos, no writing anywhere, blank brochure cover.
