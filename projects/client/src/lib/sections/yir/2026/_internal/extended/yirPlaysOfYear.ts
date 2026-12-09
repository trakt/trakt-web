import type { WatchedShow } from '$lib/features/auth/queries/currentUserWatchedShowsQuery.ts';
import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import type { YirMilestone } from './YirMilestone.ts';

type YirPlay = Omit<YirMilestone, 'ordinal' | 'dayOfYear'>;

type YirPlaysOfYearParams = {
  history: UserHistory;
  year: number;
};

const isInYear = (date: Date, year: number) => date.getFullYear() === year;

/**
 * Each episode keeps only its latest watch, so a play's season is known when
 * that watch time belongs to episodes of a single season; null otherwise.
 */
function seasonsByWatchTime(
  episodes: WatchedShow['episodes'],
): ReadonlyMap<number, number | null> {
  return episodes.reduce((seasons, { season, watchedAt }) => {
    const time = watchedAt.getTime();
    const known = seasons.get(time);
    return seasons.set(
      time,
      known === undefined || known === season ? season : null,
    );
  }, new Map<number, number | null>());
}

/** Every play of the year, rewatches included, oldest first. */
export function yirPlaysOfYear({
  history,
  year,
}: YirPlaysOfYearParams): ReadonlyArray<YirPlay> {
  const movies = [...history.movies.entries()].flatMap(([id, movie]) =>
    movie.watchedDates
      .filter((date) => isInYear(date, year))
      .map((watchedAt): YirPlay => ({ kind: 'movie', id, watchedAt })),
  );

  const episodes = [...history.shows.entries()].flatMap(([id, show]) => {
    const seasons = seasonsByWatchTime(show.episodes);

    return show.watchedDates
      .filter((date) => isInYear(date, year))
      .map((watchedAt): YirPlay => {
        const season = seasons.get(watchedAt.getTime());
        return season == null
          ? { kind: 'episode', id, watchedAt }
          : { kind: 'episode', id, season, watchedAt };
      });
  });

  return [...movies, ...episodes].toSorted(
    (a, b) => a.watchedAt.getTime() - b.watchedAt.getTime(),
  );
}
