# farkle Specification

## Purpose

Defines the Farkle scorecard: one sheet for the whole table, where the scorekeeper types each player's points turn by turn, and the app keeps totals, runs the final round, and names the winner.

## Requirements

### Requirement: Players and turn order

Farkle SHALL allow 2 to 10 players. Players SHALL take turns in the order they were entered in setup, starting with the first player. The board SHALL show whose turn it is.

#### Scenario: First turn

- **WHEN** a Farkle game starts with "Ann", "Bob", and "Cy"
- **THEN** it is Ann's turn

#### Scenario: Turn order wraps

- **GIVEN** Ann, Bob, and Cy have each finished one turn
- **THEN** it is Ann's turn again

### Requirement: Points entry

The board SHALL have one points field for the current player. Points SHALL be accepted only as a whole number greater than 0 that is a multiple of 50. There SHALL be no upper limit, because the field can hold a whole turn's total. A number too long to keep exactly (more than 15 digits) SHALL be shown as not valid.

#### Scenario: Invalid points

- **WHEN** the user types 35 or 0 and taps Add or Bank
- **THEN** nothing changes and the field shows that the value is not valid

#### Scenario: Large points accepted

- **WHEN** it is Ann's turn and the user types 100000 and taps Bank
- **THEN** Ann's total increases by 100,000 and it is Bob's turn

#### Scenario: Long input is not shortened

- **WHEN** the user types a number with more than 15 digits and taps Add
- **THEN** the field still shows the whole number and shows that the value is not valid

### Requirement: Add points to the turn buffer

Add SHALL move the typed points into the current turn's buffer and clear the field. The field SHALL keep focus, so a phone keyboard stays open for the next roll. The same player keeps the turn. The board SHALL show the buffered points and their sum. This supports "hot dice", when a player has scored all six dice and rolls again.

#### Scenario: Hot dice

- **GIVEN** it is Ann's turn
- **WHEN** the user types 500 and taps Add, then types 350 and taps Add
- **THEN** it is still Ann's turn and the board shows 500 + 350 = 850

#### Scenario: Keyboard stays open

- **GIVEN** the points field has focus
- **WHEN** the user types 500 and taps Add
- **THEN** the points field still has focus

### Requirement: Bank ends the turn with points

Bank SHALL end the current turn. The turn's points SHALL be the buffered points plus the typed points, if any. The player's total SHALL increase by their sum, and the turn SHALL pass to the next player. Bank SHALL NOT be possible when both the buffer and the field are empty.

#### Scenario: Bank typed points only

- **WHEN** it is Ann's turn, the buffer is empty, and the user types 300 and taps Bank
- **THEN** Ann's total increases by 300 and it is Bob's turn

#### Scenario: Bank buffer plus typed points

- **GIVEN** Ann's buffer holds 500 and 350
- **WHEN** the user types 200 and taps Bank
- **THEN** Ann's total increases by 1,050, the turn shows 500 + 350 + 200, and it is Bob's turn

#### Scenario: Bank buffer only

- **GIVEN** Ann's buffer holds 500 and the field is empty
- **WHEN** the user taps Bank
- **THEN** Ann's total increases by 500 and it is Bob's turn

### Requirement: Farkle ends the turn with no points

Farkle SHALL end the current turn with 0 points, clear the buffer and the field, and pass the turn to the next player. The turn SHALL be shown as a farkle, together with the points that were lost.

#### Scenario: Farkle loses the buffer

- **GIVEN** Ann's buffer holds 500 and 350
- **WHEN** the user taps Farkle
- **THEN** Ann's total does not change, the turn is shown as a farkle that lost 850, and it is Bob's turn

### Requirement: Saved turn in progress

The buffer SHALL be part of the game state, so it is saved after every Add and kept after a reload. Each Add, Bank, and Farkle SHALL be one undo step.

#### Scenario: Reload keeps the buffer

- **GIVEN** Ann's buffer holds 500
- **WHEN** the page is reloaded
- **THEN** it is still Ann's turn and the buffer still holds 500

#### Scenario: Undo a Bank

- **GIVEN** Ann's buffer held 500 and the user typed 200 and tapped Bank
- **WHEN** the user taps Undo
- **THEN** it is Ann's turn again and the buffer holds 500

### Requirement: Scores

A player's score SHALL be the sum of the points of their banked turns. Farkled turns SHALL add nothing. Points in the current buffer SHALL NOT count until banked.

#### Scenario: Score from turns

- **GIVEN** Ann banked 300, farkled with 850 in the buffer, then banked 1,050
- **THEN** Ann's score is 1,350

### Requirement: Final round

The winning score SHALL be 10,000. When a player's score first reaches 10,000 or more, the board SHALL show that the final round has started. Each other player SHALL get one more turn, in turn order. The final round SHALL end when the turn would return to the player who started it.

#### Scenario: Final round starts

- **GIVEN** Ann, Bob, and Cy, and Ann has 9,700
- **WHEN** Ann banks 400
- **THEN** the board shows the final round and it is Bob's turn

#### Scenario: Final round ends

- **GIVEN** Ann started the final round
- **WHEN** Bob and Cy have each finished one more turn
- **THEN** the game has a result

### Requirement: Winner

When the final round ends, the result SHALL be the player or players with the highest score. A tie SHALL give more than one winner. After the result, the board SHALL show the winner or winners and SHALL NOT accept more points. Undo SHALL still work.

#### Scenario: Highest score wins

- **GIVEN** the final round ended with Ann 10,100, Bob 10,400, and Cy 8,000
- **THEN** Bob is the winner

#### Scenario: Tie

- **GIVEN** the final round ended with Ann 10,100 and Bob 10,100
- **THEN** Ann and Bob are both winners

#### Scenario: No entry after the result

- **GIVEN** the game has a result
- **THEN** the board shows no Add, Bank, or Farkle controls
