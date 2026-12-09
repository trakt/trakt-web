import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { DiscoverMode } from '$lib/features/filters/models/DiscoverMode.ts';
import { getLocale } from '$lib/features/i18n/index.ts';
import { multicast } from '$lib/utils/store/multicast.ts';
import { distinctUntilChanged, filter, map, pairwise, startWith } from 'rxjs';
import { computeStreakWeek, type StreakWeek } from './computeStreakWeek.ts';
import { filterWatchedDates } from './filterWatchedDates.ts';

export function useStreakWeek({ mode }: { mode: DiscoverMode }) {
  const { history } = useUser();

  const now = new Date();
  const locale = getLocale();

  const week = history.pipe(
    map(($history) => {
      if (!$history) return null;

      return computeStreakWeek({
        movieDates:
          mode === 'show' ? [] : filterWatchedDates($history, 'movie'),
        episodeDates:
          mode === 'movie' ? [] : filterWatchedDates($history, 'show'),
        now,
        locale,
      });
    }),
    multicast(),
  );

  return {
    week,
    isLoading: week.pipe(map(($week) => $week === null)),
    isPunched: week.pipe(
      filter(($week): $week is StreakWeek => $week !== null),
      map(($week) => $week.isTodayDone),
      distinctUntilChanged(),
      pairwise(),
      filter(([wasDone, isDone]) => !wasDone && isDone),
      map(() => true),
      startWith(false),
    ),
  };
}
