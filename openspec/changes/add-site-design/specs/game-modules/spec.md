# Spec Delta

## ADDED Requirements

### Requirement: Optional theme

A module MAY provide a theme: a surface color, a text color for the surface, an accent color, and a text color for the accent. While one of its games is open, the core SHALL apply the theme to the whole page, including the top bar and the core's own controls. Setup and history pages SHALL keep the neutral app look.

#### Scenario: Theme covers the open game

- **GIVEN** a module with a theme whose surface is green
- **WHEN** the user opens one of its games
- **THEN** the page background, the top bar, and the Undo control use the theme's colors

#### Scenario: Not on the setup page

- **GIVEN** a module with a theme
- **WHEN** the user opens that game's page at `/<game>`
- **THEN** the page uses the neutral app look

#### Scenario: Module without a theme

- **GIVEN** a module that provides no theme
- **WHEN** the user opens one of its games
- **THEN** the page uses the neutral app look

### Requirement: Readable theme colors

In every registered module's theme, the contrast ratio between the surface and its text color, and between the accent and its text color, SHALL be at least 4.5 to 1, as WCAG 2 measures it.

#### Scenario: Registered themes are readable

- **WHEN** the tests check every theme in the registry
- **THEN** each surface and accent pair has a contrast ratio of at least 4.5 to 1

#### Scenario: Low contrast is caught

- **GIVEN** a test theme with light gray text on a white surface
- **WHEN** its contrast is checked
- **THEN** the check fails
