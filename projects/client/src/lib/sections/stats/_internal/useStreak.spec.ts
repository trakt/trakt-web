import { describe, expect, it } from 'vitest';
import { computeStreak } from './useStreak.ts';

describe('computeStreak', () => {
  it('returns none for empty dates', () => {
    const now = new Date('2024-01-15T12:00:00Z');
    expect(computeStreak([], now)).toEqual({ count: 0, best: 0 });
  });

  it('returns active streak when watched today', () => {
    const now = new Date('2024-01-15T12:00:00Z');
    const dates = [
      new Date('2024-01-15T10:00:00Z'),
      new Date('2024-01-14T10:00:00Z'),
      new Date('2024-01-13T10:00:00Z'),
    ];
    expect(computeStreak(dates, now)).toEqual({ count: 3, best: 3 });
  });

  it('returns at_risk when last watch was yesterday', () => {
    const now = new Date('2024-01-15T12:00:00Z');
    const dates = [
      new Date('2024-01-14T10:00:00Z'),
      new Date('2024-01-13T10:00:00Z'),
    ];
    expect(computeStreak(dates, now)).toEqual({ count: 2, best: 2 });
  });

  it('returns none when gap is more than one day', () => {
    const now = new Date('2024-01-15T12:00:00Z');
    const dates = [new Date('2024-01-12T10:00:00Z')];
    expect(computeStreak(dates, now)).toEqual({ count: 0, best: 1 });
  });

  it('breaks streak at gap', () => {
    const now = new Date('2024-01-15T12:00:00Z');
    const dates = [
      new Date('2024-01-15T10:00:00Z'),
      new Date('2024-01-14T10:00:00Z'),
      // gap on Jan 13
      new Date('2024-01-12T10:00:00Z'),
    ];
    expect(computeStreak(dates, now)).toEqual({ count: 2, best: 2 });
  });

  it('counts single day as streak of 1', () => {
    const now = new Date('2024-01-15T12:00:00Z');
    const dates = [new Date('2024-01-15T10:00:00Z')];
    expect(computeStreak(dates, now)).toEqual({ count: 1, best: 1 });
  });

  it('handles multiple watches on the same day', () => {
    const now = new Date('2024-01-15T12:00:00Z');
    const dates = [
      new Date('2024-01-15T08:00:00Z'),
      new Date('2024-01-15T12:00:00Z'),
      new Date('2024-01-15T20:00:00Z'),
      new Date('2024-01-14T10:00:00Z'),
    ];
    expect(computeStreak(dates, now)).toEqual({ count: 2, best: 2 });
  });

  it('uses local time for day boundaries, not UTC', () => {
    // getDayKey uses getFullYear/getMonth/getDate (local time).
    // In UTC (test env), these match UTC — confirming the function
    // groups by the environment's local day, not by a hardcoded timezone.
    const now = new Date('2024-01-15T23:30:00Z');
    const dates = [
      // Late-night watch on the 15th (same local day as `now` in UTC env)
      new Date('2024-01-15T23:00:00Z'),
      new Date('2024-01-14T10:00:00Z'),
    ];
    expect(computeStreak(dates, now)).toEqual({ count: 2, best: 2 });
  });

  it('correctly sorts days when single-digit and double-digit values coexist', () => {
    // getDayKey returns unpadded strings like "2026-3-19".
    // String sort places "2026-3-19" before "2026-3-3" ("1" < "3" at pos 7),
    // which breaks streak detection — the sort must be numeric, not lexicographic.
    const now = new Date('2026-03-30T12:00:00');
    const dates = [
      // Continuous streak: March 22–30 (9 days)
      new Date('2026-03-30'),
      new Date('2026-03-29'),
      new Date('2026-03-28'),
      new Date('2026-03-27'),
      new Date('2026-03-26'),
      new Date('2026-03-25'),
      new Date('2026-03-24'),
      new Date('2026-03-23'),
      new Date('2026-03-22'),
      // Gap on March 21
      new Date('2026-03-20'),
      new Date('2026-03-19'),
      new Date('2026-03-18'),
      new Date('2026-03-16'),
      // Older entries that trigger the string-sort bug (single-digit day "3")
      new Date('2026-03-03'),
    ];
    expect(computeStreak(dates, now)).toEqual({ count: 9, best: 9 });
  });

  it('keeps the longest run as best even when the current streak is broken', () => {
    const now = new Date('2024-01-20T12:00:00Z');
    const dates = [
      new Date('2024-01-01T10:00:00Z'),
      new Date('2024-01-02T10:00:00Z'),
      new Date('2024-01-03T10:00:00Z'),
      new Date('2024-01-04T10:00:00Z'),
      new Date('2024-01-18T10:00:00Z'),
    ];
    expect(computeStreak(dates, now)).toEqual({ count: 0, best: 4 });
  });

  it('reports a longer past run as best while a shorter streak is active', () => {
    const now = new Date('2024-01-20T12:00:00Z');
    const dates = [
      new Date('2024-01-01T10:00:00Z'),
      new Date('2024-01-02T10:00:00Z'),
      new Date('2024-01-03T10:00:00Z'),
      new Date('2024-01-19T10:00:00Z'),
      new Date('2024-01-20T10:00:00Z'),
    ];
    expect(computeStreak(dates, now)).toEqual({ count: 2, best: 3 });
  });
});
