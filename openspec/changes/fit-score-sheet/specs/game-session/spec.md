# Spec Delta

## ADDED Requirements

### Requirement: Open game fits the screen

An open game's page SHALL be at least as tall as the screen, and the board SHALL be able to use the height that the rest of the page leaves. When a board can shrink to fit, the page SHALL NOT scroll. When the screen is too short for the page's controls and the smallest board, the page SHALL scroll, so that every control can be reached.

#### Scenario: No page scroll on a phone

- **GIVEN** an open Farkle game with 3 players on a phone 375 px wide and 553 px tall
- **THEN** the top bar, the score sheet, the turn box, Undo, and Mark finished are all in view, and the page does not scroll

#### Scenario: Screen too short

- **GIVEN** an open Farkle game on a phone turned on its side
- **THEN** the page scrolls, and every control can be reached
