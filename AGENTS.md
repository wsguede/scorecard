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
|   +-- main.tsx                    mounts the app
|   +-- app/
|   |   +-- App.tsx                 router (preact-iso)
|   |   +-- pages/                  Home, NotFound, and later the game page
|   +-- core/                       planned (add-scorecard-core); never game-specific
|   |   +-- records/                record types, store, migrations
|   |   +-- history/                history lists
|   |   +-- undo/                   undo stack
|   |   +-- export/                 PNG and JSON export
|   |   +-- import/                 JSON import and validation
|   |   +-- setup/                  new-game setup
|   +-- games/
|   |   +-- types.ts                the GameModule contract
|   |   +-- registry.ts             list of all game modules
|   |   +-- <game-id>/              planned, one folder per game, for example farkle/
|   |       +-- index.ts            the module object
|   |       +-- Board.tsx           the custom layout
|   |       +-- *.test.ts           rules and scoring tests
|   +-- ui/                         planned: shared components
|   +-- test/setup.ts               test setup (jest-dom matchers, cleanup)
+-- public/                         static files copied as they are
|   +-- favicon.ico                 16, 32, 48 px
|   +-- icons/                      icon.svg (source) and PNGs: small 64, medium 192, large 512, x-large 1024
+-- vite.config.ts                  Vite and Vitest config
+-- wrangler.jsonc                  Cloudflare deploy config
+-- .github/workflows/ci.yml        CI: npm ci, npm run check
```

## Commands

| Command              | Use                                                                   |
| -------------------- | --------------------------------------------------------------------- |
| `npm install`        | Install dependencies.                                                 |
| `npm run dev`        | Dev server.                                                           |
| `npm test`           | Run tests once.                                                       |
| `npm run test:watch` | Run tests on every file change.                                       |
| `npm run typecheck`  | TypeScript check.                                                     |
| `npm run lint`       | ESLint.                                                               |
| `npm run format`     | Prettier, writes changes.                                             |
| `npm run build`      | Typecheck and build into `dist/`.                                     |
| `npm run check`      | Lint, typecheck, tests, and build. **Must pass before every commit.** |
| `npm run deploy`     | Build and deploy to Cloudflare (needs `npx wrangler login`).          |

Use npm, not pnpm or yarn. Commit `package-lock.json`.

## Testing strategy

- **Tests first.** Write a failing test, see it fail for the right reason, then write the code. A bug fix starts with a test that reproduces the bug ([ADR 0013](documentation/decisions/0013-tests-first.md)).
- **Test files sit next to the code**, named `*.test.ts` or `*.test.tsx`. Vitest only looks in `src/`.
- **Priorities:**
  1. Each game's `score` and `reduce` functions. These are pure, so test them with plain inputs and outputs.
  2. Core storage, migrations, and import validation. Broken code here loses user data.
  3. Components, with Testing Library. Query by role and visible text, not by CSS class.
- **Environment:** jsdom, with Vitest globals (`describe`, `it`, `expect`) and jest-dom matchers. Reset `window.history` and `localStorage` in tests that use them.
- Each OpenSpec scenario should map to at least one test.

## Game module contract

Defined in `src/games/types.ts`. It is a first outline, finalized in `add-scorecard-core`. A module provides:

- `id`: URL-safe, used in routes and records. Never change it after release.
- `name` and `version`: raise `version` when the state shape changes, and add a migration ([ADR 0008](documentation/decisions/0008-versioned-records.md)).
- `players`: minimum and maximum player count ([ADR 0011](documentation/decisions/0011-new-game-setup-in-the-core.md)).
- `initialState(players)`, `reduce(state, action)`, `score(state)`: all pure. `reduce` never mutates `state`, because undo depends on it ([ADR 0010](documentation/decisions/0010-undo-in-the-core.md)).
- `Board`: the layout component. It receives `state` and `dispatch`.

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
