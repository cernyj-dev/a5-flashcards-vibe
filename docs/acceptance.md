# Acceptance checklist: Flashcards (Task B, Vibe Coding)

One item per acceptance criterion in the assignment (Section 2, Task B). Run on the deployed Netlify URL, once on desktop and once on a phone. Log defects in `telemetry.md`; do not fix them during testing.

| # | Criterion | How to check | Expected result | Desktop | Phone | Notes / defect ID |
|---|---|---|---|---|---|---|
| 1 | Deck of at least 8 cards | Go through the whole deck and count the cards | At least 8 cards, each with a front and a back | Pass | Pass | 12 cards, each with front and back |
| 2 | Flip on click | Click/tap a card, then click/tap it again | Card flips front to back and back to front | Pass | Pass | Click flips both ways |
| 3 | Known / to review | Mark one card "known" and another "to review" | Each mark is recorded and shown; every card can be marked | Pass | Pass | Pill and deck chips update (green / orange) |
| 4 | Shuffle | Press shuffle and compare the order before and after | Order changes; no card is lost or duplicated | Pass | Pass | 3 shuffles: new order, 12 cards, marks follow cards |
| 5 | Progress indicator | Move through the deck card by card | Progress (e.g. "3 / 8" or a bar) updates after every card | Pass | Pass | 1 / 12 to 12 / 12 plus bar |
| 6 | Summary and restart | Finish the deck, check the summary, press restart | Summary shows the correct known vs to-review counts; restart begins a fresh session with progress reset | Pass | Pass | Finish, summary 8 known / 4 to review correct; restart resets |
| 7 | Attractive and responsive | Desktop window, then phone (or 375 px in DevTools) | Looks clean; layout adapts; no horizontal scrolling, overlap or cut-off text | Pass | Pass | Checked at 320, 375, 768, 1280 px: no horizontal scroll or overflow; phone checked on a real device |

**Result:** desktop 7 / 7, phone 7 / 7. Tested by: Jakub on Fri 11 Dec 2026 (desktop Chrome, checked together with Claude; real phone, Firefox and Safari, reported by Jakub as passing). Desktop notes are from the live Netlify URL. Observation, not a defect: Known / To review do not auto-advance to the next card (UX suggestion). Not logged as a defect: in "Due today" mode, Restart starts a full 12-card round (by design).
