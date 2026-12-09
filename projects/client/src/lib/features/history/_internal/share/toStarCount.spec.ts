import { describe, expect, it } from 'vitest';
import { toStarCount } from './toStarCount.ts';

describe('util: toStarCount', () => {
  it.each([
    [1, 1],
    [2, 1],
    [7, 4],
    [8, 4],
    [10, 5],
  ])('should map rating %i to %i stars', (rating, stars) => {
    expect(toStarCount(rating)).toBe(stars);
  });

  it('should return null when unrated', () => {
    expect(toStarCount(undefined)).toBeNull();
    expect(toStarCount(0)).toBeNull();
  });
});
