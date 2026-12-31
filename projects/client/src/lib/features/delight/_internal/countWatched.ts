import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import type { SavedWatch } from '../models/SavedWatch.ts';

export function countWatched(
  history: UserHistory,
  type: SavedWatch['type'],
): number {
  if (type === 'movie') return history.movies.size;

  return [...history.shows.values()].reduce(
    (total, { episodes }) => total + episodes.length,
    0,
  );
}
