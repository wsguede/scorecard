# Design

## Decisions

### 1. The board compares states

Undo belongs to the core (ADR 0010), which knows nothing about a points field. The Farkle board compares the state it showed last with the new one. Only an undo removes a turn, or a buffered part without ending the turn, so the board needs no signal from the core and the module contract stays the same. `undonePoints` in `rules.ts` is pure and does the comparison.

### 2. Undo always sets the field

When the undone step had no typed points (a Farkle, or a Bank of the buffer only), the field is cleared. Otherwise points from a later turn could stay in the field for the wrong player.
