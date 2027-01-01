import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import type { MediaType } from '$lib/requests/models/MediaType.ts';
import type { Season } from '$lib/requests/models/Season.ts';
import { toSeasonWatchStates } from '$lib/utils/media/toSeasonWatchStates.ts';
import type { LoreWatch } from './LoreWatch.ts';

type ToLoreWatchProps = {
  media: { id: number; type: MediaType };
  seasons: ReadonlyArray<Pick<Season, 'number' | 'episodes'>>;
  history: UserHistory;
};

export function toLoreWatch({
  media,
  seasons,
  history,
}: ToLoreWatchProps): LoreWatch {
  if (media.type === 'movie') {
    return {
      type: media.type,
      hasWatched: history.movies.has(media.id),
      finishedSeasons: new Set(),
      lastSeason: null,
    };
  }

  const states = toSeasonWatchStates({
    seasons,
    watchedShow: history.shows.get(media.id),
  }).filter(({ number, aired }) => number > 0 && aired > 0);

  const finishedSeasons = new Set(
    states.filter(({ isComplete }) => isComplete).map(({ number }) => number),
  );

  return {
    type: media.type,
    hasWatched: finishedSeasons.size > 0,
    finishedSeasons,
    lastSeason: states.at(-1)?.number ?? null,
  };
}
