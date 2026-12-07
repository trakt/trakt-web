import { server } from '$mocks/server.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { fetchPaginatedJson } from './fetchPaginatedJson.ts';

const ENDPOINT = 'http://localhost/v3/paginated';
const Schema = z.array(z.object({ name: z.string() }));

function request(unavailable?: ReadonlyArray<number>) {
  return fetchPaginatedJson({
    path: '/v3/paginated',
    page: 2,
    limit: 10,
    schema: Schema,
    unavailable,
  });
}

describe('fetchPaginatedJson', () => {
  it('should request the page and parse the body with its headers', async () => {
    let requested: URL | undefined;
    server.use(
      http.get(ENDPOINT, ({ request }) => {
        requested = new URL(request.url);
        return HttpResponse.json([{ name: 'severance' }], {
          headers: { 'x-pagination-page-count': '3' },
        });
      }),
    );

    const response = await request();

    expect(requested?.searchParams.get('page')).to.equal('2');
    expect(requested?.searchParams.get('limit')).to.equal('10');
    expect(response.status).to.equal(200);
    expect(response.body).to.deep.equal([{ name: 'severance' }]);
    expect(response.headers.get('x-pagination-page-count')).to.equal('3');
  });

  it('should answer an unavailable status with an empty body', async () => {
    server.use(
      http.get(ENDPOINT, () => new HttpResponse(null, { status: 403 })),
    );

    const response = await request([403]);

    expect(response.status).to.equal(200);
    expect(response.body).to.equal(undefined);
  });

  it('should pass any other failure through so the query retries', async () => {
    server.use(
      http.get(ENDPOINT, () => new HttpResponse(null, { status: 503 })),
    );

    const response = await request();

    expect(response.status).to.equal(503);
    expect(response.body).to.equal(undefined);
  });

  it('should reject a body that does not match the schema', async () => {
    server.use(http.get(ENDPOINT, () => HttpResponse.json([{ name: 1 }])));

    await expect(request()).rejects.toThrow();
  });
});
