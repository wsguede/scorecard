# Design

## Decisions

### 1. The module gives the content, the core gives the button and dialog

`Rules` is an optional component on the module, like `Art`. The core never imports a specific game, and each new game gets the same icon and dialog by adding one component. `Rules` uses plain elements (`h3`, `p`, `ul`, `table`), which the dialog styles.

### 2. A native modal `<dialog>`

`showModal()` keeps focus inside, closes on Escape, returns focus to the icon, and shows above the sticky bars. A separate page was rejected: leaving the open game drops its undo history and the typed points. The dialog sits inside the game's `ThemeScope`, so it takes the game's colors.

### 3. Which Farkle rules

Farkle has no single official rule set. Sources read on 2026-12-30:

- <https://en.wikipedia.org/wiki/Farkle> (base rules, from Arnold's _Playing Grandma's Games_)
- <https://officialgamerules.org/game-rules/farkle/>

The scoring table follows the Wikipedia base rules. The two sources differ on three 1s (1,000 or 300) and on a 500-point opening turn, and the second lists straights and three pairs only as variations. The rules name these as house rules to agree on. The app does not enforce any of them: it records the points the user types.

The final round text matches what the app does (`farkle` spec): each other player gets one more turn, and a tie has more than one winner. The text is written for this app, not copied from a source.
