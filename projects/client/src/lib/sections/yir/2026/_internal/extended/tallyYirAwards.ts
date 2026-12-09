import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { isSeenInYear } from '../editorial/isSeenInYear.ts';
import type { YirAward } from './YirAward.ts';

type TallyYirAwardsParams = {
  history: UserHistory;
  awards: ReadonlyArray<YirAward>;
  year: number;
};

/**
 * How many of the year's winners the viewer played during the year. The
 * most-anticipated pick has not released yet, so it is not a winner to see
 * and stays out of both numbers.
 */
export function tallyYirAwards({
  history,
  awards,
  year,
}: TallyYirAwardsParams): { seen: number; total: number } {
  const released = awards.filter((award) => award.id !== 'most-anticipated');

  return {
    seen: released.filter((award) =>
      isSeenInYear({ history, credit: award.winner, year }),
    ).length,
    total: released.length,
  };
}
