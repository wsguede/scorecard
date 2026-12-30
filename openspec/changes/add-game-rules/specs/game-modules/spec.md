# Spec Delta

## ADDED Requirements

### Requirement: Optional rules

A module MAY provide the rules of its game. When it does, the core SHALL show an info control named "<game name> rules" in the top bar of the game's page and of its open games. The control SHALL open the rules over the page, in the game's theme. The user SHALL be able to close them with a Close control, with Escape, or with a tap outside. Opening and closing the rules SHALL NOT change the page below, including points typed but not yet added.

#### Scenario: Rules on the game's page

- **GIVEN** a module that provides rules
- **WHEN** the user opens the game's page and taps the info control
- **THEN** the rules are shown

#### Scenario: Rules during a game

- **GIVEN** an open Farkle game with 350 typed in the points field
- **WHEN** the user opens the rules and closes them
- **THEN** the same game is shown and the field still holds 350

#### Scenario: Close the rules

- **GIVEN** the rules are open
- **WHEN** the user taps Close, presses Escape, or taps outside the rules
- **THEN** the rules are no longer shown

#### Scenario: Module without rules

- **GIVEN** a module that does not provide rules
- **WHEN** the user opens the game's page or one of its games
- **THEN** there is no info control
