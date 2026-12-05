# 0008. Versioned records; import migrates

- Status: Accepted
- Date: 2026-12-05

## Context

Game layouts and state shapes will change. Records saved on a device and records in exported JSON files must still load after those changes.

## Decision

Every record has:

- `app: "scorecard"`, to recognize our files,
- `schemaVersion`, for the shape of the record itself,
- `gameVersion`, for the shape of that game's `state`.

On load and on import, older versions are migrated step by step to the current version. A record with a newer version than the app knows, an unknown game, or an invalid shape is rejected with a clear message, and nothing is changed.

## Alternatives considered

- No versions: works until the first change to a state shape, then old files fail or load wrong.

## Consequences

- Every change to a record or state shape must raise the version and add a migration with a test.
- Files exported today stay usable later.
