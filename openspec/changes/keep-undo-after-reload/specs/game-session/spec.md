# Spec Delta

## MODIFIED Requirements

### Requirement: Undo

The game page SHALL offer Undo. Each Undo SHALL restore the state as it was before the most recent action that is not yet undone, and save it. Undo SHALL be available for as many steps as the undo history holds, up to at least 100.

#### Scenario: Undo one action

- **GIVEN** the user banked 300 points
- **WHEN** the user taps Undo
- **THEN** the banked turn is gone and the stored record matches

#### Scenario: Undo several actions in a row

- **GIVEN** the user started a game and applied three actions
- **WHEN** the user taps Undo three times
- **THEN** the state is the same as when the game started
- **AND** Undo is no longer available

## ADDED Requirements

### Requirement: Undo history survives a reload

The undo history SHALL survive a reload of the page, and leaving the game and opening it again in the same browser tab. It SHALL NOT be part of the saved record. A new tab SHALL start with an empty undo history. When the saved game changed since the history was kept, for example in another tab, the history SHALL NOT be used.

#### Scenario: Reload keeps undo

- **GIVEN** the user applied two actions
- **WHEN** the page is reloaded and the user taps Undo twice
- **THEN** both actions are undone

#### Scenario: Undo a result after a reload

- **GIVEN** a Farkle game that ended with a winner
- **WHEN** the page is reloaded and the user taps Undo
- **THEN** the last turn is open again and the game is in progress

#### Scenario: New tab starts without undo

- **GIVEN** a game with actions that can be undone
- **WHEN** the user opens it in a new tab
- **THEN** Undo is not available and the actions are still applied

#### Scenario: Undo history out of date

- **GIVEN** a game with actions that can be undone
- **WHEN** the game is changed in another tab and the page is reloaded
- **THEN** Undo is not available and the change from the other tab is kept

## REMOVED Requirements

### Requirement: Undo history starts empty

**Reason**: After a reload, a game that ended by its result could not be corrected.

**Migration**: None. Saved games do not change.
