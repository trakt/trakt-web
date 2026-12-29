import { FETCH_ERROR_EVENT } from '$lib/features/errors/constants.ts';
import type { CustomFetchError } from '$lib/features/errors/models/CustomFetchError.ts';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isValidResponse } from './isValidResponse.ts';

describe('util: isValidResponse', () => {
  const onFetchError = vi.fn();
  const listener = (event: Event) =>
    onFetchError((event as CustomEvent<CustomFetchError>).detail);

  beforeEach(() => globalThis.addEventListener(FETCH_ERROR_EVENT, listener));
  afterEach(() => globalThis.removeEventListener(FETCH_ERROR_EVENT, listener));

  it('should accept a 200', () => {
    expect(isValidResponse({ status: 200, body: {} })).toBe(true);
  });

  it('should report the maintenance message of a 503', () => {
    const response = { status: 503, body: { message: 'Back soon' } };

    expect(() => isValidResponse(response, 'key')).toThrow(
      'Failed to fetch data: key',
    );
    expect(onFetchError).toHaveBeenCalledWith({
      status: 503,
      key: 'key',
      message: 'Back soon',
    });
  });

  it('should report a 503 that has no body', () => {
    expect(() => isValidResponse({ status: 503, body: null }, 'key')).toThrow(
      'Failed to fetch data: key',
    );
    expect(onFetchError).toHaveBeenCalledWith({
      status: 503,
      key: 'key',
      message: undefined,
    });
  });
});
