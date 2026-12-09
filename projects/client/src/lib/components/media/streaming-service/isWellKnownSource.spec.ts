import { describe, expect, it } from 'vitest';
import { getWellKnownSourceGroup } from './getWellKnownSourceGroup.ts';
import { isWellKnownSource } from './isWellKnownSource.ts';

describe('util: isWellKnownSource', () => {
  it('should draw the built-in mark for the Apple TV store and Apple TV+', () => {
    expect(isWellKnownSource('apple_tv')).toBe(true);
    expect(isWellKnownSource('apple_tv_plus')).toBe(true);
  });

  it('should leave the Apple TV+ Amazon channel to its own logo', () => {
    expect(isWellKnownSource('apple_tv_plus_amazon_channel')).toBe(false);
  });

  it('should keep Apple TV out of the streaming filter groups', () => {
    expect(getWellKnownSourceGroup('apple_tv')).toBeUndefined();
    expect(getWellKnownSourceGroup('apple_tv_plus')).toBeUndefined();
  });
});
