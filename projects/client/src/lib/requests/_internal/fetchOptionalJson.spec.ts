import { server } from '$mocks/server.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { fetchOptionalJson } from './fetchOptionalJson.ts';

const URL = 'http://localhost/v3/optional';
const Schema = z.object({ name: z.string() });

function request(unavailable?: ReadonlyArray<number>) {
  return fetchOptionalJson({
    path: '/v3/optional',
    schema: Schema,
    unavailable,
  });
}

describe('fetchOptionalJson', () => {
  it('should parse the body of a successful response', async () => {
    server.use(http.get(URL, () => HttpResponse.json({ name: 'severance' })));

    expect(await request()).to.deep.equal({
      body: { name: 'severance' },
      status: 200,
    });
  });

  it('should treat a missing resource as no content', async () => {
    server.use(http.get(URL, () => new HttpResponse(null, { status: 404 })));

    expect(await request()).to.deep.equal({ body: undefined, status: 204 });
  });

  it('should treat an empty response as no content', async () => {
    server.use(http.get(URL, () => new HttpResponse(null, { status: 204 })));

    expect(await request()).to.deep.equal({ body: undefined, status: 204 });
  });

  it('should treat the extra unavailable statuses as no content', async () => {
    server.use(http.get(URL, () => new HttpResponse(null, { status: 403 })));

    expect(await request([401, 403, 404])).to.deep.equal({
      body: undefined,
      status: 204,
    });
  });

  it('should pass any other failure through so the query retries', async () => {
    server.use(http.get(URL, () => new HttpResponse(null, { status: 503 })));

    expect(await request()).to.deep.equal({ body: undefined, status: 503 });
  });

  it('should reject a body that does not match the schema', async () => {
    server.use(http.get(URL, () => HttpResponse.json({ name: 1 })));

    await expect(request()).rejects.toThrow();
  });
});
