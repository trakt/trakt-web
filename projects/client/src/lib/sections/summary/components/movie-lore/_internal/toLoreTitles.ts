import type { MovieLore } from '$lib/requests/models/MovieLore.ts';
import type { LoreTitleState } from '../LoreTitleState.ts';
import type { WatchFirstTitle } from '../WatchFirstTitle.ts';

type LoreTitlesParams = {
  watchFirst: MovieLore['watchFirst'];
  earlier: MovieLore['earlier'];
  previouslyShows: MovieLore['previouslyShows'];
  state: LoreTitleState;
};

function toTitles({
  items,
  type,
  state,
}: {
  items: ReadonlyArray<WatchFirstTitle['item']>;
  type: WatchFirstTitle['type'];
  state: LoreTitleState;
}): ReadonlyArray<WatchFirstTitle> {
  return items.map((item) => ({
    key: `${type}-${item.id}`,
    type,
    item,
    isSeen: state.isSeen({ type, item }),
  }));
}

export function toLoreTitles({
  watchFirst,
  earlier,
  previouslyShows,
  state,
}: LoreTitlesParams) {
  const isMustWatchMovie = (item: WatchFirstTitle['item']) =>
    state.isMustWatch({ type: 'movie', item });
  const isMustWatchShow = (item: WatchFirstTitle['item']) =>
    state.isMustWatch({ type: 'show', item });

  return {
    mustWatchMovies: toTitles({
      items: earlier.filter(isMustWatchMovie),
      type: 'movie',
      state,
    }),
    mustWatchShows: toTitles({
      items: watchFirst?.shows ?? [],
      type: 'show',
      state,
    }),
    optionalMovies: toTitles({
      items: earlier.filter((item) => !isMustWatchMovie(item)),
      type: 'movie',
      state,
    }),
    optionalShows: toTitles({
      items: previouslyShows
        .map(({ show }) => show)
        .filter((item) => !isMustWatchShow(item)),
      type: 'show',
      state,
    }),
  };
}
