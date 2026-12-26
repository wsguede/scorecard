# Design

## Context

`ci.yml` checks pull requests and `release.yml` deploys `main`. The installed Wrangler (4.171) has `wrangler preview`, which gives each named preview its own subdomain of a custom domain. Cloudflare creates the wildcard DNS record and the certificate.

## Goals / Non-Goals

**Goals:**

- A stable address for each pull request.
- No step in the pull request workflows that deploys to the production Worker.

**Non-Goals:**

- Hiding previews behind a sign-in. The repository is already public.

## Decisions

### A separate Worker

Recorded in [ADR 0021](../../../documentation/decisions/0021-pull-request-previews-on-their-own-worker.md). Wrangler registers a preview domain only on `wrangler deploy`, and a pull request must not do that on the production Worker.

### Deploy the base Worker on every run

The preview job runs `wrangler deploy` for `scorecard-dev` before `wrangler preview`. The route has `"enabled": false`, so this deploy serves no traffic. Running it each time needs no manual first step and applies config changes.

### A job in `ci.yml` that needs `check`

A preview appears only for code that passes the checks. The job builds again instead of passing `dist/` between jobs, because the build takes seconds.

### Link through a GitHub environment

The job sets the environment address, so GitHub shows a link on the pull request. No comment is posted, and the workflow needs no write permission.

### Cleanup in its own workflow

A `closed` event in `ci.yml` would run the checks again. Both jobs share one concurrency group, so a close stops a preview deploy that is running.

## Risks / Trade-offs

- A pull request that closes while `check` runs can leave a preview behind → Cloudflare keeps 100 previews and deletes the oldest.
- The preview token can also deploy to production → use a separate token that can be revoked alone, and give no secrets to forks.
- The first certificate can take a few minutes → noted in the README.
