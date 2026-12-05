# game-history Specification

## Purpose

Defines the lists of past and current games, so the user can find, reopen, and clean up any game ever started on the device.

## Requirements

### Requirement: History on the home page

The home page SHALL list every stored game of every type, most recently updated first.

#### Scenario: All games, newest first

- **GIVEN** a Farkle game updated yesterday and a Farkle game updated today
- **WHEN** the user opens the home page
- **THEN** both games are listed and the one updated today is first

#### Scenario: No games yet

- **WHEN** no games are stored
- **THEN** the home page says there are no games yet

### Requirement: History on a game page

A game's page `/<game>` SHALL list only the stored games of that type, most recently updated first.

#### Scenario: Only one type

- **GIVEN** stored games of two different types
- **WHEN** the user opens `/farkle`
- **THEN** only the Farkle games are listed

### Requirement: Entry summary

Each history entry SHALL show the game name, the date it was last updated, the player names, each player's score, whether the game is finished or in progress, and, for a finished game with a result, the winner or winners.

#### Scenario: In-progress entry

- **GIVEN** a Farkle game where Ann has 1,500 and Bob has 900, with no result
- **THEN** its entry shows "Farkle", the date, Ann 1,500, Bob 900, and "In progress"

#### Scenario: Finished entry with a winner

- **GIVEN** a Farkle game where the module reports Ann as the winner
- **THEN** its entry shows "Finished" and Ann as the winner

### Requirement: Entries that cannot be opened

An entry whose record cannot be opened (see `game-records`) SHALL still be listed, SHALL show that it cannot be opened, and SHALL still allow delete.

#### Scenario: Unknown game in the list

- **GIVEN** a stored record for a game that is not in the registry
- **WHEN** the user opens the home page
- **THEN** the entry is listed as one that cannot be opened, with a delete option

#### Scenario: Broken state in the list

- **GIVEN** a stored Farkle record whose `state` the Farkle module cannot read, next to a valid Farkle record
- **WHEN** the user opens the home page
- **THEN** the valid game is listed as usual, and the broken one is listed as one that cannot be opened, with a delete option

### Requirement: Open from history

Choosing a history entry SHALL open that game at `/<game>?id=<id>`, and the user SHALL be able to keep playing it, finished or not.

#### Scenario: Reopen a finished game

- **WHEN** the user chooses a finished Farkle game from the history
- **THEN** the game opens with its board and saved state

### Requirement: Delete from history

Each history entry SHALL offer delete. Delete SHALL ask for confirmation. After confirming, the record and its index entry SHALL be removed. Cancelling SHALL change nothing.

#### Scenario: Confirm delete

- **WHEN** the user deletes an entry and confirms
- **THEN** the entry is no longer listed
- **AND** neither its record key nor its index entry is stored

#### Scenario: Cancel delete

- **WHEN** the user deletes an entry and cancels
- **THEN** the entry is still listed and its record is unchanged
