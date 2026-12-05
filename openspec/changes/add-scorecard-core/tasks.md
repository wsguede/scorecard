# Tasks

Write each test first and see it fail for the right reason before writing the code (ADR 0013). Run `npm run check` before every commit.

## 1. Module contract and registry

- [ ] 1.1 Write a failing type-level test that registers a module typed `GameModule<S, A>` with its own `Board`; verify `npm run typecheck` fails with the known registry error
- [ ] 1.2 Finalize `src/games/types.ts` (add optional `result`, `GameResult`, optional `migrations`) and add `defineGame` plus `GameEntry` (design Decision 1); verify the test from 1.1 passes with no casts in the test module
- [ ] 1.3 Update `src/games/registry.ts` to hold `GameEntry` values and keep `findGame`; update `registry.test.ts`; verify the lookup scenarios in `game-modules` pass
- [ ] 1.4 Add a migration runner with tests for a chain of migrations (1 to 2 to 3) and for a missing step; verify the "Migration chain" scenario passes
- [ ] 1.5 Remove "The game registry does not accept typed game modules" from TODO.md; verify `rg "does not accept typed" TODO.md` finds nothing

## 2. Record store

- [ ] 2.1 Add an in-memory `Storage` for tests in `src/test/`; verify its own test covers `getItem`, `setItem`, `removeItem`, `key`, and `length`
- [ ] 2.2 Write failing tests for the record shape, then add the record type and `create` in `src/core/records/`; verify the "New record has every field" scenario passes
- [ ] 2.3 Write failing tests, then add `save`, `load`, `list`, and `remove` with the write order from design Decision 3; verify the "Storage layout" scenarios pass
- [ ] 2.4 Write failing tests, then add `repair()` for a missing index entry, an entry without a record, and an unreadable index; verify the three "Index repair" scenarios pass
- [ ] 2.5 Write failing tests, then make `load` migrate older `gameVersion` records and return an "unreadable" result for invalid records, newer versions, and unknown games, without writing them; verify the migration and "cannot be read" scenarios pass
- [ ] 2.6 Write a failing test, then make `save` raise a clear error when `setItem` throws; verify the test passes

## 3. Undo stack

- [ ] 3.1 Write failing tests, then add the pure undo stack in `src/core/undo/` (push, pop, limit of 100 with the oldest dropped, input never changed); verify the tests pass

## 4. Farkle rules (pure)

- [ ] 4.1 Write failing tests, then add `FarkleState`, `FarkleAction`, and `initialState` in `src/games/farkle/`; verify a new game has an empty buffer and it is the first player's turn
- [ ] 4.2 Write failing tests, then add `reduce` for Add, Bank, and Farkle, with points validation (whole, more than 0, a multiple of 50) and frozen-input checks; verify the "Points entry", "Add", "Bank", and "Farkle" scenarios pass
- [ ] 4.3 Write failing tests, then add `score`; verify the "Score from turns" scenario passes
- [ ] 4.4 Write failing tests, then add the final-round helper and `result` (`WINNING_SCORE = 10_000`), including ties and "no action after a result"; verify the "Final round" and "Winner" scenarios pass

## 5. New-game setup

- [ ] 5.1 Add the `/:game` route and a game page that shows not-found for an unknown game; add a test; verify the "Unknown game address" scenario passes and `src/app/App.tsx` still typechecks
- [ ] 5.2 Write failing component tests, then add the setup form in `src/core/setup/` (fields within player limits, trimmed names, empty and duplicate names refused); verify the `game-setup` scenarios pass
- [ ] 5.3 Write a failing test, then make Start create the record and go to `/<game>?id=<id>`; verify the "Game saved on start" scenario passes
- [ ] 5.4 Make the home page list the registry's games with links to `/<game>`; verify the "Start from the home page" scenario passes

## 6. Game session

- [ ] 6.1 Write failing tests, then add `useGameSession` (dispatch, undo, setFinished, save after each, stack empty on load) per design Decision 5; verify the "Autosave", "Undo", and "Undo history starts empty" scenarios pass
- [ ] 6.2 Write failing tests, then add `isFinished` and show the winner when a result exists; verify the "Game finished" scenarios, including "Undo reverses an automatic finish", pass
- [ ] 6.3 Write failing component tests, then add the game view: board, Undo, mark finished or in progress, delete with confirmation, and not-found for a missing or mismatched id; verify the remaining `game-session` scenarios pass
- [ ] 6.4 Show a "could not save" message when saving fails, and keep the state in memory; verify a component test with a throwing `Storage` passes

## 7. Farkle board

- [ ] 7.1 Write failing component tests, then add `Board.tsx`: player totals, current player, turn list with parts and farkles, points field with a numeric keypad, Add, Bank, Farkle, and the final-round banner; verify the tests pass when queried by role and visible text
- [ ] 7.2 Hide the entry controls when the game has a result; verify the "No entry after the result" scenario passes
- [ ] 7.3 Register Farkle through `defineGame`; verify the "Reload keeps the buffer" and "Undo a Bank" scenarios pass through the game page

## 8. History

- [ ] 8.1 Write failing tests, then add the history list in `src/core/history/` (filter by game, newest first, summary with recalculated scores, finished and winner, empty state); verify the `game-history` list and summary scenarios pass
- [ ] 8.2 Show unreadable records as entries that cannot be opened but can be deleted; verify the "Unknown game in the list" scenario passes
- [ ] 8.3 Add open and delete with confirmation to entries; use the list on the home page and on each game page; verify the "Open from history" and "Delete from history" scenarios pass
- [ ] 8.4 Run `repair()` once at app start in `src/main.tsx`; verify with a test that the app shows a game whose index entry was missing

## 9. Integration check

- [ ] 9.1 Run `npm run check`; verify lint, typecheck, tests, and build all pass
- [ ] 9.2 With `npm run dev` on a phone-sized window, play a 3-player Farkle game to a win, reload mid-turn, undo the win, delete a game; verify each step behaves as the specs describe
- [ ] 9.3 Update the AGENTS.md file structure (remove "planned" for the folders this change adds) and the module contract section; verify it matches `src/`
- [ ] 9.4 Run `openspec validate add-scorecard-core --strict`; verify it passes

## Workflow follow-up

- Archive the change after review and merge.
