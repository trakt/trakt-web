import { createBulkIntlOverlay } from '$lib/features/intl-overlay/createBulkIntlOverlay.ts';
import { episodeWithShowOrMovieTargets } from '$lib/features/intl-overlay/episodeWithShowOrMovieTargets.ts';
import { withOverlayLoading } from '$lib/features/intl-overlay/withOverlayLoading.ts';
import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import type { UpcomingEpisodeEntry } from '$lib/requests/queries/calendars/upcomingEpisodesQuery.ts';
import { map, type Observable } from 'rxjs';
import { filterByEpisodeType } from '../filterByEpisodeType.ts';
import type { CalendarChunkResult } from '../models/CalendarChunkResult.ts';
import type { CalendarSourceParams } from '../models/CalendarSource.ts';
import { toCalendar } from './toCalendar.ts';

type ToCalendarChunkResultParams<T> = Pick<
  CalendarSourceParams,
  'start' | 'days' | 'episodeType'
> & {
  items: Observable<T[]>;
  isLoading: Observable<boolean>;
};

export function toCalendarChunkResult<
  T extends UpcomingEpisodeEntry | MediaEntry,
>({
  items,
  isLoading,
  episodeType,
  start,
  days,
}: ToCalendarChunkResultParams<T>): CalendarChunkResult<T> {
  const overlay = createBulkIntlOverlay<T>({
    getTargets: episodeWithShowOrMovieTargets,
  });

  return {
    isLoading: withOverlayLoading(isLoading, overlay.intlLoading$),
    hasUpstreamItems: items.pipe(map(($items) => $items.length > 0)),
    calendar: items.pipe(
      filterByEpisodeType(episodeType),
      overlay.operator,
      map(($items) => toCalendar({ items: $items, start, days })),
    ),
  };
}
