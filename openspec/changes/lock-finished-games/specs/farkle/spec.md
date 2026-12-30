# Spec Delta

## ADDED Requirements

### Requirement: Finished game on the board

When a Farkle game is finished, by its result or because the user marked it finished, the board SHALL show no turn box, no final round message, and no mark on any player's column. When one player alone has the highest total, the board SHALL highlight that player's total, and screen readers SHALL get the same information as text. When players tie for the highest total, no total SHALL be highlighted. While the game is in progress, no total SHALL be highlighted.

#### Scenario: No turn after the game is finished

- **GIVEN** it is Bob's turn
- **WHEN** the user marks the game finished
- **THEN** the board shows no turn box and no column is marked

#### Scenario: Clear winner highlighted

- **GIVEN** Ann has 500 and Bob has 300
- **WHEN** the game is finished
- **THEN** only Ann's total is highlighted

#### Scenario: Tie has no highlight

- **GIVEN** Ann and Bob both have 500, the highest total
- **WHEN** the game is finished
- **THEN** no total is highlighted
