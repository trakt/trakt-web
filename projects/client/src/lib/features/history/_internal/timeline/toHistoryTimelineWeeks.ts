import type { AvailableLocale } from '$lib/features/i18n/index.ts';
import type { CalendarPeriod } from '$lib/features/calendar/models/CalendarPeriod.ts';
import { dateKey } from '$lib/features/calendar/_internal/dateKey.ts';
import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import { getStartOfWeek } from '$lib/utils/date/getStartOfWeek.ts';
import { addDays } from 'date-fns/addDays';
import { isSameDay } from 'date-fns/isSameDay';
import { startOfDay } from 'date-fns/startOfDay';
import { filterUnratedPlays } from '../filterUnratedPlays.ts';
import { summarizePlays } from '../summarizePlays.ts';
import type { HistoryTimelineDay } from './models/HistoryTimelineDay.ts';
import type { HistoryTimelineWeek } from './models/HistoryTimelineWeek.ts';

type ToHistoryTimelineWeeksParams = {
  periods: ReadonlyArray<CalendarPeriod<HistoryEntry>>;
  isToRate: boolean;
  isRated: (entry: HistoryEntry) => boolean;
  hasLive: boolean;
  now: Date;
  locale: AvailableLocale;
};

type RawDay = { date: Date; items: ReadonlyArray<HistoryEntry> };

function newestFirst(entries: ReadonlyArray<HistoryEntry>) {
  return entries.toSorted(
    (a, b) => b.watchedAt.getTime() - a.watchedAt.getTime(),
  );
}

function toDay(
  { date, items }: RawDay,
  params: ToHistoryTimelineWeeksParams,
): HistoryTimelineDay {
  const { isToRate, isRated, hasLive, now } = params;
  const isToday = isSameDay(date, now);
  const shown = isToRate ? filterUnratedPlays(items, isRated) : items;

  return {
    key: dateKey(date),
    date,
    items: newestFirst(shown),
    summary: summarizePlays(shown),
    isToday,
    isYesterday: isSameDay(date, addDays(now, -1)),
    hasLive: isToday && hasLive && !isToRate,
  };
}

function isVisible(day: HistoryTimelineDay) {
  return day.items.length > 0 || day.hasLive;
}

function toWeek(
  key: string,
  start: Date,
  days: ReadonlyArray<HistoryTimelineDay>,
): HistoryTimelineWeek {
  return {
    key,
    start,
    days,
    summary: summarizePlays(days.flatMap((day) => day.items)),
  };
}

function toCurrentWeekDays(params: ToHistoryTimelineWeeksParams) {
  const { now, locale } = params;
  const start = getStartOfWeek(now, locale);

  return {
    start,
    days: [toDay({ date: startOfDay(now), items: [] }, params)],
  };
}

export function toHistoryTimelineWeeks(
  params: ToHistoryTimelineWeeksParams,
): HistoryTimelineWeek[] {
  const { periods, now, locale } = params;

  const weeks = periods.flatMap((period) => {
    const rawDays = period.calendar.toSorted(
      (a, b) => b.date.getTime() - a.date.getTime(),
    );
    const first = rawDays.at(-1);
    if (!first) return [];

    const days = rawDays.map((day) => toDay(day, params)).filter(isVisible);
    if (days.length === 0) return [];

    return [toWeek(period.key, getStartOfWeek(first.date, locale), days)];
  });

  const currentStart = getStartOfWeek(now, locale);
  const hasCurrent = weeks.some((week) => isSameDay(week.start, currentStart));
  if (hasCurrent) return weeks;

  const current = toCurrentWeekDays(params);
  if (!current.days.some(isVisible)) return weeks;

  const isNewest =
    periods.length === 0 ||
    (periods.at(0)?.calendar.at(-1)?.date ?? now) < current.start;

  return isNewest
    ? [toWeek(dateKey(current.start), current.start, current.days), ...weeks]
    : weeks;
}
