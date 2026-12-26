# Proposal

## Why

Merging to `main` deploys to production, but nobody can see a pull request running without a dev server. The site design change made this clear: its look must be checked on a real phone before it goes live.

## What Changes

- CI deploys each pull request to `https://pr-<number>.scorecard-dev.wsguede.com` after the checks pass, and updates it on every push.
- A new workflow deletes the preview when the pull request closes.
- Previews run on a separate Worker, `scorecard-dev`. The production Worker, its address, and the Release workflow do not change.

Out of scope: a sign-in for previews, previews for pull requests from forks, and browser tests against a preview.

## Capabilities

### Modified Capabilities

- `releases`: a pull request may deploy a preview, but still never deploys to production or creates a release. The one-address rule covers the production site.

## Impact

- New files: `wrangler.preview.jsonc`, `.github/workflows/preview-cleanup.yml`, `scripts/preview-deploy.test.ts`, ADR 0021.
- Changed files: `.github/workflows/ci.yml`, README.md, AGENTS.md, and the ADR index.
- GitHub needs a `preview` environment with a Cloudflare token and account ID.
- No new dependencies.
