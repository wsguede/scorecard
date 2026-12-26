# Design

## Context

The app has no CSS. The only style is an inline `plainFieldset` object in `src/core/session/GameView.tsx`, whose comment points to a future `src/ui/`. Pages render plain HTML: `Home.tsx` lists game links and `HistoryList`, `GamePage.tsx` has a `<nav>` with text links, and `GameView.tsx` puts Undo, the finished mark, and Delete under the board. The app is Preact on Vite ([ADR 0003](../../../documentation/decisions/0003-vite-preact-typescript-vitest.md)). Core code never imports a specific game ([ADR 0004](../../../documentation/decisions/0004-game-modules-and-shared-core.md)). The planned PNG export snapshots the board's DOM ([ADR 0009](../../../documentation/decisions/0009-png-export-by-dom-snapshot.md)), so web fonts and some CSS effects may not show in the picture.

The visual direction was agreed from mockups during discovery: Option 2 (the theme covers the whole open-game page), a collapsed saved games section, and a Continue card.

## Goals / Non-Goals

**Goals:**

- One styling approach that every later game follows, with no new dependency.
- Core parts that read their colors only from variables, so they fit any game theme without changes.
- Behavior that tests can check (navigation, collapse, Continue rule, theme applied, theme contrast), apart from the look itself.

**Non-Goals:**

- A component library or design system beyond what these pages need.
- Animations beyond the toggle's arrow turning.
- Changing the status bar color (`theme-color`) to match a game while it is open.

## Decisions

### 1. Plain CSS with custom properties and CSS Modules

Global CSS (`src/ui/global.css`, imported once in `src/main.tsx`) holds a small reset, the system font stack, the color tokens, and base element styles (buttons, fields, links). Each component that needs more has a `*.module.css` file next to it. Vite supports CSS Modules with no setup.

- Alternative: Tailwind. A new build dependency and a second styling language in every component. Long class lists make game boards harder to read. Not worth it for a handful of pages.
- Alternative: CSS-in-JS (for example styled-components or vanilla-extract). Adds runtime or build cost and a dependency. Custom properties already give runtime theming.
- Alternative: one global stylesheet only. Class names from different games and core parts would clash as games are added.

This is recorded in ADR 0018.

### 2. Color tokens: four theme roles plus derived shades

Every core part uses four roles: `--surface`, `--on-surface`, `--accent`, and `--on-accent`. Lines, muted text, and raised cards are derived with `color-mix()` (for example `color-mix(in srgb, var(--on-surface) 60%, var(--surface))`). A game theme then sets only four values, and the core still has the shades it needs. A `--danger` token for Delete and Farkle's farkle button stays in the core and is the same in every theme.

`:root` holds the dark neutral values. `@media (prefers-color-scheme: light)` overrides them with light values. Dark is the base, so an old browser or an unusual setup gets dark (`app-shell` spec). `index.html` gets `<meta name="color-scheme" content="dark light">` and two `theme-color` tags, one for each scheme.

- Alternative: a token per component (button background, bar background, and so on). More flexible, but each game would have to set dozens of values.

### 3. Game theme in the module contract

`GameModule` gets an optional `theme?: GameTheme`, where `GameTheme` is `{ surface, onSurface, accent, onAccent }`, each a `#rrggbb` string. Hex only keeps the contrast check a small pure function.

`ThemeScope` (`src/ui/ThemeScope.tsx`) wraps the open game, including the top bar, in an element with `data-game={entry.id}`, `data-scheme`, and the four values set as inline custom properties. `data-scheme` sets `color-scheme: only light` or `only dark` from the surface brightness, so form controls match. Decision 13 extends the wrapper to the game's page (setup and its saved games). While a `ThemeScope` is mounted, it also sets the same values on `<html>`, so the footer (rendered by `App`, outside the pages) and the color shown when the user pulls past the end of the page match the game; it removes them when it unmounts. The core reads the theme from the registry entry. It never imports game CSS (ADR 0004).

The board paints anything richer than flat colors itself, in its own CSS Module. For Farkle that is the felt gradient and the wood rail. The board also sets its own background, so the PNG snapshot of the board shows the table (`farkle` spec).

- Alternative: the module gives a CSS class or stylesheet that the core loads. Then the core cannot check contrast, and a game could restyle core parts by accident.

### 4. Theme contrast check

`src/ui/contrast.ts` exports `contrastRatio(a, b)` using the WCAG 2 relative luminance formula. A test in `src/games/registry.test.ts` checks every registered theme's two pairs against 4.5 to 1 (`game-modules` spec). A low-contrast test theme proves the check fails.

### 5. Top bar: one component, a link for back

