# Proposal

## Why

The same people often play again. After a game they now have to go back and type every name once more.

## What Changes

- A finished game shows a New game button beside Undo, both when the user marked it finished and when it ended by its result.
- New game opens the setup with the same players filled in. The user can change them before Start.
- The finished game stays in the history as it was.

Out of scope: New game while a game is in progress, and starting without the setup screen.

This change builds on `add-site-design`. Archive that one first.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `game-session`: a finished game offers a new game.
- `game-setup`: the setup can start with the players of an earlier game.

## Impact

- Changed files: `src/core/session/GameView.tsx`, `src/core/setup/NewGameSetup.tsx`, `src/app/pages/GamePage.tsx`, their tests, and the PRD.
- One new address, `/<game>?from=<id>`. No change to stored data, the module contract, or dependencies.
