import type { YirDetail } from '$lib/requests/models/YirDetail.ts';
import type { YirHotTake } from './YirHotTake.ts';
import type { YirHotTakes } from './YirHotTakes.ts';

const HOT_LIMIT = 3;

type DeriveYirHotTakesParams = {
  topRated: YirDetail['topRated'];
};

const oneDecimal = (value: number) => Math.round(value * 10) / 10;

function toHotTake(
  item: YirDetail['topRated']['shows'][number],
): YirHotTake | null {
  const traktScore = item.entry.rating;
  if (traktScore == null || traktScore <= 0) return null;

  const trakt = oneDecimal(traktScore * 10);
  return {
    entry: item.entry,
    yours: item.rating,
    trakt,
    diff: oneDecimal(item.rating - trakt),
  };
}

export function deriveYirHotTakes({
  topRated,
}: DeriveYirHotTakesParams): YirHotTakes {
  const items = [...topRated.shows, ...topRated.movies]
    .map(toHotTake)
    .filter((item): item is YirHotTake => item !== null);

  const hot = items
    .filter((item) => item.diff > 0)
    .toSorted((a, b) => b.diff - a.diff)
    .slice(0, HOT_LIMIT);

  const coldest =
    items
      .filter((item) => item.diff < 0)
      .toSorted((a, b) => a.diff - b.diff)
      .at(0) ?? null;

  const averageDiff =
    items.length === 0
      ? null
      : oneDecimal(
          items.reduce((sum, item) => sum + item.diff, 0) / items.length,
        );

  return { hot, coldest, averageDiff };
}
