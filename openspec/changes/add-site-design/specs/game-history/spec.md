# Spec Delta

## ADDED Requirements

### Requirement: Saved games start collapsed

On the home page and on a game's page, the saved games list SHALL be inside a section that starts collapsed each time the page opens. The collapsed section SHALL show its title and how many games it holds. Tapping the title SHALL open and close it. With no games, the page SHALL say there are no games yet instead of showing the section.

#### Scenario: Collapsed on open

- **GIVEN** four stored games
- **WHEN** the user opens the home page
- **THEN** the saved games section is collapsed, shows the count 4, and no entry is visible

#### Scenario: Open and close

- **GIVEN** the saved games section is collapsed
- **WHEN** the user taps its title
- **THEN** the entries are visible
- **AND** when the user taps the title again, the entries are hidden

#### Scenario: Count on a game page

- **GIVEN** three Farkle games and one game of another type
- **WHEN** the user opens `/farkle`
- **THEN** the collapsed section shows the count 3

#### Scenario: Collapsed again after leaving

- **GIVEN** the user opened the saved games section on the home page
- **WHEN** the user opens a game page and returns to the home page
- **THEN** the section is collapsed

### Requirement: Continue card on the home page

The home page SHALL show one Continue card for the most recently updated game that can be opened, is not finished, and was updated no more than 72 hours ago. The card SHALL show the game name and each player's name and score. Choosing it SHALL open that game. With no such game, the home page SHALL show no card and no empty space for it.

#### Scenario: Recent unfinished game

- **GIVEN** a Farkle game in progress, updated 2 hours ago, where Ann has 1,500 and Bob has 900
- **WHEN** the user opens the home page
- **THEN** a Continue card shows "Farkle", Ann 1,500, and Bob 900
- **AND** choosing it opens that game

#### Scenario: Only the newest

- **GIVEN** two Farkle games in progress, one updated 1 hour ago and one updated 5 hours ago
- **WHEN** the user opens the home page
- **THEN** there is one Continue card, for the game updated 1 hour ago

#### Scenario: Older than 72 hours

- **GIVEN** the only game in progress was updated 73 hours ago
- **WHEN** the user opens the home page
- **THEN** there is no Continue card

#### Scenario: Exactly 72 hours

- **GIVEN** the only game in progress was updated exactly 72 hours ago
- **WHEN** the user opens the home page
- **THEN** the Continue card shows that game

#### Scenario: Finished games are skipped

- **GIVEN** a game marked finished and updated 1 hour ago, a game finished by its result and updated 2 hours ago, and a game in progress updated 3 hours ago
- **WHEN** the user opens the home page
- **THEN** the Continue card shows the game in progress

#### Scenario: Games that cannot be opened are skipped

- **GIVEN** a record that cannot be opened, updated 1 hour ago, and no other game
- **WHEN** the user opens the home page
- **THEN** there is no Continue card

#### Scenario: Continue card after a delete

- **GIVEN** the home page shows a Continue card for a game
- **WHEN** the user deletes that game from the saved games
- **THEN** the Continue card is gone

#### Scenario: Not on a game page

- **GIVEN** a Farkle game in progress, updated 1 hour ago
- **WHEN** the user opens `/farkle`
- **THEN** there is no Continue card

### Requirement: Focus after a delete

After the user deletes a game from the saved games, focus SHALL move to the Delete button of the next entry, or of the entry before when the deleted entry was the last. When no game is left, focus SHALL move to the text that says there are no games.

#### Scenario: Delete with the keyboard

- **GIVEN** three saved games
- **WHEN** the user deletes the second one with the keyboard
- **THEN** the Delete button of the entry that is now second has focus

#### Scenario: Delete the only game

- **GIVEN** one saved game
- **WHEN** the user deletes it
- **THEN** the text that says there are no games has focus

## MODIFIED Requirements

### Requirement: History on the home page

The home page SHALL list every stored game of every type, most recently updated first, in the saved games section (see "Saved games start collapsed").

#### Scenario: All games, newest first

- **GIVEN** a Farkle game updated yesterday and a Farkle game updated today
- **WHEN** the user opens the home page and opens the saved games section
- **THEN** both games are listed and the one updated today is first

#### Scenario: No games yet

- **WHEN** no games are stored
- **THEN** the home page says there are no games yet

### Requirement: History on a game page

A game's page `/<game>` SHALL list only the stored games of that type, most recently updated first, in the saved games section (see "Saved games start collapsed").

#### Scenario: Only one type

- **GIVEN** stored games of two different types
- **WHEN** the user opens `/farkle` and opens the saved games section
- **THEN** only the Farkle games are listed
