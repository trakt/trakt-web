import { describe, expect, it } from 'vitest';
import { parseExploreListsOption } from './parseExploreListsOption.ts';

describe('util: parseExploreListsOption', () => {
  it('should accept every known tab', () => {
    expect(parseExploreListsOption('for-you')).toBe('for-you');
    expect(parseExploreListsOption('official')).toBe('official');
    expect(parseExploreListsOption('trending')).toBe('trending');
    expect(parseExploreListsOption('popular')).toBe('popular');
  });

  it('should return null for unknown or missing values', () => {
    expect(parseExploreListsOption('nope')).toBeNull();
    expect(parseExploreListsOption('')).toBeNull();
    expect(parseExploreListsOption(null)).toBeNull();
    expect(parseExploreListsOption(undefined)).toBeNull();
  });
});
