import { describe, expect, it } from 'vitest';
import { isLoreOpen } from './isLoreOpen.ts';
import type { LoreWatch } from './LoreWatch.ts';

const movie = (hasWatched: boolean): LoreWatch => ({
  type: 'movie',
  hasWatched,
  finishedSeasons: new Set(),
  lastSeason: null,
});

const show = (finished: number[]): LoreWatch => ({
  type: 'show',
  hasWatched: finished.length > 0,
  finishedSeasons: new Set(finished),
  lastSeason: 2,
});

describe('isLoreOpen', () => {
  it('should always open what gives nothing away', () => {
    const spoiler = { reveals: 'nothing', season: 2 } as const;

    expect(isLoreOpen(spoiler, movie(false))).toBe(true);
    expect(isLoreOpen(spoiler, show([]))).toBe(true);
  });

  it.each(['story', 'beyond'] as const)(
    'should open %s for a film only once watched',
    (reveals) => {
      expect(isLoreOpen({ reveals, season: null }, movie(false))).toBe(false);
      expect(isLoreOpen({ reveals, season: null }, movie(true))).toBe(true);
    },
  );

  it('should open a season once the viewer finished it', () => {
    const spoiler = { reveals: 'story', season: 1 } as const;

    expect(isLoreOpen(spoiler, show([]))).toBe(false);
    expect(isLoreOpen(spoiler, show([2]))).toBe(false);
    expect(isLoreOpen(spoiler, show([1]))).toBe(true);
  });

  it('should hold a show chapter without a season for the last season', () => {
    const spoiler = { reveals: 'story', season: null } as const;

    expect(isLoreOpen(spoiler, show([1]))).toBe(false);
    expect(isLoreOpen(spoiler, show([2]))).toBe(true);
  });

  it('should hold what goes past the story for the last season', () => {
    const spoiler = { reveals: 'beyond', season: 1 } as const;

    expect(isLoreOpen(spoiler, show([1]))).toBe(false);
    expect(isLoreOpen(spoiler, show([2]))).toBe(true);
  });
});
