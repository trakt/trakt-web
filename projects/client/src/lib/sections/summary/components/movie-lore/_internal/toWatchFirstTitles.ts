import { mergeLoreEntries } from './mergeLoreEntries.ts';
import type { toLoreTitles } from './toLoreTitles.ts';

type LoreTitles = ReturnType<typeof toLoreTitles>;

export function toWatchFirstTitles({
  mustWatchMovies,
  mustWatchShows,
  optionalMovies,
  optionalShows,
}: LoreTitles) {
  const mustWatch = mergeLoreEntries(mustWatchMovies, mustWatchShows);
  const optional = mergeLoreEntries(optionalMovies, optionalShows);

  return {
    mustWatch,
    optional,
    seenCount: mustWatch.filter(({ isSeen }) => isSeen).length,
    nextUp: mustWatch.find(({ isSeen }) => !isSeen),
  };
}
