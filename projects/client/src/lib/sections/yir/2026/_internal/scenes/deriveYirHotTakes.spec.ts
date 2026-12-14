import type { MediaEntry } from '$lib/requests/models/MediaEntry.ts';
import type { YirTopRatedItem } from '$lib/requests/models/YirDetail.ts';
import { describe, expect, it } from 'vitest';
import { deriveYirHotTakes } from './deriveYirHotTakes.ts';

const rated = (
  key: string,
  rating: number,
  trakt: number | undefined,
): YirTopRatedItem => ({
  rating,
  entry: { key, rating: trakt } as MediaEntry,
});

describe('util: deriveYirHotTakes', () => {
  it('should rank the biggest gaps above the Trakt score first', () => {
    const result = deriveYirHotTakes({
      shows: [rated('a', 10, 0.9), rated('b', 10, 0.669)],
      movies: [rated('c', 9, 0.6), rated('d', 8, 0.7), rated('e', 10, 0.8)],
    });

    expect(result?.hot.map((take) => take.entry.key)).toEqual(['b', 'c', 'e']);
    expect(result?.hot.at(0)).toMatchObject({
      yours: 10,
      trakt: 6.7,
      diff: 3.3,
    });
  });

  it('should average the gap across every comparable title', () => {
    const result = deriveYirHotTakes({
      shows: [rated('a', 10, 0.8), rated('b', 6, 0.8)],
      movies: [rated('c', 9, undefined)],
    });

    expect(result?.averageDiff).toBe(0);
  });

  it('should return null when nothing beats the Trakt score', () => {
    const result = deriveYirHotTakes({
      shows: [rated('a', 7, 0.8)],
      movies: [rated('b', 9, undefined)],
    });

    expect(result).toBeNull();
  });
});
