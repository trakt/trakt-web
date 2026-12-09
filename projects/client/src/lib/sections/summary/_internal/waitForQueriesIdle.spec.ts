import { QueryClient } from '@tanstack/query-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { waitForQueriesIdle } from './waitForQueriesIdle.ts';

const resolveAfter = <T>(ms: number, value: T) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));

describe('util: waitForQueriesIdle', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should call onIdle at once, without waiting, when nothing is loading', () => {
    const client = new QueryClient();
    const onIdle = vi.fn();

    waitForQueriesIdle({ client, onIdle });

    expect(onIdle).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('should wait for a first load to land', async () => {
    const client = new QueryClient();
    const onIdle = vi.fn();

    client.fetchQuery({
      queryKey: ['a'],
      queryFn: () => resolveAfter(1000, 1),
    });
    waitForQueriesIdle({ client, onIdle, quietMs: 200 });

    await vi.advanceTimersByTimeAsync(1100);
    expect(onIdle).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(100);
    expect(onIdle).toHaveBeenCalledExactlyOnceWith(true);
  });

  it('should not wait for a refetch of data already on hand', async () => {
    const client = new QueryClient();
    const onIdle = vi.fn();

    client.setQueryData(['a'], 1);
    client.fetchQuery({
      queryKey: ['a'],
      queryFn: () => resolveAfter(1000, 2),
      staleTime: 0,
    });
    waitForQueriesIdle({ client, onIdle });

    expect(onIdle).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('should not wait for a request that is retrying after a failure', async () => {
    const client = new QueryClient();
    const onIdle = vi.fn();

    client
      .fetchQuery({
        queryKey: ['a'],
        queryFn: () => Promise.reject(new Error('401')),
        retry: 3,
        retryDelay: 5000,
      })
      .catch(() => null);
    waitForQueriesIdle({ client, onIdle, quietMs: 200 });

    await vi.advanceTimersByTimeAsync(300);
    expect(onIdle).toHaveBeenCalledOnce();
  });

  it('should give up waiting after the longest wait', async () => {
    const client = new QueryClient();
    const onIdle = vi.fn();

    client.fetchQuery({
      queryKey: ['a'],
      queryFn: () => resolveAfter(10_000, 1),
    });
    waitForQueriesIdle({ client, onIdle, longestMs: 4000 });

    await vi.advanceTimersByTimeAsync(3999);
    expect(onIdle).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(onIdle).toHaveBeenCalledOnce();
  });

  it('should not call onIdle once stopped', () => {
    const client = new QueryClient();
    const onIdle = vi.fn();

    client.fetchQuery({
      queryKey: ['a'],
      queryFn: () => resolveAfter(1000, 1),
    });
    const stop = waitForQueriesIdle({ client, onIdle });
    stop();

    vi.advanceTimersByTime(10_000);
    expect(onIdle).not.toHaveBeenCalled();
  });
});
