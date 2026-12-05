# Scorecard: Product Requirements

|              |                                                 |
| ------------ | ----------------------------------------------- |
| Status       | Draft                                           |
| Last updated | 2026-12-05                                      |
| Decisions    | [documentation/decisions/](decisions/README.md) |

This document describes the whole product: what it does, for whom, and why. It does not list every rule. The detailed, testable rules live in OpenSpec specs (`openspec/specs/`). When this document and a spec disagree, the spec wins, and this document is updated in the same change.

## 1. Problem

When people play table games such as Qwixx, Farkle, or Rummy, they keep score on paper. Paper sheets run out, get lost, and are hard to add up. Generic score apps do not match each game's layout. For example, Qwixx has four colored rows of numbers to cross off, not a simple list of points.

## 2. Users and context

- **Who:** people playing a table game together, in person.
- **Device:** mostly phones, held in one hand at the table. Tablets and laptops also work.
- **Network:** may be offline (a cabin, a basement, a plane).
- **Accounts:** none. Each device keeps its own games.

## 3. Goals

1. Each game has its own scorecard layout that looks and works like that game's paper sheet.
2. A game is never lost by a refresh, a closed tab, or a browser restart.
3. Past games are easy to find and reopen.
4. A game can be shared or backed up as a picture (PNG) or a data file (JSON), and a JSON file can be loaded back in.
5. Adding a new game does not require changes to the shared parts of the app.

## 4. Non-goals

- No user accounts, login, or server-side storage.
- No sync between devices. JSON export and import is the way to move a game.
- No multiplayer over the network. Each phone is separate.
- No game rules tutorials or dice rolling (at first).

## 5. Games

| Game   | Who uses one sheet                    | Notes                                                                               |
| ------ | ------------------------------------- | ----------------------------------------------------------------------------------- |
| Qwixx  | **One player** (one phone per player) | Four colored rows, penalties. Each player keeps their own sheet on their own phone. |
| Farkle | **Whole table**                       | One person keeps score for everyone, round by round.                                |
| Rummy  | **Whole table**                       | One person keeps score for everyone, hand by hand.                                  |

More games can be added later. Each game is a separate module (see section 8).

## 6. Features

### 6.1 Pages

```
/                  Home: start a new game, history of all games
/<game>            Start or play that game, history of that game
/<game>?id=<id>    A specific saved game, loaded with its board and state
```

### 6.2 New-game setup

- The user picks a game, then enters player names.
- Each game states how many players it allows. For example, Qwixx allows exactly 1 and Farkle allows 2 or more.
- Setup is the same screen for every game. Game-specific options, if any, belong to that game's module.

### 6.3 Autosave

- Every game is saved on the device as soon as it is created.
- Every change (a mark, a score entry) is saved immediately. There is no "Save" button.
- A refresh or restart reopens the same game, because the game id is in the address.

### 6.4 History

Every game ever started is part of the history. There is no separate "save to history" step.

- **Home page:** all games of all types, newest first.
- **Game page:** only the games of that type, newest first.
- Each entry shows the game, the date, and a short summary: the scores and, for whole-table games, the winner. A Qwixx entry shows only that player's score, because a Qwixx sheet holds one player.
- Clicking an entry opens that game with its board and state. The user can keep playing it.
- The user can delete an entry.
- The user can mark a game as finished. Unfinished games are shown as "in progress".

### 6.5 Undo

- The user can undo their most recent changes, one step at a time.
- Undo works the same way in every game. Game modules do not build their own undo.

### 6.6 Export and import

| Action      | Result                                                             |
| ----------- | ------------------------------------------------------------------ |
| Export PNG  | A picture of the current board, for sharing in a chat.             |
| Export JSON | One game record saved as a `.json` file.                           |
| Import JSON | A `.json` file from an export is checked and added to the history. |

An import that is not a valid scorecard file, or is for a game the app does not know, is rejected with a clear message. Nothing is changed.

