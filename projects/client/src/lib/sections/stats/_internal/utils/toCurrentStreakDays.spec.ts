import { dateKey } from '$lib/features/calendar/_internal/dateKey.ts';
import { describe, expect, it } from 'vitest';
import { computeMonthlyStats } from './computeMonthlyStats.ts';
import { toCurrentStreakDays } from './toCurrentStreakDays.ts';

const now = new Date(2026, 10, 24, 15, 0);
const day = (dayOfMonth: number, hour = 12) =>
  new Date(2026, 10, dayOfMonth, hour);

describe('util: toCurrentStreakDays', () => {
  it('should return the days of a streak that includes today', () => {
    const days = toCurrentStreakDays([day(22), day(23), day(24)], now);

    expect([...days]).toEqual([
      dateKey(day(24)),
      dateKey(day(23)),
      dateKey(day(22)),
    ]);
  });

  it('should keep a streak that ended yesterday', () => {
    const days = toCurrentStreakDays([day(22), day(23)], now);

    expect(days).toEqual(new Set([dateKey(day(22)), dateKey(day(23))]));
  });

  it('should ignore older streaks', () => {
    const days = toCurrentStreakDays([day(10), day(11), day(23), day(24)], now);

    expect(days).toEqual(new Set([dateKey(day(23)), dateKey(day(24))]));
  });

  it('should be empty when the streak has dropped', () => {
    expect(toCurrentStreakDays([day(10), day(21)], now).size).toBe(0);
  });

  it('should be empty without any watched dates', () => {
    expect(toCurrentStreakDays([], now).size).toBe(0);
  });

  it('should count several plays on one day once', () => {
    const days = toCurrentStreakDays([day(24, 8), day(24, 20), day(23)], now);

    expect(days.size).toBe(2);
  });

  it('should match the streak length of computeMonthlyStats', () => {
    const dates = [day(5), day(6), day(20), day(21), day(23), day(24)];

    expect(toCurrentStreakDays(dates, now).size).toBe(
      computeMonthlyStats(dates, now).currentStreak,
    );
  });

  it('should cross a month boundary', () => {
    const dates = [new Date(2026, 9, 30), new Date(2026, 9, 31), day(1)];

    expect(toCurrentStreakDays(dates, new Date(2026, 10, 1, 9)).size).toBe(3);
  });
});
