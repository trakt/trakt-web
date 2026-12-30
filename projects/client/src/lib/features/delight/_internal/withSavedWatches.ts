import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import type { SavedWatch } from '../models/SavedWatch.ts';
import { findWatched } from './findWatched.ts';

function withSavedWatch(
  history: UserHistory,
  watch: SavedWatch,
  watchedAt: Date,
): UserHistory {
  if (findWatched(history, watch)) return history;

  if (watch.type === 'movie') {
    const { id } = watch.media;
    const movie = { id, plays: 1, watchedAt, watchedDates: [watchedAt] };

    return { ...history, movies: new Map(history.movies).set(id, movie) };
  }

  const { show, media } = watch;
  const watched = history.shows.get(show.id) ?? {
    id: show.id,
    watchedAt,
    watchedDates: [],
    episodes: [],
    playsPerSeason: new Map<number, number>(),
  };
  const playsPerSeason = new Map(watched.playsPerSeason).set(
    media.season,
    (watched.playsPerSeason.get(media.season) ?? 0) + 1,
  );
  const episode = {
    season: media.season,
    episodeId: media.id,
    plays: 1,
    watchedAt,
  };

  return {
    ...history,
    shows: new Map(history.shows).set(show.id, {
      ...watched,
      episodes: [...watched.episodes, episode],
      playsPerSeason,
    }),
  };
}

export function withSavedWatches(
  history: UserHistory,
  watches: ReadonlyArray<SavedWatch>,
): UserHistory {
  const watchedAt = new Date();

  return watches.reduce(
    (merged, watch) => withSavedWatch(merged, watch, watchedAt),
    history,
  );
}
