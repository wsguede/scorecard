# Spec Delta

## ADDED Requirements

### Requirement: Optional theme

A module MAY provide a theme: a surface color, a text color for the surface, an accent color, and a text color for the accent. On the game's page at `/<game>` (setup and that game's saved games) and while one of its games is open, the core SHALL apply the theme to the whole page, including the top bar, the core's own controls, the footer, and the browser's address bar where the browser colors it.

#### Scenario: Theme covers the open game

- **GIVEN** a module with a theme whose surface is green
- **WHEN** the user opens one of its games
- **THEN** the page background, the top bar, the Undo control, and the footer use the theme's colors
- **THEN** a browser that colors its address bar from the page uses the theme's surface color

#### Scenario: Theme covers the game page

- **GIVEN** a module with a theme
- **WHEN** the user opens that game's page at `/<game>`
- **THEN** the top bar, the setup, and the saved games use the theme's colors

#### Scenario: Module without a theme

- **GIVEN** a module that provides no theme
- **WHEN** the user opens its game page or one of its games
- **THEN** the page uses the neutral app look

### Requirement: Theme on the home page

On the home page, the core SHALL apply a module's theme to each part that belongs to one of its games: the game's tile, the Continue card for one of its games, and each saved games entry of that game. The rest of the home page SHALL keep the neutral app look.

#### Scenario: Themed tile on the home page

- **GIVEN** a module with a theme and a module without one
- **WHEN** the user opens the home page
- **THEN** the themed module's tile uses the theme's colors, the other tile and the rest of the page use the neutral app look

#### Scenario: Themed Continue card

- **GIVEN** a recent unfinished game of a module with a theme
- **WHEN** the user opens the home page
- **THEN** the Continue card uses that theme's colors

#### Scenario: Themed saved games entries

- **GIVEN** a saved game of a module with a theme and a saved game of a module without one
- **WHEN** the user opens the saved games section on the home page
- **THEN** the first entry uses the theme's colors and the second uses the neutral app look

### Requirement: Optional art

A module MAY provide art: a small decoration that shows what the game is, for example dice for Farkle. The core SHALL show it in the game's tile on the home page and in the header of the game's setup. The core SHALL hide it from screen readers. Without art, the tile SHALL show the first letter of the game name instead, and the setup header SHALL show no decoration.

#### Scenario: Art in the tile and the setup header

- **GIVEN** a module with art
- **WHEN** the user opens the home page and then the game's page
- **THEN** the art is shown in the game's tile and in the setup header, and screen readers skip it

#### Scenario: Module without art

- **GIVEN** a module that provides no art
- **WHEN** the user opens the home page
- **THEN** its tile shows the first letter of the game name

### Requirement: Readable theme colors

In every registered module's theme, the contrast ratio between the surface and its text color, and between the accent and its text color, SHALL be at least 4.5 to 1, as WCAG 2 measures it.

#### Scenario: Registered themes are readable

- **WHEN** the tests check every theme in the registry
- **THEN** each surface and accent pair has a contrast ratio of at least 4.5 to 1

#### Scenario: Low contrast is caught

- **GIVEN** a test theme with light gray text on a white surface
- **WHEN** its contrast is checked
- **THEN** the check fails
