import { MediaSocialResponseMock } from '$mocks/data/summary/common/response/MediaSocialResponseMock.ts';
import { server } from '$mocks/server.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { http, HttpResponse } from 'msw';
import { of } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { useSeenBy } from './useSeenBy.ts';

const [entry] = MediaSocialResponseMock;

const seenBy = (id: number) => ({
  ...entry,
  user: { ...entry!.user, ids: { ...entry!.user.ids, trakt: id } },
  watched: { plays: 1, last_watched_at: '2024-12-01T00:00:00.000Z' },
});

describe('useSeenBy', () => {
  it('should read every page', async () => {
    server.use(
      http.get('http://localhost/movies/dune-2021/social', ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page'));

        return HttpResponse.json([seenBy(page)], {
          headers: {
            'x-pagination-page': String(page),
            'x-pagination-page-count': '2',
          },
        });
      }),
    );

    const seen = await runQuery({
      factory: () => useSeenBy(of('/movies/dune-2021')),
      waitFor: (ids) => ids.size === 2,
    });

    expect([...seen]).toEqual([1, 2]);
  });

  it('should be empty for a show', async () => {
    const seen = await runQuery({
      factory: () => useSeenBy(of('/shows/silo')),
    });

    expect(seen.size).toBe(0);
  });
});
