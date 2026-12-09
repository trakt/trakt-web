import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import type { YirDetail } from '$lib/requests/models/YirDetail.ts';
import { describe, expect, it } from 'vitest';
import { deriveYirHotTakes } from './deriveYirHotTakes.ts';

const rated = (key: string, rating: number, trakt: number | null) => ({
  rating,
  entry: { key, rating: trakt } as unknown as MediaEntry,
});

const topRated = (
  shows: ReadonlyArray<ReturnType<typeof rated>>,
  movies: ReadonlyArray<ReturnType<typeof rated>> = [],
) => ({ shows, movies }) as unknown as YirDetail['topRated'];

describe('util: deriveYirHotTakes', () => {
  it('should rank the biggest positive gaps first and cap at three', () => {
    const result = deriveYirHotTakes({
      topRated: topRated(
        [rated('a', 10, 0.9), rated('b', 10, 0.5)],
        [rated('c', 9, 0.6), rated('d', 8, 0.7), rated('e', 10, 0.1)],
      ),
    });

    expect(result.hot.map((item) => item.entry.key)).toEqual(['e', 'b', 'c']);
    expect(result.hot.at(0)?.diff).toBe(9);
  });

  it('should find the coldest take', () => {
    const result = deriveYirHotTakes({
      topRated: topRated([rated('a', 5, 0.9), rated('b', 7, 0.8)]),
    });

    expect(result.coldest?.entry.key).toBe('a');
    expect(result.coldest?.diff).toBe(-4);
    expect(result.hot).toEqual([]);
  });

  it('should average across all items with a Trakt rating', () => {
    const result = deriveYirHotTakes({
      topRated: topRated([
        rated('a', 10, 0.8),
        rated('b', 6, 0.8),
        rated('c', 9, null),
      ]),
    });

    expect(result.averageDiff).toBe(0);
  });

  it('should return nulls when nothing is comparable', () => {
    const result = deriveYirHotTakes({
      topRated: topRated([rated('a', 9, null)]),
    });

    expect(result).toEqual({ hot: [], coldest: null, averageDiff: null });
  });
});
