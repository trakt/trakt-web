import { describe, expect, it } from 'vitest';
import { isDroppedConnection } from './isDroppedConnection.ts';

describe('util: isDroppedConnection', () => {
  it.each([
    'Failed to fetch',
    'Failed to fetch (api.trakt.tv)',
    'Load failed',
    'NetworkError when attempting to fetch resource.',
  ])('should recognize "%s"', (message) => {
    expect(isDroppedConnection(new TypeError(message))).toBe(true);
  });

  it('should not mistake a code crash for a dropped connection', () => {
    const crash = new TypeError(
      "Cannot read properties of undefined (reading 'id')",
    );

    expect(isDroppedConnection(crash)).toBe(false);
  });

  it('should ignore other errors', () => {
    expect(isDroppedConnection(new Error('Failed to fetch'))).toBe(false);
  });
});
