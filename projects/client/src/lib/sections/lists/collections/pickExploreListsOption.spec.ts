import { describe, expect, it } from 'vitest';
import { pickExploreListsOption } from './pickExploreListsOption.ts';

describe('util: pickExploreListsOption', () => {
  it('should open on for-you when there are matches', () => {
    expect(pickExploreListsOption({ chosen: null, hasMatches: true })).toBe(
      'for-you',
    );
  });

  it('should open on popular when there are no matches', () => {
    expect(pickExploreListsOption({ chosen: null, hasMatches: false })).toBe(
      'popular',
    );
  });

  it('should keep the explicit choice over the default', () => {
    expect(
      pickExploreListsOption({ chosen: 'trending', hasMatches: true }),
    ).toBe('trending');
  });

  it('should fall back to popular when for-you was chosen but has no matches', () => {
    expect(
      pickExploreListsOption({ chosen: 'for-you', hasMatches: false }),
    ).toBe('popular');
  });
});
