import { describe, expect, it, vi } from 'vitest';
import { toShareImageFetch } from './toShareImageFetch.ts';

describe('util: toShareImageFetch', () => {
  it('should forward the user agent and never a signed-in session', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(() =>
      Promise.resolve(new Response()),
    );
    const request = new Request('http://localhost/', {
      headers: { 'user-agent': 'Bot/1.0' },
    });

    await toShareImageFetch({ request, fetch })('http://localhost/movies', {
      headers: { Authorization: 'Bearer token', 'trakt-api-key': 'key' },
    });

    const headers = new Headers(fetch.mock.calls.at(0)?.[1]?.headers);
    expect(headers.get('user-agent')).toBe('Bot/1.0');
    expect(headers.get('trakt-api-key')).toBe('key');
    expect(headers.has('authorization')).toBe(false);
  });
});