`src/ui/TopBar.tsx` takes `title`, an optional `back` (`{ href, label }`), and optional menu items. Back is an `<a href>` that preact-iso routes, not `history.back()`. A user who opened a bookmark has no history entry to go back to, so "up one level" is the only predictable target (`app-shell` spec). The label names the target, for example "Back to Farkle" or "Back to home".

The bar is `position: sticky` with `padding-top: env(safe-area-inset-top)`. `index.html` adds `viewport-fit=cover`, so the safe-area insets are set. The page body uses left and right safe-area insets too.

Each page renders its own `TopBar`. `App.tsx` does not hold it, because the open game's bar must sit inside the theme wrapper.

- Alternative: a breadcrumb ("Home / Farkle / Game"). Too wide for a 320 px bar with a long game name.

### 6. The `···` menu as `<details>`

The open game's menu is a `<details>` element with a `<summary>` button ("Game menu") and a list of actions. It holds Delete for now. Escape and a tap outside close it, with one small effect.

- Alternative: the Popover API. Fine in current browsers, but jsdom does not implement it, so tests could not open the menu.
- Alternative: a hand-made menu with ARIA roles. More code and more ways to get keyboard handling wrong.

### 7. Collapsible saved games: a heading with a disclosure button

`src/ui/Collapsible.tsx` renders an `<h2>` that holds a `<button aria-expanded>` with the title and a count, and a body with the `hidden` attribute while closed. Its open state starts `false` on every mount, so each page load starts collapsed (`game-history` spec). Leaving and returning to a page remounts it, so it starts collapsed again. With zero items, `HistoryList` renders "No games yet." with no section. The list inside is labelled by the title text alone, without the count.

- Alternative: native `<details>` with the heading inside `<summary>`. It was the first version. The PR review found that `summary` acts as a button, so many screen readers do not expose a heading inside it.

### 8. Continue card: a pure selector with an injected clock

`history.ts` adds `continueItem(items, now)`. It takes the result of `historyItems` and returns the first item that has `kind: 'game'`, is not finished, and has `now - updatedAt <= 72 hours`. Items are already newest first, so the first match is the newest. An `updatedAt` in the future (a changed device clock) counts as recent. An `updatedAt` that is not a valid date is skipped.

`CoreServices` gets `now: () => Date`, which defaults to `() => new Date()`. Tests pass a fixed clock, so the 72-hour edge can be checked exactly. `Home` renders `ContinueCard` above the game tiles only when `continueItem` returns an item.

### 9. Mobile first

Base styles target a 360 px screen. `min-width` media queries widen the content for larger screens, which is capped at about 40rem and centered. Controls have `min-height: 44px` and `min-width: 44px`. Scores use `font-variant-numeric: tabular-nums`, so digits line up.

The Farkle points form stays in the page flow, not stuck to the bottom. A bottom-stuck bar jumps around when the phone keyboard opens, and the field keeps focus after Add (`farkle` spec), so the keyboard is open most of a turn.

### 10. Fonts

System font stack only. No web fonts: they cost a download, may be unavailable offline, and may not appear in the PNG snapshot (ADR 0009).

### 11. Farkle score sheet

Feedback from the phone check: a Farkle table keeps score on a paper sheet, one column per player, turns written from the top down, older entries crossed out, totals at the bottom. The board now draws that sheet as a `<table>` and drops the separate Scores list and Turns log.

- Rows are rounds: turn `i` sits in row `floor(i / playerCount)`, column `i % playerCount`. This is derived from the state, so the state does not change (ADR 0007).
- A cell shows the banked sum, with the parts in small text when there is more than one. A farkle cell shows "Farkle" and "lost N". Every turn except a player's latest is crossed out with `text-decoration: line-through`. It is only visual, so screen readers still read the value.
- Rows: 3 at the start, plus one when a new round starts (third phone check). Totals are in `<tfoot>`.
- The current player's `<th>` gets `aria-current="true"`, the ▶ marker, and the accent outline. The same column's next empty cell is outlined too.
- With many players the table keeps a readable column width and scrolls sideways inside a focusable region (`role="region"`, named "Score sheet", `tabindex="0"`), so the page never scrolls sideways. On each turn change an effect sets the region's `scrollLeft` so the current column is visible. It sets `scrollLeft` instead of calling `scrollIntoView`, so the page does not jump up or down.

### 12. Default player names

Each setup field shows "Player N" as its placeholder, where N is the field's position. At Start, an empty or blank field takes that name. Defaults are filled in before `validateNames`, so a typed "Player 2" next to an empty second field is a duplicate. A placeholder keeps typing a real name to one step: the user does not have to delete text first. The "Enter a name." error no longer appears.

### 13. Game page themed; module art

Feedback from the phone check: the setup page looked plain, and the Farkle tile did not look like Farkle. This reverses part of Decision 3: the theme now covers the game's page at `/<game>` (setup and its saved games) as well as the open game. The home page stays neutral, apart from each game's tile.

