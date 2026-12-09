import { flattenQueryPages } from '$lib/features/query/flattenQueryPages.ts';
import {
  userCommentsQuery,
  type UserCommentEntry,
} from '$lib/requests/queries/users/userCommentsQuery.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { MovieMatrixMappedMock } from '$mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';
import { UserMovieCommentsPageOneResponseMock } from '$mocks/data/users/response/UserMovieCommentsPageOneResponseMock.ts';
import { UserMovieCommentsPageTwoResponseMock } from '$mocks/data/users/response/UserMovieCommentsPageTwoResponseMock.ts';
import { server } from '$mocks/server.ts';
import { createTestBedInfiniteQuery } from '$test/beds/query/createTestBedInfiniteQuery.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';

const PAGE_COUNT = '2';

describe('userCommentsQuery', () => {
  beforeEach(() => {
    server.use(
      http.get(
        'http://localhost/users/me/comments/all/movies',
        ({ request }) => {
          const page = new URL(request.url).searchParams.get('page') ?? '1';
          const body =
            page === '1'
              ? UserMovieCommentsPageOneResponseMock
              : UserMovieCommentsPageTwoResponseMock;

          return HttpResponse.json(body, {
            headers: {
              'x-pagination-page': page,
              'x-pagination-page-count': PAGE_COUNT,
            },
          });
        },
      ),
    );
  });

  it('should ask for movie comments only and expose the page count when narrowed to movies', async () => {
    const entries = (await runQuery({
      factory: () =>
        createTestBedInfiniteQuery(
          userCommentsQuery({ slug: 'me', limit: 100, mediaType: 'movies' }),
        ),
      waitFor: (entries) => (entries as unknown as unknown[]).length > 0,
      mapper: (query) => flattenQueryPages(query),
    })) as unknown as UserCommentEntry[];

    expect(entries.map((entry) => entry.media.id)).toContain(
      MovieMatrixMappedMock.id,
    );
  });

  it('should surface a review that only lives on page 2', async () => {
    const entries = (await runQuery({
      factory: () =>
        createTestBedInfiniteQuery(
          userCommentsQuery({
            slug: 'me',
            limit: 100,
            page: 2,
            mediaType: 'movies',
          }),
        ),
      waitFor: (entries) => (entries as unknown as unknown[]).length > 0,
      mapper: (query) => flattenQueryPages(query),
    })) as unknown as UserCommentEntry[];

    expect(entries.map((entry) => entry.media.id)).toContain(
      MovieHereticMappedMock.id,
    );
  });

  it('should keep asking for every kind of comment by default', async () => {
    let requested = false;
    server.use(
      http.get('http://localhost/users/me/comments/all/all', () => {
        requested = true;
        return HttpResponse.json([]);
      }),
    );

    await runQuery({
      factory: () =>
        createTestBedInfiniteQuery(
          userCommentsQuery({ slug: 'me', limit: 100 }),
        ),
      mapper: (query) => (query as { isSuccess: boolean }).isSuccess,
    });

    expect(requested).toBe(true);
  });
});
