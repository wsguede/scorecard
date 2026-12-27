# Tasks

## 1. Version calculation (test first)

- [x] 1.1 Add `scripts/**/*.test.ts` to the Vitest include list in `vite.config.ts` and `scripts` to `include` in `tsconfig.json`; verify `npm run typecheck` and `npm run lint` still pass
- [x] 1.2 Write failing tests in `scripts/next-version.test.ts` for every scenario in the `releases` spec under "CalVer version format" and "MICRO counts releases in the month"; verify they fail because `nextVersion` does not exist
- [x] 1.3 Implement `nextVersion(now, tags)` in `scripts/next-version.ts`; verify the tests from 1.2 pass
- [x] 1.4 Make `scripts/next-version.ts` print the next version from `git tag --list 'v*'` when run directly; verify `node scripts/next-version.ts` prints `vYYYY.MM.0` for the current UTC month in this repository

## 2. Workflows

- [x] 2.1 Change `.github/workflows/ci.yml` so `push` ignores `main` and `pull_request` stays; verify with `yq '.on' .github/workflows/ci.yml`
- [x] 2.2 Add `.github/workflows/release.yml` (push to `main`, `concurrency` group `release` without cancel, `contents: write`, `production` environment, checkout with `fetch-depth: 0`, `npm ci`, `npm run check`, version step, `wrangler deploy --tag --message`, `gh release create --generate-notes`); verify the YAML parses with `yq` and the step order is check, deploy, release
- [x] 2.3 Add the Custom Domain route for `scorecard.wsguede.com` and `"workers_dev": false` to `wrangler.jsonc`; verify with `npm run build` and `npx wrangler deploy --dry-run --tag v0000.00.0 --message test`

## 3. Documentation

- [x] 3.1 Write ADR 0016 "Continuous deploy from main with CalVer releases" and ADR 0017 "One site address: scorecard.wsguede.com", and add both to the ADR index; verify the index lists every ADR file
- [x] 3.2 Update `README.md`: describe the Release workflow and versions, and add numbered setup steps for the `production` environment and the two Cloudflare secrets (token from the "Edit Cloudflare Workers" template); keep manual `npm run deploy` as a fallback, with the API token in the environment because the dev server is headless; replace the `workers.dev` address with `https://scorecard.wsguede.com`; verify each step names one action
- [x] 3.3 Update `AGENTS.md`: add `scripts/` and `.github/workflows/release.yml` to the file structure, and note that merging to `main` deploys; verify `npx prettier --check .` passes

## 4. Version footer (test first)

- [x] 4.1 Write failing tests in `src/app/Footer.test.tsx` and `src/app/App.test.tsx` for the "App shows its version" scenarios (released version, development fallback, footer on home and game pages); verify they fail because the footer does not exist
- [x] 4.2 Add `src/vite-env.d.ts`, `src/app/Footer.tsx`, and the footer in `App`; verify the tests from 4.1 pass
- [x] 4.3 In `release.yml`, work out the version before the check step and pass it as `VITE_APP_VERSION`; verify with `yq` that the version step comes first and that `VITE_APP_VERSION=v0000.00.0 npm run build` puts the version in `dist/`
- [x] 4.4 Note in `README.md` that the footer shows the version and that a deploy by hand shows "Development version"; verify `npx prettier --check .` passes

## 5. Integration check

- [x] 5.1 Run `npm run check` and `openspec validate add-release-pipeline --strict`; verify both pass

## Workflow follow-up

- Before merging, create the `production` environment with `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in the GitHub repository.
- After merging, verify the first Release run deploys and creates `vYYYY.MM.0`.
- After merging, verify the footer shows `Version v2026.12.0` on the live site.
- After merging, verify the scenarios under "One site address": the custom domain and a deep link load the app, and the `workers.dev` address does not.
- Archive the change after the first release succeeds.
