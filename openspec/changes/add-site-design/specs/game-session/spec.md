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
