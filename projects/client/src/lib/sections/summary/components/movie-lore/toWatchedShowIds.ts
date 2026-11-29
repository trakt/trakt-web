import type { WatchedShow } from '$lib/features/auth/queries/currentUserWatchedShowsQuery.ts';
import type { LoreShow } from '$lib/requests/models/LoreShow.ts';
import { getShowWatchState } from '$lib/utils/media/getShowWatchState.ts';

type WatchedShowIdsParams = {
  shows: ReadonlyArray<{
    show: Pick<LoreShow, 'id'>;
    episodeCount: number | Nil;
  }>;
  watchedShows: ReadonlyMap<number, WatchedShow>;
};

export function toWatchedShowIds({
  shows,
  watchedShows,
}: WatchedShowIdsParams): ReadonlySet<number> {
  return new Set(
    shows
      .filter(
        ({ show, episodeCount }) =>
          getShowWatchState({
            watchedShow: watchedShows.get(show.id),
            episodeCount,
          }).isWatched,
      )
      .map(({ show }) => show.id),
  );
}
