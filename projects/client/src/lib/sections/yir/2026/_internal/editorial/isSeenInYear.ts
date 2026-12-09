import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import type { YirEditorialCredit } from './YirEditorialCredit.ts';

type IsSeenInYearParams = {
  history: UserHistory;
  credit: YirEditorialCredit;
  year: number;
};

/**
 * Whether the history has a play of the credit during the year: any play of
 * the film, or an episode of that exact season.
 */
export function isSeenInYear({
  history,
  credit,
  year,
}: IsSeenInYearParams): boolean {
  if (credit.type === 'movie') {
    return (
      history.movies
        .get(credit.id)
        ?.watchedDates.some((date) => date.getFullYear() === year) ?? false
    );
  }

  return (
    history.shows
      .get(credit.id)
      ?.episodes.some(
        (episode) =>
          episode.season === credit.season &&
          episode.watchedAt.getFullYear() === year,
      ) ?? false
  );
}
