# 0005. Every game is a history record, autosaved

- Status: Accepted
- Date: 2026-12-05

## Context

Games must survive a refresh or restart. Users also want a history of past games, both per game type and across all games, and want to reopen a past game.

## Decision

Every game becomes a history record as soon as it is created. Every change is saved to that record immediately. There is no "Save" button and no separate "save to history" step. Opening a history entry loads that record, and the user can keep playing it. Users can delete records and mark a game as finished.

## Alternatives considered

- One working board per game type, with an explicit "save snapshot to history" button: the history stays tidier, but a forgotten save loses the game, and editing a loaded snapshot raises hard questions (does it change the snapshot or make a copy?).

## Consequences

- Autosave, refresh, restart, and history all use one mechanism.
- Test or abandoned games appear in the history, so delete is required.
- A "finished" flag lets the history show results instead of "in progress".
