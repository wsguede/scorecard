# 0022. One Cloudflare token, kept as repository secrets

- Status: Accepted
- Date: 2026-12-30

## Context

[ADR 0016](0016-continuous-deploy-with-calver-releases.md) keeps the Cloudflare token in a `production` environment, and [ADR 0021](0021-pull-request-previews-on-their-own-worker.md) asks for a second token in a `preview` environment. Either token can deploy to production. Two tokens are more work to create and replace, and the second one was never set, so every preview failed.

## Decision

Production and previews use one Cloudflare token. It is stored once, with the account ID, as the repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. The `production` and `preview` environments hold no secrets. They only show on GitHub where each deploy went, and link to it.

The token is limited to the `scorecard` Worker (Editor) and the `wsguede.com` zone (Workers Routes Write). [ADR 0023](0023-previews-on-the-production-worker.md) makes this possible.

This replaces only the part of ADR 0016 about where the token is kept. The rest still holds.

## Alternatives considered

- A token for each environment: each could be revoked alone, but the preview token can deploy to production too, so it protects little.
- One token in the `production` environment, opened to pull requests: the environment would lose its limit to `main`, and GitHub would list previews as production deploys.

## Consequences

- There is one token to create and replace. The `survivor-page` repository works the same way.
- Anyone who can push a branch can change a workflow and use the token. This was already true of the preview token (ADR 0021). Give push access only to people you trust with production.
- A token that leaks from a preview run also stops production deploys when it is revoked.
- Pull requests from forks still get no secrets.
- A secret set on an environment wins over the repository secret of the same name. Do not keep old copies on an environment, or replacing the token will miss them.
