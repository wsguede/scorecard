# game-records Specification

## Purpose

Defines how each game is kept on the device as a versioned record, so that games survive a refresh or restart and can be listed, opened, and later exported.

## Requirements

### Requirement: Record shape

Each game SHALL be stored as one record with these fields: `app` (always `"scorecard"`), `schemaVersion`, `id`, `game` (the module id), `gameVersion`, `players` (names in play order), `createdAt`, `updatedAt` (ISO 8601 times), `finished` (the user's own mark), and `state` (the module's inputs).

#### Scenario: New record has every field

- **WHEN** a Farkle game is created for players "Ann" and "Bob"
- **THEN** the stored record has `app` `"scorecard"`, `schemaVersion` 1, a unique `id`, `game` `"farkle"`, the Farkle module's version as `gameVersion`, `players` `["Ann", "Bob"]`, equal `createdAt` and `updatedAt` times, `finished` false, and the module's initial state

### Requirement: Inputs only

A record SHALL store only what players entered. It MUST NOT store scores, totals, or the game result. These are calculated from `state` each time they are shown.

#### Scenario: No totals in the record

- **WHEN** a Farkle player banks 500 points and the record is saved
- **THEN** the stored record contains the entered 500 but no total score field

### Requirement: Storage layout

Records SHALL be stored in `localStorage`. The key `scorecard:index` SHALL hold a list of summaries (id, game, players, created and updated times, and whether the game was finished when last saved). Each record SHALL be stored under the key `scorecard:game:<id>`.

#### Scenario: Saving writes record and index

- **WHEN** a record is saved
- **THEN** `scorecard:game:<id>` holds the full record
- **AND** `scorecard:index` holds a summary entry with the same id

#### Scenario: Updated time changes on save

- **WHEN** an existing record is saved again after a change
- **THEN** its `updatedAt` time is later than before and `createdAt` is unchanged

### Requirement: Index repair

When the app starts, the index and the records SHALL be brought back in step. A record without an index entry SHALL be added to the index. An index entry without a record SHALL be removed from the index.

#### Scenario: Record missing from the index

- **GIVEN** `scorecard:game:abc` holds a valid record and the index has no entry for `abc`
- **WHEN** the app starts
- **THEN** the index has an entry for `abc`

#### Scenario: Index entry without a record

- **GIVEN** the index has an entry for `xyz` and there is no `scorecard:game:xyz` key
- **WHEN** the app starts
- **THEN** the index has no entry for `xyz`

#### Scenario: Unreadable index

- **GIVEN** `scorecard:index` does not contain valid data
- **WHEN** the app starts
- **THEN** the index is rebuilt from the stored records

### Requirement: Older game versions are migrated on load

When a record's `gameVersion` is lower than its module's current version, the record SHALL be migrated to the current version when it is loaded, and saved in the new version.

#### Scenario: Old record migrated

- **GIVEN** a stored record with `gameVersion` 1 and a module whose version is 2 with a migration from 1
- **WHEN** the record is loaded
- **THEN** the loaded state matches version 2 and the stored record has `gameVersion` 2

### Requirement: Records that cannot be read are kept

A record that is not valid, has a `state` its game cannot read, has a newer `schemaVersion` or `gameVersion` than the app understands, or names a game the app does not know SHALL NOT be opened. It SHALL NOT be changed or removed, except by an explicit delete.

#### Scenario: Newer version than the app

- **GIVEN** a stored Farkle record with a `gameVersion` higher than the Farkle module's version
- **WHEN** the user opens it
- **THEN** the app shows that the game cannot be opened by this version of the app
- **AND** the stored record is unchanged

#### Scenario: Unknown game

- **GIVEN** a stored record whose `game` is not in the registry
- **WHEN** the user opens it
- **THEN** the app shows that the game type is not known
- **AND** the stored record is unchanged

#### Scenario: State the game cannot read

- **GIVEN** a stored Farkle record whose fields are valid but whose `state` the Farkle module cannot read
- **WHEN** the app starts and the user opens that record
- **THEN** the app starts, the history lists the record as one that cannot be opened, and opening it shows that it cannot be opened
- **AND** the stored record is unchanged

#### Scenario: Corrupt record at its address

- **GIVEN** `scorecard:game:abc` does not hold valid data
- **WHEN** the user opens `/farkle?id=abc`
- **THEN** the app shows that the game cannot be opened, not that it was not found

### Requirement: Migrated records are checked before saving

A migrated state SHALL be saved only if its game can read it. If the game cannot read the migrated state, the record SHALL be treated as one that cannot be read, and the stored record SHALL be unchanged.

#### Scenario: Migration gives a state the game cannot read

- **GIVEN** a stored record with `gameVersion` 1 and a migration to version 2 whose output the module cannot read
- **WHEN** the record is loaded
- **THEN** the app shows that the game cannot be opened
- **AND** the stored record still has `gameVersion` 1

### Requirement: Listing does not write

Showing the history SHALL NOT write to storage. A record that needs a migration SHALL be migrated in memory for the list, and saved only when the game is opened.

#### Scenario: Old record in the list

- **GIVEN** a stored record with an older `gameVersion`
- **WHEN** the home page lists it
- **THEN** the stored record is unchanged
