# Spec Delta

## ADDED Requirements

### Requirement: Dice table look

The open Farkle game SHALL look like a dice table: a green felt surface, a row of dice as decoration, and a gold accent. The dice SHALL be hidden from screen readers. The board SHALL carry its own felt background, so a picture of the board alone still shows the table.

#### Scenario: Felt theme

- **WHEN** the user opens a Farkle game
- **THEN** the page has a green felt surface with light text and gold accents

#### Scenario: Dice are decoration only

- **WHEN** a screen reader reads the Farkle board
- **THEN** it does not announce the dice

### Requirement: Current player stands out

The board SHALL mark the current player's column on the score sheet with an accent outline and with a visible marker in the text color that does not depend on color, and SHALL expose that column's header as the current item to assistive technology. When the game is over, no column SHALL be marked.

#### Scenario: Current player marked

- **GIVEN** it is Bob's turn
- **THEN** Bob's column header has the accent outline and a marker, and is exposed as the current item

#### Scenario: No mark after the game ends

- **WHEN** the module reports a result
- **THEN** no column is marked as current

### Requirement: Score sheet

The board SHALL show scores as a sheet, like the paper sheet the game replaces: one column per player in turn order, headed by the player's name, and one row per round, filled from the top down. A total row SHALL be at the bottom. The sheet SHALL replace any separate score list and turn log.

#### Scenario: Turns fill the sheet from the top

- **GIVEN** Ann and Bob
- **WHEN** Ann banks 500, Bob farkles, Ann banks 100, and Bob banks 750
- **THEN** row 1 shows Ann 500 and Bob Farkle, and row 2 shows Ann 100 and Bob 750
- **AND** the total row shows Ann 600 and Bob 750

### Requirement: Turn cells

A banked turn SHALL show its points and, when the turn had more than one part, the parts below them. A farkled turn SHALL show "Farkle" and the points that were lost. Each player's earlier turns SHALL be crossed out; only their latest turn SHALL NOT be.

#### Scenario: Earlier turns are crossed out

- **GIVEN** Ann banked 500 and then 100
- **THEN** Ann's 500 is crossed out and her 100 is not

#### Scenario: Hot dice parts on the sheet

- **WHEN** Ann banks a turn of 500, 350, and 200
- **THEN** her cell shows 1,050 and the parts 500 + 350 + 200 in full, even on a screen 320 px wide, and no line of the parts starts with a +

#### Scenario: Farkle cell

- **GIVEN** Ann's buffer holds 500 and 350
- **WHEN** the user taps Farkle
- **THEN** Ann's cell shows Farkle and that 850 was lost

### Requirement: Rounds on the sheet

The sheet SHALL start with 3 round rows. It SHALL add a row when a new round starts, so the current round always has a row. After the result, it SHALL NOT add a row.

#### Scenario: Three rows at the start

- **WHEN** a Farkle game starts
- **THEN** the sheet shows 3 empty rows and a total row of zeros

#### Scenario: Row added for a new round

- **GIVEN** Ann and Bob have each finished 3 turns
- **THEN** the sheet shows 4 rows, and row 4 is empty

#### Scenario: No new row after the result

- **GIVEN** the game has a result after the third round
- **THEN** the sheet shows 3 rows

### Requirement: Row window

The rows SHALL be in a window 3 rows tall that shows the newest rounds, as whole rows even when a row is taller than the others. When the user scrolls up inside the window, it SHALL grow to show up to 10 rows, and scroll beyond that. When the next turn ends, the window SHALL return to 3 rows and show the newest rounds, and the turn box below it SHALL stay in the same place on the screen.

#### Scenario: Newest rounds in view

- **GIVEN** a game in round 6
- **THEN** the window shows rows 4 to 6

#### Scenario: A tall row in the window

- **GIVEN** a game in round 6, and round 5 has hot dice parts on two lines
- **THEN** the window shows rows 4 to 6 in full, with no row cut off

#### Scenario: Scrolling up shows more rounds

- **GIVEN** a game in round 6
- **WHEN** the user scrolls up inside the window
- **THEN** the window grows to show up to 10 rows

#### Scenario: Back to the newest rounds after a turn

- **GIVEN** the user scrolled up and the window grew
- **WHEN** the next turn ends
- **THEN** the window is 3 rows tall again and shows the newest rounds
- **THEN** the Bank button and the points field stay in the same place on the screen

### Requirement: Only the user grows the row window

Only the user's own scroll up SHALL grow the row window, a slow drag included. A bounce at the end of the rows and a sideways swipe SHALL NOT grow it.

#### Scenario: A slow drag grows the window

- **GIVEN** a game in round 6
- **WHEN** the user drags the rows down slowly with a finger
- **THEN** the window grows to show up to 10 rows

#### Scenario: A sideways swipe does not grow the window

- **GIVEN** a game with 10 players in round 6
- **WHEN** the user swipes the sheet sideways, with a small move down
- **THEN** the window stays 3 rows tall

#### Scenario: A bounce does not grow the window

- **GIVEN** the window shows the newest rounds
- **WHEN** the user scrolls down past the end of the rows and the rows bounce back
- **THEN** the window stays 3 rows tall

### Requirement: Older rounds above the row window

While older rounds are above the row window, the window SHALL show it.

#### Scenario: Older rounds above

- **GIVEN** a game in round 6
- **THEN** the top edge of the window is shaded, so the user can see that older rounds are above

### Requirement: Board top stays in view

While the page scrolls, the top of the board (the rail's top edge, the dice, and the player names) SHALL stay at the top of the screen, below the top bar, until the total row reaches it. Then the board top and the total row SHALL scroll away together.

#### Scenario: Names stay in view

- **GIVEN** an open Farkle game on a phone
- **WHEN** the user scrolls down to the points field
- **THEN** the dice and the player names stay below the top bar until the total row reaches them

### Requirement: Sheet with many players

When the columns do not fit the screen, the sheet SHALL scroll sideways inside its own area, the page SHALL NOT scroll sideways, and the current player's column SHALL be scrolled into view. The round numbers, the names, the rows, and the totals SHALL stay lined up, and the round numbers SHALL stay in view, with a line between them and the first player's column.

#### Scenario: Many players

- **GIVEN** a game with 10 players on a screen 320 px wide
- **THEN** the sheet scrolls sideways inside its own area, the page does not scroll sideways, and the current player's column is in view
