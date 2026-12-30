# Tasks

## 1. Styling base and decision record

- [x] 1.1 Write ADR 0018 "Plain CSS with custom properties; game themes as variables" and add it to the ADR index; verify the index lists every ADR file
- [x] 1.2 Add `src/ui/global.css` (reset, system font stack, dark tokens on `:root`, light override in `@media (prefers-color-scheme: light)`, `--danger`, base buttons and fields at 44 px minimum) and import it in `src/main.tsx`; verify `npm run build` succeeds and the built CSS holds both color schemes
- [x] 1.3 In `index.html`, add `viewport-fit=cover`, `<meta name="color-scheme" content="dark light">`, and one `theme-color` tag for each scheme; verify `npm run build` keeps the tags in `dist/index.html`
- [x] 1.4 Remove the inline `plainFieldset` style from `GameView.tsx` and move it to CSS; verify the `GameView` tests still pass
- [x] 1.5 Update `AGENTS.md` (drop "planned" from `src/ui/`, list the new files) and add the in-app light and dark switch to TODO.md under "Deferred ideas"; verify `npx prettier --check .` passes

## 2. Top bar and the way back (test first)

- [x] 2.1 Write failing tests in `src/ui/TopBar.test.tsx` and the page tests for every scenario under "Top bar on every page", "Back goes up one level", and "Way back when a game cannot be shown" in the `app-shell` spec; verify they fail because the top bar does not exist
- [x] 2.2 Add `src/ui/TopBar.tsx` with its CSS Module (sticky, safe-area padding, back link named by its target) and render it in `Home`, `GamePage`, `GameView`, and `NotFound`; remove the old `<nav>` links and the "Back to home" link; verify the tests from 2.1 pass
- [x] 2.3 Update the `game-session` "Board failure" test so it finds the top bar's back control instead of the old navigation links; verify it passes

## 3. Game menu with Delete (test first)

- [x] 3.1 Write failing tests for every scenario under "Delete the open game" in the `game-session` delta (delete from the menu, cancel, no Delete visible beside the board, Delete available when the game cannot be shown); verify they fail because Delete is still under the board
- [x] 3.2 Add `src/ui/Menu.tsx` (a `<details>` menu that closes on Escape and on a tap outside) with its CSS Module, and move Delete from `GameView` into the open game's top bar menu; verify the tests from 3.1 pass and the existing delete tests still pass

## 4. Collapsed saved games (test first)

- [x] 4.1 Write failing tests in `src/core/history/HistoryList.test.tsx` and the page tests for every scenario under "Saved games start collapsed" in the `game-history` delta; verify they fail because the list is always shown
- [x] 4.2 Add `src/ui/Collapsible.tsx` (`<details>` with title and count in `<summary>`, never opened by props) with its CSS Module, and use it in `HistoryList`; keep "No games yet." outside any section; verify the tests from 4.1 and the existing history tests pass
- [x] 4.3 Style history entries (name and date row, players and scores, status pill, Delete) in `HistoryList.module.css`; verify the history tests still pass

## 5. Continue card (test first)

- [x] 5.1 Add `now: () => Date` to `CoreServices` with a default of `() => new Date()`, and let `renderApp` take a fixed clock; verify `npm run typecheck` and all tests pass
- [x] 5.2 Write failing tests in `src/core/history/history.test.ts` for `continueItem(items, now)`: newest unfinished game, only one, 73 hours skipped, exactly 72 hours kept, marked finished and finished by result skipped, unreadable skipped, future `updatedAt` kept, invalid date skipped; verify they fail because `continueItem` does not exist
- [x] 5.3 Implement `continueItem` in `history.ts`; verify the tests from 5.2 pass
- [x] 5.4 Write failing tests in `src/app/pages/Home.test.tsx` for the page scenarios under "Continue card on the home page" (card shows the game and scores, choosing it opens the game, no card and no empty space without a match, no card on `/farkle`); verify they fail because the card does not exist
- [x] 5.5 Add `src/core/history/ContinueCard.tsx` with its CSS Module and render it at the top of `Home`; verify the tests from 5.4 pass

## 6. Home page layout