- The theme wrapper moves out of `GameView` into `src/ui/ThemeScope.tsx`. It takes an id and an optional `GameTheme` and sets `data-game`, `data-scheme`, and the four custom properties. `GamePage` (setup) and `GameView` (open game) wrap their whole page in it. The home tile uses the same props on the tile itself.
- `GameModule` gets an optional `Art: ComponentType`, a small decoration. The core renders it inside an `aria-hidden` wrapper, in the home tile and in the setup header. Without art, the tile shows the game's first letter. Farkle's art is its dice, moved from `Board.tsx` into `src/games/farkle/Dice.tsx`, so the board and the art share one component.
- Tile and setup header paint the theme surface with a soft light gradient, so they suggest the felt without game CSS in the core.

### 14. Setup layout

- Name fields lose their visible `<label>`. Each input gets `aria-label="Player N"` instead, so the accessible name stays the same and no duplicate text is shown. Rows have no number badge either: the placeholder already names the player (second phone check).
- The header is a card in the theme's accent area: art, "New game", and "For {min} to {max} players" ("For N player(s)" when min equals max).
- Add player is a dashed, full-width row button below the list.
- Start sits in a `position: sticky; bottom: 0` bar inside the form, with `padding-bottom: env(safe-area-inset-bottom)`. Sticky, not fixed: it stays in reach while the player list is on screen and moves away when the user scrolls down to the saved games, so it never covers them.

### 15. Everything that belongs to one game wears its theme

Second phone check: the Continue card and the saved games entries on the home page looked neutral next to a themed tile. Rule: a part that belongs to exactly one game takes that game's theme through `themeProps` (tile, Continue card, saved games entry, the game's page, the open game). Parts that belong to no game or to many (top bar on home, the saved games section frame) stay neutral. These parts paint `--surface` with the soft light gradient the tile uses, and use the accent only for borders and small highlights, with `--on-accent` text on accent backgrounds.

The rules for new games are written down in AGENTS.md ("Design rules for games"), so each new game follows them without reading this design.

### 16. Farkle board top and row window

Third phone check: the player names scroll away while the scorekeeper types points, and 8 empty rows waste space.

- **Three parts that scroll sideways together.** A sticky header must not sit inside a box that scrolls sideways: that box becomes the sticky's scroll container, so the header would stick to the box, not to the page. So the sheet has three parts: a sticky top (rail edge, dice, names strip), the row window, and a totals strip. All three use the same column widths (`table-layout: fixed`, width `max(100%, 2.25rem + players × 5.5rem)`). A scroll on any one of them sets the same `scrollLeft` on the other two.
- **One table for screen readers.** The row window holds the only semantic `<table>`: its `<thead>` and `<tfoot>` cells keep their text in visually hidden spans, at zero height. The visible names strip and totals strip are `aria-hidden`. Screen readers read one table with headers, rows, and totals.
- **Sticky top.** The top is `position: sticky` at `top: var(--top-bar-height)` inside a wrapper that ends with the totals strip. When the totals reach it, it scrolls away with them. The board's rail top edge moves onto the sticky top. No ancestor has `overflow` set.
- **Row window.** The window's height is 3 rows, or 10 when expanded. After every turn an effect collapses it; a second effect scrolls it to the bottom (newest) once it is 3 rows tall again. Scrolling while it is still 10 rows tall would land inside the old height. The window grows with a transition but shrinks at once, for the same reason. Only the user's own move toward older rounds expands it: a wheel up, ArrowUp, PageUp, or Home, or a finger dragging the rows down. A drop in `scrollTop` alone does not, because the iOS bounce at the end of the rows also lowers it. The state is on the region as `data-expanded`, which tests read.
- **Same columns everywhere.** The window and both strips hide their scrollbars, so a scrollbar cannot make the window's columns narrower than the strips'. The round column is pinned (`position: sticky; left: 0`) on a solid color, so the round numbers stay in view with 10 players.
- **Sheet colors.** Lines are `--sheet-line` and `--sheet-strong-line`, derived from `--on-surface`. The sheet does not redefine the core's `--line`. The sticky top's backing reaches over `--board-pad` and `--rail-width`, which `Board.module.css` sets.

### 17. File layout

```
src/ui/
  global.css (+ global.css.test.ts)     reset, tokens, light override, base elements
  contrast.ts (+test)                   WCAG contrast ratio
  ThemeScope.tsx + .module.css          themeProps and the page theme wrapper
  TopBar.tsx + .module.css (+test)
  Menu.tsx + .module.css (+test)        the top bar's details menu
  Collapsible.tsx + .module.css         tested through HistoryList.test.tsx
src/core/history/ContinueCard.tsx + .module.css   tested through Home.test.tsx
src/app/Footer.module.css, src/app/pages/*.module.css   footer, page layouts, home tiles
src/games/farkle/
  index.ts                              adds `theme` and `Art`
  Dice.tsx + .module.css                the dice and the dice art
  Board.module.css                      felt, rail, turn box
  ScoreSheet.tsx + .module.css          the score sheet (Decisions 11 and 16)
  ScoreSheet.css.test.ts                CSS checks for causes jsdom cannot see
```

