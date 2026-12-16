# Proposed user journey

The journey keeps every step, route, storage key and API call of the live funnel (see `EXISTING-ROUTES.md`). The changes are in clarity, recovery and trust. No new steps or gates were added, and no step was removed.

```
Ad / organic / referral  (utm_*, gclid, fbclid, source, ref are captured once per session)
        │
        ▼
/finance-career-advancement-and-placement-track
  ├─ Hero sign-up (name, WhatsApp, email, gender) ──► createLead "Sign up – …" + webhook {type:"sign-up"}
  │       └─ pt-prefill saved ─────────────────────────────────────────────┐
  ├─ "Start my free application" (header, hero, process, curriculum, fees, final CTA, mobile bar)
  │                                                                         ▼
  ├─ "Talk to us" / "Request a callback" ─► enquiry modal ─► createLead ─► /thankyou
  ▼
/lp/placement-track/apply   (6 sections, hash-addressable #section-n)
  1 About you  (skipped visually if pt-prefill exists: "We already have your details" + Edit)
  2 Where you are today   3 Education   4 Skills   5 Goals   6 Payment & decision (+ consent)
  · autosaved draft (pt-application-draft) · Back/Forward work · progress counts only required questions
  · EMI + credit score < 680 → inline warning, application still allowed (lowScore = true)
        │ submit: createLead "Apply – …" → webhook {answers, emiEligible} → pt-application
        ▼
/lp/placement-track/dashboard
  Stage 1 Under review (48h window explained) ──► Stage 2 Shortlisted (?result=selected, as live)
        └─ choose a mentor-call slot (IST, Mon–Sat) ─► webhook {type:"slot-booking"} ─► Booked (+ reschedule)
  Always available: fee card, support ticket (webhook {type:"support-ticket"}), refer (WhatsApp / copy),
  share on LinkedIn, profile view, sign out (clears local data)
```

## What changes for the visitor, and why

| Step | Live friction (audit ref) | New behaviour |
|---|---|---|
| Landing | Long single column, CTAs open different modals, some facts conflict | One primary action ("apply free"), the counselling modal kept as the secondary path, a facts-only fee and certificate block, a compare table and the mentor review process explained before the ask |
| Sign-up → apply | Contact details asked twice | Prefill shown as a summary with Edit |
| Application | Answers lost on refresh, Back leaves the form, counter wrong ("29 of 34") | Autosaved draft, hash-based sections, accurate progress, clickable completed sections |
| EMI / credit score | Ineligibility shown late | Inline warning at the question, with the alternative stated (pay in full) |
| Submit | Double submit possible; UTMs lost | Guarded submit; attribution appended to `sourceOfLead`/`sourceUrl` |
| Portal | Hard-coded slot labels without a time zone, profile edits silently local | IST labelled, Sundays skipped (as live), grouped times; profile edits clearly marked as local, with "Tell the admissions team" opening a ticket |
| Thank-you | Typo "Finskool", dead end | Fixed spelling, next steps, links back to the program |

## Moments intentionally *not* added

- No OTP or login, because the live funnel has none and adding one would change the backend.
- No assessment or entrance test. The live page says "No entrance test".
- No payment step. Payment happens after the mentor call, offline, as today.
- No countdown, "seats left" or pop-up on a timer.
