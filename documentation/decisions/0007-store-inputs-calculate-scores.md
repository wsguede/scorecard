# 0007. Store inputs only; calculate scores

- Status: Accepted
- Date: 2026-12-05

## Context

Scores and totals can be stored or calculated. Stored totals can disagree with the inputs after a bug or a hand-edited JSON file.

## Decision

A record stores only what players entered: marks, points per round, penalties. Each game module's `score` function calculates scores from that state every time they are shown.

## Alternatives considered

- Store totals next to inputs: slightly faster to show, but totals can go stale, and a scoring fix does not repair old games.

## Consequences

- Exported files are smaller and cannot hold wrong totals.
- A fix to a scoring rule also fixes every saved game.
- Score functions must be pure and well tested.
