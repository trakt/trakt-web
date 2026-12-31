import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { isUnknownDate } from '$lib/utils/date/isUnknownDate.ts';
import type { SavedWatch } from '../models/SavedWatch.ts';

type Watched = {
  plays: number;
  firstWatchedAt: Date | null;
};

function toFirstDate(dates: ReadonlyArray<Date>): Date | null {
  return (
    dates
      .filter((date) => !isUnknownDate(date))
      .toSorted((a, b) => a.getTime() - b.getTime())
      .at(0) ?? null
  );
}

export function findWatched(
  history: UserHistory,
  watch: SavedWatch,
): Watched | undefined {
  if (watch.type === 'movie') {
    const movie = history.movies.get(watch.media.id);

    return (
      movie && {
        plays: movie.plays,
        firstWatchedAt: toFirstDate(movie.watchedDates),
      }
    );
  }

  const episode = history.shows
    .get(watch.show.id)
    ?.episodes.find(({ episodeId }) => episodeId === watch.media.id);

  return (
    episode && {
      plays: episode.plays,
      firstWatchedAt: toFirstDate(
        episode.firstWatchedAt ? [episode.firstWatchedAt] : [],
      ),
    }
  );
}
