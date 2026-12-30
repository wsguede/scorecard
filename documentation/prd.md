# Scorecard: Product Requirements

|              |                                                 |
| ------------ | ----------------------------------------------- |
| Status       | Draft                                           |
| Last updated | 2026-12-06                                      |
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
- No step-by-step tutorials or dice rolling (at first). A game may show a short summary of its rules (section 6.8).

## 5. Games

| Game   | Who uses one sheet                    | Notes                                                                               |
| ------ | ------------------------------------- | ----------------------------------------------------------------------------------- |
| Qwixx  | **One player** (one phone per player) | Four colored rows, penalties. Each player keeps their own sheet on their own phone. |
| Farkle | **Whole table**                       | One person keeps score for everyone, turn by turn. See section 5.1.                 |
| Rummy  | **Whole table**                       | One person keeps score for everyone, hand by hand.                                  |

More games can be added later. Each game is a separate module (see section 8).

### 5.1 Farkle

- The scorekeeper types each turn's points. The app does not calculate points from dice.
- **Add** puts the typed points into a temporary buffer for the current turn. This is for "hot dice": the player has scored all six dice and rolls again.
- **Bank** ends the turn. The buffer plus the typed points become the turn's points.
- **Farkle** ends the turn with 0 points and clears the buffer. The lost points are still shown.
- The buffer is saved like every other entry, so a refresh in the middle of a turn loses nothing.
- When a player reaches 10,000, the other players each get one more turn (the final round). The highest score then wins, and ties have more than one winner. The app marks the game finished.

## 6. Features

### 6.1 Pages

```
/                  Home: start a new game, history of all games
/<game>            Start or play that game, history of that game
/<game>?from=<id>  Start that game with the players of a saved game
/<game>?id=<id>    A specific saved game, loaded with its board and state
```

### 6.2 New-game setup

- The user picks a game, then enters player names. The setup starts with a header in the game's look that says how many players the game allows. Each player is one row: the name field and a remove button. The fields have no visible titles or numbers, because each placeholder already says which player it is. Start stays at the bottom of the screen while the player list is in view. Each field shows a default name, "Player 1", "Player 2", and so on. A field left empty uses its default, so a game can start without typing any name. Two players cannot have the same name. Return in a name field moves to the next field; Return in the last field starts the game.
- A finished game offers New game. It opens the setup with the same players filled in, and the user can change them before Start.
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
- The list sits in a "Saved games" section that starts collapsed each time the page opens and shows how many games it holds. Tapping its title opens and closes it. With no games, the page says there are no games yet.
- **Continue card:** the home page shows one card, above the games, for the newest game that can be opened, is not finished, and was updated in the last 72 hours. It shows the game and each player's score, and opens that game. With no such game, there is no card.
- Each entry shows the game, the date, and a short summary: the scores and, for whole-table games, the winner. A Qwixx entry shows only that player's score, because a Qwixx sheet holds one player.
- Clicking an entry opens that game with its board and state. The user can keep playing it.
- The user can delete an entry. Delete asks for confirmation first. On an open game, Delete is in the top bar menu, away from the controls used during play.
- The user can mark a game as finished. This locks its scores: the board takes no input until the user marks the game in progress again or taps Undo. Undo then only reopens the game and keeps the scores. A finished Farkle game shows no turn box and no current player, and highlights the total of a clear winner. A tie has no highlight. Unfinished games are shown as "in progress". A game whose module detects the end (for example, a Farkle win) is finished automatically.

### 6.5 Undo

- The user can undo their most recent changes, one step at a time.
- Undo works the same way in every game. Game modules do not build their own undo.
- Undo survives a refresh, and leaving the game and coming back in the same tab. It covers up to 100 changes. A new tab, or an app that was closed, starts with an empty undo history. In Farkle, Undo puts the points it takes back into the points field, so a typing mistake is quick to correct. Undo can reverse an automatic finish, such as the last turn of a Farkle game.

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

### 6.8 Look and navigation

