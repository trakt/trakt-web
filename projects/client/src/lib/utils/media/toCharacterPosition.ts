import type { CrewPosition } from '$lib/requests/models/CrewPosition.ts';

const WELL_KNOWN_ROLES: Partial<
  Record<CrewPosition, (value: string) => boolean>
> = {
  self: (value: string) => {
    const patterns = ['self (', 'self -'];
    return patterns.some((p) => value.startsWith(p));
  },
  narrator: (value: string) => {
    const patterns = ['narrator ('];
    return patterns.some((p) => value.startsWith(p));
  },
  unknown: (value: string) => {
    return value.trim() === '';
  },
};

export function toCharacterPosition(value: string): CrewPosition {
  const character = value.toLowerCase();

  const wellKnownRole = Object.entries(WELL_KNOWN_ROLES).find(
    ([role, isMatch]) => character === role || isMatch(character),
  )?.[0] as CrewPosition | undefined;

  return wellKnownRole ?? 'acting';
}
