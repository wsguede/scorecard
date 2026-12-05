# 0015. Game result is derived from state

- Status: Accepted
- Date: 2026-12-05

## Context

Some games have a clear end. Farkle ends when the final round after a player reaches 10,000 is complete. The app should show the winner and mark the game finished. Undo must still work after the game ends ([ADR 0010](0010-undo-in-the-core.md)), and records store inputs only ([ADR 0007](0007-store-inputs-calculate-scores.md)).

## Decision

A game module may provide a pure `result(state)` function. It returns nothing while the game is being played, and the winning player or players when the game is over. The core treats a game as finished when the user has marked it finished **or** `result` returns a result. The stored `finished` field holds only the user's mark.

## Alternatives considered

- No detection; the user always marks the game finished: simplest, but the app knows the winner and does not say so.
- Detect the end, then set the stored `finished` flag automatically: undo would then have to know to clear the flag again, which spreads game logic into the undo stack.

## Consequences

- Undo after a win needs no special case. The earlier state has no result, so the game is in progress again.
- Games whose end the user decides (for example, Qwixx) leave out `result` and use the manual mark.
- The index stores the derived finished value as a cache. It is recalculated on every save.
