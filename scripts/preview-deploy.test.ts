import { readFileSync } from 'node:fs';
import ts from 'typescript';

interface WranglerConfig {
  name: string;
  compatibility_date: string;
  workers_dev: boolean;
  preview_urls?: boolean;
  routes: {
    pattern: string;
    custom_domain: boolean;
    enabled?: boolean;
    previews_enabled?: boolean;
  }[];
  assets: Record<string, unknown>;
}

function readConfig(file: string): WranglerConfig {
  const { config, error } = ts.parseConfigFileTextToJson(file, readFileSync(file, 'utf8'));
  if (error) throw new Error(`${file} is not valid JSONC`);
  return config as WranglerConfig;
}

const workflows = ['.github/workflows/ci.yml', '.github/workflows/preview-cleanup.yml'];

describe('pull request previews', () => {
  it('use their own Worker, not the production one', () => {
    expect(readConfig('wrangler.preview.jsonc').name).toBe('scorecard-dev');
    expect(readConfig('wrangler.jsonc').name).toBe('scorecard');
  });

  it('are served only under scorecard-dev.wsguede.com', () => {
    const config = readConfig('wrangler.preview.jsonc');
    expect(config.routes).toEqual([
      {
        pattern: 'scorecard-dev.wsguede.com',
        custom_domain: true,
        enabled: false,
        previews_enabled: true,
      },
    ]);
    expect(config.workers_dev).toBe(false);
    expect(config.preview_urls).toBe(false);
  });

  it('serve the build the same way as production', () => {
    const preview = readConfig('wrangler.preview.jsonc');
    const production = readConfig('wrangler.jsonc');
    expect(preview.assets).toEqual(production.assets);
    expect(preview.compatibility_date).toBe(production.compatibility_date);
  });

  it.each(workflows)(
    '%s never runs Wrangler with the production config (Production is unchanged)',
    (file) => {
      const commands = readFileSync(file, 'utf8')
        .split('\n')
        .filter((line) => line.includes('npx wrangler'));
      expect(commands.length).toBeGreaterThan(0);
      for (const command of commands) {
        expect(command).toContain('--config wrangler.preview.jsonc');
      }
    },
  );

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
  });

  it('leave production off workers.dev (workers.dev is off)', () => {
    expect(readConfig('wrangler.jsonc').workers_dev).toBe(false);
  });
});
