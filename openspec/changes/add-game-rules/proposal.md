# Proposal

## Why

Players forget what a roll is worth, and then leave the scorecard to look it up. Farkle's rules should be one tap away, without losing the open game or the points being typed.

## What Changes

- A game module may provide its rules (`Rules`). The core then shows an info icon in the top bar of the game's page and of its open games. Tapping it opens the rules over the page.
- Farkle provides its rules: goal, getting into the game, turn, scoring table, hot dice, final round, and optional rules, as in the leaflet of the Pocket Farkel game.
- The PRD no longer lists game rules as a non-goal. Step-by-step tutorials and dice rolling stay out.

Out of scope: choosing house rules in the app, and calculating points from dice (see TODO.md).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `game-modules`: a module may provide its rules, and the core shows them.
- `farkle`: the Farkle module provides its rules.

## Impact

- New files: `src/ui/RulesDialog.tsx`, its styles and test, and `src/games/farkle/RulesText.tsx`.
- Changed files: `src/games/types.ts`, `src/games/farkle/index.ts`, `src/app/pages/GamePage.tsx`, `src/core/session/GameView.tsx`, the PRD, and AGENTS.md.
- No change to stored data. No new dependencies.
