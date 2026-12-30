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

## Releases and deploys

The site is live at <https://scorecard.wsguede.com>. It is served as static files from Cloudflare Workers, on the free plan. The settings are in `wrangler.jsonc`.

Every push to `main` is released automatically. The Release workflow (`.github/workflows/release.yml`) does three things, in this order:

1. Runs `npm run check`.
2. Deploys the site to Cloudflare.
3. Creates a GitHub release with notes that list the changes since the last release.

If a step fails, the later steps do not run, so every release matches a deploy that went live. Runs wait for each other, so two quick merges cannot get the same version.

### Version numbers

Releases use calendar versioning in the form `vYYYY.MM.MICRO`, for example `v2026.12.0`. `YYYY.MM` is the year and month (UTC) of the release. `MICRO` counts the releases in that month and starts again at 0 each month. The version is stored only as a Git tag. The Cloudflare deploy carries the same version, so you can match a live deploy to its release. The footer on every page also shows it, for example `Version v2026.12.0`. The release workflow passes the version to the build as `VITE_APP_VERSION`. Any other build, such as the dev server, shows `Development version`. See [ADR 0016](documentation/decisions/0016-continuous-deploy-with-calver-releases.md).

To see the next version, run:

```sh
node scripts/next-version.ts
```

### Set up the release workflow

You do this once per repository. Do the Cloudflare and GitHub dashboard steps in a browser on your own computer.

1. In the Cloudflare dashboard, open **Workers & Pages**.
2. Copy the **Account ID**.
3. Open **My Profile**, then **API Tokens**.
4. Select **Create Token**.
5. Select the **Edit Cloudflare Workers** template.
6. Under **Account Resources**, include your account.
7. Under **Zone Resources**, include the `wsguede.com` zone.
8. Create the token and copy it.
9. In the GitHub repository, open **Settings**, then **Secrets and variables**, then **Actions**.
10. Add the repository secret `CLOUDFLARE_API_TOKEN` with the token.
11. Add the repository secret `CLOUDFLARE_ACCOUNT_ID` with the account ID.
12. Open **Settings**, then **Environments**.
13. Create an environment named `production`.
14. Under **Deployment branches and tags**, allow only `main`.

The release and the pull request previews use the same two secrets ([ADR 0022](documentation/decisions/0022-one-cloudflare-token-as-repository-secrets.md)). Do not add them to an environment too: an environment secret wins over a repository secret with the same name.

**Caution:** Do not create a `scorecard` DNS record in the `wsguede.com` zone by hand. The deploy creates it. A record that already exists makes the deploy fail.

The template gives the token access to every Worker in the account. After the first deploy has created the `scorecard` Worker, you can limit the token to that Worker with the **Editor** role. Keep **Workers Routes Write** for the `wsguede.com` zone.

If a deploy fails with a permission error on the zone, edit the token. Add **Zone → DNS → Edit** for `wsguede.com`.

### Deploy by hand

Use this only if the Release workflow cannot run. A deploy by hand creates no release. Its footer shows `Development version`. These steps work on a server with no browser, because they use the API token instead of `wrangler login`.

1. Go to the project folder.
2. Read the token into the shell, without saving it in the shell history:

   ```sh
   read -rs 'CLOUDFLARE_API_TOKEN?API token: '
   ```

3. Paste the token, then press Enter.
4. Export the token:

   ```sh
   export CLOUDFLARE_API_TOKEN
   ```

5. Set the account ID:

   ```sh
   export CLOUDFLARE_ACCOUNT_ID=<account-id>
   ```

6. Deploy the site:

   ```sh
   npm run deploy
   ```

7. Remove the token from the shell:

   ```sh
   unset CLOUDFLARE_API_TOKEN
   ```

The `read` command in step 2 is for zsh. In bash, use `read -rsp 'API token: ' CLOUDFLARE_API_TOKEN`.

To check a deploy without uploading anything, run `npm run build` and then `npx wrangler deploy --dry-run`.

### Roll back

- To undo a change, revert its commit on `main`. The revert is released like any other change.
- To go back fast, open the Worker in the Cloudflare dashboard and roll back to an earlier version.
- To stop automatic deploys, disable the Release workflow in the repository's **Actions** tab.

If the release step fails after a good deploy, the live site has no matching release. Run the failed job again only if no newer run has deployed. Otherwise, the next push to `main` gets the next version.

## Pull request previews

Each pull request is deployed to its own address, so you can see a change on a phone before you merge it. For example, pull request 3 is at `https://pr-3.scorecard-dev.wsguede.com`. The pull request page links to it.

The preview is deployed after the checks pass, and each new push updates it. It is deleted when the pull request closes. Games saved in a preview stay in that preview. Pull requests from forks get no preview.

Previews are public. They are Worker Previews of the production Worker, and they do not change the live site. See [ADR 0023](documentation/decisions/0023-previews-on-the-production-worker.md).

### Set up previews

Previews use the same repository secrets as the release. Do steps 1 to 11 of [Set up the release workflow](#set-up-the-release-workflow) first. GitHub creates the `preview` environment on the first run.

Then add the preview domain once. A release also adds it from `wrangler.jsonc`, but previews need it before the first merge.

1. In the Cloudflare dashboard, open **Workers & Pages**.
2. Select the `scorecard` Worker.
3. Open the **Domains** tab.
4. Under **Custom Domains and Routes**, select **Add Domain**.
5. Enter `scorecard-dev.wsguede.com`.
6. For **Enable for**, select only **Preview**.
7. Select **Add domain**.

If a preview failed because the secrets or the domain were missing:

1. Add what was missing.
2. Open the latest CI run of the pull request.
3. Select **Re-run failed jobs**.

**Caution:** Do not create a `scorecard-dev` DNS record in the `wsguede.com` zone by hand. Cloudflare creates it with the domain.

Cloudflare makes the certificate after the first preview deploy. Until it is ready, the browser shows a security error for the preview address.

## Continuous integration

The CI workflow (`.github/workflows/ci.yml`) runs `npm run check` on every pull request and on every push to a branch other than `main`. On a pull request, it then deploys a [preview](#pull-request-previews). Pushes to `main` are checked by the Release workflow.
