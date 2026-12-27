# Spec Delta

## MODIFIED Requirements

### Requirement: Delete the open game

The game page SHALL let the user delete the open game after confirming. Delete SHALL be in a menu in the top bar, not next to the board's controls. After a delete, the app SHALL show that game's page.

#### Scenario: Delete from the game page

- **WHEN** the user opens the top bar menu, chooses Delete for the open Farkle game, and confirms
- **THEN** the record is removed and the app shows `/farkle`

#### Scenario: Cancel delete

- **WHEN** the user starts a delete and cancels
- **THEN** the game stays open and the record is unchanged

#### Scenario: Delete is not beside the board

- **WHEN** the user opens a Farkle game
- **THEN** no Delete control is visible until the user opens the top bar menu

#### Scenario: Delete when the game cannot be shown

- **GIVEN** the open game shows that it cannot be shown, and there is nothing to undo
- **WHEN** the user opens the top bar menu
- **THEN** Delete is available

### Requirement: Board failure

When the game's code fails to show the current state, the game page SHALL show that the game cannot be shown instead of an empty page. Undo, the top bar's back control, and Delete in the game menu SHALL still work. When there is nothing to undo, the page SHALL point to Delete in the game menu instead. When Undo restores a state the game can show, the board SHALL come back.

#### Scenario: Board cannot show the state

- **GIVEN** a stored game whose board fails while it shows the state
- **WHEN** the user opens the game
- **THEN** the game page shows that the game cannot be shown, with the top bar and its back control
- **AND** with nothing to undo, it points to Delete in the game menu instead of Undo

#### Scenario: Undo after a board failure

- **GIVEN** an action led to a state the game cannot show, and the page shows that the game cannot be shown
- **WHEN** the user taps Undo
- **THEN** the board shows the earlier state again
