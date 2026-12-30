# Proposal

## Why

On a phone, an open Farkle game is taller than the screen, so the user has to scroll the page to reach Bank, Undo, or the totals. At the same time the score sheet shows only 3 rounds. The page should stay still, and only the rounds should scroll.

## What Changes

- An open game fills the screen exactly, and its board gets the height that is left.
- The Farkle score sheet uses that height: it shows as many rounds as fit, with empty rows down to the totals, like a paper sheet. Only the rounds scroll.
- The row window no longer switches between 3 and 10 rows.
- The parts around the sheet are more compact: the player's name and the points field share a line, the "Points" title becomes a placeholder, and the dice are hidden on short screens.
- When a screen is too short for everything, such as a phone on its side, the page still scrolls.

This change builds on `add-site-design`. Archive that one first.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `game-session`: an open game fits the screen.
- `farkle`: the size of the row window and the number of rows.

## Impact

- Changed files: `src/core/session/GameView.tsx`, the Farkle board and score sheet, the footer's padding, their tests, the PRD, and AGENTS.md.
- No change to stored data or dependencies.
