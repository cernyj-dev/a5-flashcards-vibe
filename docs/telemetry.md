# Telemetry log: Flashcards (Task B, Vibe Coding)

Times are clock times on Fri 11 Dec 2026 (Europe/Lisbon, which equals UTC in December). **Timings were reconstructed from the agent's own session log** (`docs/session-vibe-main.jsonl`), the exported transcript (`docs/prompt-log.md`) and the git history, so they are accurate to the second. Token figures are summed from the same log, not from `/cost`.

**Session info**

| Field | Value |
|---|---|
| Date | Fri 11 Dec 2026 |
| Approach | Vibe Coding (no spec, no plan, no task breakdown) |
| Driver | Petar |
| Navigators | Karlo, Jakub (timing, logging, QA) |
| Model | Claude Sonnet 5.5, effort level "high" (set at session start with `/model` and `/effort`) |
| Claude Code version | v2.1.341 (Claude Pro) |
| Branch used during session | `dev` (merged to `main` at the end, to save Netlify credits) |
| Start time (first prompt) | 18:36:51 (session opened 18:36:31 with `/model` and `/effort`) |
| End time | 20:05:35 (merge of `dev` into `main`, commit `0f8cbd8`). The live site was checked afterwards and loads. |
| Total wall-clock time | 1 h 28 min 44 s (about 89 min of a 3 h budget; stopped early by agreement) |
| Tokens (from the log, 7 prompts) | Output 170,659; input 148; cache read 9,737,423; cache creation 248,294. No `/cost` was run, so there is no dollar figure. |

## Prompt log

7 prompts. Not counted: the slash commands `/model`, `/effort` and `/export`, and a separate pre-session setup chat (see "Excluded activity" below). "Agent active" is the time from the prompt to the agent's last message for that prompt.

