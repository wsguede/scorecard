---
name: create-pr
description: >
  Open a pull request for Scorecard with the title and body format in
  .github/PULL_REQUEST_TEMPLATE.md, naming the OpenSpec change it implements and linking any issue
  with "Closes #N". Use this whenever the user asks to open a PR, create a pull request, submit their
  changes for review, or says things like "PR this", "open a pull request for this branch", or
  "I'm done, let's ship it". Requires `npm run check` to pass first.
---

# create-pr

Open a pull request with the standard format.

Merging to `main` deploys to production and creates a release (ADR 0016). A PR is the last check before users see the change, so the body must say what is still to do before the merge.

## Prerequisites

- The current branch is not `main`.
- The branch name is `type/short-description`, for example `feat/add-qwixx`.
- All changes are committed.
- `npm run check` passes.

## PR format

**Title:** Conventional Commits, the same as a commit subject: `type(scope): description`. Lower case, imperative, no period, under 50 characters. Types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`.

```
feat(qwixx): add qwixx score sheet
fix(records): repair index after a failed write
```

**Body:** use the sections in `.github/PULL_REQUEST_TEMPLATE.md`. GitHub fills the body from it, so reviewers expect it.

- **Why:** the problem and why it matters now. Name the OpenSpec change (`openspec/changes/<name>/`). If there is an issue, link it.
- **What changes:** short bullets grouped by area (core, a game, docs, tooling). Name ADRs that the change adds.
- **How it was checked:** tick only the items that are true. Add counts and facts, for example "`npm run check` passes: 294 tests". If an item does not apply, delete it or write "not needed" and the reason. Do not tick it.
- **Before merging:** what must happen before the merge or right after the deploy. Examples: an unticked task in `tasks.md`, a phone check on the live site, archiving the OpenSpec change, a secret or DNS record to set.
- If the PR closes an issue, add `Closes #N` at the end.

Write the body in plain language: short sentences, common words, and active voice. Say why, not only what.

## Steps

1. Run `git branch --show-current`. If the result is `main`, stop and tell the user.
2. Run `git status --short`. If there are uncommitted changes, stop and ask the user.
3. Run `gh pr list --state open --head <current branch> --json number,url`. If this branch already has an open PR, stop. Show the PR to the user.
4. Find the base branch:
   1. Run `git fetch origin`.
   2. Run `gh pr list --state open --json number,headRefName`. List the head branches of the open PRs. Leave out the current branch.
   3. For each of those branches, check whether it is an ancestor of `HEAD`: `git merge-base --is-ancestor origin/<branch> HEAD`.
   4. If none is an ancestor, use `main`.
   5. If one is an ancestor, the branch is stacked on it. Use that branch as the base.
   6. If more than one is an ancestor, run `git rev-list --count origin/<branch>..HEAD` for each one. Use the branch with the lowest count. It is the closest parent.
   7. If two branches have the same lowest count, ask the user which base to use.
5. Run `npm run check`. If it fails, stop and show the failure.
6. Find the OpenSpec change. Use the branch name, `openspec list`, and the commits in `git log <base>..HEAD`.
7. If there is an OpenSpec change, run `openspec validate <change-name> --strict`.
8. Map each scenario in the change's delta specs (`openspec/changes/<name>/specs/`) to a test or to a manual check:
   1. Search the tests: `rg -F '(<scenario name>)' src scripts`. A test name ends with the scenario name in brackets.
   2. If no test has the name, search the manual checks: `rg -F '(<scenario name>)' openspec/changes/<name>/tasks.md`.
9. If a scenario has neither, stop. Show the scenario to the user. Do not tick "Tests written first".
10. If the change is a `fix`, find the test that reproduces the bug. If there is none, stop and tell the user (ADR 0013).
11. For that test, run `git log --oneline <base>..HEAD -- <test file>`. The test must be in the same commit as the fix, or in an earlier one. If it came later, tell the user.
12. Read `tasks.md` of the change. List each unticked task under "Before merging".
13. Write the title and the body.
14. Show the base branch, the title, and the body to the user. If the base is not `main`, say that the PR is stacked on that branch.
15. Ask for approval before you create the PR.
16. Push the branch: `git push -u origin HEAD`.
17. Create the PR: `gh pr create --base <base> --title "<title>" --body-file <file>`.
18. Show the PR URL to the user.

## Exit criteria

- The PR targets the right base: `main`, or the parent branch of a stacked PR.
- The PR is open with a Conventional Commits title and a body that follows the template.
- The body names the OpenSpec change, or says that there is none.
- Each ticked item is true.
- CI is running or has passed.
