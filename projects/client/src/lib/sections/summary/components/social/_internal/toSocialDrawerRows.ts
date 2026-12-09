import type { MediaSocial } from '$lib/requests/models/MediaSocial.ts';
import type { RecommendedBy } from '$lib/requests/models/RecommendedBy.ts';
import type { SocialDrawerRow } from '../models/SocialDrawerRow.ts';

type ToSocialDrawerRowsProps = {
  entries: ReadonlyArray<MediaSocial>;
  recommendedBy: RecommendedBy | Nil;
};

/**
 * One row per person. Whoever shared the title with you leads, with their own
 * activity folded into the same row; everyone else follows in the feed's order.
 */
export function toSocialDrawerRows({
  entries,
  recommendedBy,
}: ToSocialDrawerRowsProps) {
  const sharers = new Map(
    (recommendedBy?.users ?? []).map((user) => [user.id, user]),
  );
  const activityByUser = new Map(
    entries.map((entry) => [entry.user.id, entry]),
  );

  const shared: SocialDrawerRow[] = [...sharers.values()].map((user) => ({
    key: `shared-${user.key}`,
    user,
    activity: activityByUser.get(user.id) ?? null,
    isShared: true,
  }));

  const rest: SocialDrawerRow[] = entries
    .filter((entry) => !sharers.has(entry.user.id))
    .map((entry) => ({
      key: entry.key,
      user: entry.user,
      activity: entry,
      isShared: false,
    }));

  return { shared, otherSharers: recommendedBy?.otherCount ?? 0, rest };
}
