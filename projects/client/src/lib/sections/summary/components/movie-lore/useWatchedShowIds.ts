import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import type { LoreShow } from '$lib/requests/models/LoreShow.ts';
import { showSummaryQuery } from '$lib/requests/queries/shows/showSummaryQuery.ts';
import { combineLatest, map, of } from 'rxjs';
import { toWatchedShowIds } from './toWatchedShowIds.ts';

export function useWatchedShowIds(shows: ReadonlyArray<LoreShow>) {
  const { history } = useUser();

  if (shows.length === 0) {
    return of<ReadonlySet<number> | null>(new Set());
  }

  const summaries = shows.map(({ slug }) =>
    useQuery(showSummaryQuery({ slug })),
  );

  return combineLatest([history, ...summaries]).pipe(
    map(([$history, ...results]): ReadonlySet<number> | null => {
      if (!$history || results.some(({ isPending }) => isPending)) {
        return null;
      }

      return toWatchedShowIds({
        shows: shows.map((show, index) => ({
          show,
          episodeCount: results.at(index)?.data?.episode.count,
        })),
        watchedShows: $history.shows,
      });
    }),
  );
}