- [x] 6.1 Replace the game link list on `Home` with game tiles (`Home.module.css`, two columns on a phone), each a link named by the game; verify the existing test "choosing a game opens `/<game>`" still passes
- [x] 6.2 Style the setup page (`NewGameSetup` card, name fields with remove buttons, Add player and Start) and the footer; verify the setup tests still pass

## 7. Game themes (test first)

- [x] 7.1 Write failing tests in `src/ui/contrast.test.ts` for `contrastRatio` (black on white is 21, equal colors give 1, the order of the two colors does not matter) and a low-contrast test theme that fails 4.5; verify they fail because `contrast.ts` does not exist
- [x] 7.2 Implement `src/ui/contrast.ts`; verify the tests from 7.1 pass
- [x] 7.3 Add `GameTheme` and the optional `theme` to `GameModule` in `src/games/types.ts`, with doc comments; verify `npm run typecheck` passes
- [x] 7.4 Add a test in `src/games/registry.test.ts` that checks every registered theme's surface and accent pairs reach 4.5 to 1; verify it passes with no themes and fails with a low-contrast theme added to a test registry
- [x] 7.5 Write failing tests for the "Optional theme" scenarios in the `game-modules` delta, using a themed test game (the open game wrapper sets the four values and covers the top bar and Undo, the setup page does not, a game without a theme gets none); verify they fail because no wrapper exists
- [x] 7.6 Add the theme wrapper in `GameView` (`data-game`, inline custom properties, `color-scheme` from surface brightness) around the top bar, board, and controls; verify the tests from 7.5 pass
- [x] 7.7 Document `theme` in the "Game module contract" section of `AGENTS.md`; verify `npx prettier --check .` passes

## 8. Farkle dice table (test first)

