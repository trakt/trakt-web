import type {
  YirDetail,
  YirTopRatedItem,
} from '$lib/requests/models/YirDetail.ts';
import type { YirHotTakes } from './YirHotTakes.ts';

const HOT_LIMIT = 3;

type YirHotTake = YirHotTakes['hot'][number];

const oneDecimal = (value: number) => Math.round(value * 10) / 10;

function toHotTake(item: YirTopRatedItem): YirHotTake | null {
  const score = item.entry.rating;
  if (score == null || score <= 0) return null;

  const trakt = oneDecimal(score * 10);

  return {
    entry: item.entry,
    yours: item.rating,
    trakt,
    diff: oneDecimal(item.rating - trakt),
  };
}

export function deriveYirHotTakes(
  topRated: YirDetail['topRated'],
): YirHotTakes | null {
  const takes = [...topRated.shows, ...topRated.movies]
    .map(toHotTake)
    .filter((take) => take !== null);

  const hot = takes
    .filter((take) => take.diff > 0)
    .toSorted((a, b) => b.diff - a.diff)
    .slice(0, HOT_LIMIT);

  if (hot.length === 0) return null;

  const total = takes.reduce((sum, take) => sum + take.diff, 0);

  return { hot, averageDiff: oneDecimal(total / takes.length) };
}
