import type { ComingSoonRowEntry } from './ComingSoonRowEntry.ts';
import type { ComingSoonEntry } from './putFollowedFirst.ts';

const MAX_TITLES_BEFORE_CARD = 2;

const FOLLOW_CARD: ComingSoonRowEntry = {
  key: 'follow-cast-crew',
  type: 'follow-card',
};

export function putFollowCardNearStart(
  entries: ReadonlyArray<ComingSoonEntry>,
): ComingSoonRowEntry[] {
  const position = entries
    .slice(0, MAX_TITLES_BEFORE_CARD)
    .filter((entry) => entry.followedPeople != null).length;

  return [
    ...entries.slice(0, position),
    FOLLOW_CARD,
    ...entries.slice(position),
  ];
}
