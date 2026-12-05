# game-setup Specification

## Purpose

Defines the single new-game setup screen that every game uses: picking a game, naming its players within the game's limits, and starting a saved game.

## Requirements

### Requirement: Pick a game

The home page SHALL list every game in the registry. Choosing a game SHALL open that game's page at `/<game>`, which shows the new-game setup and that game's history.

#### Scenario: Start from the home page

- **WHEN** the user chooses "Farkle" on the home page
- **THEN** the app shows `/farkle` with the Farkle new-game setup

#### Scenario: Unknown game address

- **WHEN** the user opens `/no-such-game`
- **THEN** the app shows the not-found page

### Requirement: Player names within limits

The setup SHALL show as many name fields as the game's minimum, let the user add fields up to the game's maximum, and remove fields down to the minimum. Names SHALL be trimmed of spaces at both ends. The game SHALL NOT start while any name is empty.

#### Scenario: Minimum fields shown

- **WHEN** the Farkle setup opens and Farkle allows 2 to 10 players
- **THEN** two empty name fields are shown

#### Scenario: Cannot go below the minimum

- **GIVEN** the Farkle setup shows two name fields
- **THEN** the user cannot remove a field

#### Scenario: Cannot go above the maximum

- **GIVEN** a game whose maximum is 1
- **THEN** the setup shows one name field and no way to add another

#### Scenario: Empty name blocks start

- **GIVEN** one name field is empty or holds only spaces
- **WHEN** the user tries to start the game
- **THEN** the game does not start and the empty field is marked

### Requirement: Duplicate names are refused

Two players in the same game SHALL NOT have the same name, ignoring case and surrounding spaces.

#### Scenario: Same name twice

- **WHEN** the user enters "Ann" and "ann " and tries to start
- **THEN** the game does not start and the duplicate is marked

### Requirement: Starting a game saves it

Starting a game SHALL create and save a new record at once, then open it at `/<game>?id=<id>`.

#### Scenario: Game saved on start

- **WHEN** the user starts a Farkle game for "Ann" and "Bob"
- **THEN** a new Farkle record with players `["Ann", "Bob"]` is stored and listed in the history
- **AND** the address is `/farkle?id=<new id>`
