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
+-- documentation/
|   +-- prd.md                      product requirements
|   +-- decisions/                  ADRs (README.md has the index and template)
+-- openspec/                       specs and changes
+-- index.html                      HTML entry; loads src/main.tsx
+-- src/
|   +-- main.tsx                    starts the app (src/app/start.tsx: repair, then render)
|   +-- app/
|   |   +-- App.tsx                 router (preact-iso)
|   |   +-- pages/                  Home, GamePage (/<game>), NotFound
|   +-- core/                       shared core; never imports a specific game
|   |   +-- context.ts              record store and game list for pages
|   |   +-- text.ts                 shared display text (names, winners, messages)
|   |   +-- records/                record types, store, migrations, index repair
|   |   +-- session/                open game: useGameSession and GameView
|   |   +-- history/                history lists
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
|   |       +-- Board.tsx           the custom layout
|   |       +-- *.test.ts(x)        rules, scoring, and board tests
|   +-- ui/                         planned: shared components
|   +-- test/                       test setup and helpers: in-memory Storage, a test game, renderApp
+-- public/                         static files copied as they are
|   +-- favicon.ico                 16, 32, 48 px
|   +-- icons/                      icon.svg (source) and PNGs: small 64, medium 192, large 512, x-large 1024
+-- vite.config.ts                  Vite and Vitest config
+-- wrangler.jsonc                  Cloudflare deploy config
+-- scripts/                        Node scripts for tooling, with tests (next-version.ts: next CalVer tag)
+-- .github/workflows/ci.yml        CI on pull requests and non-main pushes: npm ci, npm run check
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

## Testing strategy

- **Tests first.** Write a failing test, see it fail for the right reason, then write the code. A bug fix starts with a test that reproduces the bug ([ADR 0013](documentation/decisions/0013-tests-first.md)).
- **Test files sit next to the code**, named `*.test.ts` or `*.test.tsx`. Vitest looks in `src/` and `scripts/`.
- **Priorities:**
  1. Each game's `score` and `reduce` functions. These are pure, so test them with plain inputs and outputs.
  2. Core storage, migrations, and import validation. Broken code here loses user data.
  3. Components, with Testing Library. Query by role and visible text, not by CSS class.
- **Environment:** jsdom, with Vitest globals (`describe`, `it`, `expect`) and jest-dom matchers. Reset `window.history` and `localStorage` in tests that use them.
- Each OpenSpec scenario should map to at least one test.

## Game module contract

Defined in `src/games/types.ts`. A module is typed `GameModule<State, Action>` and provides:

- `id`: URL-safe, used in routes and records. Never change it after release.
- `name` and `version`: raise `version` when the state shape changes, and add a migration ([ADR 0008](documentation/decisions/0008-versioned-records.md)).
- `players`: minimum and maximum player count ([ADR 0011](documentation/decisions/0011-new-game-setup-in-the-core.md)).
- `initialState(players)`, `reduce(state, action)`, `score(state)`: all pure. `reduce` never mutates `state`, because undo depends on it ([ADR 0010](documentation/decisions/0010-undo-in-the-core.md)).
- `result(state)` (optional): `null` while the game is played, `{ winners }` (player indexes) once it is over. Without it, a game ends only when the user marks it finished ([ADR 0015](documentation/decisions/0015-game-result-derived-from-state.md)).
- `migrations` (optional): `migrations[n]` turns a version `n` state into a version `n + 1` state. The core applies them on load.
- `isState(state, players)` (optional, recommended): whether a stored state has the shape the module expects for these player names. The core calls it before it opens a record. A state it rejects is shown as "cannot be opened" instead of reaching `reduce`, `score`, or `Board`.
- `Board`: the layout component. It receives `state`, `dispatch`, and `players` (the names from the record).

Register a module with `defineGame(module)` in `src/games/registry.ts`. `defineGame` hides the state and action types, so the registry can hold every game without casts.

Store only player inputs in the state. Never store totals ([ADR 0007](documentation/decisions/0007-store-inputs-calculate-scores.md)).

Game code stays in `src/games/<id>/`. Core code never imports a specific game. It uses the registry.

## Working with OpenSpec

- Plan work as an OpenSpec change before writing code: proposal, specs, design, tasks.
- Behavior requirements go in specs (`openspec/changes/<name>/specs/`). Implementation detail goes in `design.md`.
- When implementing, tick each task in `tasks.md` only when its stated check passes.
- Run `openspec validate <change>` before finishing a change.
- A change that makes a lasting decision also adds an ADR and updates the ADR index.

## Conventions

- TypeScript strict mode. Avoid `any`.
- Formatting comes from Prettier. Do not hand-format.
- Commits follow Conventional Commits: `type(scope): description`.
- Branches are named `type/short-description`, for example `feat/add-qwixx`.
