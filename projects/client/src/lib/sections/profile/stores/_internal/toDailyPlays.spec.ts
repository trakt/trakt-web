import { describe, expect, it } from 'vitest';
import { toDailyPlays } from './toDailyPlays.ts';

describe('util: toDailyPlays', () => {
  it('should count the plays on each day of the month so far', () => {
    const dates = [
      new Date('2026-10-01T10:00:00Z'),
      new Date('2026-10-01T22:30:00Z'),
      new Date('2026-10-03T08:00:00Z'),
    ];

    expect(toDailyPlays({ dates, elapsedDays: 4 })).toEqual([2, 0, 1, 0]);
  });

  it('should bucket by the UTC day', () => {
    const dates = [new Date('2026-10-02T23:59:59Z')];

    expect(toDailyPlays({ dates, elapsedDays: 2 })).toEqual([0, 1]);
  });

  it('should leave out plays past the elapsed days', () => {
    const dates = [new Date('2026-10-05T12:00:00Z')];

    expect(toDailyPlays({ dates, elapsedDays: 3 })).toEqual([0, 0, 0]);
  });

  it('should return an empty month when nothing was played', () => {
    expect(toDailyPlays({ dates: [], elapsedDays: 2 })).toEqual([0, 0]);
  });
});
