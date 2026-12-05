# Design

## Context

The app has a router with a home page and a not-found page, an outline of the game module contract in `src/games/types.ts`, and an empty registry. The registry cannot hold a typed module (see TODO.md, "The game registry does not accept typed game modules"). The accepted ADRs already fix the main shape: game modules plus a shared core (0004), every game is an autosaved record (0005), `localStorage` with an index plus one key per record (0006), inputs only (0007), versioned records (0008), undo in the core (0010), and setup in the core (0011).

See proposal.md for why, and the specs for the required behavior.

## Goals / Non-Goals

**Goals:**

- Core code that never names a game, so that `add-qwixx` and `add-rummy` add only a folder and a registry line.
- Storage code that can be tested without a browser, and that a crash at any point can only leave a state that index repair fixes.
- Farkle rules as pure functions, tested first.

**Non-Goals:**

- Validating the shape of a stored `state` beyond the record envelope. Import validation in `add-export-import` will need this, and will add it to the contract then.
- Performance work for very large histories (see Risks).
- Styling beyond a usable, phone-first layout.

## Decisions

### 1. Registry entries hide the module's type parameters

A module is written as `GameModule<State, Action>`. The registry holds `GameEntry` values made by `defineGame(module)`. `GameEntry` exposes the same members with `unknown` state and actions, and a `Board` that accepts `BoardProps<unknown, unknown>`. `defineGame` is the one place that widens the types, so modules and core code need no casts.

A type-level test (`expectTypeOf` in Vitest, run by `npm run typecheck` too) checks that a typed module can be registered.

- Alternative: `GameModule<any, any>[]`. Rejected: `any` turns off checking in the core, and AGENTS.md says to avoid it.
- Alternative: the core loads boards through a callback that keeps the types together. It works, but every core call site has to use the callback style. `defineGame` keeps the core code plain.

### 2. Contract additions

- `result?(state): GameResult | null`, where `GameResult` is `{ winners: number[] }` (player indexes). See ADR 0015.
- `migrations?: Record<number, (state: unknown) => unknown>`, keyed by the version a migration starts from. The core applies them in order from the record's `gameVersion` up to `version`.
- `isState?(state, players): state is State`, optional, with the record's player names so a module can check counts against them: checks the shape of a stored state before the core opens it. Added after review, because `score` and `result` alone do not touch every part of a state that `reduce` and `Board` read.
- `BoardProps` also gets `players`: the names from the record, in play order. Names are not part of the state (Decision 9), but a board must show them, for example whose turn it is.

### 3. Record store over an injected `Storage`

`src/core/records/` exports a store made from a `Storage` object (`localStorage` in the app, an in-memory `Storage` in tests). Operations: `list()`, `load(id)`, `create(game, players)`, `save(record)`, `remove(id)`, `repair()`.

Write order makes every crash repairable:

- Save: write `scorecard:game:<id>` first, then the index. A crash in between leaves a record without an index entry, or a stale summary. Repair adds or refreshes the entry.
- Remove: remove the record first, then the index entry. A crash leaves an index entry without a record. Repair drops it.

`repair()` runs once at app start. It scans keys with the `scorecard:game:` prefix. Ids are version 4 UUIDs: `crypto.randomUUID()` where the browser has it, otherwise built from `crypto.getRandomValues()`, because `randomUUID` needs HTTPS or localhost and local testing from a phone uses plain HTTP.

Records that cannot be opened (invalid, too new, unknown game) are returned by `load` as a typed "unreadable" result with a reason. They are never written back.

Added after review:

- An index write that fails after the record was written is not a save failure. The game is stored, and repair fixes the index at the next start. `SaveError` means the record itself was not written.
- `save` compares the stored `updatedAt` with the one the open game loaded. If they differ, or the record is gone, another tab changed it, and `save` raises `ConflictError` (a `SaveError`) instead of overwriting.
- `load` runs the module's `score` and `result` on the state, inside try/catch. If either throws, the record is unreadable (`invalid`), and a migrated state is not saved. It first calls the module's optional `isState`. These are the only state checks the core makes.
- `load(id, { game })` reports `missing` only when the stored record names another game. Corrupt data is `invalid`.

### 4. Index summaries are a cache; lists recalculate

An index entry holds id, game, players, `createdAt`, `updatedAt`, and `finished` as calculated at the last save. The history lists use the index to filter and sort. To show scores and winners, they load each listed record and call the module's `score` and `result`. Scores therefore always come from current code (ADR 0007), and a scoring fix also fixes old games in the list.

