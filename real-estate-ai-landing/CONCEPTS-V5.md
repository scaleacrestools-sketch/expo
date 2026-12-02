# V5 Phase 1 — Three Hero Concepts

**Status:** waiting for a concept to be chosen. The existing website at `/` is unchanged.

## How to view

| Route | What it is |
|---|---|
| `/concepts` | Selection page with a live preview and notes for each concept |
| `/concept-a` | Voice-First Experience (recommended) |
| `/concept-b` | Intelligent Sales Journey |
| `/concept-c` | Enterprise Editorial |
| `/` | The current website |

Run locally with `npm run dev` (http://localhost:5173/concepts) or `npm run build && npm run preview` (http://localhost:4173/concepts). The routes also work on Netlify, because `public/_redirects` already sends every path to `index.html`. The concept code is a separate chunk (46 KB, 13 KB compressed), so the homepage does not load it.

Review media is in `preview/v5/concepts/`: a 1440 px desktop screenshot, a 390 px mobile screenshot and a real-time recording of about 27 seconds for each concept.

## What all three share

- The approved positioning line, headline, description, Book a Demo and Watch Product Demo. Both buttons open the working modals.
- No full CRM dashboard in the hero.
- A working sample call (Concepts A and C) built on the existing licensed recordings in English, Hinglish and Hindi.
  - **Silent preview:** until a visitor presses play, the hero walks through the call's transcript and captured fields without sound, so nothing autoplays audio.
  - **Real audio:** pressing play starts the recording. The orb and rings then follow the actual loudness of the audio, measured live in the browser.
  - Choosing another sample or language switches the recording, transcript, captured fields and outcome.
- White product surfaces, the approved violet, demonstration-data labels, and one fictional story (Rohan Mehta, Skyline Residences, 3 BHK, ₹2 Crore, visit on Sat 15 Nov at 11:00 AM, handed to Kavya Rao).
- A compact floating navigation bar. Its links go to the current site.
- Animations pause off-screen and respect reduced motion (final states are shown).

## Concept A — Voice-First Experience (recommended)

**Layout:** dark page, asymmetric split. Copy on the left; a white calling interface on the right.

**Design decisions**
- The product is voice, so the first thing on the page is a call you can hear, not a screenshot.
- The four supporting features (Lead Qualification, Site Visit Booking, Database Reactivation, Instant Follow-up) are also the sample-call selector. The supporting copy becomes the control for the demo.
- The interface shows the whole value in one card: play and pause, a waveform drawn from the real recording, speaker indicators for Aria and Rohan, a live transcript, "Captured in CRM" fields that fill in as answers are spoken, and a call outcome written when the call ends.
- Background: a fine grid, one soft violet field, thin voice-ribbon lines, and three rings behind the card that swell with the audio.

**On phones:** headline and buttons first, then a compact player. The sample selector moves inside the player, and only the two latest transcript lines are shown.

**Trade-off:** it explains calling and qualification very well; WhatsApp, site-visit booking and handover are only implied until the visitor scrolls.

## Concept B — Intelligent Sales Journey

**Layout:** dark page. Headline on the left, description and buttons on the right, then one wide light canvas.

**Design decisions**
- One lead travels New Enquiry → AI Agent → Lead Qualification → WhatsApp Follow-up → Site Visit → CRM Handover along a drawn path.
- Each step is a white product card with its own small visual: lead source, live call waveform, score bar, brochure delivered, slot picked, executive assigned.
- The path fills as the lead advances, completed steps get a tick, and a caption explains the current step. Each step holds for 2.8 seconds; any step can be clicked.

**On phones:** a vertical connected timeline. The active step expands to show its visual and caption.

**Trade-off:** it tells the complete story in one view, but voice is one step of six, and there is no audio in this hero.

## Concept C — Enterprise Editorial

**Layout:** off-white page, 92 px headline with a serif-italic accent on "qualified buyers.", hairline rules, and an asymmetric bento.

**Design decisions**
- **Violet voice tile:** the current line of the sample call set in large type, with play, waveform and a language switch.
- **White qualification tile:** fed by the same call.
- **Ink appointment tile:** selects Saturday 15, then 11:00 AM, then shows the WhatsApp confirmation.
- The numbered feature list on the left selects the sample call.
- It is the furthest from a typical dark AI landing page and the most "enterprise".

**On phones:** headline, buttons, the three tiles stacked, then the feature list.

**Trade-off:** the lightest and most distinctive look, but it departs most from the dark Agenly direction used so far, so the rest of the page would need the largest restyle.

## Recommendation

Concept A. Voice is the differentiator, and A is the only concept where a visitor both hears the agent and watches the CRM fill in within the first screen. Concept B's journey would then become the How It Works section, and Concept C's bento tiles could inform the Features section, so little of this work is wasted whichever is chosen.

## Verification

- 33 automated tests cover the concepts: routes load without errors, approved copy is present, both modals open, the sample call plays, pauses, seeks, switches language and scenario, the journey advances and can be clicked, the appointment tile confirms, reduced motion shows final states, and there is no overflow or clipped content at 320, 360, 375, 390, 430, 768, 1280 and 1440 px for each concept.
- The existing 61 tests still pass, so the current website is unaffected (94 passed in total; 4 mobile-only tests skip themselves on desktop).
- Type check and production build pass. The project has no lint script, so linting was not run.

## Not done yet (by design)

- The other 17 sections, the product-tour dashboard, the new walkthrough video, the full-page preview recordings and the performance report belong to Phases 2–4 and start once a concept is chosen.
- No new voice recordings were generated. The sample calls are the existing clips (9–14 seconds each).
- Retell, Linear and Clay could not be inspected; see `REFERENCE-RESEARCH.md`.
