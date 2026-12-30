import { beforeEach, describe, expect, it, vi } from 'vitest';

const userToken = { value: 'user-token', expiresAt: 4_102_444_800_000 };

async function loadAuth({ browser }: { browser: boolean }) {
  vi.doMock('$app/environment', () => ({ browser }));

  const { getToken, setToken } = await import('./index.ts');
  const { rawApiFetch } = await import('$lib/requests/api.ts');

  return { getToken, setToken, rawApiFetch };
}

function spyFetch() {
  return vi.fn((_input: RequestInfo | URL, _init?: RequestInit) =>
    Promise.resolve(new Response(null, { status: 200 })),
  );
}

describe('auth token', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should store the token in the browser', async () => {
    const { getToken, setToken } = await loadAuth({ browser: true });

    setToken(userToken);

    expect(getToken()).toEqual(userToken);
  });

  it('should clear the token in the browser', async () => {
    const { getToken, setToken } = await loadAuth({ browser: true });

    setToken(userToken);
    setToken(null);

    expect(getToken()).toEqual({ value: null, expiresAt: null });
  });

  it('should only keep the token in the browser', async () => {
    const { setToken, rawApiFetch } = await loadAuth({ browser: false });
    const fetch = spyFetch();

    setToken(userToken);
    await rawApiFetch({
      fetch: fetch as unknown as typeof globalThis.fetch,
      path: '/x',
    });

    const headers = new Headers(fetch.mock.calls.at(0)?.[1]?.headers);
    expect(headers.has('Authorization')).toBe(false);
  });
});
