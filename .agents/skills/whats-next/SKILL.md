---
name: whats-next
description: >
  Show the next most important things to work on in Scorecard by reading the OpenSpec changes and
  their tasks, open pull requests, TODO.md, the PRD roadmap, and any open GitHub issues. Use this skill
  whenever the user asks what to do next, what's left, what's the status, what needs attention,
  what's blocking progress, or wants a prioritized task list. Also use when the user says things like
  "what should I work on", "what's on deck", "priorities", "backlog", or "show me the board".
---

# whats-next

Make a short, ordered list of next actions. In this project, planned work lives in OpenSpec changes, known but unplanned work lives in `TODO.md`, and the long-term plan is the roadmap in the PRD. GitHub issues are optional and have no state labels.

The actions below name OpenSpec skills (`openspec-propose`, `openspec-apply-change`, and so on). They are not in this repository. Each contributor installs them with `openspec init --tools claude`. If a skill is not available, name the matching CLI command instead, for example `openspec new change <name>`, `openspec instructions apply --change <name>`, or `openspec archive <name>`.

## Step 1: Gather the data

Run these commands together:

```bash
openspec list --json
gh pr list --state open --json number,title,headRefName,isDraft,reviewDecision,statusCheckRollup,updatedAt
gh issue list --state open --limit 50 --json number,title,labels,updatedAt
git branch --show-current
git status --short
```

Then read:

- `tasks.md` of each active change in `openspec/changes/` (skip `archive/`). Note the unticked tasks.
- `TODO.md`: open questions, deferred ideas, and known technical issues.
- The roadmap section of `documentation/prd.md`, and `ls openspec/changes/archive` to see which roadmap items are done.

## Step 2: Find the next action for each item

**OpenSpec change, all tasks ticked, PR merged:**
→ "Archive the change": run the `openspec-archive-change` skill.

**OpenSpec change, all tasks ticked, no PR:**
→ "Open a PR": run the `create-pr` skill.

**OpenSpec change, all tasks ticked except checks that need the live site (for example a phone check):**
→ "Ask a person to merge the PR (this deploys), check the live site, then tick the task and archive the change."

**OpenSpec change with unticked tasks:**
→ "Continue the implementation": run the `openspec-apply-change` skill. Name the next unticked task.

**OpenSpec change with no `tasks.md`, or with a proposal only:**
→ "Finish planning": run the `openspec-update-change` or `openspec-propose` skill.

**Open PR:**
→ Failing checks: "Fix CI". No review yet: "Review it": run the `review-pr` skill. Approved and checks pass: "Ask a person to merge PR #N (this deploys)."

**Open question in `TODO.md` that names a planned change:**
→ "Decide this before you start `<change>`." Put it before that change's work.

**Known technical issue in `TODO.md`:**
→ "Plan a fix": run the `openspec-propose` skill. A fix that changes no behavior can skip the spec.

**Roadmap item in the PRD with no change, active or archived:**
→ "Plan it": run the `openspec-explore` or `openspec-propose` skill.

**Open GitHub issue:**
→ A `bug` issue: "Reproduce it with a failing test, then fix it." Other issues: "Plan it as an OpenSpec change, or add it to `TODO.md`."

**Uncommitted changes on the current branch:**
→ Mention them first, so the user does not lose track of them.

## Step 3: Order the list

1. **Blocking work:** open PRs with failing checks or that are ready to merge, and changes waiting to be archived.
2. **Work in progress:** active OpenSpec changes with unticked tasks, newest first.
3. **Bugs:** known technical issues in `TODO.md` and `bug` issues. A risk of data loss comes first.
4. **Decisions:** open questions in `TODO.md` that block the next roadmap item.
5. **Next roadmap item:** the first PRD roadmap item with no change yet.
6. **Deferred ideas** from `TODO.md`: list them only if nothing above is left.

## Step 4: Show the result

Show at most 7 items. Keep each one to 2 or 3 lines. The example below uses made-up data; show the real data:

```
## Next up

### 1. add-yahtzee: PR #12 is open
   18 of 19 tasks done. Left: 6.2 check the live site on a phone.
   → **Action:** Ask a person to merge PR #12 (this deploys), check the live site, then archive the change.

### 2. Open question for add-team-games
   Does a team score count once per team or once per player?
   → **Action:** Decide this before you plan add-team-games.

### 3. Undo button stays active after the game ends (TODO.md)
   → **Action:** Add the expected behavior to the spec, then fix it with a failing test first.
```

## Edge cases

- **Nothing active and nothing in TODO.md:** suggest the next roadmap item from the PRD.
- **Several active changes:** say which one the current branch belongs to.
- **A change with no branch or PR and no recent commits:** say it may be stalled.
