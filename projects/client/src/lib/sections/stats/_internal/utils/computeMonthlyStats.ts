import { getStartOfDay } from '$lib/utils/date/getStartOfDay.ts';
import { buildStreakSegments } from './buildStreakSegments.ts';
import { findActiveSegmentIndex } from './findActiveSegmentIndex.ts';
import { toSortedActiveDays } from './toSortedActiveDays.ts';

export type MonthlyStats = {
  readonly currentStreak: number;
  readonly previousStreak: number;
  readonly droppedStreaksThisMonth: number;
  readonly activeDaysThisMonth: number;
  readonly totalElapsedDaysThisMonth: number;
  readonly activeDaysThisYear: number;
};

export function computeMonthlyStats(
  watchedDates: ReadonlyArray<Date>,
  now: Date,
): MonthlyStats {
  const today = getStartOfDay(now);
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const monthStart = new Date(currentYear, currentMonth, 1);

  const sortedDays = toSortedActiveDays(watchedDates);
  const totalElapsedDaysThisMonth = today.getDate();

  const activeDaysThisMonth = sortedDays.filter(
    (d) => d.getMonth() === currentMonth && d.getFullYear() === currentYear,
  ).length;

  const activeDaysThisYear = sortedDays.filter(
    (d) => d.getFullYear() === currentYear,
  ).length;

  const segments = buildStreakSegments(sortedDays);

  const activeSegmentIndex = findActiveSegmentIndex({ segments, today });

  const currentStreak =
    activeSegmentIndex >= 0 ? (segments[activeSegmentIndex]?.length ?? 0) : 0;

  const previousStreak =
    activeSegmentIndex > 0
      ? (segments[activeSegmentIndex - 1]?.length ?? 0)
      : 0;

  const droppedStreaksThisMonth = segments.filter((segment, index) => {
    if (index === activeSegmentIndex) return false;
    return segment.end >= monthStart && segment.end < today;
  }).length;

  return {
    currentStreak,
    previousStreak,
    droppedStreaksThisMonth,
    activeDaysThisMonth,
    totalElapsedDaysThisMonth,
    activeDaysThisYear,
  };
}
