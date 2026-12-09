import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import type { MediaCredit } from '$lib/requests/models/MediaCredits.ts';
import type { PersonWatchedCount } from './models/PersonWatchedCount.ts';

type ToPersonWatchedCountProps = {
  credits: ReadonlyArray<MediaCredit>;
  history: UserHistory | Nil;
  total: number;
};

function isWatched(credit: MediaCredit, history: UserHistory): boolean {
  if (credit.media.type === 'movie') {
    return (history.movies.get(credit.media.id)?.plays ?? 0) > 0;
  }

  return (history.shows.get(credit.media.id)?.episodes.length ?? 0) > 0;
}

/**
 * How much of a person's work the viewer has seen: distinct titles with at
 * least one play, out of every movie and show the person is credited on.
 */
export function toPersonWatchedCount({
  credits,
  history,
  total,
}: ToPersonWatchedCountProps): PersonWatchedCount {
  if (!history) return { watched: 0, total };

  const watched = new Set(
    credits
      .filter((credit) => isWatched(credit, history))
      .map((credit) => credit.media.key),
  );

  return { watched: watched.size, total };
}
