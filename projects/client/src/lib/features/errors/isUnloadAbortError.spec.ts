import { describe, expect, it } from 'vitest';
import { isUnloadAbortError } from './isUnloadAbortError.ts';

describe('util: isUnloadAbortError', () => {
  it('should match an undefined error while the page unloads', () => {
    expect(isUnloadAbortError({ error: undefined, isUnloading: true })).toBe(
      true,
    );
  });

  it('should keep an undefined error while the page stays open', () => {
    expect(isUnloadAbortError({ error: undefined, isUnloading: false })).toBe(
      false,
    );
  });

  it('should keep a real error while the page unloads', () => {
    expect(
      isUnloadAbortError({ error: new Error('boom'), isUnloading: true }),
    ).toBe(false);
  });
});
