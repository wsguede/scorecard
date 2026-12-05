# Proposal

## Why

The repository is empty apart from OpenSpec. We have agreed on what the scorecard app should be and how to build it, but none of it is written down outside a chat. Before building features, the project needs a written product description, recorded decisions, and a working base that builds, tests, and deploys. Then each later change (the core, then one change per game) starts from the same ground.

## What Changes

- Add a product requirements document (PRD) at `documentation/prd.md`. It describes the whole product: a static, phone-friendly scorecard for table games (Qwixx, Farkle, Rummy, and more), with autosave, game history, PNG and JSON export, and JSON import.
- Add architecture decision records (ADRs) in `documentation/decisions/`, one file per decision made during discovery.
- Add `README.md` for people: what the project is, how to run, test, build, and deploy it.
- Add `AGENTS.md` for coding agents: file structure, commands, testing strategy, conventions, and where decisions live.
- Set up the project base: Vite, Preact, TypeScript, Vitest, linting and formatting, Cloudflare deploy configuration, and a CI workflow.
- Add a minimal app shell (home page and router, no games yet) with a smoke test, so the build, test, and deploy pipeline is proven end to end.

Out of scope: game records, history, autosave, undo, export, import, and every game module. These come in later changes, starting with `add-scorecard-core`.

## Capabilities

### New Capabilities

None. This change adds documentation, tooling, and an empty app shell. It adds no user-facing behavior, so it sets `skip_specs: true`. The PRD describes the planned behavior. The specs for that behavior will be written in the changes that build it.

### Modified Capabilities

None.

## Impact

- New files: `documentation/`, `README.md`, `AGENTS.md`, `package.json`, `package-lock.json`, Vite, TypeScript, Vitest, lint and format configs, `wrangler.jsonc`, `.github/workflows/ci.yml`, `src/` (app shell), `.gitignore`, `.nvmrc`.
- New dependencies: `preact`, `preact-iso`, `vite`, `@preact/preset-vite`, `typescript`, `vitest`, `@testing-library/preact`, `jsdom`, `eslint`, `typescript-eslint`, `prettier`, `wrangler`.
- New external system: a Cloudflare Workers project serving the built static files.
