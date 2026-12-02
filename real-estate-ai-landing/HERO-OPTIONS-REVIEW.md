# Hero Options and Website Review Videos

**Status:** for review. Only the three hero option pages changed. The current website (all 18 sections) is exactly as it was.

## Working preview links

The site at https://clever-lily-314dde.netlify.app is the build that already contains the option pages, so these links work now:

| Page | Link |
|---|---|
| Option selection page | https://clever-lily-314dde.netlify.app/concepts |
| Option 1 — Premium Voice-First Hero | https://clever-lily-314dde.netlify.app/concept-a |
| Option 2 — Intelligent AI Sales Workflow | https://clever-lily-314dde.netlify.app/concept-b |
| Option 3 — Modern Enterprise SaaS Hero | https://clever-lily-314dde.netlify.app/concept-c |
| Current website (unchanged) | https://clever-lily-314dde.netlify.app/ |

**The live links show the earlier version of the options.** The refinements listed below are in `deliverables/hero-options-preview.zip`. Deploy that ZIP to the same Netlify site and the same links will show the versions seen in the videos. The homepage inside the ZIP is unchanged.

## The three options

All three keep the approved headline, description, Book a Demo and Watch Product Demo (both open the working modals), use white product surfaces, and label demonstration data.

### Option 1 — Premium Voice-First Hero (recommended)

- **Layout:** dark-purple page, asymmetric split. Large headline, description and buttons on the left; a white AI calling interface on the right.
- **Calling interface:** play and pause, a waveform drawn from the real recording, speaker indicators, a live transcript, "Captured in CRM" fields that fill in as answers are spoken, and a call outcome written when the call ends.
- **Interaction:** the four supporting features are also the sample-call selector. English, Hinglish and Hindi.
- **Motion:** thin voice-ribbon lines drift behind the card; three rings swell with the live audio level.
- **Why choose it:** voice is the differentiator, and this is the only option where a visitor hears the agent and watches the CRM fill in on the first screen.
- **Trade-off:** WhatsApp, site-visit booking and handover are implied until the visitor scrolls.

### Option 2 — Intelligent AI Sales Workflow

- **Layout:** headline on the left, description and buttons on the right, then one wide light canvas.
- **Journey:** an incoming-lead notification, then six white product cards joined by a drawn path: New Enquiry, AI Calling, Buyer Qualification, WhatsApp Follow-up, Site Visit Booking, CRM Sync.
- **Motion:** the path fills as the lead advances, completed steps get a tick, and a caption explains the current step. Each step holds for 2.8 seconds. Any step can be clicked.
- **Why choose it:** it tells the complete lead-to-site-visit story in one view.
- **Trade-off:** voice is one step of six, and this hero has no audio.

### Option 3 — Modern Enterprise SaaS Hero

- **Layout:** off-white page, 80 px editorial headline with a serif-italic accent, hairline rules, and an asymmetric bento of four tiles.
- **Tiles:** a violet voice tile (current line of the call in large type, play, waveform, language switch); a white qualification tile fed by the same call; an ink site-visit tile that picks a day and a slot, then confirms; a white pipeline tile whose status updates when the call ends.
- **Interaction:** the numbered feature list selects the sample call.
- **Why choose it:** the lightest and most enterprise-looking; the furthest from a typical dark AI landing page.
- **Trade-off:** it departs most from the dark direction used so far, so the rest of the site would need the largest restyle.

### Changes since the first version of the options

- **All three:** on screens 1800 px and wider the hero now scales up to fill a 1920 × 1080 display instead of sitting in empty space.
- **Option 1:** dark-purple gradient ground (it was near-black); larger headline; the card keeps a fixed height, so the page no longer shifts when the call outcome appears.
- **Option 2:** incoming-lead notification added; the last step is now "CRM Sync" and shows fields syncing as well as the assignment; tightened to fit one screen.
- **Option 3:** white pipeline tile added (a CRM component); tightened to fit one screen.
- **Options 1 and 3:** choosing a different sample call now starts it playing.

## Videos

All eight were recorded from the working pages in a real browser. Frames are captured with the time the browser produced them and rebuilt at a constant 30 fps, so playback speed equals real speed. None has an audio track: the voice player is shown playing (progress, transcript and captured fields advance) but the sound is not recorded.

| File | Size | Duration | What it shows |
|---|---|---|---|
| `hero-option-01-desktop.mp4` | 1920 × 1080 | 38.5 s | 6 s of the initial design, hover on both buttons, play the call, switch to Hinglish, choose the Site Visit Booking call through to its outcome |
| `hero-option-02-desktop.mp4` | 1920 × 1080 | 39.5 s | 6 s initial, hover on both buttons, the journey runs through all six steps, then three steps are picked by hand |
| `hero-option-03-desktop.mp4` | 1920 × 1080 | 37.8 s | 6 s initial, hover on both buttons, play, switch to Hinglish, choose another call from the list |
| `hero-option-01-mobile.mp4` | 780 × 1688 | 38.5 s | Real 390 × 844 viewport at 2×: hero top, scroll to the player, play, transcript and captured fields, Hindi, another sample call |
| `hero-option-02-mobile.mp4` | 780 × 1688 | 35.5 s | Hero top, the vertical journey runs, three steps tapped |
| `hero-option-03-mobile.mp4` | 780 × 1688 | 36.5 s | Hero top, voice tile played, Hindi, qualification, site-visit and pipeline tiles |
| `full-website-desktop-preview.mp4` | 1920 × 1080 | 6 min 56 s | The current website from navigation to footer; see the list below |
| `full-website-mobile-preview.mp4` | 780 × 1688 | 7 min 39 s | The current website on a real 390 × 844 viewport; see the list below |

