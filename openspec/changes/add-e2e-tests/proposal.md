# Proposal

## Why

All automated tests run in jsdom. They render the whole app, but they cannot check a real browser: real `localStorage`, real reloads and back/forward, a phone-sized screen, or the real `window.confirm` dialog (tests replace it with a stub). In `add-scorecard-core`, these were checked only by hand (task 9.2). Every later change (`add-export-import`, `add-offline-support`, more games) would need the same manual check again. Offline support in particular cannot be tested in jsdom at all.

## What Changes

- Add browser end-to-end tests with Playwright, in a new `e2e/` folder. They run against the production build (`vite build` plus `vite preview`), on two emulated phones: one Chromium (Android) and one WebKit (iPhone).
- Automate the manual playthrough from `add-scorecard-core`: a 3-player Farkle game to a win, a reload mid-turn, undo of the win, and a delete with the real confirmation dialog, both accepted and dismissed.
- Cover the other behaviors jsdom cannot check: back and forward between pages, the numeric keypad hint on the points field, and no sideways scrolling on a phone-width screen.
- Add `npm run test:e2e`. `npm run check` stays browser-free. CI runs the end-to-end tests in a separate job and keeps traces of failed tests.
- Rename five existing unit tests so that each cites the spec scenario it covers: "Input state unchanged", "Migration chain", "Module without a result function", "Refresh keeps the game", and "Typed module in the registry". After this, every scenario in `openspec/specs/` is cited by at least one test.
- Add an ADR for the end-to-end test tool and how it runs, and update the ADR index, AGENTS.md (commands, file structure, testing strategy), and the README if it lists commands.

## Capabilities

### New Capabilities

None. This change adds tests and tooling. The app's behavior does not change, so the change sets `skip_specs: true`.

### Modified Capabilities

None.

## Impact

- New dev dependency: `@playwright/test`, plus browser downloads (Chromium and WebKit) on developer machines and in CI.
- New files: `playwright.config.ts`, `e2e/*.spec.ts`, and a new ADR.
- Changed files: `package.json` (scripts), `.github/workflows/ci.yml` (new job), `tsconfig.json` and ESLint config (include `e2e/`), `.gitignore` (Playwright output), AGENTS.md, and five unit test titles in `src/`.
- No change to app code or stored data.
