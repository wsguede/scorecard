<p align="center"><img src="public/icons/icon-medium-192.png" alt="Scorecard icon: a score sheet with colored rows of crossed-off boxes, and a die" width="128" height="128" /></p>

# Scorecard

Scorecard is a website for keeping score at table games such as Qwixx, Farkle, and Rummy. Each game has its own scorecard that looks like the paper sheet. Your games save automatically on your device, so a refresh or a closed browser loses nothing. You can reopen past games, share a game as a picture, and back it up or move it as a JSON file.

The app has no accounts and no server. Everything stays in your browser. It is hosted as a static site on Cloudflare.

> **Status:** early. The project base is in place. The scorecard features and the first games are planned. See the [roadmap](documentation/prd.md#10-roadmap).

## Documentation

- [Product requirements (PRD)](documentation/prd.md): what the app does and why.
- [Decision records](documentation/decisions/README.md): why it is built this way.
- [AGENTS.md](AGENTS.md): file structure and working rules for contributors and coding agents.
- `openspec/`: specs and planned changes ([OpenSpec](https://github.com/Fission-AI/OpenSpec)).

## Requirements

- Node.js 26 or later (the version is in `.nvmrc`)
- npm (comes with Node.js)

## Get started

1. Clone the repository.
2. Go into the project folder.
3. Install the dependencies:

   ```sh
   npm install
   ```

4. Start the dev server:

   ```sh
   npm run dev
   ```

5. Open the address that the dev server shows (usually `http://localhost:5173`).

## Commands

| Command              | What it does                                                        |
| -------------------- | ------------------------------------------------------------------- |
| `npm run dev`        | Starts the dev server with live reload.                             |
| `npm test`           | Runs all tests once.                                                |
| `npm run test:watch` | Runs tests again each time a file changes.                          |
| `npm run typecheck`  | Checks TypeScript types.                                            |
| `npm run lint`       | Checks the code with ESLint.                                        |
| `npm run format`     | Formats all files with Prettier.                                    |
| `npm run build`      | Checks types and builds the site into `dist/`.                      |
| `npm run preview`    | Serves the built `dist/` folder locally.                            |
| `npm run check`      | Runs lint, typecheck, tests, and build. Run it before every commit. |
| `npm run deploy`     | Builds the site and deploys it to Cloudflare.                       |

## App icon

The icon source is `public/icons/icon.svg`. The PNG sizes and `public/favicon.ico` are rendered from it:

| File                                 | Size              |
| ------------------------------------ | ----------------- |
| `public/favicon.ico`                 | 16, 32, and 48 px |
| `public/icons/icon-small-64.png`     | 64 px             |
| `public/icons/icon-medium-192.png`   | 192 px            |
| `public/icons/icon-large-512.png`    | 512 px            |
| `public/icons/icon-x-large-1024.png` | 1024 px           |

If you change the SVG, render the sizes again and keep the file names.

## Testing

Tests are written before the code. Test files sit next to the code they test, for example `registry.ts` and `registry.test.ts`. See [AGENTS.md](AGENTS.md#testing-strategy) for the full approach.

## Deploy to Cloudflare

The site deploys to Cloudflare Workers as static files. The settings are in `wrangler.jsonc`. You need a Cloudflare account.

1. Log in to Cloudflare:

   ```sh
   npx wrangler login
   ```

2. Deploy the site:

   ```sh
   npm run deploy
   ```

3. Open the `workers.dev` address that Wrangler shows.

To check the deploy without uploading anything, run `npm run build` and then `npx wrangler deploy --dry-run`.

## Continuous integration

The GitHub Actions workflow in `.github/workflows/ci.yml` runs `npm run check` on every push and pull request. It runs only after the repository has a GitHub remote.

To add a GitHub remote:

1. Create an empty repository on GitHub.
2. Add it as the remote:

   ```sh
   git remote add origin <repository-url>
   ```

3. Push the main branch:

   ```sh
   git push -u origin main
   ```
