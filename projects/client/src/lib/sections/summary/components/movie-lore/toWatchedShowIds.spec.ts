import type { WatchedShow } from '$lib/features/auth/queries/currentUserWatchedShowsQuery.ts';
import { describe, expect, it } from 'vitest';
import { toWatchedShowIds } from './toWatchedShowIds.ts';

function watchedShow(id: number, episodes: number): WatchedShow {
  const plays = new Map([[1, episodes]]);

  return {
    id,
    watchedAt: new Date(0),
    watchedDates: [],
    playsPerSeason: plays,
    episodes: Array.from({ length: episodes }, (_, index) => ({
      season: 1,
      episodeId: id * 100 + index,
      watchedAt: new Date(0),
      plays: 1,
    })),
  };
}

describe('util: toWatchedShowIds', () => {
  it('should count a show as seen once every aired episode is watched', () => {
    expect(
      toWatchedShowIds({
        shows: [{ show: { id: 1 }, episodeCount: 8 }],
        watchedShows: new Map([[1, watchedShow(1, 8)]]),
      }),
    ).to.deep.equal(new Set([1]));
  });

  it('should not count a show with episodes left to watch', () => {
    expect(
      toWatchedShowIds({
        shows: [{ show: { id: 1 }, episodeCount: 8 }],
        watchedShows: new Map([[1, watchedShow(1, 7)]]),
      }),
    ).to.deep.equal(new Set());
  });

  it('should not count a show the viewer never started', () => {
    expect(
      toWatchedShowIds({
        shows: [{ show: { id: 1 }, episodeCount: 8 }],
        watchedShows: new Map(),
      }),
    ).to.deep.equal(new Set());
  });

  it('should not count a show whose episode count is unknown', () => {
    expect(
      toWatchedShowIds({
        shows: [
          { show: { id: 1 }, episodeCount: undefined },
          { show: { id: 2 }, episodeCount: NaN },
          { show: { id: 3 }, episodeCount: 0 },
        ],
        watchedShows: new Map([
          [1, watchedShow(1, 3)],
          [2, watchedShow(2, 3)],
          [3, watchedShow(3, 3)],
        ]),
      }),
    ).to.deep.equal(new Set());
  });

  it('should pick out the seen shows among several', () => {
    expect(
      toWatchedShowIds({
        shows: [
          { show: { id: 1 }, episodeCount: 2 },
          { show: { id: 2 }, episodeCount: 2 },
        ],
        watchedShows: new Map([
          [1, watchedShow(1, 2)],
          [2, watchedShow(2, 1)],
        ]),
      }),
    ).to.deep.equal(new Set([1]));
  });
});
