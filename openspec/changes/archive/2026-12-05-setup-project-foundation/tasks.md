# Tasks

## 1. Project scaffold

- [x] 1.1 Create `package.json` (name, `"type": "module"`, `engines`, the scripts from design.md), `.nvmrc`, and `.gitignore` (`node_modules`, `dist`, `.wrangler`, coverage); verify `npm install` succeeds and creates `package-lock.json`
- [x] 1.2 Add Vite with `@preact/preset-vite`, `preact`, and `preact-iso`; add `vite.config.ts` and `index.html`; verify `npx vite --version` runs
- [x] 1.3 Add strict `tsconfig.json` with Preact JSX settings; verify `npm run typecheck` passes
- [x] 1.4 Add Vitest with jsdom and `@testing-library/preact` (test config in `vite.config.ts`); verify `npm test` runs (no tests yet is acceptable with `--passWithNoTests` removed once 2.1 lands)
- [x] 1.5 Add ESLint flat config with `typescript-eslint`, and Prettier config plus `.prettierignore`; verify `npm run lint` and `npx prettier --check .` pass

## 2. App shell (test first)

- [x] 2.1 Write a failing test `src/app/App.test.tsx` that renders the app and expects the home page heading "Scorecard"; verify it fails because `App` does not exist
- [x] 2.2 Add `src/main.tsx`, `src/app/App.tsx` (router with the `/` route), and `src/app/pages/Home.tsx`; verify the test from 2.1 passes
- [x] 2.3 Write a failing test `src/games/registry.test.ts` that expects the game registry to be an empty list; then add `src/games/registry.ts` with the game module type and an empty list; verify the test passes and `npm run typecheck` passes
- [x] 2.4 Add a not-found route that links back to home, with a test for an unknown path; verify the test passes and `npm run dev` serves `/` and `/unknown` in a browser

## 3. Cloudflare and CI

- [x] 3.1 Add `wrangler.jsonc` (name `scorecard`, current `compatibility_date`, `assets.directory: "./dist"`, `not_found_handling: "single-page-application"`) and `wrangler` as a dev dependency; verify `npx wrangler deploy --dry-run` succeeds after `npm run build`
- [x] 3.2 Add `.github/workflows/ci.yml` that runs `npm ci` and `npm run check` on push and pull request, with Node from `.nvmrc`; verify the YAML parses with `yq` and the steps match the `check` script

## 4. Product requirements document

- [x] 4.1 Write `documentation/prd.md` from the discovery: problem, users and context (phones at the table), goals and non-goals, game list, core features (autosave, history on home and game pages, load from history, delete, finished flag, undo, new-game setup), export (PNG, JSON) and import (JSON), record format with versions, per-game notes (Qwixx one player per phone; Farkle and Rummy whole table), offline and storage durability, and open questions left to game modules; verify every decision in design.md's ADR table appears in the PRD
- [x] 4.2 Add a roadmap section to the PRD listing the planned changes (`add-scorecard-core` with Farkle as the reference game, then one change per other game); verify each item names its scope in one sentence

## 5. Decision records

- [x] 5.1 Write `documentation/decisions/README.md` with the ADR template (Status, Context, Decision, Consequences), the numbering and superseding rules, and an index table; verify the index lists every ADR file
- [x] 5.2 Write ADRs 0001 to 0013 as listed in design.md, each with the alternatives considered during discovery; verify each file follows the template and is in the index

## 6. README and AGENTS

- [x] 6.1 Write `README.md` in plain language (ISO 24495-1): what the app is, requirements (Node version), and numbered setup steps in Simplified Technical English (install, run, test, build, deploy, `wrangler login`, adding a GitHub remote); link to the PRD and ADRs; verify each command in the README runs as written on a clean clone
- [x] 6.2 Write `AGENTS.md`: expected file structure (from design.md, including the planned `core/` and `games/<id>/` layout), the npm scripts, testing strategy (tests first, test files next to code, scoring rules tested first, the `check` script before every commit), the game module contract in outline, OpenSpec workflow, the rule that specs win over the PRD, and where ADRs live and when to write one; verify every path and script named in AGENTS.md exists or is marked as planned

## 7. Final check

- [x] 7.1 Run `npm run check` on a fresh clone (`git clone` into a temporary folder, `npm ci`, `npm run check`); verify it passes with no warnings
- [x] 7.2 Run `openspec validate setup-project-foundation`; verify it passes
