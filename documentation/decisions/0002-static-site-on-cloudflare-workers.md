# 0002. Static site on Cloudflare Workers static assets

- Status: Accepted
- Date: 2026-12-05

## Context

The app keeps all data on the user's device and has no accounts. It needs cheap, fast hosting that serves the same files to everyone. Deep links such as `/qwixx?id=...` must load the app.

## Decision

The app is a static site with no backend. It is deployed to Cloudflare Workers using static assets only (no Worker script). `wrangler.jsonc` sets `not_found_handling: "single-page-application"`, so every unknown path returns `index.html` and the app's router takes over.

## Alternatives considered

- Cloudflare Pages: works just as well for this, but Cloudflare now points new projects to Workers static assets, and new features land there first.
- A backend with a database: would allow sync and accounts, which are non-goals. It adds cost, operations work, and privacy concerns.

## Consequences

- Hosting is free at this scale and needs no operations work.
- No data leaves the device, so there is nothing to secure on a server.
- Sync between devices is not possible without a future backend. JSON export and import is the way to move a game.
