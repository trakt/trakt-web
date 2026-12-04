import { describe, expect, it } from 'vitest';
import type { UniversalImportItem } from './ImportTypes.ts';
import { isPositionalItem } from './isPositionalItem.ts';

function episode(
  overrides: Partial<UniversalImportItem> = {},
): UniversalImportItem {
  return {
    action: 'history',
    type: 'episode',
    ids: {},
    season: 1,
    episode: 2,
    ...overrides,
  };
}

describe('util: isPositionalItem', () => {
  it.each([
    ['tvdb', { showTvdb: 1 }],
    ['imdb', { showImdb: 'tt0000001' }],
    ['tmdb', { showTmdb: 1 }],
  ])('should accept an episode with a show %s id', (_, show) => {
    expect(isPositionalItem(episode(show))).toBe(true);
  });

  it('should reject an episode without a show id', () => {
    expect(isPositionalItem(episode())).toBe(false);
  });

  it('should reject a show id without season and episode numbers', () => {
    expect(isPositionalItem(episode({ showTmdb: 1, season: undefined }))).toBe(
      false,
    );
    expect(isPositionalItem(episode({ showTmdb: 1, episode: undefined }))).toBe(
      false,
    );
  });
});
