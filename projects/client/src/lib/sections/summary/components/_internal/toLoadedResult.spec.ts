import { describe, expect, it } from 'vitest';
import { toLoadedResult } from './toLoadedResult.ts';

describe('util: toLoadedResult', () => {
  it('should be undefined while loading', () => {
    expect(
      toLoadedResult({ isLoading: true, data: { id: 1 } }),
    ).toBeUndefined();
  });

  it('should be null when loaded without data', () => {
    expect(toLoadedResult({ isLoading: false, data: undefined })).toBeNull();
    expect(toLoadedResult({ isLoading: false, data: null })).toBeNull();
  });

  it('should return the data when loaded', () => {
    expect(toLoadedResult({ isLoading: false, data: { id: 1 } })).toEqual({
      id: 1,
    });
  });
});
