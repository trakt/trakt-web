import { describe, expect, it } from 'vitest';
import { toHistoryOrdinalLabel } from './toHistoryOrdinalLabel.ts';

describe('util: toHistoryOrdinalLabel', () => {
  it.each([
    [1, '1st watch'],
    [2, '1st rewatch'],
    [3, '2nd rewatch'],
    [4, '3rd rewatch'],
    [5, '4th rewatch'],
    [12, '11th rewatch'],
    [13, '12th rewatch'],
    [14, '13th rewatch'],
    [23, '22nd rewatch'],
  ])('should label play %i as "%s"', (play, expected) => {
    expect(toHistoryOrdinalLabel({ play, locale: 'en' })).toBe(expected);
  });
});
