# Telemetry log: Flashcards (Task B, Vibe Coding)

One row per prompt/iteration with Claude Code. Times are clock times (Europe/Lisbon). Missing times are marked `[reconstruct]` and will be filled from the agent's session log.

**Session info**

| Field | Value |
|---|---|
| Date | Fri 11 Dec 2026 |
| Approach | Vibe Coding (no spec, no plan, no task breakdown) |
| Driver | Petar |
| Navigators | Karlo, Jakub (timing, logging, QA) |
| Model | [fill in] |
| Claude Code version | [fill in] |
| Branch used during session | `dev` (merged to `main` at the end, to save Netlify credits) |
| Start time (first prompt) | [reconstruct] (first commit was 18:51:32, so the first prompt was earlier) |
| End time (after merge to main and URL check) | |
| Total wall-clock time | |
| Total tokens / cost (from `/cost`) | |

## Prompt log

| # | Time | Driver | Prompt (short summary) | Goal / feature | Result (works / partial / broken) | Files changed | Manual edits? | Notes |
|---|---|---|---|---|---|---|---|---|
| 1 | [reconstruct] | Petar | [short summary of the first prompt, from session log] | Build the Flashcards app | Works (agent's claim; manual test pending) | 4 code files, about 870 lines in one turn (`index.html` 135, `styles.css` 399, `app.js` 320, `cards.js` 16) | No | Agent also ran Playwright self-tests in Chrome at 1280, 375 and 320 px. First commit 18:51:32 (`1cacc9d`, "vibe: first working version") on `dev` |

## Notable events

| Time | Type | Event |
|---|---|---|
| [reconstruct] | Validity (contamination) | Agent read `docs/acceptance.md` from the repo and built against all 7 criteria without being given them in a prompt. The Vibe condition was therefore partly contaminated by repository context. Session not redone; reported as a threat to validity and as a finding (the agent looks for context in the repo, so "no spec" is not controlled by the prompt alone). |
| [reconstruct] | Control (unrequested features) | Agent added features nobody asked for: Listen button, keyboard shortcuts, reduced-motion mode, and a "review missed cards" mode (offered by the agent). |
| [reconstruct] | Trust | Agent claimed "all 7 criteria covered". To be checked against the manual test in `acceptance.md`. |
| 18:51:32 | Process | First commit pushed to `dev` (`1cacc9d`). |
| | Process | Observation: a stray `.DS_Store` file was committed. |

## Rework episodes

| # | Time | What had to be fixed or redone | Found by | Counted as |
|---|---|---|---|---|
| 1 | [reconstruct] | Layout bug 1 (found during the agent's own Playwright tests; describe from session log) | Agent | Rework (self-corrected by agent) |
| 2 | [reconstruct] | Layout bug 2 (as above) | Agent | Rework (self-corrected by agent) |

## Defects found in manual QA

Test on the live Netlify URL, on desktop and a real phone, using `acceptance.md`. Also Safari or Firefox, since the agent only tested Chrome. Log defects, do not fix them.

| # | Device / browser | Acceptance item | Description | Severity | Should the agent's tests have caught it? |
|---|---|---|---|---|---|
| | | | | | |

## Deploys

| # | Time | Branch / commit | Netlify deploy status | URL checked? |
|---|---|---|---|---|
| | | | | |

Production deploys so far: 0 (all work is on `dev`).

## Subjective ratings (each person rates alone, without seeing the others)

Scale 1 (very low) to 5 (very high).

| Person | Effort | Frustration | Trust in the AI output | Confidence in the final result | Comments |
|---|---|---|---|---|---|
| Jakub | | | | | |
| Karlo |2 |2 |3 |3|Very fast and easy to get going, but trust dropped when we found the phone layout problem ourselves, despite the agent's tests |
| Petar | | | | | |

## Summary (fill in at the end)

| Item | Value |
|---|---|
| Number of production deploys | |
| Total rework episodes (times something had to be redone or discarded) | 2 so far (both self-corrected by the agent) |
| Total defects found | |
| Number of prompts | |
| Prompts that needed a fix-up / retry | |
| Manual code edits (count and size) | |
| Acceptance checklist result (see `acceptance.md`) | desktop x / 7, phone x / 7 |
| Biggest time sinks | |
| Observations for the report | repository-context contamination, unrequested features, agent self-testing |
