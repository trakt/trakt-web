import { describe, expect, it } from 'vitest';
import { settledShareCacheControl } from './settledShareCacheControl.ts';

describe('util: settledShareCacheControl', () => {
  it('should cache a settled period for a day', () => {
    expect(
      settledShareCacheControl({ isSettled: true, hasExplicitPeriod: true }),
    ).toBe('public, max-age=86400, s-maxage=86400');
  });

  it('should cache for an hour while the period can still change', () => {
    expect(
      settledShareCacheControl({ isSettled: false, hasExplicitPeriod: true }),
    ).toBe('public, max-age=3600');
  });

  it('should cache for an hour when the url follows the latest period', () => {
    expect(
      settledShareCacheControl({ isSettled: true, hasExplicitPeriod: false }),
    ).toBe('public, max-age=3600');
  });
});
