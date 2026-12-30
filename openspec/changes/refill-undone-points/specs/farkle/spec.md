# Spec Delta

## MODIFIED Requirements

### Requirement: Saved turn in progress

The buffer SHALL be part of the game state, so it is saved after every Add and kept after a reload. Each Add, Bank, and Farkle SHALL be one undo step.

#### Scenario: Reload keeps the buffer

- **GIVEN** Ann's buffer holds 500
- **WHEN** the page is reloaded
- **THEN** it is still Ann's turn and the buffer still holds 500

#### Scenario: Undo a Bank

- **GIVEN** Ann's buffer held 500 and the user typed 200 and tapped Bank
- **WHEN** the user taps Undo
- **THEN** it is Ann's turn again, the buffer holds 500, and the points field holds 200

## ADDED Requirements

### Requirement: Undone points back in the field

When Undo takes back an Add or a Bank, the points field SHALL hold the points that were typed for it. When none were typed for the undone step, the field SHALL be empty.

#### Scenario: Undone points can be corrected

- **GIVEN** a game that ended when Cy banked 100
- **WHEN** the user taps Undo
- **THEN** it is Cy's turn, the points field holds 100, and the user can change it and bank again

#### Scenario: Undo a Farkle

- **GIVEN** Ann farkled with an empty buffer
- **WHEN** the user taps Undo
- **THEN** it is Ann's turn and the points field is empty
