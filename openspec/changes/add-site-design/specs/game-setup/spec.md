# Spec Delta

## REMOVED Requirements

### Requirement: Player names within limits

**Reason**: An empty name no longer blocks the start. Each field has a default name, so a game can start right away. Replaced by "Player fields within limits" and "Default player names".

**Migration**: None. Stored records are not affected.

## ADDED Requirements

### Requirement: Player fields within limits

The setup SHALL show as many name fields as the game's minimum, let the user add fields up to the game's maximum, and remove fields down to the minimum. Names SHALL be trimmed of spaces at both ends.

#### Scenario: Minimum fields shown

- **WHEN** the Farkle setup opens and Farkle allows 2 to 10 players
- **THEN** two empty name fields are shown

#### Scenario: Cannot go below the minimum

- **GIVEN** the Farkle setup shows two name fields
- **THEN** the user cannot remove a field

#### Scenario: Cannot go above the maximum

- **GIVEN** a game whose maximum is 1
- **THEN** the setup shows one name field and no way to add another

### Requirement: Default player names

Each field SHALL show its default name, "Player N" where N is the field's position, as a placeholder. A field that is empty or holds only spaces when the game starts SHALL use its default name, so a game can start without typing any name.

#### Scenario: Placeholders

- **WHEN** the Farkle setup opens
- **THEN** the two fields show the placeholders "Player 1" and "Player 2"

#### Scenario: Start without names

- **GIVEN** the Farkle setup with two empty name fields
- **WHEN** the user starts the game
- **THEN** the game starts with players `["Player 1", "Player 2"]`

#### Scenario: Some names typed

- **GIVEN** three name fields, where the first holds "Ann", the second is empty, and the third holds only spaces
- **WHEN** the user starts the game
- **THEN** the game starts with players `["Ann", "Player 2", "Player 3"]`

#### Scenario: Default after a removed field

- **GIVEN** three empty name fields
- **WHEN** the user removes the second field and starts the game
- **THEN** the game starts with players `["Player 1", "Player 2"]`

### Requirement: No visible field titles

A name field SHALL have no visible title, because its placeholder already says which player it is. Its accessible name SHALL still be "Player N".

#### Scenario: No visible titles

- **WHEN** the setup opens
- **THEN** no "Player 1" text is shown above or beside a field, and a screen reader names the first field "Player 1"

### Requirement: Setup header

The setup SHALL start with a header that says "New game", states how many players the game allows, and shows the game's art when it has some.

#### Scenario: Header states the player range

- **WHEN** the user opens the Farkle setup
- **THEN** the header shows "New game" and "For 2 to 10 players"

#### Scenario: Header for a fixed player count

- **GIVEN** a game for exactly 1 player
- **WHEN** the user opens its setup
- **THEN** the header shows "For 1 player"

### Requirement: Player rows

Each player SHALL be one row: the name field and, when a player can be removed, a remove control. A row SHALL show no player number, because the placeholder already says which player it is. Add player SHALL be a full-width row at the end of the list.

#### Scenario: No player numbers

- **WHEN** the setup opens
- **THEN** no row shows a separate player number

### Requirement: Start in reach

Start SHALL stay visible at the bottom of the screen while the player list is on screen, clear of the phone's home bar.

#### Scenario: Start stays in reach

- **GIVEN** a Farkle setup with 10 players on a phone
- **WHEN** the user scrolls through the player list
- **THEN** Start stays visible at the bottom of the screen

### Requirement: Return goes to the next field

Pressing Return in a name field other than the last SHALL move to the next field and SHALL NOT start the game. Return in the last field SHALL start the game, as Start does. Holding Return down SHALL count as one press. The Return that confirms a word in an input method (for example Japanese) SHALL do neither.

#### Scenario: Return in the first field

- **GIVEN** three name fields
- **WHEN** the user types "Ann" in the first field and presses Return
- **THEN** the second field has focus and the game has not started

#### Scenario: Return in the last field

- **GIVEN** the last name field has focus
- **WHEN** the user presses Return
- **THEN** the game starts as if the user tapped Start

#### Scenario: Return in an input method

- **GIVEN** the user types a name with a Japanese input method
- **WHEN** the user presses Return to confirm the word
- **THEN** the field keeps focus and the game has not started

## MODIFIED Requirements

### Requirement: Duplicate names are refused

Two players in the same game SHALL NOT have the same name, ignoring case and surrounding spaces. Default names count: a typed name that equals another field's default name is a duplicate.

#### Scenario: Same name twice

- **WHEN** the user enters "Ann" and "ann " and tries to start
- **THEN** the game does not start and the duplicate is marked

#### Scenario: Typed name equals a default

- **GIVEN** two name fields, where the first holds "player 2" and the second is empty
- **WHEN** the user tries to start
- **THEN** the game does not start and the duplicate is marked
