# Design

## Decisions

### 1. The finished mark is the lock

The mark already means "this game is over", is saved in the record, and has a button to reverse it. A second lock switch would add a state to store and explain. The lock depends on `record.finished` only, not on a result: a result that came from a wrong last entry must stay reversible with Undo (ADR 0015).

### 2. The core locks, for every game

`useGameSession` ignores `dispatch` and `undo` while the mark is set, so no game can change a locked state. `GameView` also puts the board in a disabled `<fieldset>`, as it does after a conflict, so the controls look and act disabled. Games need no code for this. The undo history is kept, so Undo works again after "Mark in progress".
