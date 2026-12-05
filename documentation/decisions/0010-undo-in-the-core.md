# 0010. Undo in the core, built on actions

- Status: Accepted
- Date: 2026-12-05

## Context

Players tap the wrong box. Every game needs undo.

## Decision

Game state changes only through actions (`dispatch(action)`), applied by the module's pure `reduce` function. The core keeps a stack of earlier states for the open game and offers undo for every game. Modules do not build their own undo.

## Alternatives considered

- Undo in each module: repeats the same work per game and behaves differently in each.

## Consequences

- Undo comes free with every new game.
- `reduce` must never mutate the state it receives.
- Whether the undo stack is kept after a refresh is decided in `add-scorecard-core`.
