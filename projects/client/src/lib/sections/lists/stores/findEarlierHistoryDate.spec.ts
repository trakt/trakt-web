import { server } from '$mocks/server.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { findEarlierHistoryDate } from './findEarlierHistoryDate.ts';

const before = new Date('2026-03-01T00:00:00.000Z');

describe('util: findEarlierHistoryDate', () => {
  it('should ask for the newest play before the date', async () => {
    let requested: URL | undefined;
    server.use(
      http.get('http://localhost/users/me/history/movies*', ({ request }) => {
        requested = new URL(request.url);
        return HttpResponse.json([{ watched_at: '2024-06-08T12:00:00.000Z' }]);
      }),
    );

    const result = await findEarlierHistoryDate({ before, type: 'movie' });

    expect(result).toEqual(new Date('2024-06-08T12:00:00.000Z'));
    expect(requested?.searchParams.get('end_at')).toBe(
      '2026-02-28T23:59:59.999Z',
    );
    expect(requested?.searchParams.get('limit')).toBe('1');
  });

  it('should return null when there is no earlier play', async () => {
    server.use(
      http.get('http://localhost/users/me/history/episodes*', () =>
        HttpResponse.json([]),
      ),
    );

    expect(await findEarlierHistoryDate({ before, type: 'episode' })).toBe(
      null,
    );
  });

  it('should throw when the request fails so the probe can be retried', async () => {
    server.use(
      http.get('http://localhost/users/me/history/movies*', () =>
        HttpResponse.json({}, { status: 503 }),
      ),
    );

    await expect(
      findEarlierHistoryDate({ before, type: 'movie' }),
    ).rejects.toThrow();
  });
});
