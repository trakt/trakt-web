import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { DiscoverMode } from '$lib/features/filters/models/DiscoverMode.ts';
import { multicast } from '$lib/utils/store/multicast.ts';
import { map } from 'rxjs';
import { filterWatchedDates } from './filterWatchedDates.ts';
import { computeMonthlyStats } from './utils/computeMonthlyStats.ts';

type UseMonthlyStatsParams = {
  mode: DiscoverMode;
};

export function useMonthlyStats({ mode }: UseMonthlyStatsParams) {
  const { history } = useUser();
  const now = new Date();

  const stats = history.pipe(
    map(($history) => {
      if (!$history) return null;

      return computeMonthlyStats(filterWatchedDates($history, mode), now);
    }),
    multicast(),
  );

  return {
    stats: stats.pipe(map((stats) => stats)),
    isLoading: stats.pipe(map((stats) => stats === null)),
  };
}
