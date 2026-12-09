import type { YirComingBackShow } from './YirComingBackShow.ts';

/**
 * Shows with a date first, soonest first; the rest keep their order, which is
 * most played first.
 */
export function orderYirComingBack(
  shows: ReadonlyArray<YirComingBackShow>,
): ReadonlyArray<YirComingBackShow> {
  const dated = shows
    .filter((show) => show.airDate !== null)
    .toSorted(
      (a, b) => (a.airDate?.getTime() ?? 0) - (b.airDate?.getTime() ?? 0),
    );
  const undated = shows.filter((show) => show.airDate === null);

  return [...dated, ...undated];
}
