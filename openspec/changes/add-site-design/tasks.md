# Tasks

## 1. Styling base and decision record

- [ ] 1.1 Write ADR 0018 "Plain CSS with custom properties; game themes as variables" and add it to the ADR index; verify the index lists every ADR file
- [ ] 1.2 Add `src/ui/global.css` (reset, system font stack, dark tokens on `:root`, light override in `@media (prefers-color-scheme: light)`, `--danger`, base buttons and fields at 44 px minimum) and import it in `src/main.tsx`; verify `npm run build` succeeds and the built CSS holds both color schemes
- [ ] 1.3 In `index.html`, add `viewport-fit=cover`, `<meta name="color-scheme" content="dark light">`, and one `theme-color` tag for each scheme; verify `npm run build` keeps the tags in `dist/index.html`
- [ ] 1.4 Remove the inline `plainFieldset` style from `GameView.tsx` and move it to CSS; verify the `GameView` tests still pass
- [ ] 1.5 Update `AGENTS.md` (drop "planned" from `src/ui/`, list the new files) and add the in-app light and dark switch to TODO.md under "Deferred ideas"; verify `npx prettier --check .` passes

## 2. Top bar and the way back (test first)

- [ ] 2.1 Write failing tests in `src/ui/TopBar.test.tsx` and the page tests for every scenario under "Top bar on every page", "Back goes up one level", and "Way back when a game cannot be shown" in the `app-shell` spec; verify they fail because the top bar does not exist
- [ ] 2.2 Add `src/ui/TopBar.tsx` with its CSS Module (sticky, safe-area padding, back link named by its target) and render it in `Home`, `GamePage`, `GameView`, and `NotFound`; remove the old `<nav>` links and the "Back to home" link; verify the tests from 2.1 pass
- [ ] 2.3 Update the `game-session` "Board failure" test so it finds the top bar's back control instead of the old navigation links; verify it passes

## 3. Game menu with Delete (test first)

- [ ] 3.1 Write failing tests for every scenario under "Delete the open game" in the `game-session` delta (delete from the menu, cancel, no Delete visible beside the board, Delete available when the game cannot be shown); verify they fail because Delete is still under the board
- [ ] 3.2 Add `src/ui/Menu.tsx` (a `<details>` menu that closes on Escape and on a tap outside) with its CSS Module, and move Delete from `GameView` into the open game's top bar menu; verify the tests from 3.1 pass and the existing delete tests still pass

## 4. Collapsed saved games (test first)

- [ ] 4.1 Write failing tests in `src/core/history/HistoryList.test.tsx` and the page tests for every scenario under "Saved games start collapsed" in the `game-history` delta; verify they fail because the list is always shown
- [ ] 4.2 Add `src/ui/Collapsible.tsx` (`<details>` with title and count in `<summary>`, never opened by props) with its CSS Module, and use it in `HistoryList`; keep "No games yet." outside any section; verify the tests from 4.1 and the existing history tests pass
- [ ] 4.3 Style history entries (name and date row, players and scores, status pill, Delete) in `HistoryList.module.css`; verify the history tests still pass

## 5. Continue card (test first)

- [ ] 5.1 Add `now: () => Date` to `CoreServices` with a default of `() => new Date()`, and let `renderApp` take a fixed clock; verify `npm run typecheck` and all tests pass
- [ ] 5.2 Write failing tests in `src/core/history/history.test.ts` for `continueItem(items, now)`: newest unfinished game, only one, 73 hours skipped, exactly 72 hours kept, marked finished and finished by result skipped, unreadable skipped, future `updatedAt` kept, invalid date skipped; verify they fail because `continueItem` does not exist
- [ ] 5.3 Implement `continueItem` in `history.ts`; verify the tests from 5.2 pass
- [ ] 5.4 Write failing tests in `src/app/pages/Home.test.tsx` for the page scenarios under "Continue card on the home page" (card shows the game and scores, choosing it opens the game, no card and no empty space without a match, no card on `/farkle`); verify they fail because the card does not exist
- [ ] 5.5 Add `src/core/history/ContinueCard.tsx` with its CSS Module and render it at the top of `Home`; verify the tests from 5.4 pass

## 6. Home page layout

- [ ] 6.1 Replace the game link list on `Home` with game tiles (`Home.module.css`, two columns on a phone), each a link named by the game; verify the existing test "choosing a game opens `/<game>`" still passes
- [ ] 6.2 Style the setup page (`NewGameSetup` card, name fields with remove buttons, Add player and Start) and the footer; verify the setup tests still pass

## 7. Game themes (test first)

- [ ] 7.1 Write failing tests in `src/ui/contrast.test.ts` for `contrastRatio` (black on white is 21, equal colors give 1, the order of the two colors does not matter) and a low-contrast test theme that fails 4.5; verify they fail because `contrast.ts` does not exist
- [ ] 7.2 Implement `src/ui/contrast.ts`; verify the tests from 7.1 pass
- [ ] 7.3 Add `GameTheme` and the optional `theme` to `GameModule` in `src/games/types.ts`, with doc comments; verify `npm run typecheck` passes
- [ ] 7.4 Add a test in `src/games/registry.test.ts` that checks every registered theme's surface and accent pairs reach 4.5 to 1; verify it passes with no themes and fails with a low-contrast theme added to a test registry
- [ ] 7.5 Write failing tests for the "Optional theme" scenarios in the `game-modules` delta, using a themed test game (the open game wrapper sets the four values and covers the top bar and Undo, the setup page does not, a game without a theme gets none); verify they fail because no wrapper exists
- [ ] 7.6 Add the theme wrapper in `GameView` (`data-game`, inline custom properties, `color-scheme` from surface brightness) around the top bar, board, and controls; verify the tests from 7.5 pass
- [ ] 7.7 Document `theme` in the "Game module contract" section of `AGENTS.md`; verify `npx prettier --check .` passes

## 8. Farkle dice table (test first)

- [ ] 8.1 Write failing tests in `src/games/farkle/Board.test.tsx` for the `farkle` delta: dice hidden from screen readers, current row marked with a visible marker and `aria-current`, no row marked after the result; verify the new tests fail for the right reason
- [ ] 8.2 Add the Farkle `theme` in `src/games/farkle/index.ts` (felt green surface, light text, gold accent, dark text on gold); verify the registry contrast test from 7.4 passes with it
- [ ] 8.3 Add `src/games/farkle/Board.module.css` (felt gradient and rail as the board's own background, decorative dice, score rows with tabular numbers, current-row outline and marker, turn box, buttons with Farkle on `--danger`, turn log) and apply it in `Board.tsx`; verify the tests from 8.1 and all existing Farkle tests pass
- [ ] 8.4 Update the PRD: describe the app shell, the collapsed history, the Continue card, and themes in section 6, and set "Last updated"; verify it matches the specs in this change

## 9. Integration check

- [ ] 9.1 Run `npm run check` and `openspec validate add-site-design --strict`; verify both pass
- [ ] 9.2 Check by hand on a real phone, with `npm run dev -- --host`, at 320 px and 375 px wide, in light and dark, portrait and landscape: no sideways scroll, every control is at least 44 px, nothing under the notch, the Farkle page looks the same in light and dark, and a 10-player Farkle game fits; verify each item and note any fix as a new task

## Workflow follow-up

- After merging, check the live site on a phone in both color schemes.
- Archive the change after the live check passes.
