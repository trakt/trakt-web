import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { RECENTLY_WATCHED_WINDOW } from '$lib/features/toast/constants/index.ts';
import { useDismissals } from '$lib/features/toast/useDismissals.ts';
import {
  type EpisodeActivityHistory,
  episodeActivityHistoryQuery,
} from '$lib/requests/queries/users/episodeActivityHistoryQuery.ts';
import {
  type MovieActivityHistory,
  movieActivityHistoryQuery,
} from '$lib/requests/queries/users/movieActivityHistoryQuery.ts';
import { DEFAULT_PAGE_SIZE } from '$lib/utils/constants.ts';
import { combineLatest, map } from 'rxjs';
import { usePaginatedListQuery } from '../../lists/stores/usePaginatedListQuery.ts';
import { isShowRatingCandidate } from './isShowRatingCandidate.ts';
import { useFreshRatings } from './useFreshRatings.ts';

function toLastWatchedMedia(
  activity: MovieActivityHistory | EpisodeActivityHistory,
) {
  return 'episode' in activity
    ? {
        type: 'show' as const,
        media: activity.show,
        watchedAt: activity.watchedAt,
      }
    : {
        type: 'movie' as const,
        media: activity.movie,
        watchedAt: activity.watchedAt,
      };
}

export function useCurrentUserLastWatched() {
  const { ratings, history, user } = useUser();
  const { dismissals, wasDismissed } = useDismissals();
  const { hasCheckedRatingsSince } = useFreshRatings();

  const params = {
    slug: 'me',
    startDate: new Date(Date.now() - RECENTLY_WATCHED_WINDOW),
    limit: DEFAULT_PAGE_SIZE,
  };

  const { list: movieList } = usePaginatedListQuery(
    movieActivityHistoryQuery(params),
  );
  const { list: episodeList } = usePaginatedListQuery(
    episodeActivityHistoryQuery(params),
  );

  /* list comes from usePaginatedListQuery which now returns an Observable. */
  const list$ = combineLatest([movieList, episodeList]).pipe(
    map(([movies, episodes]) =>
      [...movies, ...episodes].sort(
        (a, b) => b.watchedAt.getTime() - a.watchedAt.getTime(),
      ),
    ),
  );

  return {
    lastWatchedItem: combineLatest([
      list$,
      ratings,
      history,
      user,
      dismissals,
    ]).pipe(
      map(([$list, $ratings, $history, $user]) => {
        if (!$ratings || !$user.preferences.showRatingPrompt) {
          return null;
        }

        const unratedItem = $list
          .filter((activity) => !wasDismissed(activity))
          .find((activity) => {
            switch (activity.type) {
              case 'movie':
                return !$ratings.movies.has(activity.movie.id);
              case 'episode': {
                const showHistory = $history?.shows.get(activity.show.id);
                const episodeWatchDates =
                  showHistory?.episodes.map((episode) => episode.watchedAt) ??
                  [];
                const isRatingCandidate = isShowRatingCandidate({
                  episode: activity.episode,
                  episodeWatchDates,
                  now: new Date(),
                });

                return (
                  isRatingCandidate && !$ratings.shows.has(activity.show.id)
                );
              }
              default:
                return false;
            }
          });

        if (!unratedItem || !hasCheckedRatingsSince(unratedItem.watchedAt)) {
          return null;
        }

        return toLastWatchedMedia(unratedItem);
      }),
    ),
  };
}
