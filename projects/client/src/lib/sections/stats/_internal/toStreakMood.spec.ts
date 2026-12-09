import { describe, expect, it } from 'vitest';
import type { StreakWeek } from './computeStreakWeek.ts';
import { toStreakMood } from './toStreakMood.ts';

const week = (flags: Partial<StreakWeek>): StreakWeek => ({
  days: [],
  isPerfect: false,
  isTodayDone: false,
  ...flags,
});

describe('util: toStreakMood', () => {
  it('should be empty without a streak', () => {
    expect(toStreakMood({ week: week({}), count: 0 })).toBe('empty');
  });

  it('should be at risk while today is still open', () => {
    expect(toStreakMood({ week: week({}), count: 4 })).toBe('at-risk');
  });

  it('should be kept once today has a watch', () => {
    expect(toStreakMood({ week: week({ isTodayDone: true }), count: 5 })).toBe(
      'kept',
    );
  });

  it('should be perfect when every day of the week has a watch', () => {
    expect(
      toStreakMood({
        week: week({ isTodayDone: true, isPerfect: true }),
        count: 7,
      }),
    ).toBe('perfect');
  });
});
