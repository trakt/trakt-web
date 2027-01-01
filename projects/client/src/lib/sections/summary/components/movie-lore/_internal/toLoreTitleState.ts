import type { MovieLore } from '$lib/requests/models/MovieLore.ts';
import type { LoreTitleState } from '../LoreTitleState.ts';

type LoreTitleStateParams = {
  watchFirst: MovieLore['watchFirst'];
  watchedIds: ReadonlySet<number>;
  watchedShowIds: ReadonlySet<number>;
};

export function toLoreTitleState({
  watchFirst,
  watchedIds,
  watchedShowIds,
}: LoreTitleStateParams): LoreTitleState {
  const seenIds = { movie: watchedIds, show: watchedShowIds };
  const mustWatchIds = {
    movie: new Set(watchFirst?.movies.map(({ id }) => id)),
    show: new Set(watchFirst?.shows.map(({ id }) => id)),
  };

  return {
    isSeen: ({ type, item }) => seenIds[type].has(item.id),
    isMustWatch: ({ type, item }) => mustWatchIds[type].has(item.id),
  };
}
