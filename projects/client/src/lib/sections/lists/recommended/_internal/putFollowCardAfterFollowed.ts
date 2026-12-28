import type { ComingSoonRowEntry } from './ComingSoonRowEntry.ts';
import type { ComingSoonEntry } from './putFollowedFirst.ts';

const FOLLOW_CARD: ComingSoonRowEntry = {
  key: 'follow-cast-crew',
  type: 'follow-card',
};

export function putFollowCardAfterFollowed(
  entries: ReadonlyArray<ComingSoonEntry>,
): ComingSoonRowEntry[] {
  const isFollowed = (entry: ComingSoonEntry) => entry.followedPeople != null;

  return [
    ...entries.filter(isFollowed),
    FOLLOW_CARD,
    ...entries.filter((entry) => !isFollowed(entry)),
  ];
}
