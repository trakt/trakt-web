import type { LoreMovie } from '$lib/requests/models/LoreMovie.ts';
import type { LoreShow } from '$lib/requests/models/LoreShow.ts';

type LoreProgressParams = {
  earlier: ReadonlyArray<LoreMovie>;
  mustWatchIds: ReadonlySet<number>;
  watchedIds: ReadonlySet<number>;
  mustWatchShows?: ReadonlyArray<LoreShow>;
  watchedShowIds?: ReadonlySet<number>;
};

type LoreStep = {
  id: number;
  type: 'movie' | 'show';
  isSeen: boolean;
};

function toGroup(steps: ReadonlyArray<LoreStep>) {
  return {
    steps,
    seenCount: steps.filter(({ isSeen }) => isSeen).length,
    totalCount: steps.length,
  };
}

function toSteps({
  items,
  type,
  watchedIds,
}: {
  items: ReadonlyArray<{ id: number }>;
  type: LoreStep['type'];
  watchedIds: ReadonlySet<number>;
}): ReadonlyArray<LoreStep> {
  return items.map(({ id }) => ({ id, type, isSeen: watchedIds.has(id) }));
}

export function toLoreProgress({
  earlier,
  mustWatchIds,
  watchedIds,
  mustWatchShows = [],
  watchedShowIds = new Set<number>(),
}: LoreProgressParams) {
  const mustWatch = earlier.filter(({ id }) => mustWatchIds.has(id));
  const optional = earlier.filter(({ id }) => !mustWatchIds.has(id));

  return {
    mustWatch: toGroup([
      ...toSteps({ items: mustWatch, type: 'movie', watchedIds }),
      ...toSteps({
        items: mustWatchShows,
        type: 'show',
        watchedIds: watchedShowIds,
      }),
    ]),
    optional: toGroup(toSteps({ items: optional, type: 'movie', watchedIds })),
    unseenMustWatch: mustWatch.filter(({ id }) => !watchedIds.has(id)),
  };
}
