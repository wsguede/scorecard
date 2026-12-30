# 0021. Pull request previews on their own Worker

- Status: Superseded by 0023
- Date: 2026-12-26

## Context

Merging to `main` deploys to production ([ADR 0016](0016-continuous-deploy-with-calver-releases.md)). Until now, the only way to see a pull request running was a dev server on someone's machine. A change to the look needs to be seen on a real phone before it goes live.

[ADR 0017](0017-one-site-address.md) allows one site address, because saved games belong to one origin. A preview needs an address of its own.

## Decision

Each pull request from this repository gets a preview at `https://pr-<number>.scorecard-dev.wsguede.com`. The CI workflow deploys it after the checks pass and updates it on every push. The preview is deleted when the pull request closes.

Previews use Cloudflare Worker Previews on a separate Worker, `scorecard-dev`, set in `wrangler.preview.jsonc`. The production Worker and its config do not change.

ADR 0017 still holds for the site that users visit. Previews are for review only, and games saved in one stay there. ADR 0020 also still holds: agents do not run deploy commands or deploy to production. An agent may push a branch, and CI then deploys the preview.

## Alternatives considered

- Previews on the production Worker: one config, but Wrangler turns on a preview domain only through `wrangler deploy`. A pull request would have to deploy to production to get its first preview.
- A new Worker for each pull request, each with its own custom domain: every pull request would need its own DNS record and certificate, and cleanup would have to remove all of them.
- `workers.dev` preview addresses: no DNS setup, but the address is long and tied to the Cloudflare account name.
- Cloudflare's own build service (Workers Builds): a second CI system beside GitHub Actions.

## Consequences

- Reviewers can open a change on a phone before it is merged.
- The repository needs a `preview` environment with its own Cloudflare token. Permission to edit Workers covers the whole account, so this token could also deploy to production. Anyone who can push a branch can change the workflow and use it. Give push access only to people you trust with production.
- Pull requests from forks get no preview, because GitHub does not give them secrets.
- Previews are public. They send a `noindex` header, which asks search engines to skip them.
- Worker Previews is in open beta, so its commands may change. The free plan keeps 100 previews and deletes the oldest first.