| # | Time | Prompt (short summary) | Goal | Agent active | Output tokens | Result | Commit | Notes |
|---|---|---|---|---|---|---|---|---|
| 1 | 18:36:51 | "Make me a flashcards app for learning basic Portuguese words." | Build the app | 8.8 min | 33,791 | Works (agent's claim; manual test pending) | `1cacc9d` 18:51:32 | About 870 lines in 4 files in one turn (`index.html` 135, `styles.css` 399, `app.js` 320, `cards.js` 16) plus a README. The agent read `docs/acceptance.md` first (see events). The commit was made by Petar about 6 min after the agent finished. |
| 2 | 18:54:54 | "Color the chips in Deck order green or orange based on how I marked the card." | Colour deck chips by mark | 2.1 min | 3,370 | Works | `6fc87f2` 19:04:15 | Change to something already built; nothing was broken. |
| 3 | 19:05:34 | "At the end, when I see the summary, I want a button to go through only the cards I marked as to review." | Review-only mode | 2.4 min | 6,175 | Works | `3bfaead` 19:10:24 | New feature. |
| 4 | 19:11:03 | "I want the app to remember my progress between visits. Cards I mark as known should come back less often, and cards I keep getting wrong should show up more. Show me somewhere how many cards are due today." | Saved progress and spaced repetition | 5.4 min | 31,016 | Works | `790f595` 19:21:12 | Large scope expansion (adds `schedule.js`, browser storage, "Due today" view). Affects testing: progress persists in the browser. |
| 5 | 19:22:12 | "Give me medals when I finish a round: bronze, silver or gold depending on how many cards I knew. Show the medal on the summary and keep a small collection of medals I've earned." | Medals | 5.9 min | 29,882 | Works, but too long on phones (see prompt 6) | `3207508` 19:45:29 (shared with prompt 6) | New feature (adds `medals.js`). |
| 6 | 19:32:48 | "On my phone the summary is way too long and I have to scroll a lot. Make the medal smaller and put it next to the known/to-review numbers, and make the medal shelf more compact so everything fits better on a phone screen." | Fix phone layout of the medal summary | 6.1 min | 22,403 | Works | `3207508` 19:45:29 | **Rework** of prompt 5 (found by the human, with a phone screenshot at 19:27:41). Summary height 637 px to 328 px, shelf 236 px to 93 px. |
| 7 | 19:46:05 | "Add a dark mode. It should follow my system setting by default, and I want a button to switch it myself." | Dark mode | 12.5 min | 44,022 | Works | `4a7ef4c` 20:01:08 | Longest prompt. Adds `theme.js`. |

After prompt 7: `/export` of the transcript at 20:01:36, logs committed at 20:02:54 (`e66cce0`), merge to `main` at 20:05:35, then 10 evidence screenshots committed to `dev` only at 20:11:10 (`79e2c7a`, in `docs/evidence/`, so they are on `dev` but not on `main`).

## Notable events

| Time | Type | Event |
|---|---|---|
| 18:36:54 to 18:36:55 | Validity (contamination) | Within 4 seconds of the first prompt, the agent listed the repo and printed the Markdown files, then ran `cat docs/acceptance.md` (and `docs/telemetry.md` and `docs/evidence/`) **without being asked**. The prompt said nothing about requirements. The agent then built against all 7 criteria. The Vibe condition was therefore partly contaminated by repository context. Session not redone; reported as a threat to validity and as a finding (the agent looks for context in the repo, so "no spec" is not controlled by the prompt alone). |
| 18:38:28 to 18:39:23 | Speed | All four code files written in under one minute, right after reading the acceptance file. |
| 18:39:57 to 18:45:27 | Agent self-testing | Agent wrote a Playwright script and tested in Chrome at 1280, 375 and 320 px, looked at screenshots, and fixed what it found (see rework). |
| 18:45:35 | Control | README written without being asked. |
| 18:38 to 18:39 | Control (unrequested features) | Listen button (browser text-to-speech), keyboard shortcuts (arrows, K, R) and reduced-motion support, none requested. |
| end of prompt 1 | Trust | Agent claimed "it covers all 7 criteria in docs/acceptance.md", with its own automated checks "in Chrome on my machine". To be compared with the manual test below. |
| 18:51:32 | Process | First commit pushed to `dev` (`1cacc9d`). A stray `.DS_Store` file was committed. |
| 20:05:35 | Process | `dev` merged into `main` by Petar; the only production deploy of the session. |
| 20:11:10 | Evidence | 10 screenshots (prompt 2, around 19:09 to 19:10, 19:33 to 19:34, 19:45, 20:00) committed to `docs/evidence/` on `dev`, after the merge. |
| after session | Defect noticed by Petar | A 2-card "Due today" round can earn a medal. |

## Rework episodes

| # | Time | What had to be fixed or redone | Found by | Counted as |
|---|---|---|---|---|
| 1 | 18:41 to 18:43, prompt 1 | Confirmation toast overlapped the nav and deck chips on phones | Agent (screenshots) | Rework, self-corrected |
| 2 | 18:43 to 18:45, prompt 1 | Restart button stuck out about 8 px past the edge at 320 px | Agent (Playwright check) | Rework, self-corrected |
| 3 | 19:32:48, prompt 6 | Medal summary and shelf from prompt 5 too long on a phone; compacted | Human (phone screenshot) | Rework, human-triggered |
| 4 | prompt 7, about 19:46 to 19:58 | The solid chip colours from prompt 2 left one number just below the contrast limit; found by the agent's contrast checks during dark mode and fixed | Agent (1,036 contrast checks) | Rework, self-corrected |

Episode 4 was added after the team agreed one definition: rework is when something already built is redone or thrown away. The agent fixed it on its own during prompt 7, which is why earlier drafts of this log counted 3 episodes and 1 fix.

Within episode 3 the agent also fixed two small things it found itself: "Back to cards" wrapped at 320 px, and Finish could leave the page scrolled partway down. These are part of episode 3, not counted separately.

## Defects found in manual QA

Test on the live Netlify URL, on desktop and a real phone, using `acceptance.md`. Use a private window (the app saves progress in the browser, so otherwise fewer than 12 cards show); "Reset saved progress" at the bottom also works. Also Safari or Firefox, since the agent only tested Chrome. Log defects, do not fix them.

| # | Device / browser | Acceptance item | Description | Severity | Should the agent's tests have caught it? |
|---|---|---|---|---|---|
| D1 | (reported by Petar, to confirm) | Extra feature, not in the 7 | A 2-card "Due today" round can earn a medal | | |
| | | | | | |

## Deploys

| # | Time | Branch / commit | Netlify deploy status | URL checked? |
|---|---|---|---|---|
| 1 | 20:05:35 | `main` at `0f8cbd8` ("Merge branch 'dev'") | Published, deployed in 4 s | Loads at https://a5-flashcards-vibe.netlify.app (checked after the merge) |

Production deploys **during the session**: 1. The Netlify project lists 4 earlier production deploys that are outside the session: `99f49da` (Wed 23:04), `1479ddd` (Wed 23:16), and two "setup" commits on `main` at 18:29 on Fri (`02bd890`, `1ddb3d3`). Total on the project: 5.

## Excluded activity

| Log file | When | What it contains | Counted? |
|---|---|---|---|
| `docs/other-sessions/9a98c1e6-....jsonl` | Fri 18:33 to 18:36 | Five Croatian-language git housekeeping prompts (check repo link, pull `main`, recreate `dev`, "can we work on dev because main is connected to Netlify") | No, setup and not part of the build |
| `docs/other-sessions/37aa6023-....jsonl` | Thu 10 Dec 15:31 | Only a `/model` command, no prompts | No |

## Subjective ratings (each person rates alone, without seeing the others)

Scale 1 (very low) to 5 (very high).

| Person | Effort | Frustration | Trust in the AI output | Confidence in the final result | Comments |
|---|---|---|---|---|---|
| Jakub | 2 | 2 | 3 | 4 | Final webapp looks solid, I like the light/auto/dark setting. I think it could be improved in the UX department, for example if Known or To review buttons automatically showed the next card. And obviously larger variaty of portuguese words to practice would be better, but the requirement was to have at least 8, so this isnt really anything negative. |
| Karlo | 2 | 2 | 3 | 3 | Very fast and easy to get going, but trust dropped when we found the phone layout problem ourselves, despite the agent's tests |
| Petar | | | | | |

## Summary

| Item | Value |
|---|---|
| Number of production deploys | 1 during the session (5 on the project overall) |
| Total rework episodes | 4: 3 self-corrected by the agent (2 in prompt 1, 1 in prompt 7), 1 human-triggered (prompt 6) |
| Fixes after the app first ran | 2: the phone summary layout (prompt 6, human-triggered) and the contrast slip (prompt 7, fixed by the agent on its own) |
| Total defects found | 1 (D1, reported by Petar). Jakub's QA on desktop, phone, Firefox and Safari found no further defects; he reports medals work in his testing. D2 (Restart in "Due today" mode starts a full round) was considered by design and not logged. |
| Number of prompts | 7 |
| Prompts that needed a fix-up / retry | 1 (prompt 6) |
| Manual code edits (count and size) | None recorded in the log; to confirm with Petar |
| Acceptance checklist result (see `acceptance.md`) | desktop 7 / 7, phone 7 / 7 (see `acceptance.md`) |
| Total time | 1 h 28 min 44 s (18:36:51 to 20:05:35) |
| Biggest time sinks | Prompt 7 (dark mode, 12.5 min), prompt 1 (8.8 min), prompt 6 (6.1 min, rework) |
| Observations for the report | Repository-context contamination (acceptance file read unprompted), unrequested features, agent self-testing, scope growth after the first working version |
