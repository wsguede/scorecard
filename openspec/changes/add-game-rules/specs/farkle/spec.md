# Spec Delta

## ADDED Requirements

### Requirement: Farkle rules

Farkle SHALL provide its rules: the goal, how a turn works, what each scoring roll is worth, hot dice, and the final round. The winning score in the rules SHALL be the one the app uses. The rules SHALL say that house rules differ and name common differences.

#### Scenario: Look up a score

- **WHEN** the user opens the Farkle rules
- **THEN** a scoring table shows, among others, 100 for a single 1, 50 for a single 5, and 1,500 for a straight

#### Scenario: House rules named

- **WHEN** the user opens the Farkle rules
- **THEN** they say that groups score some rolls differently and should agree before the game
