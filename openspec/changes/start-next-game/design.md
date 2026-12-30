# Design

## Decisions

### 1. The address names the earlier game

New game goes to `/<game>?from=<id>`, and the setup reads the players from that record. The names survive a reload and the browser's Back button, and no names appear in the address. If the record is gone or cannot be read, the setup starts empty. Passing the names in memory was rejected, because a reload would lose them.

### 2. Default names stay placeholders

A player saved as "Player 2" in the second place was never named. That field stays empty, with "Player 2" as its placeholder, so the user can type a name without deleting text first.

### 3. Mark in progress stays hidden after a result

A result comes from the scores (ADR 0015), so the mark could not put such a game back in progress. Undo does that. New game shows in both cases.
