import { server } from '$mocks/server.ts';
import { RecommendedByItemsMappedMock } from '$mocks/data/shares/mapped/RecommendedByItemsMappedMock.ts';
import { createTestBedQuery } from '$test/beds/query/createTestBedQuery.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { recommendedByItemsQuery } from './recommendedByItemsQuery.ts';

const ITEMS = [
  { type: 'movie' as const, id: 1 },
  { type: 'show' as const, id: 2 },
];

describe('recommendedByItemsQuery', () => {
  it('should map the sharers of every returned item', async () => {
    const result = await runQuery({
      factory: () =>
        createTestBedQuery(recommendedByItemsQuery({ items: ITEMS })),
      waitFor: (response) => Boolean(response.data),
    });

    expect(result.data).to.deep.equal(RecommendedByItemsMappedMock);
  });

  it('should post the requested items as the body', async () => {
    const bodies: unknown[] = [];
    server.use(
      http.post(
        'http://localhost/v3/shares/recommended',
        async ({ request }) => {
          bodies.push(await request.json());
          return HttpResponse.json({ items: [] });
        },
      ),
    );

    await runQuery({
      factory: () =>
        createTestBedQuery(
          recommendedByItemsQuery({ items: [{ type: 'movie', id: 99 }] }),
        ),
      waitFor: (response) => response.data != null,
    });

    expect(bodies).to.deep.equal([{ items: [{ type: 'movie', id: 99 }] }]);
  });

  it('should not cache a failed request as empty', async () => {
    let calls = 0;
    server.use(
      http.post('http://localhost/v3/shares/recommended', () => {
        calls += 1;
        return new HttpResponse(null, { status: 500 });
      }),
    );

    const result = await runQuery({
      factory: () =>
        createTestBedQuery(
          recommendedByItemsQuery({ items: [{ type: 'show', id: 7 }] }),
        ),
      waitFor: () => calls > 0,
    });

    expect(result.data).to.equal(undefined);
  });
});
