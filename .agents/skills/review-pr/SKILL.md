---
name: review-pr
description: >
  Review a pull request or local branch diff by running the engineer, architect, uat, and designer
  personas as parallel subagents against the diff and the OpenSpec change it implements, then merging
  their findings into one report. Use this whenever the user asks to review a PR, review their
  changes, get a second opinion on code, review a diff, or wants a code review (TypeScript, Preact),
  an architecture review (core and game boundary, stored data, ADRs), a testing and acceptance review
  (spec scenarios, Vitest), and a design review (themes, layout, mobile) at the same time. Also use for phrases like "review PR #N", "review my branch", "check this over before I
  open a PR", or "run the reviewers on this."
---

# review-pr

Review changes in Scorecard with four subagents **in parallel**, then merge their output into one report. Each persona stays on what it is good at:

| Persona     | Focus                                                                                                 |
| ----------- | ----------------------------------------------------------------------------------------------------- |
| `engineer`  | Correctness, pure game functions, Preact and TypeScript.                                              |
| `architect` | The core and game boundary, stored data and migrations, dependencies, ADRs, OpenSpec and docs upkeep. |
| `uat`       | Each spec scenario mapped to a test or a manual check, tests first, test quality, data-safety cases.  |
| `designer`  | The site design spec: themes, art, color roles, mobile layout, sticky parts, labels and decoration.   |

## Step 1: Find what to review

**The user gave a PR number** ("review PR #3", "review #3"): use PR mode with that number. Go to step 2.

**The user gave no PR number** ("review my changes", "review this branch"): check whether the current branch has a PR:

```bash
gh pr view --json number,url,state 2>/dev/null
```

- `state` is `OPEN`: tell the user you found PR #N. Ask whether to review the PR and post the report as a PR comment, or to review the local diff only. Do not choose for them, because a comment is public.
- `state` is `MERGED` or `CLOSED`, or there is no output: use local diff mode. Do not ask.

## Step 2: Get the diff

**PR mode:**

```bash
gh pr diff <N>
```

**Local diff mode:**

```bash
git diff main...HEAD
```

If the user clearly wants uncommitted changes included, also use `git diff` and `git status --short` (for new files).

If the diff is empty, say so and stop.

## Step 3: Read the requirements

A diff shows whether the code is well written. It does not show whether it does what was planned. In this project the plan is an OpenSpec change, not an issue.

1. Find the OpenSpec change:
   - **PR mode:** read the PR body (`gh pr view <N> --json body -q .body`). The `create-pr` skill names the change under "Why".
   - **Both modes:** look for paths under `openspec/changes/<name>/` in the diff, and run `openspec list`. The branch name often matches the change name (`feat/add-site-design` and `add-site-design`).
   - A merged change can already be archived. Look in `openspec/changes/archive/` too.
2. Read the change's `proposal.md`, the delta specs in `specs/`, and `tasks.md`. Read `design.md` only if the specs are not clear enough.
3. If the PR body has `Closes #N` with a number, also read that issue: `gh issue view <N> --json title,body`. Ignore `Closes #` with no number.
4. If you find no OpenSpec change and no issue, ask the user which change the work belongs to. If there is none (common for `chore` and `docs` work), go on with the diff only. Say so in the final report.

## Step 4: Run the reviewers in parallel

**Launch all four subagents in the same message**, not one after the other. The reviews must be independent.

Use the `Agent` tool four times, in one batch:

- `subagent_type: "engineer"`
- `subagent_type: "architect"`
- `subagent_type: "uat"`
- `subagent_type: "designer"`

Skip `designer` only when the diff changes no component, no CSS, no game theme or art, and no spec about the look (for example a change to `scripts/` or docs only). Say in the report that you skipped it.

Give each one:

- the PR number and the command to get the diff, or the local diff command,
- the OpenSpec change name and the paths of its proposal, specs, and tasks,
- the instruction to review by its own persona rules, and to list each spec scenario or task that the diff does not appear to cover.

Do not override the persona's output format.

## Step 5: Merge into one report

Wait for all subagents. Then write one report. Do not paste their outputs one after the other.

```
## Critical
- [file:line] Issue: why it matters, suggested fix

## Warnings
- [file:line] Issue: why it matters, suggested fix

## Suggestions
- [file:line] Issue: alternative approach

## Scenario coverage
- Gaps only, from uat's table: scenarios with no test and no manual check

## Check on a phone
- Merged from uat's and designer's manual checks: what to look at, at which width and color scheme

## ADR, spec, and docs notes
- Findings that are not tied to a file and line, such as a missing ADR or a stale TODO.md item
```

While you merge:

- **Remove duplicates.** If two or more personas flag the same file and line for the same reason, list it once and name them, for example "(engineer, designer)". Agreement is a signal that the issue is real.
- **Keep the sharper description** when two personas describe the same issue in different words.
- **Move architect, uat, and designer findings into Critical or Warnings** when they have that severity. For example, core code that imports a game, a stored shape change without a migration, or a hard-coded color on a board is Critical.
- **Treat a `fix` with no test that fails without the fix as Critical** (ADR 0013).
- **Treat a missed spec scenario as Critical** when the PR claims to implement the change. A scenario that is minor or planned for a later change goes under Suggestions.
- **Keep "Check on a phone"** when the diff changes the look. jsdom does not paint, so no reviewer can check colors or sizes.
- Omit empty sections. If no persona found anything, say so in one line.
- If no OpenSpec change or issue was found, say at the top that requirements were not checked.

## Step 6: Deliver the report

**PR mode:** show the report in the conversation. Then post it as a PR comment:

```bash
gh pr comment <N> --body-file <path-to-report>
```

If the user said "review PR #N", that is approval to post. If the request was vaguer ("look over my PR"), ask before you post.

**Local diff mode:** show the report in the conversation only. Do not post anything to GitHub.

## Exit criteria

- All subagents finished (or `designer` was skipped with a reason), and the report includes their findings.
- The report has no duplicates.
- The report says which OpenSpec change it checked, or that it checked none.
- PR mode: the comment is posted, or the user chose to skip it.
- Local mode: the report is in the conversation, and nothing is posted.
