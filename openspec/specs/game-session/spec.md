# game-session Specification

## Purpose

Defines how an open game is played: loading it from its address, applying actions, saving after every change, undoing changes, and deciding when the game is finished.

## Requirements

### Requirement: Open a game by its address

The address `/<game>?id=<id>` SHALL open that record with its game's board and saved state. A refresh or browser restart on that address SHALL show the same game.

#### Scenario: Refresh keeps the game

- **GIVEN** a Farkle game at `/farkle?id=abc` with two banked turns
- **WHEN** the page is reloaded
- **THEN** the same game is shown with both banked turns

#### Scenario: Id not found

- **WHEN** the user opens `/farkle?id=missing` and no record has that id
- **THEN** the app shows that the game was not found and offers the Farkle page

#### Scenario: Id belongs to another game

- **GIVEN** record `abc` is a Farkle game
- **WHEN** the user opens `/qwixx?id=abc`
- **THEN** the app shows that the game was not found and does not change the record

### Requirement: Autosave after every action

Every action the board dispatches SHALL be applied with the module's reduce function, and the new state SHALL be saved at once. There SHALL be no Save button.

#### Scenario: Action saved at once

- **WHEN** the user banks 300 points in Farkle
- **THEN** the stored record holds the banked turn before the next action is possible

### Requirement: Changes from another tab are not overwritten

A save SHALL NOT overwrite a record that was changed or deleted since the open game loaded it, for example in another tab. The game page SHALL then show that the game was changed elsewhere, SHALL stop accepting actions, Undo, and the finished mark, and SHALL offer a reload.

#### Scenario: Changed in another tab

- **GIVEN** the same game is open in two tabs
- **WHEN** the user applies an action in one tab, then an action in the other
- **THEN** the second tab shows that the game was changed in another tab, and offers Reload
- **AND** the second tab's board, Undo, and finished mark no longer accept input
- **AND** the stored record holds the first tab's change

### Requirement: Board failure

When the game's code fails to show the current state, the game page SHALL show that the game cannot be shown instead of an empty page. Undo, navigation, and delete SHALL still work. When there is nothing to undo, the page SHALL point to delete instead. When Undo restores a state the game can show, the board SHALL come back.

#### Scenario: Board cannot show the state

- **GIVEN** a stored game whose board fails while it shows the state
- **WHEN** the user opens the game
- **THEN** the game page shows that the game cannot be shown, with its navigation links
- **AND** with nothing to undo, it points to delete instead of Undo

#### Scenario: Undo after a board failure

- **GIVEN** an action led to a state the game cannot show, and the page shows that the game cannot be shown
- **WHEN** the user taps Undo
- **THEN** the board shows the earlier state again

### Requirement: Undo

The game page SHALL offer Undo. Each Undo SHALL restore the state as it was before the most recent action that is not yet undone, and save it. Undo SHALL be available for as many steps as actions were applied since the game was opened, up to at least 100.

#### Scenario: Undo one action

- **GIVEN** the user banked 300 points
- **WHEN** the user taps Undo
- **THEN** the banked turn is gone and the stored record matches

#### Scenario: Undo several actions in a row

- **GIVEN** the user applied three actions since opening the game
- **WHEN** the user taps Undo three times
- **THEN** the state is the same as when the game was opened
- **AND** Undo is no longer available

### Requirement: Undo history starts empty

The undo history SHALL be kept only while the game is open. Opening a game, from the history, from its address, or by reloading the page, SHALL start with an empty undo history.

#### Scenario: Reload clears undo

- **GIVEN** the user applied an action and Undo is available
- **WHEN** the page is reloaded
- **THEN** Undo is not available and the action is still applied

### Requirement: Game finished

A game SHALL count as finished when the user has marked it finished, or when its module reports a result for the current state. When a game is finished by its result, the game page SHALL show the winner or winners.

#### Scenario: Finished by result

- **WHEN** an action makes the module report a winner
- **THEN** the game page shows the winner and the history shows the game as finished

#### Scenario: Undo reverses an automatic finish

- **GIVEN** a game finished because its module reported a winner
- **WHEN** the user taps Undo
- **THEN** the module reports no result, the game is shown as in progress, and the history shows it as in progress

### Requirement: Mark finished by hand

The game page SHALL let the user mark a game finished and mark it in progress again. This mark SHALL be saved in the record and SHALL NOT be part of the undo history. While the module reports a result, the game is finished either way, so the page SHALL NOT offer the mark.

#### Scenario: Mark and unmark

- **WHEN** the user marks an in-progress game finished
- **THEN** the history shows it as finished
- **AND** when the user marks it in progress again, the history shows it as in progress

#### Scenario: No mark while there is a result

- **GIVEN** the module reports a winner
- **THEN** the game page offers neither "mark finished" nor "mark in progress"
- **AND** after Undo removes the result, the mark is offered again

#### Scenario: Undo does not change the mark

- **GIVEN** the user applied an action and then marked the game finished
- **WHEN** the user taps Undo
- **THEN** the action is undone and the game stays marked finished

### Requirement: Delete the open game

The game page SHALL let the user delete the open game after confirming. After a delete, the app SHALL show that game's page.

#### Scenario: Delete from the game page

- **WHEN** the user deletes the open Farkle game and confirms
- **THEN** the record is removed and the app shows `/farkle`

#### Scenario: Cancel delete

- **WHEN** the user starts a delete and cancels
- **THEN** the game stays open and the record is unchanged