### 6.7 Offline and storage durability

- After the first visit, the app works with no network connection.
- The app asks the browser to keep its stored data (persistent storage). Browsers can still delete data, for example in private mode. JSON export is the backup.

## 7. Data

Each game is one **record**:

```json
{
  "app": "scorecard",
  "schemaVersion": 1,
  "id": "a1f3...",
  "game": "farkle",
  "gameVersion": 1,
  "players": ["Ann", "Bob", "Cy"],
  "createdAt": "2026-12-05T19:02:00Z",
  "updatedAt": "2026-12-05T20:15:00Z",
  "finished": false,
  "state": { "rounds": [[350, 0, 500]] }
}
```

- **Inputs only.** The record stores what players entered (marks, points). Scores and totals are calculated each time. A fix to scoring then also fixes old games.
- **Versions.** `schemaVersion` covers the record shape. `gameVersion` covers that game's `state`. Import migrates older versions and rejects newer ones it does not understand.
- **Same shape everywhere.** The record in browser storage and the record in an exported JSON file are the same.
- **Storage.** Browser localStorage holds a small index (for the history lists) and one entry per record. A record is about 1 to 5 KB, so storage limits are not a concern.

## 8. Architecture summary

```
+-------------------- core --------------------+
| routing: /, /<game>?id=...                   |
| record store (index + one key per record)    |
| autosave on every action, undo stack         |
| history lists (all games / one game type)    |
| new-game setup (names, module player limits) |
| export PNG / JSON, import JSON (versioned)   |
+----------------------------------------------+
      ^              ^              ^
 +---------+   +---------+   +---------+
 |  Qwixx  |   | Farkle  |   |  Rummy  |    game modules
 +---------+   +---------+   +---------+
```

A game module provides:

- an id, a name, and a version,
- player limits,
- the initial state for a list of players,
- a function that applies an action to the state,
- a score function,
- the board layout.

The core does everything else. The app is a static site (Vite, Preact, TypeScript) hosted on Cloudflare, with no backend. Tests use Vitest and are written before the code, starting with each game's scoring rules. The first PNG export takes a snapshot of the board as shown on screen. See the [decision records](decisions/README.md) for the reasons behind each choice.

## 9. Open questions

### 9.1 For the core (answer in `add-scorecard-core`)

These questions change the specs of the core, so they must be answered before its proposal is written:

- **Scope:** is the core one change, or several? For example: core with Farkle first, then export and import, then offline support.
- **Undo after refresh:** does the undo history survive a page refresh, or does it start empty when the page loads? ([ADR 0010](decisions/0010-undo-in-the-core.md) leaves this open.)
- **Duplicate import:** when an imported record has the same id as a game already in the history, does the import replace it, skip it, or add a copy?
- **Farkle entry:** does the player type the points for each turn, or tap the dice and let the app calculate the points?
- **Farkle win:** does the app detect when a player reaches the winning score (10,000 by default) and mark the game as finished?
- **Delete:** does deleting a game ask for confirmation first, or delete at once and offer "undo delete" for a short time?

Known technical issues are tracked in [TODO.md](../TODO.md).

### 9.2 Left to each game module

These questions are answered when each game is built, not now:

- Does the app enforce the game's rules (for example, Qwixx marks left to right and locked rows), or only record what the user taps?
- The exact board layout.
- Game-specific options (for example, a Farkle winning score).
- What the PNG export looks like, if the screen version does not work well as a picture.

## 10. Roadmap

Each item is one OpenSpec change.

1. **`setup-project-foundation`**: this document, decision records, README, AGENTS.md, and a working build, test, and deploy setup with an empty app.
2. **`add-scorecard-core`**: records, autosave, history, undo, new-game setup, export, import, and offline support, with Farkle as the first game to prove the module contract.
3. **`add-qwixx`**: the Qwixx one-player sheet.
4. **`add-rummy`**: the Rummy whole-table sheet.
5. Further games, one change each.
