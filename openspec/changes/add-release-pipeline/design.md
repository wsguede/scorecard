# Design

## Context

`.github/workflows/ci.yml` runs `npm ci` and `npm run check` on every push and pull request. Deploys are manual (`npm run deploy`, which runs `wrangler deploy` with the developer's own login). The repository has no tags, no releases, and no Actions secrets. `package.json` is private and its version is `0.0.0`. Vitest and `tsc` only look in `src/`. Node is 26 (`.nvmrc`), which runs `.ts` files directly by stripping types.

## Goals / Non-Goals

**Goals:**

- One workflow file that takes a `main` commit from checks to a live deploy and a release.
- The version rule lives in a pure, tested function, not in shell code inside YAML.

**Non-Goals:**

- Rollback automation. Rollback is a Cloudflare dashboard action or a revert merged to `main`.
- Changelog files in the repository. GitHub's generated notes are the changelog.

## Decisions

### A separate `release.yml`, and `ci.yml` skips `main`

`release.yml` runs on `push` to `main` with one job: checkout, `npm ci`, `npm run check`, compute version, deploy, create release. `ci.yml` keeps `pull_request` and changes `push` to `branches-ignore: [main]`, so `main` is not checked twice.

- Alternative: make `ci.yml` reusable (`workflow_call`) and have a deploy job `need` it. The deploy job would then have to build again or pass `dist/` as an artifact. One job is simpler, and `npm run check` already builds `dist/`.

### Order: check, deploy, then release

The release is created last, so a tag always means "this went live". If the release step fails after a good deploy, the next push to `main` takes the next free number. The deploy is still labelled with its version in Cloudflare.

- Alternative: tag first, then deploy. A failed deploy would leave a tag for something that never went live.

### Version from tags, computed by `scripts/next-version.ts`

The script exports a pure function `nextVersion(now: Date, tags: string[]): string` and, when run directly, reads `git tag --list 'v*'` and prints the next version. Tags must match `^v(\d{4})\.(\d{2})\.(0|[1-9]\d*)$`. The workflow checks out with `fetch-depth: 0` so all tags are present. The script runs with `node scripts/next-version.ts` (Node 26 type stripping), so no build step or new dependency is needed.

`vite.config.ts` adds `scripts/**/*.test.ts` to the test include list. `tsconfig.json` adds `scripts` to `include`, so typecheck and lint cover it.

- Alternative: a release action from the Marketplace (for example a CalVer tagger). It adds a third-party dependency with `contents: write`, and none matched `YYYY.MM.MICRO` with a monthly reset without extra setup.
- Alternative: compute it in Bash in the workflow. Hard to test, and tests are required first ([ADR 0013](../../../documentation/decisions/0013-tests-first.md)).

### Tags are the source of truth; `package.json` stays at `0.0.0`

Writing the version into `package.json` would need a bot commit to `main` on every release, which starts another push and complicates branch protection. Nothing reads the `package.json` version, and `YYYY.0M.MICRO` is not valid SemVer anyway (leading zero).

### Deploy with Wrangler from the lockfile

The deploy step runs `npx wrangler deploy --tag "$VERSION" --message "<commit subject>"`, using the Wrangler version in `package-lock.json`. It reads `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` from the `production` environment. The `production` environment allows a deployment protection rule later without changing the workflow.

- Alternative: `cloudflare/wrangler-action`. It wraps the same command and can report the deploy URL, but it is one more dependency to update and one more piece of code that receives the API token. Running `npx wrangler` keeps local and CI deploys the same command.

### Release with `gh`

`gh release create "$VERSION" --target "$GITHUB_SHA" --generate-notes --title "$VERSION"` creates the tag and the release in one call, with `GH_TOKEN: ${{ github.token }}`. The job has `permissions: contents: write`. Tags created by `GITHUB_TOKEN` do not start other workflows, so there is no loop.

### One run at a time

`concurrency: { group: release, cancel-in-progress: false }` queues runs. Because each run reads tags only after the previous run finished, two runs cannot pick the same version.

GitHub keeps at most one pending run per concurrency group. If three pushes arrive while one run is in progress, the middle one is skipped, and the last one deploys the newest `main`. That is acceptable: the newest `main` contains the skipped commit.

### Version in the app from a build-time variable

The release workflow works out the version before `npm run check` and passes it to that step as `VITE_APP_VERSION`. Vite puts variables that start with `VITE_` into `import.meta.env` at build time, so no config change is needed. The app reads it when it renders the footer and falls back to "Development version" when it is missing or empty. `src/vite-env.d.ts` declares the variable's type. The footer sits in `App`, outside the router, so every page shows it.

- Alternative: a `define` constant in `vite.config.ts` (for example `__APP_VERSION__`). It needs a config change and a global type, and tests cannot change it with `vi.stubEnv`.
- Alternative: fetch the version at run time from a file deployed next to the site. An extra request, and it can disagree with the code that is running if a cached page is used.
- Alternative: `git describe` at build time. Builds outside CI would show a misleading version, and the release tag does not exist yet when the release build runs.

### Custom Domain in `wrangler.jsonc`; `workers.dev` off

`wrangler.jsonc` gets `"routes": [{ "pattern": "scorecard.wsguede.com", "custom_domain": true }]` and `"workers_dev": false`. With a Custom Domain, Cloudflare creates the DNS record and the certificate on deploy. Keeping it in the config means every `wrangler deploy` (local or CI) agrees on the address. The decision to keep a single address goes in its own ADR, because changing the address later strands saved games (`localStorage` is per origin).

- Alternative: add the domain in the dashboard. Wrangler would not know about it and warns when the config and the dashboard differ.
- Alternative: a route (`scorecard.wsguede.com/*`) with a hand-made DNS record. More steps for the same result.
- Alternative: keep `workers.dev` on as well. Two addresses would split saved games.

### Third-party actions pinned by major version

`actions/checkout@v5` and `actions/setup-node@v5`, as in `ci.yml`. Both are GitHub's own actions.

## Risks / Trade-offs

- [Cloudflare secrets missing or wrong] → The deploy step fails and no release is made. The README lists the setup steps and the token permissions needed.
- [API token scope too wide] → Use a token from the "Edit Cloudflare Workers" template, limited to the one account.
- [Release step fails after a good deploy] → The live site has no matching release. The next push gets the next number. Re-running the failed job is safe only if no newer run has deployed; the README says so.
- [A `scorecard` DNS record already exists, or the token lacks zone access] → The deploy fails before release. The README says to remove the record and to keep Workers Routes: Edit on the zone (add Zone DNS: Edit if Cloudflare asks for it).
- [A deploy by hand shows "Development version"] → Accepted: a deploy by hand is a fallback and has no release.
- [Clock at a month boundary] → The version uses the runner's UTC time when the version is computed, not the commit time. A commit made on 31 January may be released as February. This is accepted: the version records when it went live.
- [Skipped middle run under concurrency] → Accepted, see Decisions.

## Migration Plan

1. Before merging, register the account's `workers.dev` subdomain in the Cloudflare dashboard, which a non-interactive CI run cannot choose. Then deploy once by hand with the API token in the environment (`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` set, then `npm run deploy`). `wrangler login` is not used, because the dev server is headless and the login needs a local browser.
2. Before merging, add the `production` environment and its two secrets, or the first run on `main` fails at the deploy step.
3. Merge this change.
4. The first run creates `v2026.12.0` (or the version for the month it runs in).
5. Rollback: revert the commit on `main` (which releases the reverted code) or roll back in the Cloudflare dashboard. To stop auto-deploys, disable the Release workflow in GitHub.
