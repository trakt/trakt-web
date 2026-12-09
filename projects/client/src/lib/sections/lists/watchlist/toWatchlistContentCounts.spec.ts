import { describe, expect, it } from 'vitest';
import { toWatchlistContentCounts } from './toWatchlistContentCounts.ts';

describe('util: toWatchlistContentCounts', () => {
  it('should leave counts unknown while loading', () => {
    expect(
      toWatchlistContentCounts({
        media: undefined,
        show: undefined,
        movie: undefined,
      }),
    ).toEqual({});
  });

  it('should leave counts unknown for an all-empty answer', () => {
    expect(toWatchlistContentCounts({ media: 0, show: 0, movie: 0 })).toEqual(
      {},
    );
  });

  it('should keep the counts of a filled watchlist', () => {
    expect(toWatchlistContentCounts({ media: 5, show: 2, movie: 3 })).toEqual({
      media: 5,
      show: 2,
      movie: 3,
    });
  });
});
