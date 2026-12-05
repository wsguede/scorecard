# 0017. One site address: scorecard.wsguede.com

- Status: Accepted
- Date: 2026-12-05

## Context

Saved games live in the browser's `localStorage` ([ADR 0006](0006-localstorage-index-plus-record-keys.md)). The browser keeps a separate `localStorage` for each origin (scheme, host, and port). If the same app is served at two addresses, a game saved at one address does not appear at the other, and a user who switches loses sight of their history.

Cloudflare serves a Worker at a `workers.dev` address by default. The domain `wsguede.com` is already on Cloudflare.

## Decision

The site is served at one address: `https://scorecard.wsguede.com`. It is a Cloudflare Custom Domain, set in `wrangler.jsonc`, so Cloudflare creates the DNS record and the certificate on deploy. The `workers.dev` address is turned off (`"workers_dev": false`).

## Alternatives considered

- Keep the `workers.dev` address only: free and works, but the address is tied to the Cloudflare account name, and changing it later would strand saved games.
- Serve both addresses: splits saved games between two origins, as described above.
- Add the domain in the Cloudflare dashboard: Wrangler would not know about it, and a local or CI deploy could disagree with the dashboard.

## Consequences

- Users have one address to bookmark and one place where their games are saved.
- Changing the address later is costly: it needs a way to move saved games (for example JSON export and import) and a redirect from the old address.
- The API token needs Workers Routes: Edit on the `wsguede.com` zone.
- A `scorecard` DNS record created by hand in that zone makes the deploy fail.
