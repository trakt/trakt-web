import { EpisodeSiloResponseMock } from '$mocks/data/summary/episodes/silo/response/EpisodeSiloResponseMock.ts';
import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import { server } from '$mocks/server.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { http, HttpResponse } from 'msw';
import { combineLatest, map } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { useRatedHighly } from './useRatedHighly.ts';

const RATED = { rated_at: '2024-12-01T00:00:00.000Z', rating: 10 };
const episode = {
  ...RATED,
  type: 'episode',
  show: ShowSiloResponseMock,
  episode: EpisodeSiloResponseMock,
};
const movie = { ...RATED, type: 'movie', movie: MovieHereticResponseMock };

const serveRatings = (pageCount: number, toItem: (page: number) => object) => {
  const requested: number[] = [];
  server.use(
    http.get('http://localhost/users/me/ratings', ({ request }) => {
      const page = Number(new URL(request.url).searchParams.get('page'));
      requested.push(page);

      return HttpResponse.json([toItem(page)], {
        headers: {
          'x-pagination-page': String(page),
          'x-pagination-page-count': String(pageCount),
        },
      });
    }),
  );

  return requested;
};

const settledTitles = async () => {
  const { found } = await runQuery({
    factory: () => {
      const { titles, isLoading } = useRatedHighly();

      return combineLatest([titles, isLoading]).pipe(
        map(([found, loading]) => ({ found, loading })),
      );
    },
    waitFor: ({ loading }) => !loading,
  });

  return found.map(({ title }) => title);
};

describe('useRatedHighly', () => {
  it('should look past a page that only holds episodes', async () => {
    serveRatings(2, (page) => (page === 2 ? movie : episode));

    expect(await settledTitles()).toEqual([MovieHereticResponseMock.title]);
  });

  it('should stop looking after five pages', async () => {
    const requested = serveRatings(50, () => episode);

    expect(await settledTitles()).toEqual([]);
    expect(requested).toEqual([1, 2, 3, 4, 5]);
  });
});
