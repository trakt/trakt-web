import { describe, expect, it } from 'vitest';
import { deriveYirMilestoneProgress } from './deriveYirMilestoneProgress.ts';

describe('util: deriveYirMilestoneProgress', () => {
  it('should place the count between the last and the next milestone', () => {
    const progress = deriveYirMilestoneProgress({
      count: 363,
      year: 2026,
      now: new Date(2026, 10, 9, 12),
    });

    expect(progress).toMatchObject({
      count: 363,
      dayOfYear: 313,
      isYearOver: false,
      previous: 250,
      next: 500,
    });
  });

  it('should give the date the current pace reaches the next milestone', () => {
    const progress = deriveYirMilestoneProgress({
      count: 400,
      year: 2026,
      now: new Date(2026, 5, 30, 12),
    });

    expect(progress.pace).toEqual({
      kind: 'on-track',
      date: new Date(2026, 7, 15),
    });
  });

  it('should ask for plays a day when the pace misses the year', () => {
    const progress = deriveYirMilestoneProgress({
      count: 363,
      year: 2026,
      now: new Date(2026, 10, 9, 12),
    });

    expect(progress.pace).toEqual({ kind: 'per-day', count: 3 });
  });

  it('should ask for plays a week when under one a day is enough', () => {
    const progress = deriveYirMilestoneProgress({
      count: 200,
      year: 2026,
      now: new Date(2026, 9, 27, 12),
    });

    expect(progress.pace).toEqual({ kind: 'per-week', count: 6 });
  });

  it('should close on the last day once the year is over', () => {
    const progress = deriveYirMilestoneProgress({
      count: 351,
      year: 2025,
      now: new Date(2026, 0, 5),
    });

    expect(progress).toEqual({
      count: 351,
      dayOfYear: 365,
      isYearOver: true,
      previous: 250,
      next: 500,
      pace: null,
    });
  });

  it('should have no next milestone past the last one', () => {
    const progress = deriveYirMilestoneProgress({
      count: 5200,
      year: 2026,
      now: new Date(2026, 10, 9),
    });

    expect(progress).toMatchObject({ previous: 5000, next: null, pace: null });
  });
});
