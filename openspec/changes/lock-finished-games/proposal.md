# Proposal

## Why

A game marked finished still accepts points. A stray tap on Bank, Farkle, or Undo in an old game changes its final scores, and after a reload that cannot be undone.

## What Changes

- While a game is marked finished, its scores are locked: the board and Undo do not accept input. A line on the page says so.
- "Mark in progress" unlocks the scores.
- A game that ends by its own result works as before: the board takes no more points, and Undo can reverse the last step.

Out of scope: a lock that is separate from the finished mark.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `game-session`: the finished mark locks the scores.
- `game-history`: a game marked finished must be marked in progress before play goes on.

## Impact

- Changed files: `src/core/session/useGameSession.ts`, `src/core/session/GameView.tsx`, their tests, and the PRD.
- No change to stored data, the module contract, or dependencies.
