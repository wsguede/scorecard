/// <reference types="node" />
/**
 * Works out the next release version (CalVer `vYYYY.MM.MICRO`, UTC).
 * See the `releases` spec and ADR 0016.
 *
 * Run directly to print the next version from this repository's tags:
 *   node scripts/next-version.ts
 */
import { execFileSync } from 'node:child_process';

const VERSION_TAG = /^v(\d{4})\.(\d{2})\.(0|[1-9]\d*)$/;

export function nextVersion(now: Date, tags: readonly string[]): string {
  const year = String(now.getUTCFullYear());
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');

  let micro = 0;
  for (const tag of tags) {
    const match = VERSION_TAG.exec(tag);
    if (match && match[1] === year && match[2] === month) {
      micro = Math.max(micro, Number(match[3]) + 1);
    }
  }

  return `v${year}.${month}.${micro}`;
}

if (import.meta.main) {
  const tags = execFileSync('git', ['tag', '--list', 'v*'], { encoding: 'utf8' })
    .split('\n')
    .map((tag) => tag.trim())
    .filter(Boolean);
  console.log(nextVersion(new Date(), tags));
}
