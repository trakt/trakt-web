import { MovieHereticReleasesMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticReleasesMappedMock.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { createTestBedQuery } from '$test/beds/query/createTestBedQuery.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { describe, expect, it } from 'vitest';
import { movieReleasesQuery } from './movieReleasesQuery.ts';

describe('movieReleasesQuery', () => {
  it('should map the releases for Heretic (2024) and drop unknown types', async () => {
    const result = await runQuery({
      factory: () =>
        createTestBedQuery(
          movieReleasesQuery({
            slug: MovieHereticMappedMock.slug,
            country: 'us',
          }),
        ),
      mapper: (response) => response?.data,
    });

    expect(result).to.deep.equal(MovieHereticReleasesMappedMock);
  });
});
