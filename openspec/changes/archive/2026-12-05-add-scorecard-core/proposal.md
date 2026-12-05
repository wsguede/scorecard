# Proposal

## Why

The app is an empty shell. Before any game is useful, the shared parts must exist: saved game records, autosave, history, undo, and new-game setup. Building them together with one real game, Farkle, proves that the game module contract works before more games, export, and import depend on it.

## What Changes

- Add game records stored in `localStorage` (an index plus one key per record), with record and game versions, and repair of an index that is out of step with the records.
- Add new-game setup: pick a game, enter player names within the game's player limits, and start. The new game is saved at once.
- Add the game page: open a game by its address (`/<game>?id=<id>`), play it through actions, and save after every action.
- Add undo: a stack of earlier states, kept in memory only. It starts empty whenever a game loads.
- Add game end: a module can report the result of a game from its state. A game is finished when the user marks it finished or when the module reports a result. Undo can reverse an automatic finish.
- Add history: all games on the home page, games of one type on that game's page, newest first, with a short summary. The user can open, mark finished, and delete a game. Delete asks for confirmation.
- Finalize the game module contract and fix the registry so that it accepts typed game modules.
- Add Farkle, the first game: the whole table on one sheet, points typed turn by turn, a temporary buffer for "hot dice" (Add), Bank, and Farkle. The winning score is fixed at 10,000, with a final round for the other players.
- Update the PRD (answers to the open questions, roadmap split into three changes), add two ADRs, and update TODO.md.

Out of scope, each planned as its own change:

- `add-export-import`: PNG export, JSON export, JSON import. The duplicate-import question moves there.
- `add-offline-support`: service worker and persistent storage request.

Also out of scope, recorded in TODO.md: a configurable winning score (game options in setup), changing player order, and tapping dice to calculate points.

## Capabilities

### New Capabilities

- `game-records`: the saved record shape, storage layout, versions and migration on load, and index repair.
- `game-modules`: the contract every game module follows, and the registry the core uses to find games.
- `game-setup`: the new-game setup screen and its player limits.
- `game-session`: opening and playing a game, autosave after every action, undo, and when a game is finished.
- `game-history`: the history lists, entry summaries, opening, marking finished, and deleting games.
- `farkle`: the Farkle scorecard: turn entry, hot-dice buffer, scoring, final round, and winner.

### Modified Capabilities

None. No specs exist yet.

## Impact

- New code: `src/core/records/`, `src/core/undo/`, `src/core/history/`, `src/core/setup/`, `src/games/farkle/`, a game page in `src/app/pages/`, and new routes in `src/app/App.tsx`.
- Changed code: `src/games/types.ts` (contract finalized, optional `result`), `src/games/registry.ts` (typed modules accepted).
- New dependencies: none expected.
- Documents: `documentation/prd.md`, `documentation/decisions/` (two new ADRs and the index), `TODO.md`.
