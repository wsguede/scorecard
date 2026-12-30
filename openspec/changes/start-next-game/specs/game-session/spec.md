# Spec Delta

## ADDED Requirements

### Requirement: New game from a finished game

While a game is finished, by its result or because the user marked it finished, the game page SHALL offer New game, highlighted as the main action. It SHALL open the game's setup with the same players filled in, and SHALL NOT change the finished game. While a game is in progress, the page SHALL NOT offer it.

#### Scenario: New game with the same players

- **GIVEN** a finished game with Ann, Bob, and Cy
- **WHEN** the user chooses New game
- **THEN** the setup shows the names Ann, Bob, and Cy, in that order, and the finished game is unchanged

#### Scenario: New game only when finished

- **GIVEN** a game in progress
- **THEN** the page does not offer New game
