# Proposal

## Why

Undo is mostly used to correct a mistyped score. The user then has to type all the points again, although often only one digit was wrong.

## What Changes

- When Undo takes back an Add or a Bank in Farkle, the points typed for it are in the points field again.
- Points that go back to the turn's buffer are not repeated in the field.

Out of scope: showing which cell was undone, and moving focus to the field, which would open the phone keyboard on every Undo.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `farkle`: Undo fills the points field.

## Impact

- Changed files: `src/games/farkle/rules.ts`, `src/games/farkle/Board.tsx`, their tests, and the PRD.
- No change to stored data, the module contract, or dependencies.
