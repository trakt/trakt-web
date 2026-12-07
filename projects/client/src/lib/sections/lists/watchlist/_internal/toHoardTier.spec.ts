import { describe, expect, it } from 'vitest';
import { toHoardTier } from './toHoardTier.ts';

const NIGHT = 120;
const YEAR = 365;

const tierAt = (nights: number, itemCount = 100) =>
  toHoardTier({ minutes: nights * NIGHT, itemCount, minutesPerNight: NIGHT });

describe('toHoardTier', () => {
  it('stays cozy when it is done in under 3 months', () => {
    expect(tierAt(90)).toBe('cozy');
  });

  it('turns binger at 3 months and marathoner at a year', () => {
    expect(tierAt(91)).toBe('binger');
    expect(tierAt(YEAR - 1)).toBe('binger');
    expect(tierAt(YEAR)).toBe('marathoner');
  });

  it('turns sabbatical at 5 years and legendary past 40', () => {
    expect(tierAt(5 * YEAR - 1)).toBe('marathoner');
    expect(tierAt(5 * YEAR)).toBe('sabbatical');
    expect(tierAt(40 * YEAR)).toBe('sabbatical');
    expect(tierAt(40 * YEAR + 1)).toBe('legendary');
  });

  it('follows the pace: the same list is a lower level for a faster watcher', () => {
    const minutes = 200 * NIGHT;
    expect(
      toHoardTier({ minutes, itemCount: 50, minutesPerNight: NIGHT }),
    ).toBe('binger');
    expect(
      toHoardTier({ minutes, itemCount: 50, minutesPerNight: 4 * NIGHT }),
    ).toBe('cozy');
  });

  it('is legendary at the watchlist item cap whatever the runtime', () => {
    expect(
      toHoardTier({ minutes: 10, itemCount: 5000, minutesPerNight: NIGHT }),
    ).toBe('legendary');
  });
});
