# Observations – Vibe Coding session (Flashcards)

**Who:** Petar drove; Karlo and Jakub navigated. These notes were written by Karlo.
**When:** Fri 11 Dec 2026, first prompt about 18:36, last agent answer 19:58 (about 1h22m).
**Tools:** Claude Code, Sonnet 5.5, no Spec Kit.

**Short version**

- **Very fast start.** One one-sentence prompt gave a full app (about 870 lines) in 9 minutes. The agent said it covered all 7 criteria.
- **It was not fully "no spec".** The agent found `docs/acceptance.md` in the repo by itself and built against it.
- **The agent made most decisions on its own, directly in code.** Nobody reviewed them before they were built.
- **The scope kept growing.** After the criteria were met, the team asked for 6 more features. Each new feature changed earlier behaviour or layout.

---

## 1. What worked well without a spec?

- **Speed.** A working app came in the first answer, and each later feature took 2–13 minutes of agent time.
- **Self-testing.** Without being asked, the agent wrote browser tests (Playwright in Chrome). It found and fixed 2 layout bugs itself, and reran the old tests after every change.
- **Clear reports.** After each prompt it listed the choices it had made and what it had not tested (Safari, Firefox, real phone).

## 2. What went worse?

- **Decisions without review.** The agent picked the review intervals (1, 3, 7, 16, 35 days) and the medal thresholds (50/75/90 %). It announced them and built them in the same answer, so there was no chance to say no first.
- **Earlier behaviour changed.** When saved progress was added, Restart stopped always going back to all 12 cards. That touches acceptance criterion 6. The agent reported it, but nobody had asked for it.
- **Layout problems found by a person.** The agent's tests passed at 320–1280 px, but on a real phone the summary was "way too long" and needed scrolling. A whole prompt (#6) went into fixing it.
- **One fix broke something later.** Making the chips solid colours (prompt 2) left one number just below the contrast limit. The agent found it only while adding dark mode (prompt 7).
- **Repo context leaked in.** Because of `docs/acceptance.md`, the "no spec" condition was not controlled by the prompt alone.

## 3. Did the agent do only what was asked?

**No. It added on its own:**

- a Listen button (text-to-speech), keyboard shortcuts and reduced-motion support
- pronunciation hints and example sentences on every card
- a "review missed cards" mode, which it offered and the team later asked for
- a colour change from salmon red to orange everywhere, not only on the chips
- a hidden tagline on phones below 480 px, to make room for the theme button
- the scheduling rules and medal rules (see section 2)

## 4. Key moments

Times are from the first prompt (about 18:36), worked out from the agent's "done" times.

| Time | Type | What happened |
|---|---|---|
| 0:00 | control | First prompt was one sentence: "Make me a flashcards app for learning basic Portuguese words." |
| 0:00 | surprise | The agent read `docs/acceptance.md` from the repo and built against all 7 criteria without being told. |
| 0:09 | surprise | Full app in 8m50s: 4 files, about 870 lines, plus extras nobody asked for. |
| 0:09 | rework | The agent's own tests found 2 layout bugs (a message over the buttons on phones, Restart 8 px over the edge at 320 px) and it fixed both. |
| 0:09 | distrust | The agent said "all 7 criteria covered", but tested only in Chrome; real phone, Safari and Firefox were left open. |
| 0:15 | – | First commit `1cacc9d` (18:51). |
| 0:20 | – | Prompt 2: chips coloured green/orange. The agent also changed the review colour everywhere. |
| 0:31 | – | Prompt 3: "review only to-review cards" button, which the agent had offered earlier. |
| 0:40 | surprise | Prompt 4: saved progress and "due today". The agent chose a Leitner system and its intervals itself, and changed how Restart works. |
| 0:52 | surprise | Prompt 5: medals. The agent picked the thresholds and said "before building, here are the rules", but built them in the same answer without waiting. |
| 1:02 | rework | Prompt 6: a person found on a phone that the summary was too long. The agent measured before and after (637 → 328 px). |
| 1:22 | rework | Prompt 7: dark mode. The agent ran 1,036 contrast checks and found a slip from its own earlier change (prompt 2). |

**Frustration:** the transcript shows none. How the team felt should come from the ratings in `telemetry.md` (still empty).

## 5. Time and numbers

| Prompt | What | Agent time |
|---|---|---|
| 1 | Build the app | 8m50s |
| 2 | Chip colours | 2m05s |
| 3 | Review-only round | 2m21s |
| 4 | Saved progress + due today | 5m24s |
| 5 | Medals | 5m56s |
| 6 | Compact summary on phone | 6m08s |
| 7 | Dark mode | 12m32s |
| **Total** | **7 prompts** | **43m16s** |

- **Planning time:** 0 (by design), but the agent used `acceptance.md` from the repo.
- **Wall-clock:** about 1h22m from first prompt to last answer. The other ~39 min was people testing, deciding and writing prompts.
- **Criteria met (agent's claim):** after the first prompt, at 0:09. The manual QA on Netlify and a phone is not logged yet.
- **Rework:** 2 bugs fixed by the agent itself, 1 layout redo asked for by a person (prompt 6), and 1 contrast slip found later by the agent.

## 6. Still to check


- [ ] Manual QA results and defects (`telemetry.md` "Defects found in manual QA" is empty).
- [ ] The team's ratings (effort, frustration, trust) in `telemetry.md`.
- [ ] End time including the merge to `main` and the Netlify check.
