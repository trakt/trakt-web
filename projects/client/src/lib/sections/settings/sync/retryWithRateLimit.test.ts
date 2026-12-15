import { time } from '$lib/utils/timing/time.ts';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { retryWithRateLimit } from './retryWithRateLimit.ts';

vi.mock('$lib/utils/retry/retryDelay.ts', () => ({ retryDelay: () => 0 }));

const respond = (status: number, headers: Record<string, string> = {}) => ({
  status,
  body: undefined,
  headers: new Headers(headers),
});

describe('retryWithRateLimit', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns a 2xx response untouched', async () => {
    const response = respond(201);

    await expect(
      retryWithRateLimit(() => Promise.resolve(response)),
    ).resolves.toBe(response);
  });

  it('retries a 429 response after its Retry-After delay', async () => {
    vi.useFakeTimers();
    const fn = vi
      .fn<() => Promise<ReturnType<typeof respond>>>()
      .mockResolvedValueOnce(respond(429, { 'Retry-After': '0' }))
      .mockResolvedValueOnce(respond(201));

    const pending = retryWithRateLimit(fn);
    await vi.runAllTimersAsync();
    const result = await pending;

    expect(fn).toHaveBeenCalledTimes(2);
    expect(result.status).toBe(201);
  });

  it('rejects once a non 2xx status survives every retry', async () => {
    const fn = vi.fn().mockResolvedValue(respond(420));

    await expect(retryWithRateLimit(fn)).rejects.toThrow(
      'Request failed with status 420',
    );
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('passes values without a status through', async () => {
    await expect(retryWithRateLimit(() => Promise.resolve('ok'))).resolves.toBe(
      'ok',
    );
  });

  it('should stop retrying when the import is aborted during a Retry-After wait', async () => {
    const controller = new AbortController();
    const fn = vi
      .fn<() => Promise<ReturnType<typeof respond>>>()
      .mockResolvedValue(respond(429, { 'Retry-After': '60' }));

    const result = retryWithRateLimit(fn, controller.signal);
    await vi.waitFor(() => expect(fn).toHaveBeenCalledTimes(1));
    controller.abort();

    await expect(result).rejects.toBeDefined();
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it('should not count rate limited attempts as failures', async () => {
    vi.useFakeTimers();
    const fn = vi
      .fn<() => Promise<ReturnType<typeof respond>>>()
      .mockResolvedValueOnce(respond(429, { 'Retry-After': '0' }))
      .mockResolvedValueOnce(respond(429, { 'Retry-After': '0' }))
      .mockResolvedValueOnce(respond(429, { 'Retry-After': '0' }))
      .mockResolvedValueOnce(respond(429, { 'Retry-After': '0' }))
      .mockResolvedValueOnce(respond(201));

    const pending = retryWithRateLimit(fn);
    await vi.runAllTimersAsync();
    const result = await pending;

    expect(fn).toHaveBeenCalledTimes(5);
    expect(result.status).toBe(201);
  });

  it('should retry a throttled 420 that carries a Retry-After', async () => {
    vi.useFakeTimers();
    const fn = vi
      .fn<() => Promise<ReturnType<typeof respond>>>()
      .mockResolvedValueOnce(respond(420, { 'Retry-After': '0' }))
      .mockResolvedValueOnce(respond(420, { 'Retry-After': '0' }))
      .mockResolvedValueOnce(respond(420, { 'Retry-After': '0' }))
      .mockResolvedValueOnce(respond(201));

    const pending = retryWithRateLimit(fn);
    await vi.runAllTimersAsync();
    const result = await pending;

    expect(fn).toHaveBeenCalledTimes(4);
    expect(result.status).toBe(201);
  });

  it('should wait out a blocked request that surfaces as a network error', async () => {
    vi.useFakeTimers();
    const fn = vi
      .fn<() => Promise<ReturnType<typeof respond>>>()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(respond(201));

    const result = retryWithRateLimit(fn);
    await vi.advanceTimersByTimeAsync(time.seconds(59));
    expect(fn).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(time.seconds(1));
    await expect(result).resolves.toMatchObject({ status: 201 });
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('should give up once the rate limit waits exceed the cap', async () => {
    vi.useFakeTimers();
    const fn = vi
      .fn<() => Promise<ReturnType<typeof respond>>>()
      .mockResolvedValue(respond(429, { 'Retry-After': '600' }));

    const result = retryWithRateLimit(fn);
    const rejection = expect(result).rejects.toThrow(
      'Request failed with status 429',
    );
    await vi.advanceTimersByTimeAsync(time.minutes(10));

    await rejection;
    expect(fn).toHaveBeenCalledTimes(2);
  });
  it('should wait at least a second when Retry-After is zero', async () => {
    vi.useFakeTimers();
    const fn = vi
      .fn<() => Promise<ReturnType<typeof respond>>>()
      .mockResolvedValue(respond(429, { 'Retry-After': '0' }));

    const result = retryWithRateLimit(fn);
    const rejection = expect(result).rejects.toThrow(
      'Request failed with status 429',
    );
    await vi.advanceTimersByTimeAsync(time.seconds(10));
    expect(fn).toHaveBeenCalledTimes(11);

    await vi.advanceTimersByTimeAsync(time.minutes(15));
    await rejection;
  });
});
