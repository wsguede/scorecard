# Proposal

## Why

The app has no styles. Every page is plain browser HTML, so a game does not look like the table or sheet it replaces, the way back home is a pair of text links, and the saved games list fills the screen. The PRD says each scorecard should look like its game and that the app is mostly used on a phone held in one hand. Styling now, before more games are added, sets the pattern every later game follows.

## What Changes

- Add a shared app shell: a top bar on every page with a back control that goes up one level (open game, then the game's page, then home). On the home page the bar shows the app name instead.
- Make the layout mobile first: designed for a phone about 360 px wide, with larger screens added on top. Controls are at least 44 px tall and wide. Content stays clear of the phone's notch and home bar.
- Make the neutral app look (home, setup, history) follow the phone's light or dark setting, with dark as the base when no setting applies.
- Let a game module give a theme and small art. The theme covers the game's page (setup and its saved games) and the open game: the whole page, including the top bar, the core's Undo and finished controls, and the footer. On the home page it covers the parts that belong to the game: its tile, the Continue card, and its saved games entries. The home page itself follows the device setting.
- Give Farkle a dice-table theme: a green felt surface, dice, and a gold accent on the current player.
- Show Farkle scores as a score sheet (added after the phone check).
- Give player name fields default names (added after the phone check).
- Show the saved games list inside a section that starts collapsed and shows how many games it holds.
- Add a Continue card to the home page for the newest unfinished game updated in the last 72 hours.
- Move Delete on the open game into a menu in the top bar, so it is not next to the controls used during play.
- Add an ADR for the styling approach: plain CSS with custom properties and CSS Modules, and game themes given as variables.
- Deploy each pull request to `https://pr-<number>.scorecard-dev.wsguede.com` after its checks pass, and delete the preview when it closes (added after the reviews). The look must be checked on a real phone before it goes live. Previews run on their own Worker, so production does not change.

Out of scope: an in-app light or dark switch (added to TODO.md as a deferred idea), remembering whether the saved games section was left open, styling for Qwixx and Rummy (each comes with its own change), and a new PNG export look.

## Capabilities

### New Capabilities

- `app-shell`: the frame around every page: the top bar and the way back home, the color scheme, and the mobile-first layout rules.

### Modified Capabilities

- `game-history`: the saved games list starts collapsed, and the home page gains a Continue card.
- `game-modules`: a module may give a theme and art, which the core applies to the game's page, the open game, and the game's parts of the home page.
- `farkle`: the Farkle board looks like a dice table, and shows scores as a paper-style sheet: a column per player, turns from the top down, totals at the bottom.
- `game-setup`: each name field has a default name, "Player N", so a game can start without typing names.
- `game-session`: Delete on the open game moves into the top bar menu.
- `releases`: a pull request gets a preview, but still never deploys to production or creates a release. The one-address rule covers the production site.

## Impact

- New files: global styles and theme variables, shared UI parts in `src/ui/` (top bar, menu, collapsible section, theme scope), CSS Modules next to the components that use them, Farkle's dice and score sheet in `src/games/farkle/` (the theme itself is in `index.ts`), ADR 0018.
- Changed files: `index.html` (color scheme and theme color meta tags), `src/app/App.tsx`, the pages, `HistoryList.tsx`, `history.ts`, `GameView.tsx`, `GamePage.tsx`, Farkle's `Board.tsx` and `index.ts`, `src/games/types.ts`, the ADR index, the PRD, AGENTS.md (file structure), and TODO.md.
- For previews: a preview domain in `wrangler.jsonc`, `.github/workflows/preview-cleanup.yml`, a `preview` job in `ci.yml`, `scripts/preview-deploy.test.ts`, and ADR 0021, superseded by ADR 0023. GitHub needs the Cloudflare token and account ID as repository secrets (ADR 0022).
- No new dependencies. Vite already supports CSS Modules.
- Tests cover behavior (navigation targets, the collapsed section, the Continue card rule, the theme being applied). jsdom does not lay out or paint pages, so the colors and the mobile layout are checked by hand on a phone.
