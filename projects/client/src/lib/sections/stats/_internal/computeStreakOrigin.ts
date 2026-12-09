import { getDayKey } from '$lib/utils/date/getDayKey.ts';

type ComputeStreakOriginParams = {
  watchedDates: ReadonlyArray<Date>;
  now: Date;
  count: number;
};

type StreakOrigin = {
  readonly startDate: Date | null;
  readonly bestEndDate: Date | null;
};

const toMidnight = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const shiftDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

function toBestEndDate(daysAscending: ReadonlyArray<Date>): Date | null {
  return daysAscending.reduce<{ run: number; best: number; end: Date | null }>(
    (acc, day, index) => {
      const earlier = index > 0 ? daysAscending.at(index - 1) : undefined;
      const isConsecutive =
        earlier != null && shiftDays(earlier, 1).getTime() === day.getTime();
      const run = isConsecutive ? acc.run + 1 : 1;

      return run >= acc.best ? { run, best: run, end: day } : { ...acc, run };
    },
    { run: 0, best: 0, end: null },
  ).end;
}

export function computeStreakOrigin({
  watchedDates,
  now,
  count,
}: ComputeStreakOriginParams): StreakOrigin {
  const days = [
    ...new Map(
      watchedDates.map((date) => [getDayKey(date), toMidnight(date)] as const),
    ).values(),
  ].toSorted((a, b) => a.getTime() - b.getTime());

  const bestEndDate = toBestEndDate(days);

  if (count === 0) {
    return { startDate: null, bestEndDate };
  }

  const today = toMidnight(now);
  const hasToday = days.some((day) => day.getTime() === today.getTime());
  const anchor = hasToday ? today : shiftDays(today, -1);

  return { startDate: shiftDays(anchor, 1 - count), bestEndDate };
}
