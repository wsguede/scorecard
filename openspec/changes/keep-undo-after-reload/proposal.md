# Proposal

## Why

When a game ends by its result, Undo is the only way to correct the last score. After a refresh Undo no longer works, so a wrong score is final.

## What Changes

- Undo still works after a refresh, and after leaving a game and coming back in the same tab. This applies to every game, finished or in progress.
- A new tab still starts with an empty undo history.

Out of scope: undo after the tab or the installed app is closed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `game-session`: the undo history survives a reload.

## Impact

- Changed files: `src/core/records/store.ts`, `src/core/context.ts`, `src/core/session/useGameSession.ts`, their tests, and the PRD.
- New data in `sessionStorage`. No change to saved records, the module contract, or dependencies.
- ADR 0026 supersedes ADR 0014.
