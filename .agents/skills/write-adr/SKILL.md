---
name: write-adr
description: >
  Create an Architecture Decision Record that explains the why behind a technical choice, following
  Scorecard's ADR template and numbering in documentation/decisions/. Use this whenever a new
  dependency is added, a stored data format or storage layout changes, a choice affects more than one
  game module, or a choice is made between two significant implementation approaches, including
  proactively, when you are about to make a decision like this yourself. Also use when the user asks
  things like "should we write an ADR for this", "document this decision", or "why did we pick X over Y".
---

# write-adr

Create an Architecture Decision Record (ADR) that follows the template in `documentation/decisions/README.md`.

## When to invoke

Write an ADR when a choice:

- is hard or costly to reverse (a library, a data format, a storage layout), or
- affects more than one game module, or
- will make a future reader ask "why did they do it this way?"

Small, local choices do not need one. If you are not sure, ask the user.

## Steps

1. Read `documentation/decisions/README.md`. It has the rules, the template, and the index.
2. Find the highest number in `documentation/decisions/`. Use the next number.
3. Create `documentation/decisions/NNNN-short-slug.md`. Example: `0019-export-png-with-canvas.md`.
4. Copy the template from the README into the new file.
5. Fill in each section: Context, Decision, Alternatives considered, Consequences.
6. Set the status to `Proposed` while the change is in review. Set it to `Accepted` when the user agrees.
7. Add a row for the new ADR to the index table in the README.
8. If the new ADR replaces an older one, set the old ADR's status to `Superseded by NNNN`. Do not change anything else in the old ADR.
9. If the work is part of an OpenSpec change, link the ADR from that change's `design.md`.
10. Format only the ADR files: `npx prettier --write documentation/decisions/`. Do not run `npm run format`, because it can pull unrelated changes into the ADR commit.

## Guidelines

- Keep it short: one page at most.
- Explain why. The code shows what.
- Put each rejected option in "Alternatives considered", with the reason it lost.
- Be honest about costs in "Consequences".
- Write in plain language: short sentences, common words, active voice, and terms defined on first use.
- Never reuse or change an ADR number. Never rewrite an accepted ADR.
- Commit the ADR on its own: `docs(adr): add NNNN short title`.

## Exit criteria

- The ADR file exists in `documentation/decisions/` with the next free number.
- The index in `documentation/decisions/README.md` lists it.
- Any ADR it supersedes has the status `Superseded by NNNN`.
- `npm run check` passes.
