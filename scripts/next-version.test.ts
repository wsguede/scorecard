import { nextVersion } from './next-version.ts';

const december2026 = new Date('2026-12-05T12:00:00Z');

describe('nextVersion', () => {
  describe('CalVer version format', () => {
    it('starts a month at MICRO 0', () => {
      expect(nextVersion(december2026, [])).toBe('v2026.12.0');
    });

    it('pads a one-digit month with a zero', () => {
      expect(nextVersion(new Date('2027-03-01T00:00:00Z'), [])).toBe('v2027.03.0');
    });

    it('uses the UTC date, not the local date', () => {
      // 23:30 on 31 December in UTC-1 is already January in UTC.
      expect(nextVersion(new Date('2027-01-01T00:30:00Z'), ['v2026.12.3'])).toBe('v2027.01.0');
    });
  });

  describe('MICRO counts releases in the month', () => {
    it('adds one to the highest MICRO of the same month', () => {
      expect(nextVersion(december2026, ['v2026.12.0', 'v2026.12.1'])).toBe('v2026.12.2');
    });

    it('compares MICRO as a number', () => {
      expect(nextVersion(december2026, ['v2026.12.10', 'v2026.12.9'])).toBe('v2026.12.11');
    });

    it('resets the counter in a new month', () => {
      expect(nextVersion(new Date('2027-01-15T00:00:00Z'), ['v2026.12.4'])).toBe('v2027.01.0');
    });

    it('ignores tags from other years with the same month', () => {
      expect(nextVersion(december2026, ['v2025.12.7'])).toBe('v2026.12.0');
    });

    it('ignores tags that do not match the version form', () => {
      expect(nextVersion(december2026, ['v1.0.0', 'v2026.12.x', 'v2026.12.01', '2026.12.5'])).toBe(
        'v2026.12.0',
      );
    });
  });
});
