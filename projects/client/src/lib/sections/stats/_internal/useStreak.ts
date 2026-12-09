import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { DiscoverMode } from '$lib/features/filters/models/DiscoverMode.ts';
import { getDayKey } from '$lib/utils/date/getDayKey.ts';
import { multicast } from '$lib/utils/store/multicast.ts';
import { filter, map, pairwise } from 'rxjs';
import { computeStreakOrigin } from './computeStreakOrigin.ts';
import { crossedStreakMilestone } from './crossedStreakMilestone.ts';
import { filterWatchedDates } from './filterWatchedDates.ts';

type StreakResult = {
  readonly count: number;
  readonly best: number;
};

const emptyStreak: StreakResult = {
  count: 0,
  best: 0,
};

function toMidnight(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isDayBefore(day: Date, later: Date): boolean {
  const next = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
  return next.getTime() === later.getTime();
}

function toLongestRun(daysDescending: ReadonlyArray<Date>): number {
  const { best } = daysDescending.reduce(
    (acc, day, index) => {
      const later = index > 0 ? daysDescending.at(index - 1) : undefined;
      const run = later && isDayBefore(day, later) ? acc.run + 1 : 1;
      return { run, best: Math.max(acc.best, run) };
    },
    { run: 0, best: 0 },
  );

  return best;
}

export function computeStreak(
  watchedDates: ReadonlyArray<Date>,
  now: Date,
): StreakResult {
  if (watchedDates.length === 0) {
    return emptyStreak;
  }

  const uniqueDays = [
    ...new Map(
      watchedDates
        .toSorted((a, b) => b.getTime() - a.getTime())
        .map((date) => [getDayKey(date), toMidnight(date)] as const),
    ).values(),
  ];
  const best = toLongestRun(uniqueDays);
  const daysWithActivity = new Set(uniqueDays.map(getDayKey));

  const today = toMidnight(now);

  const yesterday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - 1,
  );

  const hasActivityToday = daysWithActivity.has(getDayKey(today));
  const hasActivityYesterday = daysWithActivity.has(getDayKey(yesterday));

  if (!hasActivityToday && !hasActivityYesterday) {
    return { count: 0, best };
  }

  const startDate = hasActivityToday ? today : yesterday;

  const sortedDays = [...daysWithActivity];
  const previousDays = sortedDays.slice(
    sortedDays.indexOf(getDayKey(startDate)),
  );

  const breakIndex = previousDays.findIndex((day, i) => {
    const expected = new Date(
      startDate.getFullYear(),
      startDate.getMonth(),
      startDate.getDate() - i,
    );
    return day !== getDayKey(expected);
  });

  const streakCount = breakIndex === -1 ? previousDays.length : breakIndex;

  return {
    count: streakCount,
    best,
  };
}

export function useStreak({ mode }: { mode: DiscoverMode }) {
  const { history } = useUser();

  const now = new Date();

  const streak = history.pipe(
    map(($history) => {
      if (!$history) return null;

      const watchedDates = filterWatchedDates($history, mode);
      const result = computeStreak(watchedDates, now);

      return {
        ...result,
        ...computeStreakOrigin({ watchedDates, now, count: result.count }),
      };
    }),
    multicast(),
  );

  return {
    streakCount: streak.pipe(map(($s) => $s?.count ?? 0)),
    bestCount: streak.pipe(map(($s) => $s?.best ?? 0)),
    bestEndDate: streak.pipe(map(($s) => $s?.bestEndDate ?? null)),
    startDate: streak.pipe(map(($s) => $s?.startDate ?? null)),
    isLoading: streak.pipe(map(($s) => $s === null)),
    milestone: streak.pipe(
      filter(($s) => $s !== null),
      map(($s) => $s.count),
      pairwise(),
      map(([previous, next]) => crossedStreakMilestone(previous, next)),
      filter((milestone): milestone is number => milestone !== null),
    ),
  };
}