- [x] 8.1 Write failing tests in `src/games/farkle/Board.test.tsx` for the `farkle` delta: dice hidden from screen readers, current row marked with a visible marker and `aria-current`, no row marked after the result; verify the new tests fail for the right reason
- [x] 8.2 Add the Farkle `theme` in `src/games/farkle/index.ts` (felt green surface, light text, gold accent, dark text on gold); verify the registry contrast test from 7.4 passes with it
- [x] 8.3 Add `src/games/farkle/Board.module.css` (felt gradient and rail as the board's own background, decorative dice, score rows with tabular numbers, current-row outline and marker, turn box, buttons with Farkle on `--danger`, turn log) and apply it in `Board.tsx`; verify the tests from 8.1 and all existing Farkle tests pass
- [x] 8.4 Update the PRD: describe the app shell, the collapsed history, the Continue card, and themes in section 6, and set "Last updated"; verify it matches the specs in this change

## 10. Farkle score sheet (test first, from the phone check)

- [x] 10.1 Rewrite the `Board.test.tsx` cases that used the Scores list and the Turns log, and write failing tests for every scenario under "Score sheet" and the changed "Current player stands out" in the `farkle` delta; verify they fail because the sheet does not exist
- [x] 10.2 Replace the score list and turn log in `Board.tsx` with the sheet (`<table>` in a scroll region, crossed-out earlier turns, parts and lost points, empty rows, total row, current column marked and scrolled into view) and style it in `Board.module.css`; verify the tests from 10.1 and all Farkle tests pass

## 11. Default player names (test first, from the phone check)

- [x] 11.1 Write failing tests in `NewGameSetup.test.tsx` for the changed `game-setup` scenarios (placeholders, start without names, some names typed, default after a removed field, typed name equals a default), and update "Empty name blocks start"; verify they fail because empty names are refused
- [x] 11.2 Fill in default names in `NewGameSetup` before validation and show them as placeholders; verify the tests from 11.1 and the setup and page tests pass
- [x] 11.3 Update the PRD (section 6.2 and the Farkle part of 6.8); verify it matches the deltas

## 12. Themed game page, art, and setup layout (test first, from the phone check)

- [x] 12.1 Write failing tests for the changed "Optional theme" scenarios (theme covers the game page, themed tile on the home page, module without a theme) and for "Optional art" (art in the tile and the setup header, hidden from screen readers; first letter without art); update the old "Not on the setup page" test; verify they fail because the game page and tiles are not themed and `Art` does not exist
- [x] 12.2 Add `Art` to `GameModule`, move the theme wrapper into `src/ui/ThemeScope.tsx`, use it in `GamePage` and `GameView`, theme the home tiles, and show the art; verify the tests from 12.1 pass
- [x] 12.3 Move Farkle's dice into `src/games/farkle/Dice.tsx`, use it in `Board.tsx`, and register it as Farkle's `Art`; verify all Farkle tests pass
- [x] 12.4 Write failing tests in `NewGameSetup.test.tsx` for "No visible titles", "Header states the player range", and "Header for a fixed player count"; verify they fail for the right reason
- [x] 12.5 Rework `NewGameSetup` (header with art, number badges, `aria-label` instead of `<label>`, dashed Add player row, sticky Start bar) and its CSS Module; verify the tests from 12.4 and all setup and page tests pass
- [x] 12.6 Update AGENTS.md (`Art` in the contract) and the PRD (6.2 and 6.8); verify `npx prettier --check .` passes

## 13. Second phone check: setup numbers, themed Continue card and history

- [x] 13.1 Write failing tests for "No player numbers", "Themed Continue card", and "Themed saved games entries"; verify they fail for the right reason
- [x] 13.2 Remove the number badges from `NewGameSetup`; theme the Continue card and each saved games entry with `themeProps`; verify the tests from 13.1 and all tests pass
- [x] 13.3 Add a "Design rules for games" section to AGENTS.md that a new game must follow (theme, art, board background, labels, tap size, mobile width, current player, decoration, fonts, CSS Modules), and update the PRD; verify `npx prettier --check .` passes

## 14. Third phone check: Farkle board top and row window

- [x] 14.1 Replace the 8-row tests with failing tests for "Rounds on the sheet" and "Row window" (newest rounds in view, scrolling up grows the window, back to newest after a turn); verify they fail for the right reason
- [x] 14.2 Split the sheet into a sticky top (rail edge, dice, names strip), the row window, and a totals strip, with shared column widths and synced sideways scroll; keep one semantic table; implement the 3-row window; verify the tests from 14.1 and all Farkle tests pass
- [x] 14.3 Add "keep the board's header in view" to the design rules in AGENTS.md and update the PRD; verify `npx prettier --check .` passes
- [x] 14.4 Fix: at the end of the row window, a vertical scroll stopped instead of scrolling the page (`overscroll-behavior: contain`). Write a failing CSS test in `ScoreSheet.css.test.ts`, then allow vertical scroll chaining; verify the test passes
- [x] 14.5 Fix from the phone screenshot: square rail corners and scrolling content showed beside the sticky top's rounded corners, the sticky top's felt did not match the board's, and an empty farkle showed "lost 0". Write failing tests (sticky backing CSS, no lost points for an empty farkle), then put the sticky top on a square backing in the page color, share one side-to-side felt and rail line between board and top, use one tint for strip, rows, and totals, and hide "lost 0"; verify the tests pass
- [x] 14.6 Fix from the second screenshot: the board's outer drop shadow darkened the page around it, so the sticky top's flat backing showed as a lighter square at the corner. Write a failing CSS test (no outer shadow on the board), then remove the shadow; verify the test passes

## 15. Fixes from the PR #3 review

- [x] 15.1 Continue card after a delete: write a failing test (delete the Continue card's game from the saved games on the home page; expect no card), then refresh the home page from `HistoryList`'s `onChange`; add the "Continue card after a delete" scenario; verify the test passes
- [x] 15.2 Row window after a turn: make the test's layout mock follow `data-expanded` and clamp `scrollTop`, see "Back to the newest rounds after a turn" fail, then scroll to the bottom only once the window is 3 rows tall and drop the shrink transition; verify the test passes
- [x] 15.3 Footer and page edge in the game theme: write failing tests (footer and `<html>` themed on `/<game>` and in an open game, neutral again after leaving), then set the theme on `<html>` while a `ThemeScope` is mounted; verify the tests pass
- [x] 15.4 Row window grows only on the user's own scroll up: write failing tests (finger drag down and PageUp grow it; a bounce does not), then grow on wheel up, ArrowUp, PageUp, Home, or a finger dragging down; add the "A bounce does not grow the window" scenario; verify the tests pass
- [x] 15.5 Return in a name field: write a failing test, then move to the next field on Return with `enterkeyhint="next"`, and start only from the last field (`enterkeyhint="go"`) or Start; add the requirement; verify the test passes
- [x] 15.6 Readable marks: write failing CSS tests, then mark invalid fields in `--on-surface` with a dashed outline instead of `--danger`, draw the ▶ marker in the text color, and raise crossed-out text to opacity 0.8; verify the tests pass
- [x] 15.7 Sheet layout: write failing CSS tests, then let hot dice parts wrap, give the window and strips the same hidden scrollbars, pin the round column, derive `--sheet-line` and `--sheet-strong-line` from `--on-surface` instead of redefining `--line`, and share `--board-pad` and `--rail-width` with the sticky top; end a long current name in an ellipsis; verify the tests pass
- [x] 15.8 Focus: write a failing test, then return focus to the menu toggle after an item is chosen; add `scroll-padding-top` for the top bar and a scroll margin for the Start bar; verify the tests pass
- [x] 15.9 Saved games heading: change the tests to expect a heading that holds a button with `aria-expanded`, then replace the `<details>` section with that pattern; verify the tests pass
- [x] 15.10 Test gaps: add tests for the Farkle theme and art, the felt CSS, the 3-row and 10-row heights, the sticky top's `top`, exact empty cells and zero totals, "1." or "#1" in setup rows, and `continueItem` with items in any order (which needed a fix: it now picks the newest by date); verify all pass
- [x] 15.11 Small fixes: Delete in the saved games uses `.danger`, long player names wrap on the Continue card and in the saved games, remove the event cast in `ScoreSheet.tsx`; verify `npm run check` passes
- [x] 15.12 Docs: correct the theme scope in ADR 0018, AGENTS.md, and `src/games/types.ts`; add the design rules the review found to AGENTS.md; update proposal.md and design.md (Decisions 3, 7, 16, 17, and 18); add MODIFIED "Board failure", "History on the home page", and "History on a game page"; verify `openspec validate add-site-design --strict` passes
- [x] 15.13 Fix from the phone screenshot: the gold outline of the current column broke at the sheet's rounded corners and at the separators, and "TOTAL" was cut off. Write failing CSS tests, then round the corner cells to match the strips, draw the separators on the cells under the gold sides, and set "Total" small without uppercase or letter spacing; verify the tests pass

## 16. Fixes from the second PR #3 review

- [x] 16.1 Row window touch: write failing tests (a slow drag in 2 px steps grows the window; a swipe of +60 x and +6 y does not), then count a drag from where it started, reset it when the finger turns back up, and ignore mostly sideways moves; make the touch listeners passive; add ArrowUp and Home to the key test; verify the tests pass
- [x] 16.2 Whole rows: write a failing test (one taller row; the window height is the sum of the newest 3 rows, or 10 once grown), then size the window from the real row heights, measured again on a resize; put a no-break space before each + in the parts; verify the test passes
- [x] 16.3 No jump after Bank: write a failing test (the window shrinks from 10 rows to 3; the page moves up by the difference), then scroll the page by the change in the window's bottom edge; verify the test passes
- [x] 16.4 Older rounds above: write failing tests (`data-older` follows the scroll position; a CSS fade shows while it is set), then add the fade; verify the tests pass
- [x] 16.5 Round column divider: write failing CSS tests, then draw a divider on the pinned round column in every strip, and back it with the same shading as the rows; verify the tests pass
- [x] 16.6 Browser bar color: write a failing test (the `theme-color` meta tags get the theme surface on a themed page and their old colors back after), then set them in `ThemeScope`; add a test that `<html>` stays themed after going back from an open game to `/<game>`, and note the one-scope-at-a-time assumption in `ThemeScope`; verify the tests pass
- [x] 16.7 Setup Return: change the last-field test to expect `onStart`, and add a test that a Return with `isComposing` does nothing; see both fail, then submit the form on Return in the last field and ignore composing Returns; verify the tests pass
- [x] 16.8 Setup CSS: move the setup CSS checks next to `NewGameSetup`, and add the home bar inset to the Start bar scroll margin; add CSS tests for the light and dark schemes in `global.css`; verify the tests pass
- [x] 16.9 Focus after a delete in the saved games: write a failing test, then move focus to the next entry's Delete button, or the one before at the end; add the "Focus after a delete" requirement; verify the test passes
- [x] 16.10 Docs: add the new rules to the PRD, AGENTS.md, and the specs (whole rows, the fade, slow drags and sideways swipes, no jump after Bank, the round divider, the browser bar color, Return in an input method); replace the cast in `farkle.test.tsx`; verify `npm run check` and `openspec validate add-site-design --strict` pass

## 17. Pull request previews (test first)

- [x] 17.1 Write failing tests in `scripts/preview-deploy.test.ts`: previews use their own Worker and domain, serve the build as production does, never run Wrangler with the production config, and skip forks; verify they fail because the config and the workflow do not exist
- [x] 17.2 Add `wrangler.preview.jsonc`, the `preview` job in `ci.yml`, and `preview-cleanup.yml`; verify the tests from 17.1 pass and `yq` parses both workflows
- [x] 17.3 Write ADR 0021 and update the ADR index, README.md, and AGENTS.md; verify `npx prettier --check .` passes
- [x] 17.5 Move previews to the production Worker (ADR 0023), so the token needs only that Worker: tests first, then `wrangler.jsonc`, both workflows, README.md, and AGENTS.md; verify the tests in `scripts/preview-deploy.test.ts` pass
- [ ] 17.4 Add the Cloudflare repository secrets (ADR 0022) and the preview domain, then run CI on a pull request; verify the preview and a deep link load on a phone, the response has `X-Robots-Tag: noindex`, and the production site is unchanged (Preview after passing checks) (Not indexed) (Production is unchanged)

## 18. Fixes from the third PR #3 review

- [x] 18.1 Setup Return: write failing tests (`keyCode` 229 with `isComposing` false; a held Return), then ignore both; verify the tests pass
- [x] 18.2 Focus after the only game is deleted: write a failing test, then focus the "No games yet." text; add the scenario "Delete the only game"; verify the test passes
- [x] 18.3 Whole rows: write failing tests (fractional heights; 13 rows with a tall row inside and outside the newest 10; a size change with no new render), then measure with `getBoundingClientRect` and a `ResizeObserver`; verify the tests pass
- [x] 18.4 No second jump after Bank: write a failing test, then turn off the browser's scroll anchoring while the sheet is open; verify the test passes, and check it on Android Chrome in task 9.2
- [x] 18.5 Make the wheel listener passive, and keep each `theme-color` tag with its own color in `ThemeScope`; verify the tests pass
- [x] 18.6 Tests that can fail: the exact text of the hot dice parts, the browser bar from home to an open game and back, and both `[data-scheme]` rules outside the media query; verify that each fails when its code is removed
- [x] 18.7 Scenario coverage: name each scenario in a test, or in a manual check in this file; verify that `rg -F '(<scenario name>)'` finds each one

## 19. Fixes from the PR #4 re-review

- [x] 19.1 Agent rules: extend the deny list in `.claude/settings.json`, ignore `settings.local.json`, and correct ADRs 0019 and 0020; verify that the file is valid JSON
- [x] 19.2 Skills: fix the base branch, scenario, and test-first steps in `create-pr` and the merge wording in `whats-next`; add the scenario naming rule to AGENTS.md; verify `npx prettier --check .` passes

## 20. Fixes from the fourth PR #3 review

- [x] 20.1 Sideways page scroll: write a failing CSS test, then make the row window the containing block of its hidden text; verify the test passes, and check it on a phone with 10 players in task 9.2
- [x] 20.2 Notices and entries that cannot be opened: write failing CSS tests, then mark them in the text color instead of `--danger`; verify the tests pass
- [x] 20.3 "Game not found" link: write a failing CSS test, then make it at least 44 by 44 px; verify the test passes
- [x] 20.4 From one game straight to another: write failing tests (setup, saved games, and the open game), then key the page by game; verify the tests pass
- [x] 20.5 Row window at the oldest round: write a failing test, then grow whenever rows are out of view; verify the test passes
- [x] 20.6 Long names with no spaces: write failing CSS tests, then wrap them in the turn title and the winner lines; verify the tests pass
- [x] 20.7 Preview cleanup: write failing tests that run the step's own script, then accept a missing preview and fail on any other error; verify the tests pass
- [x] 20.8 Tests that can fail: the strips and their sideways sync, the tags in `index.html`, the polarity and contrast of the neutral colors, and the preview names, link, and fork rule; restore spies and the address after each test; use exact scenario names in the CSS tests; verify that each new check fails when its code is broken

## 21. Fixes from the fifth PR #3 review

- [x] 21.1 Saved games that cannot be opened: write a failing CSS test, then wrap long text with no spaces in every kind of entry with one rule; verify the test passes
- [x] 21.2 Docs: match the PRD's color scheme line to the spec, set ADR 0021 to Accepted, and bring design.md, AGENTS.md, and the `GameTheme` comment up to date with the browser bar, the saved games section, and the footer; verify `npx prettier --check .` passes

## 9. Integration check

- [x] 9.1 Run `npm run check` and `openspec validate add-site-design --strict`; verify both pass
- [ ] 9.2 Check by hand on a real phone, with `npm run dev -- --host`, at 320 px and 375 px wide, in light and dark, portrait and landscape; verify each item and note any fix as a new task:
  - no sideways page scroll on any page, including Farkle with 10 players and a player name of 30 letters with no spaces (Narrow phone) (Many players)
  - that long name wraps in the turn title, the winner line, the Continue card, and the saved games (Narrow phone)
  - every control is at least 44 by 44 px: the menu toggle, the remove buttons, the Saved games title, and the link on "Game not found" at `/farkle?id=missing` (Narrow phone)
  - nothing under the notch or the home bar, including the board rails and the Start bar (Phone with a notch)
  - the Farkle page looks the same in light and dark, and the home page follows the device setting (Game theme ignores the setting) (Device set to light) (Device set to dark)
  - on `/farkle` and in an open game, no neutral footer strip, and no neutral color when pulling past the top or bottom on iOS
  - in a Farkle game, the top bar, dice, and names stay in view until the totals reach them (Names stay in view)
  - in round 8 or later, scrolling up in the row window grows it to at most 10 rows; after Bank it shows the newest rounds and the points field does not jump (Scrolling up shows more rounds) (Back to the newest rounds after a turn)
  - at the end of the row window, a scroll down moves the page on, and a bounce does not grow the window (A bounce does not grow the window)
  - with 10 players, the current column stays in view, names, rows, and totals line up, the round numbers stay in view, and "10,000" fits in the totals
  - with 2 players at 320 px, a bank of 500 + 350 + 200 shows its parts in full (Hot dice parts on the sheet)
  - on setup with 10 players and the keyboard open, Start stays visible and the focused field is not hidden; Return in the first field goes to the second (Start stays in reach) (Return in the first field)
  - an invalid points value and a duplicate name show a visible mark on the green felt
  - on desktop or Android with visible scrollbars, the sheet columns line up with 2 players
  - the current player's column has the gold outline, the ▶ is in the text color, and a long current name ends in an ellipsis
  - on Android Chrome, the address bar takes the felt color on `/farkle` and in an open game, and goes back to neutral at home (Theme covers the open game); check the status area the same way on an iPhone with iOS 15 to 18
  - with 2 players at 320 px, after two banks of 500 + 350 + 200, the 3-row window shows whole rows and no line starts with +; turn the phone and turn it back, then check the rows again (A tall row in the window)
  - a slow finger drag up in the row window grows it; a sideways swipe with 10 players does not (A slow drag grows the window) (A sideways swipe does not grow the window)
  - after the window grows, Bank does not move Bank or the points field under the finger, on an iPhone and on Android Chrome; on Android, look for a double jump (Back to the newest rounds after a turn)
  - the round numbers have a visible divider when the sheet scrolls sideways, and the top of the window is shaded while older rounds are above, over the whole width with 10 players scrolled fully right, with readable round numbers under it (Older rounds above)
  - Return in the last setup field ("Go") starts the game (Return in the last field)
  - on an iPhone with the Japanese keyboard, the Return that confirms a word in the last setup field does not start the game (Return in an input method)
  - with a keyboard, deleting the second of three saved games moves focus to the next Delete button, and deleting the only one moves it to "No games yet." (Delete with the keyboard) (Delete the only game)
  - "Total" fits in the round column, and the gold outline of the current column is unbroken

## Workflow follow-up

- After merging, check the live site on a phone in both color schemes, and open a deep link such as `/farkle` (Merge to main is released) (Custom domain serves the app).
- After the merge, verify that the preview of PR #3 is deleted (Merged pull request).
- Archive the change after the live check passes.
