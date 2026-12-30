# AGENTS.md

Working rules for coding agents and contributors. For what the app is, read [README.md](README.md) and the [PRD](documentation/prd.md).

## Sources of truth

| Question                             | Where to look                                                             |
| ------------------------------------ | ------------------------------------------------------------------------- |
| What should the app do?              | OpenSpec specs in `openspec/specs/`, then the [PRD](documentation/prd.md) |
| Why is it built this way?            | [Decision records](documentation/decisions/README.md)                     |
| What work is planned or in progress? | `openspec/changes/` (`openspec list`)                                     |
| What is known but not yet planned?   | [TODO.md](TODO.md): open questions and known technical issues             |

When a spec and the PRD disagree, the spec wins. Update the PRD in the same change.

Read [TODO.md](TODO.md) before you start a change. When a change resolves an item, remove it from TODO.md in that same change.

Do not go against an accepted ADR without discussing it first. To change a decision, write a new ADR that supersedes the old one (see the [ADR rules](documentation/decisions/README.md#rules)).

## File structure

Paths marked _planned_ do not exist yet. They are added by the change named next to them.

```
.
+-- AGENTS.md, README.md
+-- .agents/
|   +-- agents/                     reviewer personas: engineer, architect, uat, designer
|   +-- skills/                     create-pr, review-pr, whats-next, write-adr
+-- .claude/                        agents and skills link to .agents/; settings.json
+-- documentation/
|   +-- prd.md                      product requirements
|   +-- decisions/                  ADRs (README.md has the index and template)
+-- openspec/                       specs and changes
+-- index.html                      HTML entry; loads src/main.tsx
+-- src/
|   +-- main.tsx                    starts the app (src/app/start.tsx: repair, then render)
|   +-- app/
|   |   +-- App.tsx                 router (preact-iso)
|   |   +-- Footer.tsx              version line at the bottom of every page
|   |   +-- pages/                  Home, GamePage (/<game>), NotFound
|   +-- core/                       shared core; never imports a specific game
|   |   +-- context.ts              record store and game list for pages
|   |   +-- text.ts                 shared display text (names, winners, messages)
|   |   +-- records/                record types, store, migrations, index repair
|   |   +-- session/                open game: useGameSession and GameView
|   |   +-- history/                history lists and the home page Continue card
|   |   +-- undo/                   undo stack
|   |   +-- setup/                  new-game setup
|   |   +-- export/                 planned (add-export-import): PNG and JSON export
|   |   +-- import/                 planned (add-export-import): JSON import and validation
|   +-- games/
|   |   +-- types.ts                the GameModule contract and defineGame
|   |   +-- registry.ts             list of all game modules
|   |   +-- <game-id>/              one folder per game, for example farkle/
|   |       +-- index.ts            the module object, made with defineGame
|   |       +-- rules.ts            state, actions, reduce, score, result
|   |       +-- Board.tsx           the custom layout, styled by Board.module.css
|   |       +-- RulesText.tsx       optional: the rules shown behind the info icon
|   |       +-- *.test.ts(x)        rules, scoring, and board tests
|   +-- ui/                         shared styles and components (ADR 0018)
|   |   +-- global.css              reset, color tokens, light override, base elements
|   |   +-- contrast.ts             WCAG contrast ratio, used to check game themes
|   |   +-- TopBar.tsx              top bar with the back link and the game menu
|   |   +-- Menu.tsx                the top bar's <details> menu
|   |   +-- RulesDialog.tsx         top bar info icon and the dialog with a game's rules
|   |   +-- Collapsible.tsx         section with a title and a count that opens and closes
|   |   +-- ThemeScope.tsx          applies a game theme to a page or a tile
|   +-- test/                       test setup and helpers: in-memory Storage, a test game, renderApp
+-- public/                         static files copied as they are
|   +-- favicon.ico                 16, 32, 48 px
|   +-- icons/                      icon.svg (source) and PNGs: small 64, medium 192, large 512, x-large 1024
+-- vite.config.ts                  Vite and Vitest config
+-- wrangler.jsonc                  Cloudflare deploy config: production, and the domain for pull request previews (ADR 0023)
+-- scripts/                        Node scripts for tooling, with tests (next-version.ts: next CalVer tag; preview-deploy.test.ts: preview config rules)
+-- .github/ISSUE_TEMPLATE/        bug report and feature request
+-- .github/PULL_REQUEST_TEMPLATE.md  PR body sections (the create-pr skill fills them)
+-- .github/workflows/ci.yml        CI on pull requests and non-main pushes: npm run check, then a preview of each pull request
+-- .github/workflows/preview-cleanup.yml  deletes the preview when a pull request closes
+-- .github/workflows/release.yml   on push to main: check, deploy to Cloudflare, create a CalVer release
```

## Commands

| Command              | Use                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------ |
| `npm install`        | Install dependencies.                                                                |
| `npm run dev`        | Dev server.                                                                          |
| `npm test`           | Run tests once.                                                                      |
| `npm run test:watch` | Run tests on every file change.                                                      |
| `npm run typecheck`  | TypeScript check.                                                                    |
| `npm run lint`       | ESLint.                                                                              |
| `npm run format`     | Prettier, writes changes.                                                            |
| `npm run build`      | Typecheck and build into `dist/`.                                                    |
| `npm run check`      | Lint, typecheck, tests, and build. **Must pass before every commit.**                |
| `npm run deploy`     | Build and deploy by hand (needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`). |

Use npm, not pnpm or yarn. Commit `package-lock.json`.

**Merging to `main` deploys to production** at <https://scorecard.wsguede.com> and creates a release ([ADR 0016](documentation/decisions/0016-continuous-deploy-with-calver-releases.md)). Do not merge a change that is not ready to go live. Do not change the site address or turn `workers_dev` back on without a new ADR ([ADR 0017](documentation/decisions/0017-one-site-address.md)).

**Each pull request gets a preview** at `https://pr-<number>.scorecard-dev.wsguede.com` once its checks pass ([ADR 0023](documentation/decisions/0023-previews-on-the-production-worker.md)). Previews run on the production Worker, so a pull request workflow may run only `wrangler preview` commands. Any other Wrangler command can change the live site.

## Testing strategy

- **Tests first.** Write a failing test, see it fail for the right reason, then write the code. A bug fix starts with a test that reproduces the bug ([ADR 0013](documentation/decisions/0013-tests-first.md)).
- **Test files sit next to the code**, named `*.test.ts` or `*.test.tsx`. Vitest looks in `src/` and `scripts/`.
- **Priorities:**
  1. Each game's `score` and `reduce` functions. These are pure, so test them with plain inputs and outputs.
  2. Core storage, migrations, and import validation. Broken code here loses user data.
  3. Components, with Testing Library. Query by role and visible text, not by CSS class.
- **Environment:** jsdom, with Vitest globals (`describe`, `it`, `expect`) and jest-dom matchers. Reset `window.history` and `localStorage` in tests that use them.
- Each OpenSpec scenario should map to at least one test. End the test name with the scenario name in brackets: `it('keeps the game when delete is cancelled (Cancel delete)')`. A scenario that only a person can check is named the same way in a manual check in `tasks.md`. To find a scenario, run `rg -F '(<scenario name>)' src scripts openspec/changes`.

## Game module contract

Defined in `src/games/types.ts`. A module is typed `GameModule<State, Action>` and provides:

- `id`: URL-safe, used in routes and records. Never change it after release.
- `name` and `version`: raise `version` when the state shape changes, and add a migration ([ADR 0008](documentation/decisions/0008-versioned-records.md)).
- `players`: minimum and maximum player count ([ADR 0011](documentation/decisions/0011-new-game-setup-in-the-core.md)).
- `initialState(players)`, `reduce(state, action)`, `score(state)`: all pure. `reduce` never mutates `state`, because undo depends on it ([ADR 0010](documentation/decisions/0010-undo-in-the-core.md)).
- `result(state)` (optional): `null` while the game is played, `{ winners }` (player indexes) once it is over. Without it, a game ends only when the user marks it finished ([ADR 0015](documentation/decisions/0015-game-result-derived-from-state.md)).
- `migrations` (optional): `migrations[n]` turns a version `n` state into a version `n + 1` state. The core applies them on load.
- `isState(state, players)` (optional, recommended): whether a stored state has the shape the module expects for these player names. The core calls it before it opens a record. A state it rejects is shown as "cannot be opened" instead of reaching `reduce`, `score`, or `Board`.
- `theme` (optional): four `#rrggbb` colors, `{ surface, onSurface, accent, onAccent }`. On the game's page (`/<game>`: setup and its saved games) and while one of its games is open, the core sets them on the whole page, top bar, core controls, footer, and browser bar (`theme-color`) included. On the home page the core themes each part that belongs to the game: its tile, the Continue card, and its saved games entries. Each text color must reach a 4.5 to 1 contrast ratio on its background; `src/games/registry.test.ts` checks it. Anything richer than flat colors (a texture, a gradient) the `Board` paints in its own CSS Module ([ADR 0018](documentation/decisions/0018-plain-css-and-game-themes-as-variables.md)).
- `Art` (optional): a small decoration component (about 40 px tall), for example dice. The core shows it in the game's home tile and setup header and hides it from screen readers. Without it, the tile shows the game's first letter.
- `Rules` (optional): the game's rules, in plain elements (`h3`, `p`, `ul`, `ol`, `table`). The core shows an info icon in the top bar of the game's page and its open games, which opens them in a dialog. Without it, there is no icon ([ADR 0024](documentation/decisions/0024-game-rules-in-a-dialog.md)).
- `Board`: the layout component. It receives `state`, `dispatch`, `players` (the names from the record), and `finished` (the game has a result, or the user marked it finished). A finished board shows no turn and no controls for one ([ADR 0025](documentation/decisions/0025-finished-mark-locks-the-scores.md)).

Register a module with `defineGame(module)` in `src/games/registry.ts`. `defineGame` hides the state and action types, so the registry can hold every game without casts.

Store only player inputs in the state. Never store totals ([ADR 0007](documentation/decisions/0007-store-inputs-calculate-scores.md)).

Game code stays in `src/games/<id>/`. Core code never imports a specific game. It uses the registry.

## Design rules for games

Every game must look like the table or sheet it replaces, and must work on a phone held in one hand. The styling approach is in [ADR 0018](documentation/decisions/0018-plain-css-and-game-themes-as-variables.md). The core applies these rules to its own parts. A new game follows them in its module and its `Board`.

### Theme and art

1. Give the module a `theme`. Use four `#rrggbb` colors that match the real game.
2. Make each text color reach a 4.5 to 1 contrast ratio on its background. The registry test checks this.
3. Use the accent for highlights only: outlines, markers, and backgrounds that carry `--on-accent` text. Do not put accent-colored text on the surface.
4. Give the module `Art`: a small decoration, about 40 px tall and at most about 120 px wide, so it fits a home tile at 320 px.

The core then shows the game in its theme everywhere the game appears: its home tile, the Continue card, its saved games entries, its page at `/<game>`, and the open game. Do not theme these parts yourself.

### Board

1. Read colors only from `--surface`, `--on-surface`, `--accent`, `--on-accent`, `--danger`, and the derived `--raised`, `--line`, and `--muted`. Do not hard-code text or line colors: derive lines from `--on-surface` with `color-mix()`, so they show on a light theme too. Do not redefine the core tokens; name the board's own values, for example `--sheet-line`. Black shading over the felt counts as texture.
2. Paint any texture (felt, paper, wood) in the board's own CSS Module, on the board's root element. The PNG export captures only the board.
   Do not give the board an outer shadow: a sticky part of the board sits on a flat backing in the page color, and a shadow on the page would not match it.
3. Put styles in a `*.module.css` file next to the component. Do not add global CSS.
4. Use the system font. Do not add web fonts.

### Layout

1. Design for a screen 360 px wide. Check that nothing breaks at 320 px.
2. Make every control at least 44 by 44 px.
3. Do not let the page scroll sideways. When content is wider than the screen, such as a sheet with many players, scroll it inside its own area. Give that area `role="region"`, a name, and `tabindex="0"`.
4. Keep the points field and its buttons in the page flow. Do not fix them to the bottom: the phone keyboard moves them.
5. Keep the board's header (player names and the board's top edge) in view while the user scrolls through the board. Make it `position: sticky` at `top: var(--top-bar-height)`, inside a wrapper that ends with the totals, so both scroll away together.
6. Do not put a sticky header inside a box that scrolls sideways: it sticks to that box, not to the page. Put the header in its own strip and sync `scrollLeft` with the rows. Give the strips and the rows the same scrollbar setup, or their columns will not line up. Pin the first column (`position: sticky; left: 0`, on a solid background). See `src/games/farkle/ScoreSheet.tsx`.
7. Fit the open game on the screen, so that the page does not scroll on a phone held upright. The core gives the board the height that is left: set `flex: 1` on the board's root, pass the height down through flex columns, and give the list of rounds `flex: 1 1 0`, a small `min-height`, and its own scroll. Show the newest rounds after every turn, but do not move the list while the user looks at older ones. Do not set `overscroll-behavior: contain` on that list: on a short screen, a vertical scroll must move on to the page.
8. Show scores with `font-variant-numeric: tabular-nums`.

### Labels and decoration

1. Do not show a visible title when a placeholder or the content already says the same thing. Give the control an `aria-label` instead.
2. Mark the current player with an accent outline and with a visible marker that does not depend on color, such as ▶, in the text color. Set `aria-current="true"` on that player's element. Remove the mark when the game is finished.
3. Hide decoration (dice, ornaments, markers) from screen readers with `aria-hidden="true"`.
4. Use `--danger` only for actions that lose data or points, such as Delete or Farkle.
5. Mark invalid input in the text color with a dashed outline, as the core does. Do not use `--danger` for it: red is faint on a dark theme.

### Check

1. Test behavior by role and visible text. jsdom does not paint, so tests cannot check colors or sizes.
2. Check the look by hand on a phone: 320 px and 375 px wide, light and dark, portrait and landscape.

## Working with OpenSpec

- Plan work as an OpenSpec change before writing code: proposal, specs, design, tasks.
- Behavior requirements go in specs (`openspec/changes/<name>/specs/`). Implementation detail goes in `design.md`.
- When implementing, tick each task in `tasks.md` only when its stated check passes.
- Run `openspec validate <change>` before finishing a change.
- A change that makes a lasting decision also adds an ADR and updates the ADR index.

## Agent personas and skills

Project personas and skills live in `.agents/` and are linked from `.claude/` ([ADR 0019](documentation/decisions/0019-agent-files-in-agents-folder.md)). Agents never merge to `main` or deploy. A person does those steps ([ADR 0020](documentation/decisions/0020-agents-never-merge-or-deploy.md)).

| Skill        | Use it when                                                                                               |
| ------------ | --------------------------------------------------------------------------------------------------------- |
| `whats-next` | You want to know what to work on next.                                                                    |
| `write-adr`  | A change makes a lasting decision: a library, a data format, or a choice that affects more than one game. |
| `review-pr`  | Before you open a PR, and before a PR is merged. It runs the four reviewer personas in parallel.          |
| `create-pr`  | The work is committed and `npm run check` passes.                                                         |

The reviewer personas are `engineer` (code), `architect` (structure, stored data, ADRs), `uat` (tests and spec scenarios), and `designer` (the design rules above).

The OpenSpec skills (`openspec-propose`, `openspec-apply-change`, and others) are installed on each machine with `openspec init --tools claude`. They are not in the repository.

## Conventions

- TypeScript strict mode. Avoid `any`.
- Formatting comes from Prettier. Do not hand-format.
- Commits follow Conventional Commits: `type(scope): description`.
- Branches are named `type/short-description`, for example `feat/add-qwixx`.
