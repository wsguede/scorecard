# 0016. Continuous deploy from main with CalVer releases

- Status: Accepted
- Date: 2026-12-05

## Context

Until now, the site went live only when someone ran `npm run deploy` on their own machine. Nothing recorded which commit was live, and a deploy could skip the checks. The app is a static site with no backend ([ADR 0002](0002-static-site-on-cloudflare-workers.md)), so it has no API version to follow and no users who choose which version to install. What matters is when a change went live.

## Decision

Every push to `main` is released. The Release workflow (`.github/workflows/release.yml`) runs `npm run check`, deploys to Cloudflare with `wrangler deploy`, and then creates a GitHub release with generated notes. If a step fails, the later steps do not run. A release therefore always matches a deploy that went live.

Releases use calendar versioning (CalVer) in the form `vYYYY.MM.MICRO`. `YYYY.MM` is the UTC year and month when the release is made. `MICRO` counts releases in that month and starts at 0. The Git tag is the only place the version is stored. `scripts/next-version.ts` works out the next version from the existing tags, and the Cloudflare deploy is labelled with the same version.

## Alternatives considered

- Semantic versioning: its major, minor, and patch numbers describe compatibility for people who depend on an API. This site has no such users, and choosing the bump on every merge adds work for no reader.
- `YYYY.MM.DD.N`: shows the exact day, but is longer. The release page already shows the date.
- Manual releases (deploy when someone decides): leaves `main` and the live site out of step, and depends on one person's machine and login.
- Writing the version into `package.json`: needs a bot commit to `main` on every release, which starts another push. Nothing reads that field.
- A Marketplace action to tag or deploy: adds third-party code that receives the API token or write access. The rule is small, so it lives in a tested script.

## Consequences

- Merging to `main` is a production deploy. Pull requests must pass CI before they merge.
- Anyone can see which commit is live and what changed in each release.
- The repository needs a `production` environment with `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
- A version records when a change went live, not when it was written. A commit made on 31 January may be released as a February version.
- `YYYY.0M.MICRO` is not valid SemVer (leading zero). Tools that expect SemVer cannot read these tags.
