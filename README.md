# a5-flashcards-vibe
Assignment 5, Group 8: Flashcards study app (Task B) built with Vibe Coding using Claude Code

**Palavras** is a flashcard app for learning 12 basic European Portuguese words. It is a static site (plain HTML, CSS and JS) with no build step and no dependencies.

## Run locally
Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000   # then visit http://localhost:8000
```

## Deploy (Netlify)
Publish directory is the repo root; no build command.

## Files
| File | Purpose |
|---|---|
| `index.html` | Page structure |
| `styles.css` | Layout, card flip, responsive rules |
| `cards.js` | The deck (edit here to add or change words) |
| `app.js` | State and behaviour |

## How it maps to the acceptance criteria (`docs/acceptance.md`)
1. **Deck of 8+ cards:** 12 cards, each with a Portuguese front and an English back (plus pronunciation and an example).
2. **Flip on click:** click/tap the card, or focus it and press Space/Enter.
3. **Known / to review:** the *Known* and *To review* buttons mark any card. The mark shows in a status pill and in the "Deck order" chips, and can be changed.
4. **Shuffle:** always produces a different order, keeps every card exactly once, and keeps existing marks.
5. **Progress:** "3 / 12" plus a bar, updated on every card.
6. **Summary and restart:** *Finish* on the last card shows known / to-review counts (and any unmarked cards). *Restart* clears marks, restores the original order and goes back to card 1.
7. **Responsive:** checked from 320 px to 1280 px with no horizontal scroll or clipped text.

Extras: a **Review N to-review cards** button on the summary that starts a new round with only the cards you marked *To review* (they start unmarked, and it can be repeated until none are left; *Restart* returns to the full deck), keyboard shortcuts (← → navigate, K known, R to review), a Listen button (browser text-to-speech, `pt-PT`), and reduced-motion support.
