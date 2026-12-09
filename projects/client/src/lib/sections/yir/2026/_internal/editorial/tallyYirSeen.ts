import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { isSeenInYear } from './isSeenInYear.ts';
import type { YirEditorialCredit } from './YirEditorialCredit.ts';

type TallyYirSeenParams = {
  history: UserHistory;
  credits: ReadonlyArray<YirEditorialCredit>;
  year: number;
};

const creditKey = (credit: YirEditorialCredit) =>
  credit.type === 'movie'
    ? `movie-${credit.id}`
    : `show-${credit.id}-${credit.season}`;

/**
 * How many of the credits were played during the year. A release listed
 * twice (two actors sharing a show, a film on two trends) counts once.
 */
export function tallyYirSeen({ history, credits, year }: TallyYirSeenParams): {
  seen: number;
  total: number;
} {
  const unique = [
    ...new Map(credits.map((credit) => [creditKey(credit), credit])).values(),
  ];

  return {
    seen: unique.filter((credit) => isSeenInYear({ history, credit, year }))
      .length,
    total: unique.length,
  };
}
