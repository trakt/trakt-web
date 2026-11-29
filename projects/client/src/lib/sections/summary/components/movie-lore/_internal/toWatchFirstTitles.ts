import type { MovieLore } from '$lib/requests/models/MovieLore.ts';
import { mergeLoreEntries } from './mergeLoreEntries.ts';
import type { WatchFirstTitle } from './WatchFirstTitle.ts';

type WatchFirstTitlesParams = {
  watchFirst: NonNullable<MovieLore['watchFirst']>;
  earlier: MovieLore['earlier'];
  previouslyShows: MovieLore['previouslyShows'];
  watchedIds: ReadonlySet<number>;
  watchedShowIds: ReadonlySet<number>;
};

function toTitles({
  items,
  type,
  watchedIds,
}: {
  items: ReadonlyArray<WatchFirstTitle['item']>;
  type: WatchFirstTitle['type'];
  watchedIds: ReadonlySet<number>;
}): ReadonlyArray<WatchFirstTitle> {
  return items.map((item) => ({
    key: `${type}-${item.id}`,
    type,
    item,
    isSeen: watchedIds.has(item.id),
  }));
}

export function toWatchFirstTitles({
  watchFirst,
  earlier,
  previouslyShows,
  watchedIds,
  watchedShowIds,
}: WatchFirstTitlesParams) {
  const mustWatchMovieIds = new Set(watchFirst.movies.map(({ id }) => id));
  const mustWatchShowIds = new Set(watchFirst.shows.map(({ id }) => id));

  const mustWatch = mergeLoreEntries(
    toTitles({
      items: earlier.filter(({ id }) => mustWatchMovieIds.has(id)),
      type: 'movie',
      watchedIds,
    }),
    toTitles({
      items: watchFirst.shows,
      type: 'show',
      watchedIds: watchedShowIds,
    }),
  );

  const optional = mergeLoreEntries(
    toTitles({
      items: earlier.filter(({ id }) => !mustWatchMovieIds.has(id)),
      type: 'movie',
      watchedIds,
    }),
    toTitles({
      items: previouslyShows
        .map(({ show }) => show)
        .filter(({ id }) => !mustWatchShowIds.has(id)),
      type: 'show',
      watchedIds: watchedShowIds,
    }),
  );

  return {
    mustWatch,
    optional,
    seenCount: mustWatch.filter(({ isSeen }) => isSeen).length,
    nextUp: mustWatch.find(({ isSeen }) => !isSeen),
  };
}
