# game-modules Specification

## Purpose

Defines what a game module provides and how the core finds modules, so that a new game can be added without changing the shared core.

## Requirements

### Requirement: Module contract

Each game module SHALL provide: a URL-safe `id`, a display `name`, a `version`, player limits (minimum and maximum), a pure function that gives the initial state for a list of players, a pure function that applies an action to a state, a pure function that gives one score per player, and a board layout that receives the state and a way to dispatch actions.

#### Scenario: Module provides the contract

- **WHEN** the Farkle module is added to the registry
- **THEN** it provides an id, name, version, player limits, initial state, reduce, score, and board, and the project typechecks

### Requirement: Reduce does not change its input

A module's reduce function SHALL return a new state and MUST NOT change the state it receives. Undo depends on earlier states staying as they were.

#### Scenario: Input state unchanged

- **GIVEN** a frozen Farkle state
- **WHEN** reduce applies any valid action to it
- **THEN** no error is raised and the frozen state is unchanged

### Requirement: Optional game result

A module MAY provide a pure result function. It SHALL return nothing while the game is still being played, and the winning player or players once the game is over. Modules without it rely on the user to mark the game finished.

#### Scenario: Module without a result function

- **GIVEN** a module that does not provide a result function
- **WHEN** the core checks whether its game is over
- **THEN** the game is treated as not over until the user marks it finished

### Requirement: Optional state check

A module MAY provide a check that tells whether a stored state has the shape the module expects, given the record's player names. When the check rejects a stored state, the core SHALL treat the record as one that cannot be read (see `game-records`).

#### Scenario: State check rejects a state

- **GIVEN** a module with a state check, and a stored state that its score and result functions accept but its state check rejects
- **WHEN** the record is opened
- **THEN** the app shows that the game cannot be opened

### Requirement: Optional migrations

A module whose state shape changed SHALL provide a migration for each earlier version, so that records saved with an earlier `gameVersion` can be loaded.

#### Scenario: Migration chain

- **GIVEN** a module at version 3 with migrations from 1 to 2 and from 2 to 3
- **WHEN** a version 1 state is migrated
- **THEN** both migrations are applied in order and the result is a version 3 state

### Requirement: Registry of games

The core SHALL find game modules only through the registry. The registry SHALL accept modules with their own state and action types. The core MUST NOT import a specific game.

#### Scenario: Typed module in the registry

- **WHEN** a module typed with its own state and action types is added to the registry
- **THEN** the project typechecks without casts in the module

#### Scenario: Lookup by id

- **WHEN** the core looks up `"farkle"`
- **THEN** it gets the Farkle module
- **AND** looking up an id that is not registered gives no module
