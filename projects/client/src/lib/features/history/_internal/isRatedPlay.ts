import type { UserRatings } from '$lib/features/auth/queries/currentUserRatingsQuery.ts';
import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';

type IsRatedPlayParams = {
  entry: HistoryEntry;
  ratings: UserRatings | Nil;
};

// A play is rated when the exact episode or movie has a rating. A show-level
// rating does not count, and while ratings are still loading nothing is
// flagged, so the TO RATE view never flashes a wrong list.
export function isRatedPlay({ entry, ratings }: IsRatedPlayParams): boolean {
  if (!ratings) return true;
  if (entry.type === 'movie') return ratings.movies.has(entry.movie.id);

  return ratings.episodes.has(entry.episode.id);
}
