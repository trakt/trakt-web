import { describe, expect, it } from 'vitest';
import { retryUnlessRateLimited } from './retryUnlessRateLimited.ts';

const fetchError = (response: unknown) =>
  Object.assign(new Error('Failed to fetch data: movie'), { response });

describe('util: retryUnlessRateLimited', () => {
  const retry = retryUnlessRateLimited(3);

  it('should retry a server error until the limit', () => {
    const error = fetchError({ status: 503 });

    expect(retry(0, error)).toBe(true);
    expect(retry(2, error)).toBe(true);
    expect(retry(3, error)).toBe(false);
  });

  it('should never retry a rate-limited response', () => {
    expect(retry(0, fetchError({ status: 429 }))).toBe(false);
  });

  it('should never retry a batch with a rate-limited response', () => {
    const error = fetchError([{ status: 200 }, { status: 429 }]);

    expect(retry(0, error)).toBe(false);
  });

  it('should retry errors that carry no response', () => {
    expect(retry(0, new TypeError('Failed to fetch'))).toBe(true);
    expect(retry(0, 'offline')).toBe(true);
  });

  it('should not retry at all with a limit of zero', () => {
    expect(retryUnlessRateLimited(0)(0, fetchError({ status: 503 }))).toBe(
      false,
    );
  });
});
