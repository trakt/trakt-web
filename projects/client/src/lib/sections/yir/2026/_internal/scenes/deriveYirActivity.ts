import type { YirDetail } from '$lib/requests/models/YirDetail.ts';

type YirActivityKind = 'ratings' | 'comments' | 'lists';

type YirActivity = Readonly<{
  kind: YirActivityKind;
  count: number;
}>;

export function deriveYirActivity(
  stats: YirDetail['stats']['all'],
): ReadonlyArray<YirActivity> {
  const activity: ReadonlyArray<YirActivity> = [
    { kind: 'ratings', count: stats.ratingsCounts.total },
    { kind: 'comments', count: stats.commentsCounts.total },
    { kind: 'lists', count: stats.listsCounts.total },
  ];

  return activity.filter((entry) => entry.count > 0);
}
