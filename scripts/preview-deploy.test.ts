import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import ts from 'typescript';

interface WranglerConfig {
  name: string;
  compatibility_date: string;
  workers_dev: boolean;
  preview_urls?: boolean;
  previews?: Record<string, unknown>;
  routes: {
    pattern: string;
    custom_domain: boolean;
    enabled?: boolean;
    previews_enabled?: boolean;
  }[];
}

function readConfig(file: string): WranglerConfig {
  const { config, error } = ts.parseConfigFileTextToJson(file, readFileSync(file, 'utf8'));
  if (error) throw new Error(`${file} is not valid JSONC`);
  return config as WranglerConfig;
}

const workflows = ['.github/workflows/ci.yml', '.github/workflows/preview-cleanup.yml'];

describe('pull request previews', () => {
  const config = readConfig('wrangler.jsonc');

  // One Worker, so the Cloudflare token needs access to that Worker only (ADR 0023).
  it('use the production Worker and its config', () => {
    expect(config.name).toBe('scorecard');
    expect(existsSync('wrangler.preview.jsonc')).toBe(false);
    // `wrangler preview` needs this block.
    expect(config.previews).toEqual({});
  });

  it('are served only under scorecard-dev.wsguede.com, which never serves production', () => {
    expect(config.routes).toEqual([
      { pattern: 'scorecard.wsguede.com', custom_domain: true },
      {
        pattern: 'scorecard-dev.wsguede.com',
        custom_domain: true,
        enabled: false,
        previews_enabled: true,
      },
    ]);
    expect(config.preview_urls).toBe(false);
  });

  // `wrangler deploy` changes the live site. `wrangler preview` does not.
  it.each(workflows)('%s never deploys to production (Production is unchanged)', (file) => {
    const commands = readFileSync(file, 'utf8')
      .split('\n')
      .filter((line) => !line.trim().startsWith('#') && /wrangler|npm run deploy/.test(line));
    expect(commands.length).toBeGreaterThan(0);
    for (const command of commands) {
      expect(command).toMatch(/npx wrangler preview (delete )?--name "\$PREVIEW_NAME"/);
    }
  });

  it.each(workflows)('%s skips pull requests from forks (Pull request from a fork)', (file) => {
    expect(readFileSync(file, 'utf8')).toContain(
      'github.event.pull_request.head.repo.full_name == github.repository',
    );
  });

  const ci = readFileSync('.github/workflows/ci.yml', 'utf8');
  const previewJob = ci.slice(ci.indexOf('\n  preview:\n'));

  it('wait for the checks (Failed checks)', () => {
    expect(previewJob).toMatch(/^ {4}needs: check$/m);
  });

  it('leave the checks on for every pull request (Pull request from a fork)', () => {
    const checkJob = ci.slice(ci.indexOf('\n  check:\n'), ci.indexOf('\n  preview:\n'));
    expect(checkJob).toMatch(/run: npm run check$/m);
    expect(checkJob).not.toMatch(/^\s+if:/m);
  });

  it.each(workflows)('%s names the preview after the pull request', (file) => {
    const text = readFileSync(file, 'utf8');
    expect(text).toContain('PREVIEW_NAME: pr-${{ github.event.pull_request.number }}');
  });

  it('link from the pull request page (Preview after passing checks)', () => {
    expect(previewJob).toMatch(
      /^ {4}environment:\n {6}name: preview\n {6}url: \$\{\{ steps\.preview\.outputs\.url \}\}$/m,
    );
    expect(previewJob).toMatch(/^ {8}id: preview$/m);
    expect(previewJob).toContain('echo "url=$url" >> "$GITHUB_OUTPUT"');
  });

  it('run for pull requests only (Branch push does not deploy)', () => {
    expect(previewJob).toMatch(/^ {4}if: github\.event_name == 'pull_request' &&/m);
    // The check job, which also runs on a push, deploys nothing.
    expect(ci.slice(0, ci.indexOf('\n  preview:\n'))).not.toMatch(/npx wrangler/);
  });

  it('ask search engines to skip them (Not indexed)', () => {
    expect(previewJob).toMatch(/X-Robots-Tag: noindex.*> dist\/_headers/);
  });

  it('are deleted when the pull request closes (Merged pull request)', () => {
    const cleanup = readFileSync('.github/workflows/preview-cleanup.yml', 'utf8');
    expect(cleanup).toMatch(/^ {4}types: \[closed\]$/m);
    expect(cleanup).toMatch(/npx wrangler preview delete .*--skip-confirmation/);
  });

  /** Runs the cleanup step's own script, with an `npx` that prints `output` and exits with `code`. */
  function runCleanup(output: string, code: number) {
    const text = readFileSync('.github/workflows/preview-cleanup.yml', 'utf8');
    const script = text.slice(text.indexOf('run: |\n') + 'run: |\n'.length).replace(/^ {10}/gm, '');
    const bin = mkdtempSync(join(tmpdir(), 'npx-'));
    try {
      writeFileSync(join(bin, 'npx'), `#!/bin/sh\necho '${output}' >&2\nexit ${code}\n`);
      chmodSync(join(bin, 'npx'), 0o755);
      return spawnSync('bash', ['-e', '-c', script], {
        env: { PATH: `${bin}:${process.env['PATH']}`, PREVIEW_NAME: 'pr-3' },
        encoding: 'utf8',
      });
    } finally {
      rmSync(bin, { recursive: true });
    }
  }

  it.each([
    ['the preview was deleted', 'deleted successfully', 0, 0],
    ['there was no preview, because the checks never passed', 'Not found [code: 10025]', 1, 0],
    ['no preview was ever deployed', 'Worker does not exist [code: 10007]', 1, 0],
    ['Cloudflare refused', 'Authentication error [code: 10000]', 1, 1],
  ])('cleanup when %s', (_, output, code, expected) => {
    expect(runCleanup(output, code).status).toBe(expected);
  });

  it('leave production off workers.dev (workers.dev is off)', () => {
    expect(readConfig('wrangler.jsonc').workers_dev).toBe(false);
  });
});
