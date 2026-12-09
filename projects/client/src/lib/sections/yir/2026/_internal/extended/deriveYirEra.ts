import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import type { ActivityHistory } from '$lib/requests/queries/users/activityHistoryQuery.ts';
import { MAX_DATE } from '$lib/utils/constants.ts';
import { isUnknownDate } from '$lib/utils/date/isUnknownDate.ts';
import type { YirEra } from './YirEra.ts';

type DeriveYirEraParams = {
  history: ReadonlyArray<ActivityHistory>;
};

type DatedPlay = { entry: MediaEntry; year: number };

type Tally = { entry: MediaEntry; year: number; plays: number };

const isKnownDate = (date: Date) =>
  !Number.isNaN(date.getTime()) &&
  !isUnknownDate(date) &&
  date.getTime() < MAX_DATE.getTime();

const toPlay = (item: ActivityHistory): DatedPlay => {
  if (item.type === 'movie') {
    return { entry: item.movie, year: item.movie.year ?? 0 };
  }

  const { airDate } = item.episode;
  return {
    entry: item.show,
    year: isKnownDate(airDate) ? airDate.getFullYear() : (item.show.year ?? 0),
  };
};

const tallyPlays = (plays: ReadonlyArray<DatedPlay>): ReadonlyArray<Tally> => {
  const tallies = plays.reduce((acc, { entry, year }) => {
    const key = `${entry.type}:${entry.id}:${year}`;
    const current = acc.get(key);
    return acc.set(key, {
      entry,
      year,
      plays: (current?.plays ?? 0) + 1,
    });
  }, new Map<string, Tally>());

  return [...tallies.values()];
};

const byPlaysThenTitle = (a: Tally, b: Tally) =>
  b.plays - a.plays || a.entry.title.localeCompare(b.entry.title);

/**
 * The release years your plays came from, weighted by plays. Built from every
 * play in the history: a movie counts by its year, an episode by the year it
 * aired (the show's year when that is unknown).
 */
export function deriveYirEra({ history }: DeriveYirEraParams): YirEra | null {
  const items = tallyPlays(history.map(toPlay).filter(({ year }) => year > 0));
  const oldest = items.reduce<Tally | null>(
    (best, item) => (!best || item.year < best.year ? item : best),
    null,
  );
  if (!oldest) return null;

  const newest = items.reduce((max, { year }) => Math.max(max, year), 0);
  const years = Array.from(
    { length: newest - oldest.year + 1 },
    (_, offset) => {
      const year = oldest.year + offset;
      const titles = items
        .filter((item) => item.year === year)
        .sort(byPlaysThenTitle)
        .map(({ entry, plays }) => ({ entry, plays }));
      const count = titles.reduce((sum, item) => sum + item.plays, 0);
      return { year, count, titles };
    },
  );

  const total = years.reduce((sum, { count }) => sum + count, 0);
  const cumulative = years.reduce<number[]>(
    (acc, { count }) => [...acc, (acc.at(-1) ?? 0) + count],
    [],
  );
  const medianIndex = cumulative.findIndex((sum) => sum * 2 >= total);
  const median = years.at(medianIndex);
  if (!median) return null;

  return {
    medianYear: median.year,
    years,
    oldest: oldest.entry,
    shareAtOrBefore: (cumulative.at(medianIndex) ?? 0) / total,
  };
}
