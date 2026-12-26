# Tasks

## 1. Preview deploy (test first)

- [x] 1.1 Write failing tests in `scripts/preview-deploy.test.ts`: previews use their own Worker and domain, serve the build as production does, never run Wrangler with the production config, and skip forks; verify they fail because the config and the workflow do not exist
- [x] 1.2 Add `wrangler.preview.jsonc`, the `preview` job in `ci.yml`, and `preview-cleanup.yml`; verify the tests from 1.1 pass and `yq` parses both workflows

## 2. Documentation

- [x] 2.1 Write ADR 0021 and add it to the ADR index; verify the index lists it
- [x] 2.2 Update README.md (previews and their setup) and AGENTS.md (file structure and the preview rule); verify `npx prettier --check .` passes

## 3. Integration check

- [x] 3.1 Run `npm run check` and `openspec validate add-pr-previews --strict`; verify both pass
- [ ] 3.2 Add the `preview` environment secrets, then run CI on PR #3; verify the preview and a deep link load on a phone, the response has `X-Robots-Tag: noindex`, and the production site is unchanged

## Workflow follow-up

- After PR #3 is merged, verify that its preview is deleted.
- Set ADR 0021 to Accepted when the change is approved, then archive the change.