- Alternative: cache scores in the index. Faster for a long list, but it goes stale when scoring code changes, which ADR 0007 exists to avoid.

The lists load records with `persist: false`: a record that needs a migration is migrated in memory for the list and saved only when it is opened, so rendering a list never writes. Each entry is built inside try/catch, so one broken record is listed as "cannot be opened" and never hides the others.

### 5. Game session: a hook around a pure undo stack

`src/core/undo/` holds a pure, immutable undo stack: `push(stack, state)`, `pop(stack)`, with a limit of 100 entries (the oldest entry is dropped). `useGameSession(entry, record)` keeps the current record and the stack in component state:

- `dispatch(action)`: push the current state, apply `reduce`, save the record.
- `undo()`: pop a state, make it current, save the record.
- `setFinished(flag)`: change `record.finished` and save. The stack is not touched.

The stack lives only in component state, so loading a game starts it empty. See ADR 0014.

Added after review: `GameView` wraps the board in an error boundary (`useErrorBoundary`). If a board throws while it renders, the page shows "Game cannot be shown" instead of going blank. The board stays mounted between actions, so its fields keep focus; only after a failure does the next commit (the session `version` changes, for example on Undo) reset the boundary and bring the board back. With nothing to undo, the message points to delete. The session also catches errors from `result` during render and shows the same message, with Undo still working. After a `ConflictError`, the session ignores actions, undo, and the mark, the board sits in a disabled `fieldset`, and the page offers Reload.

### 6. Finished is derived

`isFinished(record, entry) = record.finished || entry.result?.(record.state) != null`. The stored `finished` field is only the user's mark. The index stores the derived value as a cache for sorting and filtering. Undo needs no special case: restoring an earlier state changes what `result` returns. See ADR 0015.

### 7. Routing

`preact-iso` routes: `/` (home), `/:game` (game page), and the default not-found route. The game page reads the `id` query parameter. Without one, it shows setup and that game's history. With one, it shows the game. An unknown `:game` shows the not-found page.

### 8. Confirm with `window.confirm`

Delete uses `window.confirm`. It is accessible, works on every phone, and is easy to stub in tests. A styled dialog can replace it later in `src/ui/` without a spec change.

- Alternative: an HTML `<dialog>`. Looks better, but jsdom does not fully support `showModal`, and the core needs it in only one place for now.

### 9. Farkle state and derived final round

```ts
type Turn = { parts: number[]; farkled: boolean };
type FarkleState = { playerCount: number; turns: Turn[]; current: number[] };
type FarkleAction =
  | { type: 'add'; points: number }
  | { type: 'bank'; points?: number }
  | { type: 'farkle' };
```

- The player of turn `i` is `i % playerCount`. `playerCount` is in the state because `reduce` and `score` see only the state. Names stay in the record.
- `current` is the hot-dice buffer. The typed points field is component state, not game state, so typed digits that were not yet added are lost on reload. That is acceptable: nothing was entered yet.
- Nothing about the final round is stored. A pure helper walks `turns` and keeps running totals. The first turn after which a player's total is 10,000 or more starts the final round at turn index `t`. The game has a result once `turns.length >= t + playerCount`.
- `reduce` validates points (whole, more than 0, a multiple of 50, no upper limit) and returns the same state for an invalid action or any action after a result. The board also prevents these.
- The winning score is the constant `WINNING_SCORE = 10_000` in the module, ready to become a game option later.

## Risks / Trade-offs

- [History lists load every listed record] → About 5 KB parsed per record. A few hundred games load fast. If lists become slow, paginate or add a cache that is invalidated by the module version.
- [The undo stack keeps whole states] → States are small (a few KB). The 100-step limit caps memory.
- [`localStorage` writes can fail (quota, private mode)] → The store raises an error that the game page shows as "could not save". The state in memory is kept, so the user can keep playing and export later (`add-export-import`).
- [Turn ownership by index] → Changing player order during a game would move past turns to other players. Recorded in TODO.md with the deferred "move players" item.
- [`window.confirm` is plain] → Accepted for now (Decision 8).

## Migration Plan

There is no stored data yet. All records start at `schemaVersion` 1 and Farkle `gameVersion` 1. Rollback is a redeploy of the previous build. Records made by this change would then be ignored by the empty shell, not deleted.
