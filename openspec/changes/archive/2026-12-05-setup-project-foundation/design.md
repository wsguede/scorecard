# Design

## Context

The repository holds only OpenSpec. There is no git remote yet. The machine has Node 26 and npm. It does not have pnpm or Wrangler installed globally. See proposal.md for the motivation.

The product decisions below were made during discovery. This change records them (in the PRD and ADRs) and builds only the base that every later change needs.

## Goals / Non-Goals

**Goals:**

- One document (the PRD) that fully describes the product, so later changes can write their specs from it.
- One ADR per decision, so the reason for each choice is easy to find and can be replaced by a later ADR.
- A base where `npm run dev`, `npm test`, `npm run build`, and `npm run deploy` all work on a fresh clone.
- A file structure that already has places for the core and for game modules, even though they are empty.

**Non-Goals:**

- Any feature code: records, storage, history, undo, export, import, new-game setup, or games.
- Offline support (service worker). The PRD lists it. It will be added with the core.
- Connecting the repository to Cloudflare or GitHub. That needs the user's accounts. The README documents the steps.

## Decisions

### Documentation layout

```
documentation/
  prd.md                      product requirements, the whole product
  decisions/
    README.md                 ADR index and template
    0001-<slug>.md            one decision per file, numbered, never renumbered
README.md                     for people: what it is, how to run it
AGENTS.md                     for coding agents: structure, commands, rules
```

ADRs use a short format: Status, Context, Decision, Consequences. A replaced ADR is not edited. It gets the status `Superseded by NNNN`.

Alternative considered: put decisions inside the PRD. Rejected, because a PRD describes what to build, while ADRs record why. ADRs also change on a different schedule.

### ADRs to write (from discovery)

| No. | Decision |
|---|---|
| 0001 | Record decisions as ADRs |
| 0002 | Static site on Cloudflare Workers static assets, no backend |
| 0003 | Vite + Preact + TypeScript, tested with Vitest |
| 0004 | Each game is a module (state, actions, layout, score); a shared core does the rest |
| 0005 | Every game is a history record and is autosaved (no separate "save" step) |
| 0006 | Store records in localStorage as an index key plus one key per record |
| 0007 | Store player inputs only; calculate scores |
| 0008 | Every record carries a schema version and a game version; import migrates old versions |
| 0009 | Export PNG with a DOM snapshot first; draw on canvas only if a game needs it |
| 0010 | Undo in the core, built on actions and a stack of earlier states |
| 0011 | New-game setup in the core; each module states its player limits |
| 0012 | Qwixx is a one-player sheet (one phone per player) |
| 0013 | Write tests first (TDD), with scoring rules as the top priority for tests |

### Hosting: Workers static assets, not Pages

Cloudflare now recommends Workers with static assets for new static sites. The config is `wrangler.jsonc` with `assets.directory: "./dist"` and `not_found_handling: "single-page-application"`, so deep links such as `/qwixx?id=...` load the app. Wrangler is a dev dependency, so no global install is needed.

Alternative: Cloudflare Pages. It works just as well today, but new features go to Workers first.

### Routing: `preact-iso`

This is the router from the Preact team. It is small, and it also gives lazy loading, so each game module loads only when you open it.

Alternative: write a router by hand. It is small too, but then we have to test and maintain it.

### Tooling choices

- **npm** as the package manager, because it is already installed. The lockfile is committed.
- **Node version** pinned in `.nvmrc` (26, the current LTS) and in `engines`.
- **TypeScript** in strict mode. `npm run typecheck` runs `tsc --noEmit`.
- **Vitest** with jsdom and `@testing-library/preact`. Test files sit next to the code they test (`foo.ts` next to `foo.test.ts`).
- **ESLint** (flat config with `typescript-eslint`) for bugs, and **Prettier** for formatting, so style is never discussed in review.
- **CI** in GitHub Actions: install, lint, typecheck, test, build on every push and pull request. It runs once a GitHub remote is added. Deploy stays manual (`npm run deploy`) until the user connects Cloudflare.

### Source layout

```
src/
  main.tsx                    entry point, mounts the app
  app/                        app shell: router, layout, pages
    App.tsx
    pages/Home.tsx
  core/                       shared by all games (empty until add-scorecard-core)
    records/                  record types, store, migrations
    history/                  history lists
    undo/                     undo stack
    export/                   PNG and JSON export
    import/                   JSON import and validation
    setup/                    new-game setup
  games/
    registry.ts               list of game modules (empty for now)
    <game-id>/                one folder per game, for example farkle/
      index.ts                the module: id, version, limits, initialState, reduce, score
      Board.tsx               the custom layout
      *.test.ts               rules and scoring tests
  ui/                         shared components (buttons, dialogs)
public/                       static files copied as they are
```

In this change, only `main.tsx`, `app/`, and `games/registry.ts` contain code. The `core/` folders are listed in AGENTS.md but not created empty, because git does not track empty folders.

### npm scripts

| Script | Command |
|---|---|
| `dev` | `vite` |
| `build` | `tsc --noEmit && vite build` |
| `preview` | `vite preview` |
| `test` | `vitest run` |
| `test:watch` | `vitest` |
| `typecheck` | `tsc --noEmit` |
| `lint` | `eslint .` |
| `format` | `prettier --write .` |
| `check` | `npm run lint && npm run typecheck && npm test && npm run build` |
| `deploy` | `npm run build && wrangler deploy` |

## Risks / Trade-offs

- [The PRD and later specs could drift apart] → The PRD describes the product. Specs are the contract. AGENTS.md states that when they disagree, the spec wins, and the PRD is updated in the same change.
- [ADRs written now for code that does not exist yet could be wrong] → They are status `Accepted`. A later change that disagrees writes a new ADR that supersedes the old one.
- [CI cannot run without a GitHub remote] → The workflow is still committed. The README explains how to add the remote.
- [ESLint and Prettier were not chosen in discussion] → They are common defaults with low cost. They are easy to remove if the user prefers otherwise.

## Migration Plan

Not applicable. Nothing is deployed yet. The first deploy happens when the user runs `npm run deploy` after `npx wrangler login`.
