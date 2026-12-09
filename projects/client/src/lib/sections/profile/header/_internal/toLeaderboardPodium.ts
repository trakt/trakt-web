import type { LeaderboardEntry } from '$lib/requests/models/LeaderboardEntry.ts';
import { toDisplayableName } from '$lib/utils/profile/toDisplayableName.ts';
import type { LeaderboardPlace } from './LeaderboardPlace.ts';
import { toProfileTier } from './toProfileTier.ts';

const PODIUM_SIZE = 3;

/** The top three ranked people in the viewer's leaderboard. */
export function toLeaderboardPodium(
  entries: ReadonlyArray<LeaderboardEntry>,
): ReadonlyArray<LeaderboardPlace> {
  return entries
    .filter((entry) => entry.rank != null && !entry.locked)
    .toSorted((a, b) => (a.rank ?? 0) - (b.rank ?? 0))
    .slice(0, PODIUM_SIZE)
    .map((entry, index) => ({
      key: entry.key,
      rank: entry.rank ?? index + 1,
      name: toDisplayableName(entry.user),
      avatar: entry.user.avatar,
      tier: toProfileTier({
        isVip: entry.user.isVip,
        isDirector: entry.user.isDirector,
        veteran: entry.user.isVip ? entry.user.veteran : null,
      }),
      member: {
        ...entry.user,
        veteran: entry.user.isVip ? entry.user.veteran : null,
      },
    }));
}
