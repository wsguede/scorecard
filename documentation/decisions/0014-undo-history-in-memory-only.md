# 0014. Undo history is kept in memory only

- Status: Superseded by 0026
- Date: 2026-12-05

## Context

[ADR 0010](0010-undo-in-the-core.md) puts undo in the core as a stack of earlier states, and leaves open whether that stack survives a page refresh. Undo is for correcting a tap made a moment ago, not for going back across sessions.

## Decision

The undo stack is kept in memory while a game is open, with a limit of 100 steps. It is never saved. Opening a game, from the history, from its address, or by reloading the page, starts with an empty stack. Marking a game finished or in progress is not part of the stack.

## Alternatives considered

- Save the stack in the record: undo would survive anything, but records would grow with every step, the stack would appear in JSON exports, and the record would no longer hold inputs only ([ADR 0007](0007-store-inputs-calculate-scores.md)).
- Save the stack in `sessionStorage`: undo would survive a refresh but not a closed tab. That rule is harder to explain, for little gain.

## Consequences

- One simple rule: undo covers only what was done since the game was opened.
- No storage cost and nothing extra in exports.
- A refresh right after a wrong tap loses the chance to undo it. The user can still correct the entry by hand.
