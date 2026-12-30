# 0026. Undo survives a reload

- Status: Accepted
- Date: 2026-12-30

## Context

[ADR 0014](0014-undo-history-in-memory-only.md) kept the undo history in memory only, because a user could still correct a wrong entry by hand. That does not hold for a game that ends by its own result ([ADR 0015](0015-game-result-derived-from-state.md)): its board takes no more points and it has no "Mark in progress", so Undo is the only way back. After a refresh, a wrong last score was final. To the user this was a bug.

## Decision

After every save, the core also writes the undo history to `sessionStorage`, one key per game, still with a limit of 100 steps. Opening a game reads it back. The history holds the `updatedAt` time of the saved record, and is used only when it matches, so a change in another tab can never be undone to the wrong state.

The history stays out of the record. Records and exports still hold inputs only ([ADR 0007](0007-store-inputs-calculate-scores.md)), and the finished mark is still not part of it.

## Alternatives considered

- Save the history in the record: also survives a closed tab, but every record would grow with each step, and the history would appear in JSON exports.
- Save it in `localStorage` beside the record: also survives a closed tab, but up to 100 copies of the state for each game would use up the 5 MB that all saved games share.
- Let each game take back its last turn from its own state: works at any time, but each module would build its own undo, against [ADR 0010](0010-undo-in-the-core.md).

## Consequences

- Undo works after a refresh, and after leaving a game and coming back in the same tab.
- In a new tab, or after the tab or the installed app is closed, Undo starts empty. A game that ended by its result then stays as it is.
- When session storage is blocked or full, the game is still saved and only the history is lost.
