import type { RequestEvent } from '@sveltejs/kit';
import { describe, expect, it, vi } from 'vitest';
import { POST } from './+server.ts';

const ENDPOINT = 'https://app.trakt.tv/api/store-token';
const TOKEN = { token: 'token', expiresAt: 1 };

async function storeToken({
  body = JSON.stringify(TOKEN),
  headers = {},
}: {
  body?: string;
  headers?: Record<string, string>;
} = {}) {
  const set = vi.fn();
  const response = await POST({
    url: new URL(ENDPOINT),
    cookies: { set },
    request: {
      headers: new Headers({
        origin: 'https://app.trakt.tv',
        'content-type': 'application/json',
        ...headers,
      }),
      json: async () => JSON.parse(body),
    },
  } as unknown as RequestEvent<Record<string, string>, '/api/store-token'>);

  return { status: response.status, set };
}

describe('endpoint: store-token', () => {
  it('should store the token of the app', async () => {
    const { status, set } = await storeToken();

    expect(status).toBe(200);
    expect(set.mock.calls.at(0)?.at(1)).toBe(JSON.stringify(TOKEN));
  });

  it('should clear the cookie when there is no token', async () => {
    const { status, set } = await storeToken({
      body: '{"token":null,"expiresAt":null}',
    });

    expect(status).toBe(200);
    expect(set.mock.calls.at(0)?.at(2)).toMatchObject({ maxAge: 0 });
  });

  it.each<Record<string, string>>([
    { origin: 'https://example.com' },
    { origin: 'https://forums.trakt.tv' },
    { origin: '' },
    { 'content-type': 'text/plain' },
  ])('should refuse a request with %o', async (headers) => {
    const { status, set } = await storeToken({ headers });

    expect(status).toBe(403);
    expect(set).not.toHaveBeenCalled();
  });

  it.each(['"token"', '{"token":{},"expiresAt":1}', '{"expiresAt":"1"}'])(
    'should refuse the body %s',
    async (body) => {
      const { status, set } = await storeToken({ body });

      expect(status).toBe(400);
      expect(set).not.toHaveBeenCalled();
    },
  );
});
