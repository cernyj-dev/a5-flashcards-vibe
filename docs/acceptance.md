# Acceptance checklist: Flashcards (Task B, Vibe Coding)

One item per acceptance criterion in the assignment (Section 2, Task B). Run on the deployed Netlify URL, once on desktop and once on a phone. Log defects in `telemetry.md`; do not fix them during testing.

| # | Criterion | How to check | Expected result | Desktop | Phone | Notes / defect ID |
|---|---|---|---|---|---|---|
| 1 | Deck of at least 8 cards | Go through the whole deck and count the cards | At least 8 cards, each with a front and a back | | | |
| 2 | Flip on click | Click/tap a card, then click/tap it again | Card flips front to back and back to front | | | |
| 3 | Known / to review | Mark one card "known" and another "to review" | Each mark is recorded and shown; every card can be marked | | | |
| 4 | Shuffle | Press shuffle and compare the order before and after | Order changes; no card is lost or duplicated | | | |
| 5 | Progress indicator | Move through the deck card by card | Progress (e.g. "3 / 8" or a bar) updates after every card | | | |
| 6 | Summary and restart | Finish the deck, check the summary, press restart | Summary shows the correct known vs to-review counts; restart begins a fresh session with progress reset | | | |
| 7 | Attractive and responsive | Desktop window, then phone (or 375 px in DevTools) | Looks clean; layout adapts; no horizontal scrolling, overlap or cut-off text | | | |

**Result:** desktop __ / 7, phone __ / 7. Tested by: ______ on ______ (devices/browsers: ______)
