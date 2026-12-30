# Design

The lasting decision is recorded in [ADR 0025](../../../documentation/decisions/0025-finished-mark-locks-the-scores.md).

## Decisions

### 1. The finished mark is the lock

The mark already means "this game is over", is saved in the record, and has a button to reverse it. A second lock switch would add a state to store and explain. The lock depends on `record.finished` only, not on a result: a result that came from a wrong last entry must stay reversible with Undo (ADR 0015).

### 2. The core locks, for every game

`useGameSession` ignores `dispatch` while the mark is set, so no game can change a locked state. `GameView` also puts the board in a disabled `<fieldset>`, as it does after a conflict, so the controls look and act disabled. Games need no code for this. Undo stays available. The mark is the last thing the user did, so Undo removes it first and keeps the scores. This needs no undo history, so it works for every marked game.

### 3. The core tells the board that the game is finished

The mark is in the record, which a board does not see. `BoardProps` gets `finished`, true for a result or the mark, so a board has one value to check and cannot miss one of the two cases. Points added but not banked stay in the state. They are hidden with the turn box and come back with "Mark in progress".

A clear winner is the one player with the highest total. This also works for a game stopped early, which has no result. The highlight is an accent background with `--on-accent` text, so it does not depend on the gold outline that marks the current player.
