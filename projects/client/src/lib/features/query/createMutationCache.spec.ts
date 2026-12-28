import { MutationObserver, QueryClient } from '@tanstack/query-core';
import { captureToasts } from '$test/beds/action-toast/captureToasts.ts';
import { describe, expect, it } from 'vitest';
import { createMutationCache } from './createMutationCache.ts';
import { defineMutation } from './defineMutation.ts';
import { handledFailures } from './handledFailures.ts';
import type { MutationFailureMode } from './models/MutationFailureMode.ts';
import { RefusedWriteError } from './RefusedWriteError.ts';

type RunParams = {
  onFailure?: MutationFailureMode;
  request: () => Promise<boolean>;
};

function run({ onFailure, request }: RunParams) {
  const client = new QueryClient({
    mutationCache: createMutationCache(),
    defaultOptions: { mutations: { networkMode: 'always' } },
  });

  return new MutationObserver(
    client,
    defineMutation({
      key: 'list:like',
      request,
      invalidations: [],
      onFailure,
      failureMessage: () => 'Nope',
    }),
  ).mutate();
}

const drop = () => new TypeError('Failed to fetch');

describe('createMutationCache', () => {
  it('should stay silent when a write succeeds', async () => {
    const toasts = await captureToasts(() =>
      run({ onFailure: 'toast', request: () => Promise.resolve(true) }),
    );

    expect(toasts).toEqual([]);
  });

  it('should show an error when a write does not say how it fails', async () => {
    const toasts = await captureToasts(() =>
      run({ request: () => Promise.resolve(false) }),
    );

    expect(toasts).toEqual([{ message: 'Nope', variant: 'error' }]);
  });

  it('should show one error when the server refuses', async () => {
    const toasts = await captureToasts(() =>
      run({ onFailure: 'toast', request: () => Promise.resolve(false) }),
    );

    expect(toasts).toEqual([{ message: 'Nope', variant: 'error' }]);
  });

  it('should show one error when the connection drops', async () => {
    const error = drop();
    const toasts = await captureToasts(() =>
      run({ onFailure: 'toast', request: () => Promise.reject(error) }),
    );

    expect(toasts).toEqual([{ message: 'Nope', variant: 'error' }]);
    expect(handledFailures.has(error)).toBe(true);
  });

  it('should still reject so callers skip their next steps', async () => {
    const error = drop();

    await expect(
      run({ onFailure: 'toast', request: () => Promise.reject(error) }),
    ).rejects.toBe(error);
  });

  it.each(['inline', 'silent'] as const)(
    'should not show an error for %s writes',
    async (onFailure) => {
      const refused = await captureToasts(() =>
        run({ onFailure, request: () => Promise.resolve(false) }),
      );
      const dropped = await captureToasts(() =>
        run({ onFailure, request: () => Promise.reject(drop()) }),
      );

      expect([...refused, ...dropped]).toEqual([]);
    },
  );

  it('should keep reporting a drop that an inline write did not catch', async () => {
    const error = drop();
    await captureToasts(() =>
      run({ onFailure: 'inline', request: () => Promise.reject(error) }),
    );

    expect(handledFailures.has(error)).toBe(false);
  });

  it('should treat a refused offline write as handled', async () => {
    const error = new RefusedWriteError('watchlist:add');
    await captureToasts(() =>
      run({ onFailure: 'toast', request: () => Promise.reject(error) }),
    );

    expect(handledFailures.has(error)).toBe(true);
  });

  it('should show an error but keep reporting a code crash', async () => {
    const error = new TypeError('x is not a function');
    const toasts = await captureToasts(() =>
      run({ onFailure: 'toast', request: () => Promise.reject(error) }),
    );

    expect(toasts).toHaveLength(1);
    expect(handledFailures.has(error)).toBe(false);
  });
});
