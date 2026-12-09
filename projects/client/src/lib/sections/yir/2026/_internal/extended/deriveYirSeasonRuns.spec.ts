import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import type { WatchedShow } from '$lib/features/auth/queries/currentUserWatchedShowsQuery.ts';
import { describe, expect, it } from 'vitest';
import { deriveYirSeasonRuns } from './deriveYirSeasonRuns.ts';

const episode = (season: number, episodeId: number, watchedAt: string) => ({
  season,
  episodeId,
  watchedAt: new Date(watchedAt),
  plays: 1,
});

const historyOf = (
  shows: Record<number, WatchedShow['episodes']>,
): UserHistory => ({
  movies: new Map(),
  shows: new Map(
    Object.entries(shows).map(([id, episodes]) => [
      Number(id),
      { id: Number(id), episodes } as WatchedShow,
    ]),
  ),
});

describe('util: deriveYirSeasonRuns', () => {
  it('should span the first to the last watch of a season in the year', () => {
    const runs = deriveYirSeasonRuns({
      history: historyOf({
        1: [
          episode(1, 1, '2026-03-01T10:00:00Z'),
          episode(1, 2, '2026-03-02T10:00:00Z'),
          episode(1, 3, '2026-03-03T10:00:00Z'),
        ],
      }),
      year: 2026,
    });

    expect(runs).toHaveLength(1);
    expect(runs.at(0)).toMatchObject({
      showId: 1,
      season: 1,
      episodes: 3,
      spanMs: 2 * 24 * 60 * 60 * 1000,
    });
  });

  it('should skip seasons marked as watched in one go', () => {
    const runs = deriveYirSeasonRuns({
      history: historyOf({
        1: [
          episode(1, 1, '2026-03-01T10:00:00Z'),
          episode(1, 2, '2026-03-01T10:00:00Z'),
          episode(1, 3, '2026-03-01T10:00:00Z'),
        ],
      }),
      year: 2026,
    });

    expect(runs).toHaveLength(0);
  });

  it('should skip seasons with fewer than three episodes', () => {
    const runs = deriveYirSeasonRuns({
      history: historyOf({
        1: [
          episode(1, 1, '2026-03-01T10:00:00Z'),
          episode(1, 2, '2026-03-02T10:00:00Z'),
        ],
      }),
      year: 2026,
    });

    expect(runs).toEqual([]);
  });

  it('should ignore episodes watched outside the year and specials', () => {
    const runs = deriveYirSeasonRuns({
      history: historyOf({
        1: [
          episode(1, 1, '2025-03-01T10:00:00Z'),
          episode(1, 2, '2026-03-02T10:00:00Z'),
          episode(1, 3, '2026-03-03T10:00:00Z'),
          episode(0, 4, '2026-03-03T10:00:00Z'),
          episode(0, 5, '2026-03-03T11:00:00Z'),
          episode(0, 6, '2026-03-03T12:00:00Z'),
        ],
      }),
      year: 2026,
    });

    expect(runs).toEqual([]);
  });
});
