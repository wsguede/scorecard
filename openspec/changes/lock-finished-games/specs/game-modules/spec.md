# Spec Delta

## ADDED Requirements

### Requirement: Board knows when the game is finished

The core SHALL tell a game's board whether the game is finished, by its result or because the user marked it finished, so that the board can stop showing whose turn it is.

#### Scenario: Board follows the mark

- **GIVEN** an open Farkle game with no result
- **WHEN** the user marks it finished, and then in progress again
- **THEN** the board first shows no turn, and then shows the same turn again