### Full website, desktop — order of events

1. Navigation and hero: one full 17-second product story; hover on both buttons.
2. Demo booking modal opened and closed.
3. Trusted By; Problem (three animated scenarios).
4. Lead Funnel: Manual and AI-assisted toggled.
5. Performance: chart hover and the 30-day range.
6. How It Works: steps 2, 3 and 5 opened.
7. AI Voice Agents: sample call played, tab and language switched.
8. Omnichannel: the full seven-step sequence; hover on a channel.
9. Features (walked in steps); Use Cases: all four tabs.
10. Qualification: the conversation filling the CRM record.
11. Integrations: one full cycle and a hover trace.
12. Mobile CRM: both screens; Comparison table.
13. FAQ: two questions opened; Final CTA; complete footer.

### Full website, mobile — order of events

1. Navigation; mobile menu opened and closed; complete hero and dashboard story.
2. Trusted By; Problem; Lead Funnel with the toggle; Performance with campaign cards.
3. How It Works: three steps opened.
4. AI Voice Agents: tab, language, play and pause, transcript.
5. Omnichannel timeline; Features; Use Cases tab.
6. Qualification; Integrations; Mobile CRM tab.
7. Comparison: the "vs Basic IVR" switch (the mobile comparison is a switch rather than a sideways-scrolling table).
8. FAQ: two questions; Final CTA; demo booking form opened and closed; complete footer.

## Screenshots

In `preview/hero-options/`:

- `hero-option-01-desktop.png`, `-02-`, `-03-` at 1920 × 1080
- `hero-option-01-mobile.png`, `-02-`, `-03-` at 390 px wide (full hero, 2×)
- `full-website-desktop.png` and `full-website-mobile.png` (complete page)

## Checks made before delivery

Each video was checked by extracting frames at regular intervals (every 4–5 seconds for the hero videos, every 10 seconds for the full-website videos, and every 4 seconds through the voice section) and inspecting them. Durations and resolutions in the table were read from the files with ffprobe.

| Check | Result |
|---|---|
| Durations | Hero videos 35.5–39.5 s (target 30–40 s). Desktop website 6 min 56 s and mobile 7 min 39 s; both run longer than the suggested 3–5 minutes because every section is held 6–10 s and tall sections are walked in steps. |
| Initial design held 5 s or more | Yes, 6 s in every hero video |
| Speed | Real time; nothing accelerated |
| Sections | All 18 appear in both full-website videos |
| Headings under the sticky navbar | None; sections stop 96 px (desktop) or 72 px (mobile) below the top |
| Interactions shown | Buttons hovered, demo modal, funnel toggle, date range, workflow steps, voice play and pause, tab and language, use-case tabs, integration hover, phone tabs, comparison switch, FAQ, mobile menu |
| Horizontal overflow | None in any hero option at 320, 360, 375, 390, 430, 768, 1280 and 1440 px (automated) |
| Automated tests | 94 passed; 4 mobile-only tests skip themselves on desktop. 33 cover the hero options; the other 61 confirm the current website is unchanged. |

### Problems found while reviewing, and what was done

| Problem | Action |
|---|---|
| Option 1: the page shifted when the call outcome appeared | Fixed (the card now has a fixed height); video re-recorded |
| Option 3: the pipeline status flipped between states | Fixed (status now follows the call only); video re-recorded |
| Options 2 and 3 were taller than one 1080 px screen | Tightened to fit; videos recorded after the change |
| Hero videos first came out at 47 s | Cursor timing corrected; re-recorded at 36–40 s |
| Desktop website video: the voice section was framed with the player cut off, and the page jumped when a control was clicked | The recorder now scrolls each panel fully into view and clicks without auto-scrolling; re-recorded three times until steady |
| Mobile website video: the footer was on screen for about one second | The final hold was being dropped; fixed and re-encoded (the footer is now held for about 8 s) |

### Findings about the current website (not changed, for your decision)

1. **How It Works shifts the page.** The step 5 demo changes height as it animates, which moves every section below it. In the recordings that section is left on step 1 to avoid it. It should be fixed when the page is redesigned.
2. **The mobile comparison is a switch, not a sideways-scrolling table.** The video shows the switch.
3. **Netlify Forms is still not enabled** on the Netlify project, so the demo form cannot submit on the live site.

## Not done, by instruction

- No section of the existing website was redesigned or modified.
- No new voice recordings were made; the sample calls are the existing licensed clips.
- Retell, Linear and Clay still could not be inspected (their style CDNs are blocked here); see `REFERENCE-RESEARCH.md`.
