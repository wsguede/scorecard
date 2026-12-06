# Spec Delta

## Purpose

Defines the frame around every page: the top bar and the way back home, the color scheme, and the mobile-first layout rules that every page and game follows.

## ADDED Requirements

### Requirement: Top bar on every page

Every page SHALL show a top bar. The top bar SHALL stay visible while the page scrolls. On the home page it SHALL show the app name. On every other page it SHALL show the page title (the game name, or "Not found") and a back control.

#### Scenario: Home page bar

- **WHEN** the user opens `/`
- **THEN** the top bar shows "Scorecard" and has no back control

#### Scenario: Game page bar

- **WHEN** the user opens `/farkle`
- **THEN** the top bar shows "Farkle" and a back control

### Requirement: Back goes up one level

The back control SHALL go up one level in the page structure, not back in the browser history: from an open game to that game's page, and from a game's page or the not-found page to the home page. It SHALL have an accessible name that names its target.

#### Scenario: From an open game

- **GIVEN** the user opened `/farkle?id=abc` directly from a bookmark
- **WHEN** the user taps the back control
- **THEN** the app shows `/farkle`

#### Scenario: From a game page

- **WHEN** the user is on `/farkle` and taps the back control
- **THEN** the app shows the home page

#### Scenario: From the not-found page

- **WHEN** the user is on an address that matches no game and taps the back control
- **THEN** the app shows the home page

### Requirement: Way back when a game cannot be shown

The back control SHALL work on an open game page that shows "not found", "cannot be opened", or "cannot be shown", and on a page where the game was changed in another tab.

#### Scenario: Back from a game that cannot be opened

- **GIVEN** `/farkle?id=abc` shows that the game cannot be opened
- **WHEN** the user taps the back control
- **THEN** the app shows `/farkle`

#### Scenario: Back after a change in another tab

- **GIVEN** the open game shows that it was changed in another tab, and its controls no longer accept input
- **WHEN** the user taps the back control
- **THEN** the app shows that game's page

### Requirement: Color scheme follows the device

The pages that no game theme covers (home, not found, and the pages of a game without a theme) SHALL use a light look when the device asks for light, and a dark look otherwise, including when the device states no preference. A game theme SHALL look the same in both cases.

#### Scenario: Device set to light

- **GIVEN** the phone is set to a light appearance
- **WHEN** the user opens the home page
- **THEN** the page has a light background with dark text

#### Scenario: Device set to dark

- **GIVEN** the phone is set to a dark appearance
- **WHEN** the user opens the home page
- **THEN** the page has a dark background with light text

#### Scenario: Game theme ignores the setting

- **GIVEN** an open Farkle game
- **WHEN** the phone changes between light and dark appearance
- **THEN** the Farkle page looks the same

### Requirement: Mobile first layout

Every page SHALL be usable on a screen 320 px wide without scrolling sideways. Every control a user taps SHALL be at least 44 by 44 px. Content and controls SHALL stay clear of the phone's notch, rounded corners, and home bar.

#### Scenario: Narrow phone

- **GIVEN** a screen 320 px wide
- **WHEN** the user opens an open Farkle game with 10 players
- **THEN** the page does not scroll sideways and every control can be tapped

#### Scenario: Phone with a notch

- **GIVEN** a phone with a notch, held in landscape
- **WHEN** the user opens any page
- **THEN** no text or control is hidden behind the notch
