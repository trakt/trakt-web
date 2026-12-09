import type { Genre } from '@trakt/api';
import { describe, expect, it } from 'vitest';
import { pickBrowseGenres } from './pickBrowseGenres.ts';

const genres: ReadonlyArray<Genre> = [
  'action',
  'animation',
  'comedy',
  'drama',
  'horror',
  'science-fiction',
  'thriller',
  'western',
];

describe('util: pickBrowseGenres', () => {
  it('should fall back to the crowd favorites', () => {
    expect(pickBrowseGenres({ loved: [], genres, limit: 7 })).toEqual([
      'action',
      'comedy',
      'drama',
      'horror',
      'science-fiction',
      'thriller',
      'animation',
    ]);
  });

  it('should lead with the genres the viewer loves', () => {
    expect(
      pickBrowseGenres({ loved: ['western', 'horror'], genres, limit: 4 }),
    ).toEqual(['western', 'horror', 'action', 'comedy']);
  });

  it('should skip values that are not genres', () => {
    expect(pickBrowseGenres({ loved: ['nonsense'], genres, limit: 2 })).toEqual(
      ['action', 'comedy'],
    );
  });
});
