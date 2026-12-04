import { describe, expect, it } from 'vitest';
import type { UniversalImportItem } from '../ImportTypes.ts';
import { findNotFoundItems } from './findNotFoundItems.ts';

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

function notFoundShow(ids: Record<string, unknown>, season = 1, number = 2) {
  return {
    not_found: {
      shows: [{ ids, seasons: [{ number: season, episodes: [{ number }] }] }],
    },
  };
}

describe('engine: findNotFoundItems', () => {
  it('should match a positional episode by its show tmdb id', () => {
    const item = episode({ showTmdb: 5000 });

    expect(
      findNotFoundItems({ items: [item], body: notFoundShow({ tmdb: 5000 }) }),
    ).toEqual([item]);
  });

  it('should not match a positional episode of another show', () => {
    const item = episode({ showTmdb: 5000 });

    expect(
      findNotFoundItems({ items: [item], body: notFoundShow({ tmdb: 5001 }) }),
    ).toEqual([]);
  });

  it('should not match a positional episode on another season or number', () => {
    const item = episode({ showTmdb: 5000 });

    expect(
      findNotFoundItems({
        items: [item],
        body: notFoundShow({ tmdb: 5000 }, 1, 3),
      }),
    ).toEqual([]);
  });
});
