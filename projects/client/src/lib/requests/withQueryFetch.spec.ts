import { describe, expect, it, vi } from 'vitest';
import { withQueryFetch } from './withQueryFetch.ts';

describe('util: withQueryFetch', () => {
  const okFetch = () =>
    vi.fn<typeof fetch>(() => Promise.resolve(new Response()));

  it('should append the query values to the request url', async () => {
    const baseFetch = okFetch();
    await withQueryFetch(baseFetch, { slurm: 'abc', start_at: 'x' })(
      'http://localhost/users/me/ratings?extended=min',
    );

    const url = new URL(String(baseFetch.mock.calls.at(0)?.at(0)));
    expect(url.searchParams.get('extended')).toBe('min');
    expect(url.searchParams.get('slurm')).toBe('abc');
    expect(url.searchParams.get('start_at')).toBe('x');
  });

  it('should skip empty values', async () => {
    const baseFetch = okFetch();
    await withQueryFetch(baseFetch, { slurm: 'abc', start_at: undefined })(
      'http://localhost/users/me/ratings',
    );

    const url = new URL(String(baseFetch.mock.calls.at(0)?.at(0)));
    expect(url.searchParams.has('start_at')).toBe(false);
  });

  it('should return the base fetch when there is nothing to append', () => {
    const baseFetch = okFetch();
    expect(withQueryFetch(baseFetch, { slurm: undefined })).toBe(baseFetch);
  });

  it('should keep a relative url relative', async () => {
    const baseFetch = okFetch();
    await withQueryFetch(baseFetch, { slurm: 'abc' })(
      '/api/trakt/users/me?extended=full',
    );

    expect(baseFetch.mock.calls.at(0)?.at(0)).toBe(
      '/api/trakt/users/me?extended=full&slurm=abc',
    );
  });

  it('should start the query string when there is none', async () => {
    const baseFetch = okFetch();
    await withQueryFetch(baseFetch, { slurm: 'abc' })('/api/trakt/users/me');

    expect(baseFetch.mock.calls.at(0)?.at(0)).toBe(
      '/api/trakt/users/me?slurm=abc',
    );
  });
});
