# Design

## Context

Vitest runs every test in jsdom (`vite.config.ts`, `include: ['src/**/*.test.{ts,tsx}']`). App-level tests use `src/test/renderApp.tsx`: the real app over an in-memory `Storage`, with `window.confirm` stubbed and reloads simulated by mounting the app again. `npm run check` runs lint, typecheck, tests, and build, and is the only CI job (`.github/workflows/ci.yml`). The app is a static site, so `vite preview` serves exactly what Cloudflare serves, apart from HTTPS.

See proposal.md for why. The behavior under test is already specified in `openspec/specs/`. This change adds no requirements.

## Goals / Non-Goals

**Goals:**

- Check, in real browsers, the spec scenarios that jsdom only simulates: storage across reloads, navigation, the confirmation dialog, and phone layout.
- Keep `npm run check` fast and free of browser downloads, so the rule "run it before every commit" stays practical.
- Give later changes (export, offline) a place to add browser tests.

**Non-Goals:**

- Re-testing in the browser every scenario that unit tests already cover. End-to-end tests cover user journeys, not each rule.
- Visual regression (screenshot comparison). The layout is not styled yet.
- Real devices or a device cloud. Emulated phones are enough for now.

## Decisions

### 1. Playwright Test

Use `@playwright/test`. It drives Chromium and WebKit, has phone device presets, handles `dialog` events (accept or dismiss `window.confirm`), starts a web server before the tests, and records traces of failed tests.

- Alternative: Vitest browser mode. It runs component tests in a real browser, but it does not drive whole-page reloads, back/forward, or several pages the way a user does.
- Alternative: Cypress. WebKit support is experimental, and it adds a second test runner with its own conventions. Playwright's API is closer to Testing Library (`getByRole`), which the project already uses.

### 2. Two phone projects: Chromium and WebKit

Projects `phone-android` (Chromium, `devices['Pixel 7']`) and `phone-iphone` (WebKit, `devices['iPhone 14']`). The app is phone-first, and an iPhone always uses WebKit, which differs most from jsdom and Chromium (storage, `inputmode`, dialogs). Firefox and desktop are left out until a bug shows a need.

### 3. Test the production build

`webServer` runs `npm run build && npx vite preview --port 4173 --strictPort` and waits for `http://localhost:4173`. The tests then see what users get: minified code, the real `index.html`, and the SPA fallback for deep links such as `/farkle?id=...`. `reuseExistingServer` is on locally and off in CI. `localhost` is a secure context, so ids use `crypto.randomUUID`. The plain-HTTP fallback is already covered by `src/core/records/id.test.ts`.

### 4. Separate command and CI job

- `npm run test:e2e` runs `playwright test`. It is not part of `npm run check`.
- CI gets a second job, `e2e`, next to `check`: `npm ci`, `npx playwright install --with-deps chromium webkit`, `npm run test:e2e`. On failure it uploads `playwright-report/` and `test-results/` as artifacts. The browser download is cached by Playwright version.
- The ADR records the rule: run `npm run test:e2e` before a commit that changes pages, routing, storage, or a board, and CI runs it on every push.

### 5. Folder, naming, and isolation

- Tests live in `e2e/`, named `*.spec.ts`, outside `src/`, so Vitest never picks them up. ESLint and `tsconfig.json` include `e2e/` and `playwright.config.ts`.
- Each test title cites the spec scenario it checks, in parentheses, as the unit tests do.
- Each test gets a new browser context, so `localStorage` starts empty. Tests make games through the UI, never by writing storage, except a test about stored data itself.
- Queries use roles and visible text (`getByRole`, `getByText`), never CSS classes, matching the testing strategy in AGENTS.md.

### 6. Planned tests

| File                 | Journey                                                                                                   | Spec scenarios                                                                                                                                                                     |
| -------------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `e2e/farkle.spec.ts` | Home → Farkle → 3 players → play to a win (hot dice, bank, farkle) → winner → Undo → in progress → history | Start from the home page, Game saved on start, Hot dice, Bank buffer plus typed points, Farkle loses the buffer, Final round starts, Final round ends, Finished by result, Undo reverses an automatic finish |
| `e2e/reload.spec.ts` | Add points, reload, check buffer; bank, reload, check undo is off                                         | Reload keeps the buffer, Refresh keeps the game, Reload clears undo                                                                                                                 |
| `e2e/history.spec.ts` | Two games, newest first; open from history; back and forward; delete dismissed, then accepted             | All games, newest first, Open from history, Cancel delete, Confirm delete, Delete from the game page                                                                                |
| `e2e/phone.spec.ts`  | Points field has `inputmode="numeric"`; no page wider than the screen on Home, setup, and an open game     | Points entry (keypad hint). The width check has no spec scenario; it guards the phone-first goal in the PRD                                                                                                                                     |

### 7. Renaming unit tests

Rename only the titles, never the assertions. Each new title ends with the scenario name in parentheses:

- `src/games/farkle/rules.test.ts`: the reducer tests that freeze their input get a test titled "(Input state unchanged)" that applies every action type to a deep-frozen state.
- `src/core/records/migrate.test.ts`: "applies a chain of migrations in order (Migration chain)".
- `src/games/types.test.tsx`: "accepts a typed module in the registry list (Typed module in the registry)".
- `src/core/session/GameView.test.tsx`: "opens a game by its address … (Refresh keeps the game)".
- `src/core/session/GameView.test.tsx` or `src/core/session/useGameSession.test.ts`: a tally-game test titled "(Module without a result function)": the game is not finished until it is marked.

A small script check (`rg` over `openspec/specs` and `src`, `e2e`) confirms that every scenario title is cited. It runs once as a task check, not in CI.

## Risks / Trade-offs

- [Browser downloads are large and slow in CI] → Install only Chromium and WebKit, and cache them by Playwright version. The e2e job runs in parallel with `check`.
- [End-to-end tests are slower and can be flaky] → Few journey tests, web-first assertions that wait (`expect(locator).toBeVisible()`), no fixed sleeps, and `retries: 2` in CI only. Traces show what happened on a failed run.
- [WebKit on Linux is not Safari on iOS] → Accepted: it catches most WebKit differences. Real-device checks stay manual when a change needs them.
- [`npm run check` no longer covers everything] → CI runs both jobs on every push and pull request. The ADR and AGENTS.md say when to run `npm run test:e2e` locally.
- [Headless dev server] → Playwright runs headless by default and needs no display. `npx playwright install --with-deps` may need `sudo` for system libraries. This is documented in the README.

## Migration Plan

No stored data or app behavior changes. Rollback is reverting the change: remove the dependency, `e2e/`, the config, and the CI job.
