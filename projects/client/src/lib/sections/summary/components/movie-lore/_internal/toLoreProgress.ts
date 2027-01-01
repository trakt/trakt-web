import type { toLoreTitles } from './toLoreTitles.ts';
import type { WatchFirstTitle } from '../WatchFirstTitle.ts';

type LoreTitles = ReturnType<typeof toLoreTitles>;

function toGroup(titles: ReadonlyArray<WatchFirstTitle>) {
  const steps = titles.map(({ item, type, isSeen }) => ({
    id: item.id,
    type,
    isSeen,
  }));

  return {
    steps,
    seenCount: steps.filter(({ isSeen }) => isSeen).length,
    totalCount: steps.length,
  };
}

export function toLoreProgress({
  mustWatchMovies,
  mustWatchShows,
  optionalMovies,
}: LoreTitles) {
  return {
    mustWatch: toGroup([...mustWatchMovies, ...mustWatchShows]),
    optional: toGroup(optionalMovies),
    unseenMustWatch: mustWatchMovies
      .filter(({ isSeen }) => !isSeen)
      .map(({ item }) => item),
  };
}
