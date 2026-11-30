import type { WatchedShow } from '$lib/features/auth/queries/currentUserWatchedShowsQuery.ts';
import type { Season } from '$lib/requests/models/Season.ts';
import { toSeasonWatchStates } from '$lib/utils/media/toSeasonWatchStates.ts';

type CaughtUpSeasonParams = {
  seasons: ReadonlyArray<Pick<Season, 'number' | 'episodes'>>;
  watchedShow: WatchedShow | Nil;
};

export function toCaughtUpSeason({
  seasons,
  watchedShow,
}: CaughtUpSeasonParams): number {
  return toSeasonWatchStates({ seasons, watchedShow })
    .filter(({ number, isComplete }) => number > 0 && isComplete)
    .reduce((highest, { number }) => Math.max(highest, number), 0);
}
