import { describe, expect, it } from 'vitest';
import { computeStreakOrigin } from './computeStreakOrigin.ts';

const day = (value: number) => new Date(2024, 0, value, 20);
const now = new Date(2024, 0, 15, 12);

describe('util: computeStreakOrigin', () => {
  it('should have no start date without a streak', () => {
    expect(
      computeStreakOrigin({ watchedDates: [day(10), day(11)], now, count: 0 }),
    ).toEqual({ startDate: null, bestEndDate: new Date(2024, 0, 11) });
  });

  it('should start on the first day of a streak kept today', () => {
    expect(
      computeStreakOrigin({
        watchedDates: [day(13), day(14), day(15)],
        now,
        count: 3,
      }).startDate,
    ).toEqual(new Date(2024, 0, 13));
  });

  it('should anchor an at-risk streak on yesterday', () => {
    expect(
      computeStreakOrigin({ watchedDates: [day(13), day(14)], now, count: 2 })
        .startDate,
    ).toEqual(new Date(2024, 0, 13));
  });

  it('should date the best on the last day of the longest run', () => {
    expect(
      computeStreakOrigin({
        watchedDates: [day(1), day(2), day(3), day(4), day(14), day(15)],
        now,
        count: 2,
      }).bestEndDate,
    ).toEqual(new Date(2024, 0, 4));
  });
});
