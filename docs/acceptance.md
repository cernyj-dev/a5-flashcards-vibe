# Acceptance checklist: Flashcards (Task B, Vibe Coding)

Run on the deployed Netlify URL, once on desktop and once on a phone. Log defects in `telemetry.md`; do not fix them during testing.

| # | Criterion | Steps | Expected result | Desktop | Phone | Notes / defect ID |
|---|---|---|---|---|---|---|
| 1 | Card flip | Click/tap a card | Card flips from front to back and back again | | | |
| 2 | Known / to review | Mark one card "known" and one "to review" | Each card is counted in the right pile; "to review" cards come back | | | |
| 3 | Shuffle | Press shuffle, then go through the deck twice | Card order changes; no card is lost or duplicated | | | |
| 4 | Progress | Go through the deck card by card | Progress (e.g. "3 / 10" or bar) updates after every card | | | |
| 5 | Summary | Finish the deck | Summary shows the known and to-review counts correctly | | | |
| 6 | Restart | Press restart on the summary screen | Session starts again from the first card with progress reset | | | |
| 7 | Responsiveness | Desktop window, then phone (or 375 px in DevTools) | Layout adapts; no horizontal scrolling, overlapping or cut-off text; no console errors | | | |

**Result:** desktop __ / 7, phone __ / 7. Tested by: ______ on ______ (devices/browsers: ______)
