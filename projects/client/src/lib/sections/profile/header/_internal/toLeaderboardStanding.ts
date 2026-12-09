import * as m from '$lib/features/i18n/messages.ts';
import type { LeaderboardEntry } from '$lib/requests/models/LeaderboardEntry.ts';
import type { ProfileStatRow } from './ProfileStatRow.ts';

type LeaderboardStandingParams = {
  entries: ReadonlyArray<LeaderboardEntry>;
  slug: string;
};

/**
 * The leaderboard API only answers for the viewer's own circle, so on someone
 * else's profile it can only say where they sit among the people you follow.
 * Empty when you don't follow them.
 */
export function toLeaderboardStanding({
  entries,
  slug,
}: LeaderboardStandingParams): ReadonlyArray<ProfileStatRow> {
  const standing = entries.find(
    (entry) => entry.user.slug === slug && entry.rank != null && !entry.locked,
  );
  if (!standing?.rank) return [];

  return [
    {
      key: standing.key,
      value: m.text_leaderboard_rank({ rank: standing.rank }),
      label: m.stat_label_among_friends(),
      tone: 'tier',
    },
  ];
}
