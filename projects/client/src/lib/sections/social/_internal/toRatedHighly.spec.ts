import type { UserRatingEntry } from '$lib/requests/queries/users/userRatingsQuery.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toRatedHighly } from './toRatedHighly.ts';

const movie = (rating: number) =>
  ({
    type: 'movie',
    rating,
    movie: MovieHereticMappedMock,
  }) as UserRatingEntry;
const ofShow = (type: 'show' | 'season' | 'episode') =>
  ({ type, rating: 10, show: ShowSiloMappedMock }) as UserRatingEntry;

describe('toRatedHighly', () => {
  it('should keep movies and shows rated 8 or higher', () => {
    const titles = toRatedHighly([movie(8), ofShow('show')]);

    expect(titles.map(({ type, title }) => [type, title])).toEqual([
      ['movie', MovieHereticMappedMock.title],
      ['show', ShowSiloMappedMock.title],
    ]);
  });

  it('should drop lower ratings', () => {
    expect(toRatedHighly([movie(7)])).toEqual([]);
  });

  it('should drop rated seasons and episodes', () => {
    expect(toRatedHighly([ofShow('season'), ofShow('episode')])).toEqual([]);
  });
});
