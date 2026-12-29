import { describe, expect, it } from 'vitest';
import { toYirMonthName } from './toYirMonthName.ts';

describe('toYirMonthName', () => {
  it('should count months from zero', () => {
    const names = [0, 1, 11].map((month) =>
      toYirMonthName({ month, locale: 'en', format: 'long' }),
    );

    expect(names).toEqual(['January', 'February', 'December']);
  });

  it('should shorten the name', () => {
    expect(toYirMonthName({ month: 8, locale: 'en', format: 'short' })).toBe(
      'Sep',
    );
  });
});
