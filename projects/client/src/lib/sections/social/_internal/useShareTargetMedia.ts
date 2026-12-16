import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { CreateQueryOptions } from '$lib/features/query/types.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import type { ShareTarget } from '$lib/requests/models/ShareTarget.ts';
import { showSeasonEpisodesQuery } from '$lib/requests/queries/shows/showSeasonEpisodesQuery.ts';
import { showSeasonsQuery } from '$lib/requests/queries/shows/showSeasonsQuery.ts';
import { showSummaryQuery } from '$lib/requests/queries/shows/showSummaryQuery.ts';
import type { IsWatchedProps } from '$lib/sections/media-actions/mark-as-watched/useIsWatched.ts';
import { distinctUntilChanged, map, type Observable, of } from 'rxjs';

type StartedShowQueryProps<T> = {
  showId: number;
  query: CreateQueryOptions<T, Error>;
};

// Shares carry no episode ids or counts. Only a show you started can be
// watched, so the rest never cost a request.
function useStartedShowQuery<T>({ showId, query }: StartedShowQueryProps<T>) {
  const { history } = useUser();

  return useQuery<T, Error>(
    history.pipe(
      map(($history) => $history?.shows.has(showId) ?? false),
      distinctUntilChanged(),
      map((isStarted) => ({ ...query, enabled: isStarted })),
    ),
  ).pipe(map(({ data }) => data));
}

export function useShareTargetMedia(
  target: ShareTarget,
): Observable<IsWatchedProps | null> {
  switch (target.type) {
    case 'movie':
      return of({ type: 'movie', media: { id: target.id } });
    case 'show':
      return useStartedShowQuery({
        showId: target.id,
        query: showSummaryQuery({ slug: target.slug }),
      }).pipe(map((show) => (show ? { type: 'show', media: show } : null)));
    case 'season':
      return useStartedShowQuery({
        showId: target.show.id,
        query: showSeasonsQuery({ slug: target.show.slug }),
      }).pipe(
        map((seasons) =>
          seasons?.find(({ number }) => number === target.number),
        ),
        map((season) =>
          season
            ? { type: 'season', media: season, show: { id: target.show.id } }
            : null,
        ),
      );
    case 'episode':
      return useStartedShowQuery({
        showId: target.show.id,
        query: showSeasonEpisodesQuery({
          slug: target.show.slug,
          season: target.season,
        }),
      }).pipe(
        map((episodes) =>
          episodes?.find(({ number }) => number === target.number),
        ),
        map((episode) =>
          episode
            ? {
                type: 'episode',
                media: episode,
                show: {
                  id: target.show.id,
                  title: target.show.title ?? target.show.slug,
                },
              }
            : null,
        ),
      );
    case 'person':
    case 'list':
      return of(null);
  }
}
