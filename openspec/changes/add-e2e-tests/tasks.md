# Tasks

Each end-to-end test is written against the app as it is, so it should pass at once. To confirm a new test can fail, break the behavior it checks for a moment (for example, skip the save in `useGameSession`), see the test fail for the right reason, then restore the code (ADR 0013).

## 1. Decision record

- [ ] 1.1 Write ADR 0016 "Browser end-to-end tests with Playwright" (design Decisions 1–4: tool, two phone projects, production build, separate command and CI job) and add it to `documentation/decisions/README.md`; verify the index links to the new file

## 2. Rename unit tests to cite their scenarios

- [ ] 2.1 Rename the migration, typed-module, and refresh tests, and add the "(Input state unchanged)" and "(Module without a result function)" tests (design Decision 7); verify `npm test` passes and the test count goes up only by the added tests
- [ ] 2.2 Check scenario coverage: for each `#### Scenario:` title in `openspec/specs/`, search `src/` for `(<title>)`; verify no title is missing

## 3. Playwright setup

- [ ] 3.1 Add `@playwright/test` as a dev dependency with npm and commit `package-lock.json`; verify `npx playwright --version` prints the installed version
- [ ] 3.2 Add `playwright.config.ts`: `testDir: 'e2e'`, projects `phone-android` (Chromium, Pixel 7) and `phone-iphone` (WebKit, iPhone 14), `webServer` on the production build at port 4173, traces on first retry, `retries: 2` in CI only; verify `npx playwright test --list` shows both projects
- [ ] 3.3 Add the `test:e2e` script, add `playwright-report/` and `test-results/` to `.gitignore`, and include `e2e/` and `playwright.config.ts` in `tsconfig.json`; verify `npm run check` still passes and Vitest still finds no files in `e2e/`
- [ ] 3.4 Add a smoke test `e2e/smoke.spec.ts` that opens `/` and sees the "Scorecard" heading; verify `npm run test:e2e` passes on both projects

## 4. End-to-end journeys

- [ ] 4.1 Write `e2e/farkle.spec.ts`: 3-player game from the home page to a win, then Undo, then history (design Decision 6); verify it passes on both projects and fails when the final-round check in `result` is broken for a moment
- [ ] 4.2 Write `e2e/reload.spec.ts`: buffer kept after a reload, banked turns kept, Undo off after a reload; verify it passes on both projects and fails when saving is skipped for a moment
- [ ] 4.3 Write `e2e/history.spec.ts`: newest first, open from history, back and forward, delete dismissed and accepted through the real dialog, delete from the game page; verify it passes on both projects and the dismissed case leaves the game listed
- [ ] 4.4 Write `e2e/phone.spec.ts`: `inputmode="numeric"` on the points field, and page width not larger than the screen on Home, setup, and an open game; verify it passes on both projects

## 5. CI and documentation

- [ ] 5.1 Add an `e2e` job to `.github/workflows/ci.yml` (install Chromium and WebKit with system dependencies, run `npm run test:e2e`, upload the report and test results on failure); verify the job passes on the pull request
- [ ] 5.2 Update AGENTS.md (commands table, file structure with `e2e/` and `playwright.config.ts`, testing strategy: when to run `npm run test:e2e`) and the README commands table, including the browser install step; verify each documented command runs as written

## 6. Integration check

- [ ] 6.1 Run `npm run check` and `npm run test:e2e`; verify both pass
- [ ] 6.2 Run `openspec validate add-e2e-tests --strict`; verify it passes

## Workflow follow-up

- Archive the change after review and merge.
