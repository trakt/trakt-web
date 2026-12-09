import type { Genre } from '@trakt/api';
import { describe, expect, it } from 'vitest';
import { toGenreTitle } from './toGenreTitle.ts';

const genres: ReadonlyArray<Genre> = ['horror', 'comedy', 'science-fiction'];
const translate = (genre: Genre) => genre.toUpperCase();

describe('util: toGenreTitle', () => {
  it('should name the selected genre', () => {
    expect(
      toGenreTitle({
        selection: 'comedy',
        fallback: 'horror',
        genres,
        translate,
      }),
    ).toBe('COMEDY');
  });

  it('should join several selected genres', () => {
    expect(
      toGenreTitle({
        selection: 'horror,science-fiction',
        fallback: 'horror',
        genres,
        translate,
      }),
    ).toBe('HORROR, SCIENCE-FICTION');
  });

  it('should skip excluded and unknown values', () => {
    expect(
      toGenreTitle({
        selection: 'horror,-comedy,favorites',
        fallback: 'comedy',
        genres,
        translate,
      }),
    ).toBe('HORROR');
  });

  it('should fall back to the page genre when nothing is selected', () => {
    expect(
      toGenreTitle({ selection: null, fallback: 'horror', genres, translate }),
    ).toBe('HORROR');
  });
});
