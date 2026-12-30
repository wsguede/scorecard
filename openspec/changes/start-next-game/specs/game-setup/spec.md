# Spec Delta

## ADDED Requirements

### Requirement: Players of an earlier game

When the setup is opened from an earlier game, it SHALL show one field for each of that game's players, within the game's limits, with their names filled in. A player who had the default name for that place SHALL get an empty field with the default name as its placeholder. The user SHALL be able to change, add, and remove players as usual. When the earlier game cannot be read, the setup SHALL open as for any new game.

#### Scenario: Earlier game deleted

- **GIVEN** the earlier game was deleted
- **WHEN** the setup is opened from it
- **THEN** the setup shows empty fields, as for any new game
