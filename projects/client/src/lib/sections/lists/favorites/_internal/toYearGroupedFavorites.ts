import type { FavoritedEntry } from '$lib/requests/models/FavoritedEntry.ts';

type YearGroupedFavorite = FavoritedEntry & {
  yearHeader?: number;
  yearCount?: number;
};

const toYear = (entry: FavoritedEntry) => entry.favoritedAt.getFullYear();

function countYearRun(
  entries: ReadonlyArray<FavoritedEntry>,
  startIndex: number,
  year: number,
) {
  const rest = entries.slice(startIndex);
  const runLength = rest.findIndex((entry) => toYear(entry) !== year);

  return runLength === -1 ? rest.length : runLength;
}

export function toYearGroupedFavorites(
  entries: ReadonlyArray<FavoritedEntry>,
): Array<YearGroupedFavorite> {
  return entries.map((entry, index) => {
    const previous = index > 0 ? entries.at(index - 1) : undefined;
    const isYearStart = !previous || toYear(previous) !== toYear(entry);

    return isYearStart
      ? {
          ...entry,
          yearHeader: toYear(entry),
          yearCount: countYearRun(entries, index, toYear(entry)),
        }
      : entry;
  });
}
