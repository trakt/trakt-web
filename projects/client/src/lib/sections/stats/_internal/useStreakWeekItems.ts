import type { DiscoverMode } from '$lib/features/filters/models/DiscoverMode.ts';
import { getLocale } from '$lib/features/i18n/index.ts';
import { activityEntryTargets } from '$lib/features/intl-overlay/activityEntryTargets.ts';
import { createBulkIntlOverlay } from '$lib/features/intl-overlay/createBulkIntlOverlay.ts';
import { withOverlayLoading } from '$lib/features/intl-overlay/withOverlayLoading.ts';
import { flattenQueryPages } from '$lib/features/query/flattenQueryPages.ts';
import type { InfiniteQuery } from '$lib/features/query/models/InfiniteQuery.ts';
import { useAllPagesInfiniteQuery } from '$lib/features/query/useQuery.ts';
import { activityHistoryQuery } from '$lib/requests/queries/users/activityHistoryQuery.ts';
import { episodeActivityHistoryQuery } from '$lib/requests/queries/users/episodeActivityHistoryQuery.ts';
import { movieActivityHistoryQuery } from '$lib/requests/queries/users/movieActivityHistoryQuery.ts';
import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import { dedupe } from '$lib/utils/array/dedupe.ts';
import { DAYS_IN_WEEK, HISTORY_UPPER_LIMIT } from '$lib/utils/constants.ts';
import { addDays } from '$lib/utils/date/addDays.ts';
import { getStartOfDay } from '$lib/utils/date/getStartOfDay.ts';
import { getStartOfWeek } from '$lib/utils/date/getStartOfWeek.ts';
import { toLoadingState } from '$lib/utils/requests/toLoadingState.ts';
import { distinctUntilChanged, map, type Observable } from 'rxjs';

type WeekRange = {
  startDate: Date;
  endDate: Date;
};

function toWeekHistoryQuery(mode: DiscoverMode, range: WeekRange) {
  const params = {
    slug: 'me',
    limit: HISTORY_UPPER_LIMIT,
    page: 1,
    ...range,
  };

  switch (mode) {
    case 'movie':
      return movieActivityHistoryQuery(params) as InfiniteQuery<HistoryEntry>;
    case 'show':
      return episodeActivityHistoryQuery(params) as InfiniteQuery<HistoryEntry>;
    default:
      return activityHistoryQuery(params) as InfiniteQuery<HistoryEntry>;
  }
}

export function useStreakWeekItems(mode$: Observable<DiscoverMode>) {
  const startDate = getStartOfWeek(getStartOfDay(new Date()), getLocale());
  const range: WeekRange = {
    startDate,
    endDate: addDays(startDate, DAYS_IN_WEEK),
  };

  const query = useAllPagesInfiniteQuery(
    mode$.pipe(
      distinctUntilChanged(),
      map((mode) => toWeekHistoryQuery(mode, range)),
    ),
  );

  const entries = query.pipe(
    map(($query) => $query.data),
    distinctUntilChanged(),
    map((data) =>
      data ? dedupe((entry) => entry.key, flattenQueryPages({ data })) : [],
    ),
  );

  const overlay = createBulkIntlOverlay<HistoryEntry>({
    getTargets: activityEntryTargets,
  });

  const isLoading = query.pipe(
    map(($query) => toLoadingState($query) || $query.isFetchingNextPage),
  );

  return {
    entries: entries.pipe(overlay.operator),
    isLoading: withOverlayLoading(isLoading, overlay.intlLoading$),
  };
}
