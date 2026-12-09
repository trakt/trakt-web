import type { YirStatsCategory } from '$lib/requests/models/YirDetail.ts';
import { describe, expect, it } from 'vitest';
import { compareYirYears } from './compareYirYears.ts';

const stats = (minutes: number, plays: number) =>
  ({
    minutes: { total: minutes },
    playCounts: { total: plays },
  }) as unknown as YirStatsCategory;

describe('util: compareYirYears', () => {
  it('should return deltas in rounded hours and plays', () => {
    expect(
      compareYirYears({
        current: stats(6000, 300),
        previous: stats(3600, 312),
      }),
    ).toEqual({ hours: 40, plays: -12 });
  });

  it('should return nulls without a previous year', () => {
    expect(compareYirYears({ current: stats(60, 1), previous: null })).toEqual({
      hours: null,
      plays: null,
    });
  });

  it('should return null fields when the previous value is zero', () => {
    expect(
      compareYirYears({ current: stats(600, 5), previous: stats(0, 0) }),
    ).toEqual({ hours: null, plays: null });
  });
});