`AGENTS.md` drops "planned" from `src/ui/`.

### 18. Fixes from the PR review

The review of PR #3 (engineer, architect, uat, designer) found these. Each fix has a test that was seen to fail first, except pure style changes.

- **Continue card after a delete.** `HistoryList` takes an `onChange` callback. `Home` passes one that re-renders the page, so the Continue card reads the store again.
- **`continueItem` picks the newest by update time**, not the first item, so it does not depend on the order it is given.
- **Return in a name field** moves to the next field (`enterkeyhint="next"`). Only the last field (`enterkeyhint="go"`) or Start submits. Default names made an early Return start a game with "Player 2".
- **Invalid fields** are marked in `--on-surface` with a dashed outline, not `--danger`: red on the Farkle felt is about 1.8 to 1, and `--danger` is for actions that lose data.
- **Focus.** The menu puts focus back on its toggle after an item is chosen. `html` has `scroll-padding-top: var(--top-bar-height)`, and setup fields have a bottom scroll margin for the Start bar.
- **Delete** in the saved games uses `.danger`, like Delete in the game menu.
- **Sheet text.** Hot dice parts wrap at the `+` signs instead of being cut off. Crossed-out text uses opacity 0.8. The ▶ marker is in the text color; the accent outline marks the column. A long current name ends in an ellipsis.

### 19. Fixes from the third PR review

- **Scroll anchoring is off while the sheet is open.** After Bank, the sheet moves the page itself. Chrome and Firefox may also move it, and Safari never does. Turning theirs off gives every browser one move. Calling `scrollBy` only where the browser has no anchoring was rejected: the browser picks its own anchor, which may be above the window, and then Bank would move.
- **A `ResizeObserver` watches the table, not the window box.** The sheet sets the box's height itself, so watching the box would report our own changes.
- **Row heights come from `getBoundingClientRect`**, because `offsetHeight` rounds.
- **Safari and input methods.** The Return that confirms a word has `keyCode` 229 and `isComposing` false in Safari, so setup checks both.

### 20. Pull request previews

The reasons for a separate Worker are in [ADR 0021](../../../documentation/decisions/0021-pull-request-previews-on-their-own-worker.md).

- **The base Worker is deployed on every run.** Wrangler registers a preview domain only on `wrangler deploy`. The route has `"enabled": false`, so this deploy serves no traffic. Running it each time needs no manual first step and applies config changes.
- **The job is in `ci.yml` and needs `check`**, so a preview appears only for code that passes the checks. It builds again instead of passing `dist/` between jobs, because the build takes seconds.
- **The link comes from a GitHub environment.** No comment is posted, and the workflow needs no write permission.
- **Cleanup has its own workflow.** A `closed` event in `ci.yml` would run the checks again. Both jobs share one concurrency group, so a close stops a preview deploy that is running.

## Risks / Trade-offs

- [jsdom does not lay out or paint, so tests cannot see colors, sizes, or the notch] → The specs' look scenarios are checked by hand. `tasks.md` has a manual check on a real phone at 320 px and 375 px, in light and dark, portrait and landscape.
- [Vitest does not process CSS Modules by default, so class names may be empty in tests] → Tests query by role and visible text (AGENTS.md), never by class. Set `test.css.modules.classNameStrategy` only if a test needs a class.
- [jsdom's support for opening `<details>` by clicking `<summary>` may differ from browsers] → The menu controls `open` from state. The saved games section uses a button and the `hidden` attribute, which jsdom handles.
- [`color-mix()` needs a 2023 or later browser] → All target phone browsers support it. An older browser falls back to the base color with no derived shade, which is still readable.
- [A theme's four colors pass contrast, but derived shades may not] → Derived shades are used only for lines and secondary text. The manual check covers them for each theme.
- [The theme wrapper sets colors inline, so a board can override core colors only through the same four variables] → This is intended. It keeps core parts readable on every theme.
- [A pull request that closes while `check` runs can leave a preview behind] → Cloudflare keeps 100 previews and deletes the oldest.
- [The preview token can also deploy to production] → Use a separate token that can be revoked alone, and give no secrets to forks.

## Migration Plan

No data changes. Records, routes, and the module contract stay compatible: `theme` is optional. Deploy is the normal merge to `main`. Rollback is a revert.

## Open Questions

- Should the phone's status bar take the game's surface color while a game is open? It needs a small effect that changes `theme-color`. It can be added later without changing the specs.
