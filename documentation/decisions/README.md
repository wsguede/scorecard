# Decision records

This folder holds the project's architecture decision records (ADRs). An ADR records one decision, why we made it, and what it costs. The PRD says what to build. The ADRs say why it is built this way.

## When to write an ADR

Write one when a choice:

- is hard or costly to reverse (a library, a data format, a storage layout), or
- affects more than one game module, or
- will make a future reader ask "why did they do it this way?"

Small, local choices do not need one.

## Rules

- One decision per file, named `NNNN-short-slug.md` with the next free number.
- Numbers are never reused or changed.
- An accepted ADR is not rewritten. To change a decision, write a new ADR. Then set the old one's status to `Superseded by NNNN`. That status line is the only edit allowed.
- Add every new ADR to the index below in the same change.

## Template

```markdown
# NNNN. Title in sentence case

- Status: Proposed | Accepted | Superseded by NNNN
- Date: YYYY-MM-DD

## Context

What problem or force makes a decision necessary.

## Decision

What we decided, in one or two short paragraphs.

## Alternatives considered

- Option: why we did not choose it.

## Consequences

What becomes easier, what becomes harder, and what we must now do.
```

## Index

| No.                                                        | Decision                                                         | Status             |
| ---------------------------------------------------------- | ---------------------------------------------------------------- | ------------------ |
| [0001](0001-record-decisions-as-adrs.md)                   | Record decisions as ADRs                                         | Accepted           |
| [0002](0002-static-site-on-cloudflare-workers.md)          | Static site on Cloudflare Workers static assets                  | Accepted           |
| [0003](0003-vite-preact-typescript-vitest.md)              | Vite, Preact, and TypeScript, tested with Vitest                 | Accepted           |
| [0004](0004-game-modules-and-shared-core.md)               | Games are modules; a shared core does the rest                   | Accepted           |
| [0005](0005-every-game-is-a-history-record.md)             | Every game is a history record, autosaved                        | Accepted           |
| [0006](0006-localstorage-index-plus-record-keys.md)        | localStorage with an index key plus one key per record           | Accepted           |
| [0007](0007-store-inputs-calculate-scores.md)              | Store inputs only; calculate scores                              | Accepted           |
| [0008](0008-versioned-records.md)                          | Versioned records; import migrates                               | Accepted           |
| [0009](0009-png-export-by-dom-snapshot.md)                 | PNG export by DOM snapshot first                                 | Accepted           |
| [0010](0010-undo-in-the-core.md)                           | Undo in the core, built on actions                               | Accepted           |
| [0011](0011-new-game-setup-in-the-core.md)                 | New-game setup in the core                                       | Accepted           |
| [0012](0012-qwixx-one-player-sheet.md)                     | Qwixx is a one-player sheet                                      | Accepted           |
| [0013](0013-tests-first.md)                                | Write tests first                                                | Accepted           |
| [0014](0014-undo-history-in-memory-only.md)                | Undo history is kept in memory only                              | Superseded by 0026 |
| [0015](0015-game-result-derived-from-state.md)             | Game result is derived from state                                | Accepted           |
| [0016](0016-continuous-deploy-with-calver-releases.md)     | Continuous deploy from main with CalVer releases                 | Accepted           |
| [0017](0017-one-site-address.md)                           | One site address: scorecard.wsguede.com                          | Accepted           |
| [0018](0018-plain-css-and-game-themes-as-variables.md)     | Plain CSS with custom properties; game themes as variables       | Accepted           |
| [0019](0019-agent-files-in-agents-folder.md)               | Agent personas and skills live in .agents/, linked from .claude/ | Accepted           |
| [0020](0020-agents-never-merge-or-deploy.md)               | Agents never merge to main or deploy                             | Accepted           |
| [0021](0021-pull-request-previews-on-their-own-worker.md)  | Pull request previews on their own Worker                        | Superseded by 0023 |
| [0022](0022-one-cloudflare-token-as-repository-secrets.md) | One Cloudflare token, kept as repository secrets                 | Accepted           |
| [0023](0023-previews-on-the-production-worker.md)          | Pull request previews on the production Worker                   | Accepted           |
| [0024](0024-game-rules-in-a-dialog.md)                     | Modules give their rules; the core shows them in a dialog        | Accepted           |
| [0025](0025-finished-mark-locks-the-scores.md)             | The finished mark locks the scores                               | Accepted           |
| [0026](0026-undo-survives-a-reload.md)                     | Undo survives a reload                                           | Accepted           |
