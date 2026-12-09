import type { YirMostWatchedItem } from '$lib/requests/models/YirDetail.ts';

type PickYirComingBackParams = {
  mostWatched: ReadonlyArray<YirMostWatchedItem>;
};

const LIMIT = 5;
const RETURNING_STATUSES: ReadonlyArray<string> = [
  'returning series',
  'continuing',
];

/** The most-watched shows that are still running, most plays first. */
export function pickYirComingBack({
  mostWatched,
}: PickYirComingBackParams): ReadonlyArray<YirMostWatchedItem> {
  return mostWatched
    .filter((item) => RETURNING_STATUSES.includes(item.entry.status))
    .sort((a, b) => b.plays - a.plays)
    .slice(0, LIMIT);
}
