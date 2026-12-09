import { describe, expect, it } from 'vitest';
import { isStreakAtRisk } from './isStreakAtRisk.ts';

describe('util: isStreakAtRisk', () => {
  const base = { streakCount: 4, playsToday: 0, isLive: false };

  it('should be at risk with a streak and nothing watched today', () => {
    expect(isStreakAtRisk(base)).toBe(true);
  });

  it('should not be at risk without a streak', () => {
    expect(isStreakAtRisk({ ...base, streakCount: 0 })).toBe(false);
  });

  it('should not be at risk once today has a play', () => {
    expect(isStreakAtRisk({ ...base, playsToday: 1 })).toBe(false);
  });

  it('should not be at risk while watching live', () => {
    expect(isStreakAtRisk({ ...base, isLive: true })).toBe(false);
  });
});
