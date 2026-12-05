import type { UnreadableReason } from './records/types';

export const unreadableMessage: Record<UnreadableReason, string> = {
  'newer-version': 'This game was saved by a newer version of the app and cannot be opened here.',
  'unknown-game': 'This game type is not known to this version of the app.',
  invalid: 'This game cannot be opened. Its saved data is not valid.',
};

/** "Ann", "Ann and Bob", "Ann, Bob, and Cy". */
export function joinNames(names: readonly string[]): string {
  if (names.length <= 2) return names.join(' and ');
  return `${names.slice(0, -1).join(', ')}, and ${names.at(-1)}`;
}

/** "Winner: Ann" or "Winners: Ann and Bob". */
export function winnersText(names: readonly string[]): string {
  return `${names.length === 1 ? 'Winner' : 'Winners'}: ${joinNames(names)}`;
}
