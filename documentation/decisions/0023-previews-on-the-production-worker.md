# 0023. Pull request previews on the production Worker

- Status: Accepted
- Date: 2026-12-30

## Context

[ADR 0021](0021-pull-request-previews-on-their-own-worker.md) put previews on a second Worker, `scorecard-dev`, because Wrangler turns on a preview domain only through `wrangler deploy`. Each pull request ran a deploy of that Worker first.

Cloudflare tokens can now be limited to single Workers. A second Worker needs a token with more access: only an account-wide Workers Admin can create a Worker. That token could change or delete every Worker in the account. The `survivor-page` repository runs previews on its production Worker, with a token that can edit only that Worker.

## Decision

Each pull request from this repository gets a preview at `https://pr-<number>.scorecard-dev.wsguede.com`, as before. It is a Worker Preview of the production Worker, `scorecard`. The domain `scorecard-dev.wsguede.com` is a route in `wrangler.jsonc` that serves previews only (`"enabled": false`, `"previews_enabled": true`).

The pull request workflows run only `wrangler preview` and `wrangler preview delete`. They never run `wrangler deploy`, which changes the live site. A test checks this. Only the Release workflow deploys, so ADR 0016, 0017, and 0020 still hold.

## Alternatives considered

- Keep the second Worker and give the token account-wide Admin: a leaked token could then delete any Worker in the account.
- Keep the second Worker, create it by hand, and give the token Editor on both: works without Admin, but keeps a second config file and a deploy step in every pull request.
- `wsguede.com` as the preview domain, as `survivor-page` does: that domain already belongs to the `survivor-page` Worker.

## Consequences

- The token needs only Editor on the `scorecard` Worker and Workers Routes Write on the `wsguede.com` zone.
- There is one Wrangler config. Previews always use the same settings as production.
- A change to the preview domain in `wrangler.jsonc` takes effect only when `main` is deployed. The first time, a person adds the domain in the Cloudflare dashboard, so previews work before the merge (README, "Set up previews").
- A wrong command in a pull request workflow can now reach the live site. The test guards against it, and a person reviews each workflow change.
- As before, pull requests from forks get no preview, previews are public with a `noindex` header, and the free plan keeps 100 previews and deletes the oldest first. Worker Previews is in open beta, so its commands may change.
