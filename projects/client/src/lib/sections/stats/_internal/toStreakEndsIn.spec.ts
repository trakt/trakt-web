import { describe, expect, it } from 'vitest';
import { toStreakEndsIn } from './toStreakEndsIn.ts';

describe('util: toStreakEndsIn', () => {
  it('should count whole hours until local midnight', () => {
    expect(toStreakEndsIn(new Date(2026, 10, 24, 15, 30))).toEqual({
      unit: 'hour',
      value: 8,
    });
  });

  it('should switch to minutes in the last hour', () => {
    expect(toStreakEndsIn(new Date(2026, 10, 24, 23, 15))).toEqual({
      unit: 'minute',
      value: 45,
    });
  });

  it('should show 1 hour right at the hour boundary', () => {
    expect(toStreakEndsIn(new Date(2026, 10, 24, 23, 0))).toEqual({
      unit: 'hour',
      value: 1,
    });
  });

  it('should never go below one minute', () => {
    expect(toStreakEndsIn(new Date(2026, 10, 24, 23, 59, 59, 999))).toEqual({
      unit: 'minute',
      value: 1,
    });
  });

  it('should roll over month ends', () => {
    expect(toStreakEndsIn(new Date(2026, 10, 30, 12, 0))).toEqual({
      unit: 'hour',
      value: 12,
    });
  });
});
