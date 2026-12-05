# 0011. New-game setup in the core

- Status: Accepted
- Date: 2026-12-05

## Context

Every game starts by naming players, but games allow different numbers of players. Qwixx sheets hold one player; Farkle holds the whole table.

## Decision

The core provides one new-game setup screen for player names. Each module states its player limits (minimum and maximum). Game-specific options, if a game has any, belong to that game's module.

## Alternatives considered

- Each module builds its own setup screen: more freedom, but repeated work and an inconsistent start for each game.

## Consequences

- Starting a game looks the same everywhere.
- The module contract includes player limits.
