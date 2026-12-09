import { dateKey } from '$lib/features/calendar/_internal/dateKey.ts';
import { getStartOfDay } from '$lib/utils/date/getStartOfDay.ts';
import { buildStreakSegments } from './buildStreakSegments.ts';
import { findActiveSegmentIndex } from './findActiveSegmentIndex.ts';
import { toSortedActiveDays } from './toSortedActiveDays.ts';

export function toCurrentStreakDays(
  watchedDates: ReadonlyArray<Date>,
  now: Date,
): ReadonlySet<string> {
  const segments = buildStreakSegments(toSortedActiveDays(watchedDates));
  const index = findActiveSegmentIndex({ segments, today: getStartOfDay(now) });
  const active = segments.at(index);
  if (index < 0 || !active) return new Set();

  const { end, length } = active;

  return new Set(
    Array.from(
      { length },
      (_, offset) =>
        new Date(end.getFullYear(), end.getMonth(), end.getDate() - offset),
    ).map(dateKey),
  );
}
