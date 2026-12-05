# 0006. localStorage with an index key plus one key per record

- Status: Accepted
- Date: 2026-12-05

## Context

Records must be stored on the device. History lists need a quick summary of every game. A record is about 1 to 5 KB.

## Decision

Records are stored in `localStorage`:

- `scorecard:index` holds a small list of summaries (id, game, title, created and updated times, finished flag).
- `scorecard:game:<id>` holds one full record.

The app asks for persistent storage with `navigator.storage.persist()`.

## Alternatives considered

- IndexedDB: larger limits and async access, but a more complex API that this data size does not need.
- One `localStorage` key holding every record: simple, but every autosave rewrites all games, and one corrupt write can lose everything.

## Consequences

- About 5 MB is enough for more than a thousand games.
- The index and the records must be kept in step. A record without an index entry (or the reverse) must be detected and repaired.
- Browsers can still delete the data (private mode, storage pressure). JSON export is the backup.
