import { server } from '$mocks/server.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { http, HttpResponse } from 'msw';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useRecommendedBy } from './useRecommendedBy.ts';

describe('store: useRecommendedBy', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  it('should request the url of the show, movie or episode', async () => {
    const urls: string[] = [];
    server.use(
      http.get('http://localhost/v3/shares/recommended', ({ request }) => {
        urls.push(new URL(request.url).searchParams.get('url') ?? '');
        return new HttpResponse(null, { status: 404 });
      }),
    );

    await runQuery({
      factory: () =>
        useRecommendedBy(
          valueObservable({
            type: 'episode',
            slug: 'silo',
            season: 1,
            episode: 2,
          }),
        ).recommendedBy,
      waitFor: () => true,
    });

    await vi.waitFor(() => expect(urls).to.have.length(1));
    expect(urls.at(0)).to.contain('silo');
    expect(urls.at(0)).to.contain('seasons/1/episodes/2');
  });

  it('should be null when nobody recommended it', async () => {
    server.use(
      http.get(
        'http://localhost/v3/shares/recommended',
        () => new HttpResponse(null, { status: 404 }),
      ),
    );

    const result = await runQuery({
      factory: () =>
        useRecommendedBy(valueObservable({ type: 'show', slug: 'nobody-show' }))
          .recommendedBy,
      waitFor: (value) => value === null,
    });

    expect(result).to.equal(null);
  });
});
