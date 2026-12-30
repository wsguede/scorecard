# Design

The lasting decision is recorded in [ADR 0024](../../../documentation/decisions/0024-game-rules-in-a-dialog.md).

## Decisions

### 1. The module gives the content, the core gives the button and dialog

`Rules` is an optional component on the module, like `Art`. The core never imports a specific game, and each new game gets the same icon and dialog by adding one component. `Rules` uses plain elements (`h3`, `p`, `ul`, `table`), which the dialog styles.

### 2. A native modal `<dialog>`

`showModal()` keeps focus inside, closes on Escape, returns focus to the icon, and shows above the sticky bars. A separate page was rejected: leaving the open game drops its undo history and the typed points. The dialog sits inside the game's `ThemeScope`, so it takes the game's colors.

### 3. Which Farkle rules

Farkle has no single official rule set. The rules follow the printed leaflet of the game the scorecard replaces, Pocket Farkel, which the owner filmed on 2026-12-30. The first version followed <https://en.wikipedia.org/wiki/Farkle>, which gives other values for three 1s and three pairs, and none for four or more of a kind.

The leaflet's 500-point opening turn, lower winning scores, high stakes, and partners are shown as text only. The app does not enforce them: it records the points the user types, and it always plays to its own winning score. The rules say so where it matters.

The leaflet says both "reaches 10,000" and "more than 10,000". The app starts the final round at 10,000 or more, so the rules say "reaches". A tie has more than one winner, which the leaflet does not cover (`farkle` spec). The text is written for this app, not copied from the leaflet, and uses the app's spelling, "Farkle".

### 4. Dice as text characters

The scoring table shows rolls with the Unicode die faces (⚀ to ⚅). They take the text color, scale with the text, and need no images. The only dice emoji, 🎲, cannot show a chosen number. The existing `Dice` component was rejected here: it is tilted decoration, and larger than a table row needs. The characters come from the phone's own fonts, so the phone check covers them.
