import type { CalendarPeriod } from '$lib/features/calendar/models/CalendarPeriod.ts';
import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import { EpisodeActivityHistoryMappedMock } from '$mocks/data/users/mapped/EpisodeActivityHistoryMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toHistoryTimelineWeeks } from './toHistoryTimelineWeeks.ts';

const [base] = EpisodeActivityHistoryMappedMock;

const play = (key: string, watchedAt: Date, runtime: number): HistoryEntry => ({
  ...base!,
  key,
  watchedAt,
  episode: { ...base!.episode, runtime },
});

const at = (day: number, hour: number) => new Date(2026, 10, day, hour, 0);

const NOW = at(24, 13);

const period = (
  key: string,
  days: Array<[number, HistoryEntry[]]>,
): CalendarPeriod<HistoryEntry> => ({
  key,
  calendar: days.map(([day, items]) => ({ date: at(day, 0), items })),
});

const periods = [
  period('w47', [
    [22, [play('a', at(22, 20), 45)]],
    [23, [play('b', at(23, 21), 47), play('c', at(23, 9), 10)]],
    [24, []],
  ]),
  period('w46', [
    [18, [play('d', at(18, 21), 105)]],
    [19, []],
  ]),
];

const defaults = {
  periods,
  isToRate: false,
  isRated: () => false,
  hasLive: false,
  now: NOW,
  locale: 'en' as const,
};

describe('util: toHistoryTimelineWeeks', () => {
  it('should group days newest first and hide empty days', () => {
    const weeks = toHistoryTimelineWeeks(defaults);

    expect(weeks.map((week) => week.key)).toEqual(['w47', 'w46']);
    expect(weeks.at(0)?.days.map((day) => day.date.getDate())).toEqual([
      23, 22,
    ]);
  });

  it('should total plays and minutes per day and week', () => {
    const [week] = toHistoryTimelineWeeks(defaults);

    expect(week?.days.at(0)?.summary).toEqual({ plays: 2, minutes: 57 });
    expect(week?.summary).toEqual({ plays: 3, minutes: 102 });
  });

  it('should order plays within a day by watch time, newest first', () => {
    const [week] = toHistoryTimelineWeeks(defaults);

    expect(week?.days.at(0)?.items.map((entry) => entry.key)).toEqual([
      'b',
      'c',
    ]);
  });

  it('should keep only unrated plays and drop emptied days and weeks', () => {
    const weeks = toHistoryTimelineWeeks({
      ...defaults,
      isToRate: true,
      isRated: (entry) => entry.key === 'd' || entry.key === 'c',
    });

    expect(weeks).toHaveLength(1);
    expect(weeks.at(0)?.summary).toEqual({ plays: 2, minutes: 92 });
  });

  it('should keep today with the live card when nothing was played', () => {
    const [week] = toHistoryTimelineWeeks({ ...defaults, hasLive: true });

    expect(week?.days.at(0)?.isToday).toBe(true);
    expect(week?.days.at(0)?.hasLive).toBe(true);
  });

  it('should not produce a today day when nothing was played and nothing is live', () => {
    const weeks = toHistoryTimelineWeeks(defaults);
    const days = weeks.flatMap((week) => week.days);

    expect(days.some((day) => day.isToday)).toBe(false);
  });

  it('should hide the live card while filtering to unrated plays', () => {
    const weeks = toHistoryTimelineWeeks({
      ...defaults,
      hasLive: true,
      isToRate: true,
    });

    expect(weeks.flatMap((week) => week.days).some((day) => day.hasLive)).toBe(
      false,
    );
  });

  it('should create the current week when the board has none', () => {
    const weeks = toHistoryTimelineWeeks({
      ...defaults,
      periods: periods.slice(1),
      hasLive: true,
    });

    expect(weeks).toHaveLength(2);
    expect(weeks.at(0)?.days.at(0)?.hasLive).toBe(true);
  });
});
