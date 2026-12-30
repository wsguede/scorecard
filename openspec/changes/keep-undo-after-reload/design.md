# Design

The decision and its alternatives are in [ADR 0026](../../../documentation/decisions/0026-undo-survives-a-reload.md).

## Details

- The store writes `scorecard:undo:<id>` to `sessionStorage` right after it saves the record. The value holds the earlier states, and the record's `updatedAt` and `gameVersion`.
- On load, the history is used only when both match the stored record and the game can read every state. A crash between the two writes, a change in another tab, or a migration therefore gives an empty history, never a wrong one.
- When a save fails, the history is not written, so it still belongs to the last saved state.
- Deleting a game also deletes its history.
