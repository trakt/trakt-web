import type { ShareTarget } from '$lib/requests/models/ShareTarget.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { of } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { useWatchableMovie } from './useWatchableMovie.ts';

const { id, slug, title, effectiveReleaseDate } = MovieHereticMappedMock;
const thisYear = new Date().getFullYear();

const movieFrom = (year: number | null): ShareTarget => ({
  type: 'movie',
  id,
  slug,
  title,
  year,
});

const watchableOf = (
  target: ShareTarget,
  waitFor?: (value: unknown) => boolean,
) => runQuery({ factory: () => useWatchableMovie(of(target)), waitFor });

describe('useWatchableMovie', () => {
  it('should date a movie from a past year by its year', async () => {
    expect(await watchableOf(movieFrom(2021))).toEqual({
      id,
      effectiveReleaseDate: new Date(2021, 0, 1),
    });
  });

  it('should look up the release date of a movie from this year', async () => {
    expect(
      await watchableOf(movieFrom(thisYear), (value) => value != null),
    ).toEqual({ id, effectiveReleaseDate });
  });

  it('should skip a movie without a year', async () => {
    expect(await watchableOf(movieFrom(null), () => true)).toBeNull();
  });

  it('should skip a show', async () => {
    const show: ShareTarget = {
      type: 'show',
      id: 1,
      slug: 'silo',
      title: 'Silo',
      year: 2023,
    };

    expect(await watchableOf(show, () => true)).toBeNull();
  });
});
