import type { LoreV2Chapter } from '$lib/requests/models/LoreV2.ts';
import { describe, expect, it } from 'vitest';
import { toHiddenLoreGroups } from './toHiddenLoreGroups.ts';

const chapter = (
  key: string,
  reveals: LoreV2Chapter['reveals'],
  season: number | null = null,
): LoreV2Chapter => ({
  key,
  title: key,
  teaser: null,
  reveals,
  season,
  form: 'notes',
  entries: [],
  entryCount: 2,
  isLocked: false,
});

const base = { hasWatched: false, finishedSeasons: new Set<number>() };

describe('toHiddenLoreGroups', () => {
  it('should keep what goes past a film apart from its own story', () => {
    const hidden = [
      chapter('ending', 'story'),
      chapter('book', 'story'),
      chapter('sequel', 'beyond'),
    ];

    expect(
      toHiddenLoreGroups(hidden, { ...base, type: 'movie', lastSeason: null }),
    ).toEqual([
      { note: null, isLocked: false, keys: ['ending', 'book'] },
      { note: 'Goes past this story', isLocked: false, keys: ['sequel'] },
    ]);
  });

  it('should group a show by the season that opens it', () => {
    const hidden = [
      chapter('a', 'story', 1),
      chapter('b', 'story', 2),
      chapter('c', 'story', 2),
    ];

    expect(
      toHiddenLoreGroups(hidden, { ...base, type: 'show', lastSeason: 2 }),
    ).toEqual([
      { note: 'After season 1', isLocked: false, keys: ['a'] },
      { note: 'After season 2', isLocked: false, keys: ['b', 'c'] },
    ]);
  });

  it('should keep chapters that need VIP apart from the free ones', () => {
    const hidden = [
      chapter('ending', 'story'),
      { ...chapter('book', 'story'), isLocked: true },
    ];

    expect(
      toHiddenLoreGroups(hidden, { ...base, type: 'movie', lastSeason: null }),
    ).toEqual([
      { note: null, isLocked: false, keys: ['ending'] },
      { note: null, isLocked: true, keys: ['book'] },
    ]);
  });
});
