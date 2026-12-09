import type { AvailableLocale } from '$lib/features/i18n/index.ts';
import { DAYS_IN_WEEK } from '$lib/utils/constants.ts';
import { addDays } from '$lib/utils/date/addDays.ts';
import { getDayKey } from '$lib/utils/date/getDayKey.ts';
import { getStartOfDay } from '$lib/utils/date/getStartOfDay.ts';
import { getStartOfWeek } from '$lib/utils/date/getStartOfWeek.ts';
import type { StreakDay } from './models/StreakDay.ts';

export type StreakWeek = {
  readonly days: ReadonlyArray<StreakDay>;
  readonly isPerfect: boolean;
  readonly isTodayDone: boolean;
};

type ComputeStreakWeekParams = {
  movieDates: ReadonlyArray<Date>;
  episodeDates: ReadonlyArray<Date>;
  now: Date;
  locale: AvailableLocale;
};

function countByDay(dates: ReadonlyArray<Date>): ReadonlyMap<string, number> {
  return dates.reduce((counts, date) => {
    const key = getDayKey(date);
    return counts.set(key, (counts.get(key) ?? 0) + 1);
  }, new Map<string, number>());
}

export function computeStreakWeek({
  movieDates,
  episodeDates,
  now,
  locale,
}: ComputeStreakWeekParams): StreakWeek {
  const today = getStartOfDay(now);
  const weekStart = getStartOfWeek(today, locale);
  const moviesByDay = countByDay(movieDates);
  const episodesByDay = countByDay(episodeDates);

  const days = Array.from({ length: DAYS_IN_WEEK }, (_, index): StreakDay => {
    const date = addDays(weekStart, index);
    const key = getDayKey(date);
    const isFuture = date > today;
    const movies = isFuture ? 0 : (moviesByDay.get(key) ?? 0);
    const episodes = isFuture ? 0 : (episodesByDay.get(key) ?? 0);

    return {
      date,
      movies,
      episodes,
      count: movies + episodes,
      isToday: date.getTime() === today.getTime(),
      isFuture,
    };
  });

  return {
    days,
    isPerfect: days.every((day) => day.count > 0),
    isTodayDone: days.some((day) => day.isToday && day.count > 0),
  };
}
