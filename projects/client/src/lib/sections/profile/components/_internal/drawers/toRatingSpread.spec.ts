import { describe, expect, it } from 'vitest';
import { toRatingSpread } from './toRatingSpread.ts';

const EMPTY = {
  1: 0,
  2: 0,
  3: 0,
  4: 0,
  5: 0,
  6: 0,
  7: 0,
  8: 0,
  9: 0,
  10: 0,
};

describe('util: toRatingSpread', () => {
  it('should list every rating from 1 to 10', () => {
    const spread = toRatingSpread({ ...EMPTY, 8: 3 });

    expect(spread.map((bar) => bar.rating)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ]);
    expect(spread.at(7)?.count).toBe(3);
  });

  it('should mark the rating given most often', () => {
    const spread = toRatingSpread({ ...EMPTY, 7: 4, 8: 9, 10: 2 });

    expect(spread.filter((bar) => bar.isMode).map((bar) => bar.rating)).toEqual(
      [8],
    );
  });

  it('should give a tie to the higher rating', () => {
    const spread = toRatingSpread({ ...EMPTY, 6: 5, 9: 5 });

    expect(spread.find((bar) => bar.isMode)?.rating).toBe(9);
  });

  it('should mark nothing when nothing was rated', () => {
    expect(toRatingSpread(EMPTY).some((bar) => bar.isMode)).toBe(false);
  });
});
