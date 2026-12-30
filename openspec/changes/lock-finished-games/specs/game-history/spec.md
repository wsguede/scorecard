# Spec Delta

## MODIFIED Requirements

### Requirement: Open from history

Choosing a history entry SHALL open that game at `/<game>?id=<id>`, finished or not. The user SHALL be able to keep playing a game in progress. A game marked finished SHALL open with its scores locked until the user marks it in progress (see `game-session`).

#### Scenario: Reopen a finished game

- **WHEN** the user chooses a finished Farkle game from the history
- **THEN** the game opens with its board and saved state
