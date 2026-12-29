import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { PersonGrantResponseMock } from '$mocks/data/people/response/PersonGrantResponseMock.ts';
import { RecommendedMoviesMappedMock } from '$mocks/data/recommendations/mapped/RecommendedMoviesMappedMock.ts';
import { RecommendedMoviesResponseMock } from '$mocks/data/recommendations/response/RecommendedMoviesResponseMock.ts';
import { server } from '$mocks/server.ts';
import { createTestBedInfiniteQuery } from '$test/beds/query/createTestBedInfiniteQuery.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { mapToEntries } from '$test/utils/mapToEntries.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { anticipatedRecommendedMoviesQuery } from './anticipatedRecommendedMoviesQuery.ts';

describe('anticipatedRecommendedMoviesQuery', () => {
  it('should query anticipated recommended movies', async () => {
    const result = await runQuery({
      factory: () =>
        createTestBedInfiniteQuery(anticipatedRecommendedMoviesQuery()),
      mapper: mapToEntries,
    });

    expect(result).to.deep.equal(
      RecommendedMoviesMappedMock.map((movie) =>
        Object.fromEntries(
          Object.entries(movie).filter(
            ([key]) => key !== 'sources' && key !== 'people',
          ),
        ),
      ),
    );
  });

  it('should name the followed people behind a movie', async () => {
    const [movie] = RecommendedMoviesResponseMock;
    server.use(
      http.get('http://localhost/movies/recommendations/anticipated', () =>
        HttpResponse.json([
          {
            ...movie,
            followed_people: [
              { person: PersonGrantResponseMock, roles: ['acting'] },
            ],
          },
          { ...movie, followed_people: [] },
        ]),
      ),
    );

    const names = await runQuery({
      factory: () =>
        createTestBedInfiniteQuery(
          anticipatedRecommendedMoviesQuery({ limit: 2 }),
        ),
      mapper: (response) =>
        response.data?.pages
          .flatMap(({ entries }) => entries)
          .map(({ followedPeople }) => followedPeople?.map(({ name }) => name)),
    });

    expect(names).toEqual([[PersonGrantResponseMock.name], undefined]);
  });

  it('should refetch after following a person', () => {
    expect(anticipatedRecommendedMoviesQuery().queryKey).toContain(
      InvalidateAction.User.FollowPerson,
    );
  });

  it('should refetch after hiding a recommended movie', () => {
    expect(anticipatedRecommendedMoviesQuery().queryKey).toContain(
      InvalidateAction.HideRecommended('movie'),
    );
  });
});
