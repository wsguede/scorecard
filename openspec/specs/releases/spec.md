# releases Specification

## Purpose

Defines how a change merged to `main` is checked, deployed to Cloudflare, and recorded as a numbered GitHub release, how release versions are formed, how the app shows its version, and at which address the site is served.

## Requirements

### Requirement: Release on every push to main

Every push to `main` SHALL start one release run. The run SHALL check the code, deploy the site, and create a release, in that order. Pushes to other branches and pull requests MUST NOT deploy or release.

#### Scenario: Merge to main is released

- **WHEN** a pull request is merged to `main`
- **THEN** a release run starts for the new `main` commit
- **AND** the site is deployed and a GitHub release is created for that commit

#### Scenario: Branch push does not deploy

- **WHEN** a commit is pushed to a branch other than `main`
- **THEN** the checks run
- **AND** nothing is deployed and no release is created

### Requirement: Failed checks stop the release

If the checks (lint, typecheck, tests, build) fail, the run MUST NOT deploy and MUST NOT create a release.

#### Scenario: Failing test blocks deploy

- **WHEN** a push to `main` has a failing test
- **THEN** the run fails before the deploy step
- **AND** the live site and the release list are unchanged

### Requirement: Release only after a successful deploy

A release and its tag SHALL be created only after the deploy succeeds. A failed deploy MUST NOT create a release, so every release matches a version that went live.

#### Scenario: Deploy failure leaves no release

- **WHEN** the checks pass but the Cloudflare deploy fails
- **THEN** no tag and no release are created

### Requirement: CalVer version format

A release version SHALL have the form `vYYYY.MM.MICRO`. `YYYY` is the four-digit UTC year and `MM` is the two-digit UTC month (`01` to `12`) when the version is chosen. `MICRO` is a whole number with no leading zeros.

#### Scenario: First release of a month

- **WHEN** a release is made on 2026-12-05 (UTC) and no tag for `v2026.12` exists
- **THEN** its version is `v2026.12.0`

#### Scenario: Month with one digit

- **WHEN** the first release of March 2027 (UTC) is made
- **THEN** its version is `v2027.03.0`

### Requirement: MICRO counts releases in the month

`MICRO` SHALL be one more than the highest `MICRO` among existing tags for the same year and month, compared as numbers. It SHALL start at 0 in each new month. Tags that do not match the version form MUST be ignored.

#### Scenario: Later release in the same month

- **WHEN** tags `v2026.12.0` and `v2026.12.1` exist and a release is made in December 2026
- **THEN** its version is `v2026.12.2`

#### Scenario: Numeric comparison

- **WHEN** tags `v2026.12.9` and `v2026.12.10` exist and a release is made in December 2026
- **THEN** its version is `v2026.12.11`

#### Scenario: New month resets the counter

- **WHEN** tag `v2026.12.4` exists and the first release of January 2027 is made
- **THEN** its version is `v2027.01.0`

#### Scenario: Unrelated tags are ignored

- **WHEN** tags `v1.0.0`, `v2026.12.x`, and `v2026.12.01` exist and a release is made in December 2026
- **THEN** its version is `v2026.12.0`

### Requirement: Release records the deploy

Each GitHub release SHALL be tagged with its version on the deployed commit and SHALL have notes listing the changes since the previous release. The Cloudflare deploy SHALL carry the same version, so a live deploy can be traced to its release.

#### Scenario: Release and deploy share a version

- **WHEN** the release run for version `v2026.12.2` succeeds
- **THEN** the tag `v2026.12.2` points to the deployed `main` commit
- **AND** the GitHub release `v2026.12.2` has notes for the changes since the previous release
- **AND** the Cloudflare deploy is labelled `v2026.12.2`

### Requirement: One release run at a time

Release runs SHALL run one at a time, in the order of the pushes. A new push MUST NOT cancel a run that is in progress.

#### Scenario: Two quick merges

- **WHEN** two pull requests are merged to `main` within a minute
- **THEN** the second release run waits for the first to finish
- **AND** the two releases get different versions, the second one higher

### Requirement: One site address

The deployed site SHALL be served at `https://scorecard.wsguede.com` over HTTPS. The `workers.dev` address MUST NOT serve the site, because saved games belong to one address and a second address would split them.

#### Scenario: Custom domain serves the app

- **WHEN** a release run has deployed
- **THEN** `https://scorecard.wsguede.com/` returns the app
- **AND** a deep link such as `https://scorecard.wsguede.com/farkle` returns the app

#### Scenario: workers.dev is off

- **WHEN** a release run has deployed
- **THEN** `https://scorecard.wsguede.workers.dev/` does not return the app

### Requirement: App shows its version

Every page of the app SHALL show a footer with the version it was built as. A build made by a release run SHALL show its release version. A build made any other way (dev server, tests, deploy by hand) SHALL show that it is a development version.

#### Scenario: Released build shows its version

- **WHEN** the site deployed by release `v2026.12.2` is open on any page, including a game page
- **THEN** the footer shows `Version v2026.12.2`

#### Scenario: Other builds say development

- **WHEN** the app runs from `npm run dev` or a build made outside a release run
- **THEN** the footer shows `Development version`
