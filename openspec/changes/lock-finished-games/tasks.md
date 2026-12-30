# Tasks

- [x] 1.1 Write failing tests for the scenarios under "Scores locked while marked finished", and update the test for "Undo does not change the mark"; verify the new tests fail because the board still accepts input
- [x] 1.2 Ignore `dispatch` and `undo` in `useGameSession` while the mark is set, and disable the board and show the message in `GameView`; verify the tests from 1.1 pass
- [x] 1.3 Update the PRD; verify `npx prettier --check .` passes
- [x] 1.4 Run `npm run check` and `openspec validate lock-finished-games --strict`; verify both pass
- [ ] 1.5 On a phone, mark a Farkle game finished; verify that the board looks locked, the score sheet still scrolls, and "Mark in progress" unlocks it
- [x] 1.6 Write failing tests for the scenarios under "Finished game on the board" and "Board knows when the game is finished"; verify they fail
- [x] 1.7 Add `finished` to `BoardProps`, hide the turn on a finished Farkle board, and highlight a clear winner's total; verify the tests from 1.6 and `npm run check` pass
- [ ] 1.8 On a phone, finish a Farkle game with a clear winner; verify that the highlighted total is easy to read and that no gold outline is left on a column
- [x] 1.9 Write failing tests for "Undo the finished mark", then let Undo remove the mark; verify the tests pass
