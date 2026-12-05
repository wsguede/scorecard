# 0009. PNG export by DOM snapshot first

- Status: Accepted
- Date: 2026-12-05

## Context

Users want to share a picture of the board. There are two ways: take a snapshot of the board as shown on screen, or draw it again on a canvas.

## Decision

The first version takes a snapshot of the board's DOM element and saves it as a PNG (with a library such as html-to-image). A game whose snapshot looks wrong may later get its own canvas drawing.

## Alternatives considered

- Draw each game on a canvas: the picture is exact, but every game needs a second renderer.

## Consequences

- One export function works for every game.
- Fonts and some CSS effects may not appear correctly in the snapshot. The export must be checked for each game when it is added.
- Adds a small library to the bundle.
