# Tasks

- [x] 1.1 Write failing tests for the row window (rows that fill it, newest rounds, older rounds stay, no growing) and for the CSS that passes the height down; verify they fail
- [x] 1.2 Give the board the height that is left in `GameView`, fill it in the Farkle board and score sheet, and make the parts around the sheet compact; verify the tests from 1.1 pass
- [x] 1.3 Measure the page in a real browser at 375 x 553, 390 x 664, 430 x 746, and 360 x 640; verify that the page does not scroll in a new game, a game with 8 rounds, a buffer, the final round, and a finished game (No page scroll on a phone) (Only the rows scroll), and that it scrolls at 664 x 340 (Screen too short)
- [x] 1.4 Update the PRD and the layout rules in AGENTS.md; verify `npm run check` and `openspec validate fit-score-sheet --strict` pass
- [ ] 1.5 On a phone, open a Farkle game; verify that the page stays still, the rounds scroll with a finger, and the points field stays usable with the keyboard open
- [x] 1.6 Write failing tests for a window that grows while the user looks at older rounds (Newest rounds back in view), and a test for the dice on a short screen; fix the row window; verify the tests pass
