# Proposal

## Why

Today the site goes live only when someone runs `npm run deploy` on their own machine. Nothing records which commit is live, and a deploy can skip the checks. Every change merged to `main` should reach the live site the same way: checked, deployed, and recorded as a numbered release.

## What Changes

- Add a release workflow that runs on every push to `main`. It runs `npm run check`, deploys to Cloudflare, and then creates a GitHub release.
- Number releases with calendar versioning (CalVer) in the form `vYYYY.MM.MICRO`, for example `v2026.12.0`. `YYYY.MM` is the UTC year and month of the release. `MICRO` counts releases in that month, starting at 0.
- Add a small script that works out the next version from the existing tags, with unit tests.
- Tag each Cloudflare deploy with the release version, so the Cloudflare dashboard and the GitHub release show the same number.
- Show the deployed version in a footer on every page, so a player or a bug report can name the version they are using.
- Stop the CI workflow from running a second time on pushes to `main`. Pull requests and other branches still run it.
- Serve the site at one address, `https://scorecard.wsguede.com`, as a Cloudflare Custom Domain set in `wrangler.jsonc`. Turn off the `workers.dev` address. Saved games live in `localStorage`, which belongs to one address, so two addresses would split a user's games.
- Add ADRs for continuous deploy from `main` with CalVer releases, and for the single address. Update the README and AGENTS.md.

Out of scope: moving saved games from the `workers.dev` address (it went live only during this change, so no games are expected there), preview deploys for pull requests, and writing the version into `package.json`.

## Capabilities

### New Capabilities

- `releases`: how a change on `main` becomes a numbered release and a live deploy, how release versions are formed, how the app shows its version, and at which address the site is served.

### Modified Capabilities

None.

## Impact

- New files: `.github/workflows/release.yml`, `scripts/next-version.ts` and its test, a footer component and its test, `src/vite-env.d.ts`, two new ADRs.
- Changed files: `src/app/App.tsx`, `wrangler.jsonc`, `.github/workflows/ci.yml`, `vite.config.ts` and `tsconfig.json` (so tests and typecheck cover `scripts/`), `README.md`, `AGENTS.md`, the ADR index.
- New external setup: the GitHub repository needs a `production` environment with the secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. The workflow needs `contents: write` to create tags and releases.
- DNS: the deploy creates a `scorecard` record in the `wsguede.com` zone. The API token needs Workers Routes: Edit on that zone.
- No new dependencies.
