# Spec Delta

## ADDED Requirements

### Requirement: Dice table look

The open Farkle game SHALL look like a dice table: a green felt surface, a row of dice as decoration, and a gold accent. The dice SHALL be hidden from screen readers. The board SHALL carry its own felt background, so a picture of the board alone still shows the table.

#### Scenario: Felt theme

- **WHEN** the user opens a Farkle game
- **THEN** the page has a green felt surface with light text and gold accents

#### Scenario: Dice are decoration only

- **WHEN** a screen reader reads the Farkle board
- **THEN** it does not announce the dice

### Requirement: Current player stands out

The board SHALL mark the current player's score row with the accent color and with a visible marker that does not depend on color, and SHALL expose it as the current item to assistive technology. When the game is over, no row SHALL be marked.

#### Scenario: Current player marked

- **GIVEN** it is Bob's turn
- **THEN** Bob's score row has the accent outline and a marker, and is exposed as the current item

#### Scenario: No mark after the game ends

- **WHEN** the module reports a result
- **THEN** no score row is marked as current
