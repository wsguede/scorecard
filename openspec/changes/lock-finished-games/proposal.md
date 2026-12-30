# Proposal

## Why

A game marked finished still accepts points. A stray tap on Bank, Farkle, or Undo in an old game changes its final scores, and after a reload that cannot be undone.

## What Changes

- While a game is marked finished, its scores are locked: the board does not accept input. A line on the page says so.
- "Mark in progress" unlocks the scores. Undo does too: it first removes the mark, and only then takes back scores.
- The board is told when the game is finished. Farkle then shows no turn box and no current player, and highlights the total of a clear winner.
- A game that ends by its own result works as before: the board takes no more points, and Undo can reverse the last step.

Out of scope: a lock that is separate from the finished mark.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `game-session`: the finished mark locks the scores.
- `game-modules`: the board gets a `finished` prop.
- `farkle`: how a finished game looks.
- `game-history`: a game marked finished must be marked in progress before play goes on.

## Impact

- Changed files: `src/core/session/useGameSession.ts`, `src/core/session/GameView.tsx`, `src/games/types.ts`, the Farkle board and score sheet, their tests, the PRD, and AGENTS.md.
- The module contract gets one more board prop, `finished`. No change to stored data or dependencies.
