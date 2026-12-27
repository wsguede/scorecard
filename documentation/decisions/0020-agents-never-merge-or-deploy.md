# 0020. Agents never merge to main or deploy

- Status: Accepted
- Date: 2026-12-06

## Context

Every push to `main` deploys to production and creates a release ([ADR 0016](0016-continuous-deploy-with-calver-releases.md)). There is one site address, and users' saved games depend on it ([ADR 0017](0017-one-site-address.md)). Coding agents can run shell commands. One wrong command (`gh pr merge`, `git push origin main`, `npm run deploy`, or `wrangler deploy`) puts unreviewed work in front of users.

Leaving these commands out of the permission allowlist only makes the agent ask first. One "always allow" answer removes that check.

## Decision

Agents do not merge pull requests into `main`, push to `main`, or deploy. A person does these steps.

`.claude/settings.json` enforces this with a `deny` list: `gh pr merge`, `npm run deploy`, `wrangler` and `npx wrangler`, and `git push` to `main`. A deny rule wins over an allow rule and over an "always allow" answer. The allowlist holds only commands that read or check (tests, lint, typecheck, build, `git diff`, `gh pr view`, and similar).

The `create-pr` skill opens a pull request and stops there. The `review-pr` skill posts a comment and changes nothing else.

## Alternatives considered

- Allow merges after a passing review: the review is done by agents too, so no person would see the change before users do.
- No project settings, so each contributor sets their own: the protection would depend on each machine's setup.
- Branch protection on GitHub only: it stops a direct push to `main`, but not a merge by an agent that uses the contributor's own GitHub login, and not `wrangler deploy`.

## Consequences

- A person merges every pull request. On `main`, that merge starts the deploy (ADR 0016). A person runs any manual `npm run deploy`.
- An agent cannot merge into a branch other than `main` either (for example a stacked PR), because `gh pr merge` is denied for all branches. A person does those merges.
- Deny rules match command text. A command written another way (for example through a script) is not matched. The rule in this ADR still applies to agents.
- No text rule can catch a plain `git push` while on `main`. GitHub must stop that one, with a rule on `main` that requires a pull request.
- New commands that deploy or merge must be added to the deny list.
