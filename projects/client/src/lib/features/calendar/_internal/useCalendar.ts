import type { CreateQueryOptions } from '$lib/features/query/types.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import {
  type UpcomingEpisodeEntry,
  upcomingEpisodesQuery,
} from '$lib/requests/queries/calendars/upcomingEpisodesQuery.ts';
import { upcomingMediaQuery } from '$lib/requests/queries/calendars/upcomingMediaQuery.ts';
import { upcomingMoviesQuery } from '$lib/requests/queries/calendars/upcomingMoviesQuery.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { toLoadingState } from '$lib/utils/requests/toLoadingState.ts';
import { map } from 'rxjs';
import type { CalendarChunkResult } from '../models/CalendarChunkResult.ts';
import type { CalendarSourceParams } from '../models/CalendarSource.ts';
import { toCalendarChunkResult } from './toCalendarChunkResult.ts';

export type CalendarItem = UpcomingEpisodeEntry | MediaEntry;
type CalendarItems = CalendarItem[];

function typeToQuery({ start, days, type, filter }: CalendarSourceParams) {
  const [YYYY_MM_DD] = start.toISOString().split('T');

  const params = {
    startDate: assertDefined(YYYY_MM_DD, 'Could not extract start date.'),
    days,
    filter,
  };

  switch (type) {
    case 'movie':
      return upcomingMoviesQuery(params) as CreateQueryOptions<CalendarItems>;
    case 'show':
      return upcomingEpisodesQuery(params) as CreateQueryOptions<CalendarItems>;
    case 'media':
      return upcomingMediaQuery(params) as CreateQueryOptions<CalendarItems>;
  }
}

export function useCalendar(
  props: CalendarSourceParams,
): CalendarChunkResult<CalendarItem> {
  const query = useQuery(typeToQuery(props));

  const sorted = query.pipe(
    map(($query) =>
      ($query.data ?? []).toSorted(
        (a, b) =>
          a.effectiveReleaseDate.getTime() - b.effectiveReleaseDate.getTime(),
      ),
    ),
  );

  return toCalendarChunkResult({
    ...props,
    items: sorted,
    isLoading: query.pipe(map(toLoadingState)),
  });
}
