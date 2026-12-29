import { useQuery } from '$lib/features/query/useQuery.ts';
import {
  type ReleasesCalendarEntry,
  releasesCalendarQuery,
} from '$lib/requests/queries/calendars/releasesCalendarQuery.ts';
import { toUtcDayKey } from '$lib/utils/date/toUtcDayKey.ts';
import { toLoadingState } from '$lib/utils/requests/toLoadingState.ts';
import { map } from 'rxjs';
import type { CalendarChunkResult } from '../models/CalendarChunkResult.ts';
import type { CalendarSourceParams } from '../models/CalendarSource.ts';
import { toCalendarChunkResult } from './toCalendarChunkResult.ts';

export function useReleasesCalendar(
  props: CalendarSourceParams,
): CalendarChunkResult<ReleasesCalendarEntry> {
  const query = useQuery(
    releasesCalendarQuery({
      startDate: toUtcDayKey(props.start),
      days: props.days,
      type: props.type,
      filter: props.filter,
    }),
  );

  return toCalendarChunkResult({
    ...props,
    items: query.pipe(map(($query) => $query.data ?? [])),
    isLoading: query.pipe(map(toLoadingState)),
  });
}
