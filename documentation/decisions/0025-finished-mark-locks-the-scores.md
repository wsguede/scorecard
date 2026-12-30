# 0025. The finished mark locks the scores

- Status: Accepted
- Date: 2026-12-30

## Context

A game marked finished still took points, so a stray tap in an old game changed its final scores. Once the undo history was gone, nothing could reverse that ([ADR 0026](0026-undo-survives-a-reload.md)). A game can also be finished by its own result, which is worked out from the state and never stored ([ADR 0015](0015-game-result-derived-from-state.md)). Boards could not tell that a game was marked finished, so they went on showing whose turn it was.

## Decision

The user's finished mark is the lock. While it is set, the core ignores actions for every game, and disables the board. "Mark in progress" unlocks it. Undo does too: the mark is the last thing the user did, so Undo removes it first and keeps the scores.

A result alone does not lock. The last entry may have been a mistake, so Undo must still be able to reverse it. The core offers no mark while there is a result, because the mark could not change it.

The core gives each `Board` a `finished` prop, true for the mark or a result. A finished board shows no turn and no controls for one.

## Alternatives considered

- A separate lock switch: one more state to store and explain, for the same purpose.
- Each game locks itself: a game could forget, and the mark is in the record, which a board does not see.
- Lock Undo too: a greyed out Undo looked broken to the user, who expects it to reverse the last step.
- Let Undo take back the last score of a marked game at once: a mistaken tap on "Mark finished" would then cost points.
- Lock after a result too: a wrong last entry could not be corrected.

## Consequences

- New games are locked without any code of their own. Their boards only have to use `finished`.
- No change to stored data: the mark was already saved.
- The buttons of a finished game differ. A marked game shows "Mark in progress". A game with a result does not, so Undo is the only way to reopen it.
