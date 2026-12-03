# Content Audit and Corrections — V6

Scope: the five hero concepts (`/v6/concept-01` … `05`), the improved full page (`/v6/site`) and the review page (`/v6`). The current website at `/` was not changed.

## Principles applied

- No invented results. Every number on the V6 pages is demonstration data and is labelled where it appears.
- No customers. There are no client logos, testimonials or case studies; the "Trusted" section names the kinds of business the product is for, as on the current site.
- No live integrations claimed. Every integration is labelled planned.
- Planned functionality is described as planned.
- Voices: the sample calls are the existing scripted recordings made with licensed stock voices. No new audio was generated in V6 and no voice was cloned.
- No invented brand: the product name is the configurable `[Product Name]` placeholder (`src/config/brand.ts`) with the existing neutral mark.

## Hero (all five concepts)

| Item | Current site | V6 |
|---|---|---|
| Headline | From property enquiries to qualified buyers. | Unchanged |
| Description | Automate sales calls, understand buyer intent and schedule property visits with intelligent AI agents. | Unchanged |
| Actions | Book a Demo, Watch Product Demo; "Hear a Sample Call" lower on the page | All three in the hero: **Book a Demo** (opens the demo form), **Watch Product Demo** (opens the walkthrough video), **Hear a Sample Call** (plays the recording in the hero) |
| Capabilities | Lead Qualification, Site Visit Booking, Database Reactivation, Instant Follow-up | **AI Calling** added first, as the brief lists five |
| Eyebrows (one per concept) | "AI Voice Agents Built for Real Estate" | Short variants of the same claim: "AI voice agents for real estate", "Voice AI for real estate sales", "Voice AI for property sales teams", "One enquiry, followed from start to finish", "AI sales platform for real estate teams" |

## Labels added so nothing reads as a real result

| Where | Label |
|---|---|
| Every concept (footer strip) | "Working prototype · demonstration data"; Concept 01 adds "Voices are licensed stock voices." |
| Concept 03 artwork | "Illustrative architecture · not an actual project" (also in the alt text) |
| Concept 05 tiles | "demonstration data", "demo data" on inbox, site visits and reactivation |
| Concept 04 WhatsApp scene | Brochure marked "PDF · demonstration file" |
| Funnel | "Conceptual illustration with demonstration figures. Not a measured result or a forecast." |
| Performance dashboard | "Demonstration data" in the window header |
| How It Works | "Visuals are illustrations of the planned workflow." |
| Voice Agents | "Sample calls are scripted demonstrations recorded with licensed stock voices." |
| Problem illustrations | "Office opens at 10:00 AM · illustration", "leads_old_final_v3.xlsx · illustration" |
| Integrations | "All integrations shown are planned … none are live in this preview. Brand names and logos belong to their owners; no partnership or endorsement is implied." |
| Comparison | Table caption: "Comparison of the planned AI platform with a manual sales team and a basic IVR system"; values are "Supported by design", "Planned", "Configurable" rather than measured claims |
| Features | "Describes planned capabilities, not measured performance. Availability depends on configuration and infrastructure." |
| Footer | All names, numbers and calls are demonstration data |

## Section copy

All 18 sections keep the approved copy from `src/data/content.ts` (headings, descriptions, steps, features, use-case lists, qualification questions, FAQ). V6 changes the layout and illustration of each section, not its claims. New text written for V6 is limited to the labels above, short eyebrows, and interface text inside the illustrations (for example "What is your preferred budget range?", "Rohan Mehta has been assigned and notified"), which belongs to the single fictional story used throughout: Rohan Mehta, Skyline Residences, 3 BHK, about ₹2 Crore, visit on Sat 15 at 11:00 AM.

## Items checked and left as they are

- "24/7" in Features is qualified on the page by "according to configured calling hours and communication permissions".
- Language support (English, Hindi, Hinglish) matches the three recordings that exist for each scenario.
- WhatsApp is shown as a template message in a planned workflow, not as a connected account.

## Open items for the team

- Replace `[Product Name]` and the neutral mark when the brand is final.
- Add real client logos to the Trusted section only with permission.
- Replace the Concept 03 illustration with a licensed photograph if that concept is chosen.
