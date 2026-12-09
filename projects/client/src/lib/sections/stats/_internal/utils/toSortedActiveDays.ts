import { getDayKey } from '$lib/utils/date/getDayKey.ts';
import { getStartOfDay } from '$lib/utils/date/getStartOfDay.ts';

export function toSortedActiveDays(
  dates: ReadonlyArray<Date>,
): ReadonlyArray<Date> {
  const uniqueByDay = new Map(
    dates.map((date) => {
      const normalized = getStartOfDay(date);
      return [getDayKey(normalized), normalized];
    }),
  );
  return [...uniqueByDay.values()].sort((a, b) => a.getTime() - b.getTime());
}
