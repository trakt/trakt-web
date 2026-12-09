import { describe, expect, it } from 'vitest';
import { toPlaysSummaryLabel } from './toPlaysSummaryLabel.ts';

describe('util: toPlaysSummaryLabel', () => {
  it('should pluralise plays and show hours and minutes', () => {
    expect(toPlaysSummaryLabel({ plays: 2, minutes: 92 })).toBe(
      '2 plays · 1h 32m',
    );
  });

  it('should use the singular for one play', () => {
    expect(toPlaysSummaryLabel({ plays: 1, minutes: 47 })).toBe('1 play · 47m');
  });

  it('should omit the duration when there are no minutes', () => {
    expect(toPlaysSummaryLabel({ plays: 3, minutes: 0 })).toBe('3 plays');
  });

  it('should label an empty period', () => {
    expect(toPlaysSummaryLabel({ plays: 0, minutes: 0 })).toBe('0 plays');
  });
});
