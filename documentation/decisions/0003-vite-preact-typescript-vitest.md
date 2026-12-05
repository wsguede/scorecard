# 0003. Vite, Preact, and TypeScript, tested with Vitest

- Status: Accepted
- Date: 2026-12-05

## Context

Each game has its own custom layout, so the app has many interactive views. The project requires tests to be written first. Imported JSON files must be checked against the record shape.

## Decision

- **Vite** builds the app and runs the dev server.
- **Preact** renders the views. It works like React but is about 4 KB.
- **preact-iso** handles routing and lazy-loads each game module.
- **TypeScript** in strict mode.
- **Vitest** with jsdom and Testing Library runs the tests.
- **ESLint** and **Prettier** check code and format it.
- **npm** is the package manager.

## Alternatives considered

- Plain HTML and JavaScript with no build step: nothing to update, but custom layouts mean a lot of repetitive DOM code, and testing is awkward.
- Svelte: just as suitable. Preact was chosen for its React-like model, which more developers and tools know.
- React: works, but is larger than needed for this app.
- pnpm: not installed on the development machine; npm is enough.

## Consequences

- There is a build step. Cloudflare serves the `dist/` folder.
- Dependencies need updates from time to time.
- Tests and types catch errors in scoring rules and imported files early.
