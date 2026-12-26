## ADDED Requirements

### Requirement: Pull request preview

Each open pull request from a branch of this repository SHALL be deployed to `https://pr-<number>.scorecard-dev.wsguede.com` after its checks pass. A new push SHALL update the same address. The pull request page SHALL link to the preview. A pull request from a fork MUST NOT be deployed.

#### Scenario: Preview after passing checks

- **WHEN** the checks pass for pull request 3
- **THEN** `https://pr-3.scorecard-dev.wsguede.com/` returns the app built from that pull request
- **AND** a deep link such as `https://pr-3.scorecard-dev.wsguede.com/farkle` returns the app
- **AND** the pull request page links to the preview

#### Scenario: Failed checks

- **WHEN** the checks fail for a pull request
- **THEN** no preview is deployed for that commit

#### Scenario: Pull request from a fork

- **WHEN** a pull request is opened from a fork
- **THEN** the checks run
- **AND** no preview is deployed

### Requirement: Previews are separate from production

A preview deploy MUST NOT change the production site. Previews SHALL tell search engines not to index them.

#### Scenario: Production is unchanged

- **WHEN** a preview is deployed or deleted
- **THEN** `https://scorecard.wsguede.com` still serves the latest release

#### Scenario: Not indexed

- **WHEN** a preview page is requested
- **THEN** the response has the header `X-Robots-Tag: noindex`

### Requirement: Preview removed when the pull request closes

When a pull request is merged or closed, its preview SHALL be deleted.

#### Scenario: Merged pull request

- **WHEN** pull request 3 is merged
- **THEN** its preview is deleted

## MODIFIED Requirements

### Requirement: Release on every push to main

Every push to `main` SHALL start one release run. The run SHALL check the code, deploy the site, and create a release, in that order. Pushes to other branches and pull requests MUST NOT deploy to the production site and MUST NOT create a release.

#### Scenario: Merge to main is released

- **WHEN** a pull request is merged to `main`
- **THEN** a release run starts for the new `main` commit
- **AND** the site is deployed and a GitHub release is created for that commit

#### Scenario: Branch push does not deploy

- **WHEN** a commit is pushed to a branch other than `main`
- **THEN** the checks run
- **AND** the production site is unchanged and no release is created

### Requirement: One site address

The production site SHALL be served at `https://scorecard.wsguede.com` over HTTPS. The `workers.dev` address MUST NOT serve the site, because saved games belong to one address and a second address would split them. Pull request previews have their own addresses and are for review only.

#### Scenario: Custom domain serves the app

- **WHEN** a release run has deployed
- **THEN** `https://scorecard.wsguede.com/` returns the app
- **AND** a deep link such as `https://scorecard.wsguede.com/farkle` returns the app

#### Scenario: workers.dev is off

- **WHEN** a release run has deployed
- **THEN** `https://scorecard.wsguede.workers.dev/` does not return the app
