# Spec Delta

## ADDED Requirements

### Requirement: Scores locked while marked finished

While a game is marked finished by the user, the game page SHALL NOT accept actions on the board, and SHALL say that the scores are locked and how to unlock them. Marking the game in progress SHALL unlock the board. Undo SHALL be available, and SHALL first remove the mark and keep the scores. Delete and navigation SHALL still work. A game that is finished only by its result SHALL NOT be locked this way, so that Undo can reverse the result.

#### Scenario: Finished game is locked

- **GIVEN** the user applied an action and then marked the game finished
- **THEN** the board does not accept input, the page says that the scores are locked, and the saved scores stay the same

#### Scenario: Locked after a reload

- **GIVEN** a game marked finished
- **WHEN** the user opens it again
- **THEN** its scores are still locked

#### Scenario: Undo the finished mark

- **GIVEN** the user applied an action and then marked the game finished
- **WHEN** the user taps Undo
- **THEN** the game is in progress again with the same scores
- **AND** when the user taps Undo again, the action is undone

#### Scenario: Unlock

- **GIVEN** a game marked finished
- **WHEN** the user marks it in progress
- **THEN** the board accepts input again

## MODIFIED Requirements

### Requirement: Mark finished by hand

The game page SHALL let the user mark a game finished and mark it in progress again. This mark SHALL be saved in the record and SHALL NOT take up a step of the undo history. While the module reports a result, the game is finished either way, so the page SHALL NOT offer the mark.

#### Scenario: Mark and unmark

- **WHEN** the user marks an in-progress game finished
- **THEN** the history shows it as finished
- **AND** when the user marks it in progress again, the history shows it as in progress

#### Scenario: No mark while there is a result

- **GIVEN** the module reports a winner
- **THEN** the game page offers neither "mark finished" nor "mark in progress"
- **AND** after Undo removes the result, the mark is offered again

#### Scenario: Undo does not change the mark

- **GIVEN** the user applied an action, marked the game finished, and marked it in progress again
- **WHEN** the user taps Undo
- **THEN** the action is undone and the game stays in progress
