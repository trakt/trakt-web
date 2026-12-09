import type { YirStatsCategory } from '$lib/requests/models/YirDetail.ts';
import type { YirYearComparison } from './YirYearComparison.ts';

type CompareYirYearsParams = {
  current: YirStatsCategory;
  previous: YirStatsCategory | null | undefined;
};

const toHours = (minutes: number) => Math.round(minutes / 60);

function delta({ current, previous }: { current: number; previous: number }) {
  return previous > 0 ? current - previous : null;
}

export function compareYirYears({
  current,
  previous,
}: CompareYirYearsParams): YirYearComparison {
  if (!previous) return { hours: null, plays: null };

  return {
    hours: delta({
      current: toHours(current.minutes.total),
      previous: toHours(previous.minutes.total),
    }),
    plays: delta({
      current: current.playCounts.total,
      previous: previous.playCounts.total,
    }),
  };
}