- **Top bar:** every page has a top bar that stays visible while the page scrolls. The home page shows the app name. Other pages show their title and a back control that goes up one level: from an open game to that game's page, and from a game's page or the not-found page to the home page. Back works the same when the page was opened from a bookmark.
- **Mobile first:** pages are designed for a phone about 360 px wide and work at 320 px with no sideways scroll. Every control is at least 44 by 44 px. Content stays clear of the notch, rounded corners, and home bar.
- **Color scheme:** home, not found, and the pages of a game without a theme follow the phone's light or dark setting. Dark is used when the phone states no preference.
- **Game themes:** a game module may give four colors: a surface, text on it, an accent, and text on the accent. On the game's page (setup and its saved games) and while one of its games is open, the theme covers the whole page, including the top bar, Undo, the footer, and the browser's address bar where the browser colors it, and looks the same in light and dark. On the home page, the parts that belong to one game use its theme: its tile, the Continue card for one of its games, and its saved games entries. A module may also give small art, such as Farkle's dice, for its tile and setup header. Each text color must reach a 4.5 to 1 contrast ratio on its background. Farkle looks like a dice table: green felt, decorative dice, and a gold accent with a visible marker on the current player.
- **Game rules:** a game module may give its rules. An info icon in the top bar of the game's page and its open games then opens them over the page, so the open game and typed points stay as they were. Farkle's rules follow the Pocket Farkel leaflet: getting into the game, the turn, a scoring table with example dice, hot dice, the final round, and optional rules. The app does not enforce them.
- **Farkle score sheet:** Farkle scores look like the paper sheet the game replaces: one column per player, one row per round filled from the top down, and totals at the bottom. The open game fits the phone's screen: the sheet takes the height that the rest of the page leaves, with empty rows down to the totals, and only the rounds scroll. After every turn it shows the newest rounds, with a shade at its top while older rounds are above. On a screen that is too short, such as a phone on its side, the page scrolls too, and the board's top (rail edge, dice, and names) stays below the top bar until the totals reach it. Short screens leave out the dice. Each player's earlier turns are crossed out. A farkle shows "Farkle" and the points lost. With many players, the sheet scrolls sideways inside its own area, keeps the current player in view, and keeps the round numbers pinned at the left.

How it is styled is in [ADR 0018](decisions/0018-plain-css-and-game-themes-as-variables.md).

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

### 9.1 For the core (answered in `add-scorecard-core`)

| Question           | Answer                                                                                                                                                                  |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scope              | Three changes: the core with Farkle, then export and import, then offline support. See section 10.                                                                      |
| Undo after refresh | Undo survives a refresh, until the tab is closed ([ADR 0026](decisions/0026-undo-survives-a-reload.md)).                                                                |
| Farkle entry       | Points are typed turn by turn, with Add for hot dice, Bank, and Farkle (section 5.1).                                                                                   |
| Farkle win         | Detected. The game is finished automatically after the final round ([ADR 0015](decisions/0015-game-result-derived-from-state.md)). The winning score is 10,000 for now. |
| Delete             | Ask for confirmation first.                                                                                                                                             |
| Duplicate import   | Still open. It is answered in `add-export-import`.                                                                                                                      |

Known technical issues and deferred ideas are tracked in [TODO.md](../TODO.md).

### 9.2 Left to each game module

These questions are answered when each game is built, not now:

- Does the app enforce the game's rules (for example, Qwixx marks left to right and locked rows), or only record what the user taps?
- The exact board layout.
- Game-specific options (for example, a Farkle winning score).
- What the PNG export looks like, if the screen version does not work well as a picture.

## 10. Roadmap

Each item is one OpenSpec change.

1. **`setup-project-foundation`**: this document, decision records, README, AGENTS.md, and a working build, test, and deploy setup with an empty app.
2. **`add-scorecard-core`**: records, autosave, history, undo, and new-game setup, with Farkle as the first game to prove the module contract.
3. **`add-export-import`**: PNG export, JSON export, and JSON import with validation and migration.
4. **`add-offline-support`**: offline use after the first visit, and the persistent storage request.
5. **`add-qwixx`**: the Qwixx one-player sheet.
6. **`add-rummy`**: the Rummy whole-table sheet.
7. Further games, one change each.
