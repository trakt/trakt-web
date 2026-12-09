import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import type { YirMilestone } from './YirMilestone.ts';
import { yirDayOfYear } from './yirDayOfYear.ts';
import { YIR_MILESTONE_STEPS } from './yirMilestoneSteps.ts';
import { yirPlaysOfYear } from './yirPlaysOfYear.ts';

type DeriveYirMilestonesParams = {
  history: UserHistory;
  year: number;
};

/**
 * The plays that hit a round number: the 100th, 250th and so on. Counted over
 * every play of the year, rewatches included, oldest first.
 */
export function deriveYirMilestones(
  params: DeriveYirMilestonesParams,
): YirMilestone[] {
  const plays = yirPlaysOfYear(params);
  const steps = new Set(
    YIR_MILESTONE_STEPS.filter((step) => step <= plays.length),
  );

  return plays
    .map(
      (play, index): YirMilestone => ({
        ...play,
        ordinal: index + 1,
        dayOfYear: yirDayOfYear(play.watchedAt),
      }),
    )
    .filter(({ ordinal }) => steps.has(ordinal));
}
