import { describe, expect, it } from 'vitest';
import { streakRange } from './streakRange.ts';

describe('util: streakRange', () => {
  it('should span the streak from its first to its last day', () => {
    const range = streakRange({
      longest: 15,
      startedAt: new Date('2026-05-31T00:00:00Z'),
    });

    expect(range?.start).toEqual(new Date(2026, 4, 31));
    expect(range?.end).toEqual(new Date(2026, 5, 14));
  });

  it('should return null without a start date', () => {
    expect(streakRange({ longest: 15, startedAt: null })).toBeNull();
  });

  it('should return null for a single day streak', () => {
    expect(
      streakRange({ longest: 1, startedAt: new Date('2026-05-31T00:00:00Z') }),
    ).toBeNull();
  });
});
