# 0004. Games are modules; a shared core does the rest

- Status: Accepted
- Date: 2026-12-05

## Context

The app will support several games (Qwixx, Farkle, Rummy, and more), each with its own layout and rules. Saving, history, undo, export, and import work the same for every game.

## Decision

Each game is a module in `src/games/<id>/` that provides only what is specific to that game: id, name, version, player limits, initial state, a pure function that applies an action to the state, a score function, and the board layout. The modules are listed in `src/games/registry.ts`.

The core (`src/core/`) does everything else: routing, storage, autosave, history, undo, new-game setup, export, and import. The core never contains game-specific code.

## Alternatives considered

- One page per game, each with its own saving and export code: fast for the first game, but every later game repeats the work, and the games drift apart.

## Consequences

- Adding a game means adding one module and one line in the registry.
- The module contract must be designed carefully. It is finalized in the `add-scorecard-core` change, with Farkle as the first module to prove it.
