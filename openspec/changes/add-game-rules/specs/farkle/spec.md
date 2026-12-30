# Spec Delta

## ADDED Requirements

### Requirement: Farkle rules

Farkle SHALL provide its rules: the goal, the points needed to get into the game, how a turn works, what each scoring roll is worth, hot dice, and the final round. The winning score in the rules SHALL be the one the app uses. The rules SHALL follow the leaflet of the Pocket Farkel game, and name its optional rules. They SHALL say where the app does not check a rule or play an option by itself.

#### Scenario: Look up a score

- **WHEN** the user opens the Farkle rules
- **THEN** a scoring table shows, among others, 100 for a single 1, 50 for a single 5, 300 for three 1s, 1,000 for four of a kind, and 1,500 for a straight

#### Scenario: Getting into the game

- **WHEN** the user opens the Farkle rules
- **THEN** they say that a player needs at least 500 points in one turn to get into the game, and that the app does not check this

#### Scenario: Optional rules named

- **WHEN** the user opens the Farkle rules
- **THEN** they name the optional rules (a lower winning score, four of a kind and a pair as three pairs, high stakes, and partners) and ask the group to agree before the game

### Requirement: Scoring table with dice

The scoring table SHALL show each scoring roll as example dice. Rolls that are a pattern (four, five, or six of a kind, a straight, three pairs, and two triplets) SHALL also show their name, because the dice are one example of a pattern. Screen readers SHALL get the name of every roll instead of the dice.

#### Scenario: Scoring rolls shown as dice

- **WHEN** the user opens the Farkle rules
- **THEN** three 3s are shown as three dice with three pips each, and a screen reader reads "Three 3s"
