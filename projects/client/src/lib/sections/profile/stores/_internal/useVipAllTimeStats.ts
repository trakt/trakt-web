import { useQuery } from '$lib/features/query/useQuery.ts';
import { userStatsQuery } from '$lib/requests/queries/users/userStatsQuery.ts';
import { combineLatest, map, type Observable } from 'rxjs';
import type { AllTimeStatsDetails } from '../../models/AllTimeStatsDetails.ts';
import { toAllTimeCounts } from './toAllTimeCounts.ts';

type UseVipAllTimeStatsParams = {
  isEnabled: Observable<boolean>;
  slug$: Observable<string>;
};

export function useVipAllTimeStats({
  isEnabled,
  slug$,
}: UseVipAllTimeStatsParams) {
  const stats = useQuery(
    combineLatest([isEnabled, slug$]).pipe(
      map(([enabled, slug]) => ({ ...userStatsQuery({ slug }), enabled })),
    ),
  );

  return {
    details: stats.pipe(
      map(($stats): AllTimeStatsDetails | null =>
        $stats.isEnabled ? toAllTimeCounts($stats.data) : null,
      ),
    ),
    isLoading: stats.pipe(map(($stats) => $stats.isLoading)),
  };
}
