# 0013. Write tests first

- Status: Accepted
- Date: 2026-12-05

## Context

Scoring rules are easy to get wrong and hard to notice when wrong. Storage and import code can lose user data if it breaks.

## Decision

Tests are written before the code (TDD), for features and for bug fixes. A bug fix starts with a test that reproduces the bug. Test files sit next to the code they test (`score.ts` next to `score.test.ts`). The highest priority for tests is each game's `score` and `reduce` functions, then storage, migration, and import.

## Alternatives considered

- Tests after the code: faster at first, but tests written afterwards tend to confirm the code instead of the rules.

## Consequences

- Every change lands with its tests.
- `npm run check` (lint, typecheck, tests, build) must pass before every commit and runs in CI.
