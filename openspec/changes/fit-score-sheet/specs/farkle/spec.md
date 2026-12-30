# Spec Delta

## MODIFIED Requirements

### Requirement: Dice table look

The open Farkle game SHALL look like a dice table: a green felt surface, a row of dice as decoration, and a gold accent. The dice SHALL be hidden from screen readers. On a short screen the dice SHALL be left out, to make room for the rounds. The board SHALL carry its own felt background, so a picture of the board alone still shows the table.

#### Scenario: Felt theme

- **WHEN** the user opens a Farkle game
- **THEN** the page has a green felt surface with light text and gold accents

#### Scenario: Dice are decoration only

- **WHEN** a screen reader reads the Farkle board
- **THEN** it does not announce the dice

#### Scenario: Short screen

- **WHEN** the user opens a Farkle game on a screen at most 640 px tall
- **THEN** the board shows no dice

### Requirement: Rounds on the sheet

The sheet SHALL show enough round rows to fill its window, and at least one row for each round. When the rows are full, it SHALL add a row when a new round starts, so the current round always has a row. After the result, it SHALL NOT start a new round.

#### Scenario: Sheet filled at the start

- **WHEN** a Farkle game starts
- **THEN** the sheet shows empty numbered rows down to a total row of zeros

#### Scenario: Row added for a new round

- **GIVEN** the window fits 3 rows, and Ann and Bob have each finished 3 turns
- **THEN** the sheet has 4 rows, and row 4 is empty

#### Scenario: No new row after the result

- **GIVEN** the window fits 3 rows, and the game has a result after the third round
- **THEN** the sheet shows 3 rows

### Requirement: Row window

The rows SHALL be in a window that takes the height the rest of the page leaves, and at least 2 rows. The user SHALL be able to scroll the rows inside it, while the names above and the totals below stay in place. After every turn, and when the window changes size, it SHALL show the newest rounds. A change of size SHALL NOT move the rows while the user is looking at older rounds.

#### Scenario: Newest rounds in view

- **GIVEN** a game with more rounds than the window fits
- **THEN** the window shows the newest rounds

#### Scenario: Only the rows scroll

- **GIVEN** a game with more rounds than the window fits
- **WHEN** the user scrolls the rows
- **THEN** older rounds come into view, and the names, the totals, and the turn box do not move

#### Scenario: Back to the newest rounds after a turn

- **GIVEN** the user scrolled up to older rounds
- **WHEN** the next turn ends
- **THEN** the window shows the newest rounds

#### Scenario: Older rounds stay in view

- **GIVEN** the user scrolled up to older rounds
- **WHEN** the window changes size
- **THEN** the window still shows the older rounds

#### Scenario: Newest rounds back in view

- **GIVEN** the user scrolled up to older rounds
- **WHEN** the window gets tall enough to show the newest round, and then shorter again
- **THEN** the window shows the newest rounds

### Requirement: Older rounds above the row window

While older rounds are above the row window, the window SHALL show it.

#### Scenario: Older rounds above

- **GIVEN** a game with more rounds than the window fits
- **THEN** the top edge of the window is shaded, so the user can see that older rounds are above

## REMOVED Requirements

### Requirement: Only the user grows the row window

**Reason**: The window no longer grows. It always takes the height that is left.

**Migration**: None. Nothing about it was stored.
