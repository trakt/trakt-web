import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { describe, expect, it } from 'vitest';
import { deriveYirMilestones } from './deriveYirMilestones.ts';

const day = (month: number, date: number, hour = 12) =>
  new Date(2026, month, date, hour);

function createHistory({
  movies = {},
  shows = {},
}: {
  movies?: Record<number, Date[]>;
  shows?: Record<number, Array<{ season: number; watchedAt: Date }>>;
}): UserHistory {
  return {
    movies: new Map(
      Object.entries(movies).map(([id, watchedDates]) => [
        Number(id),
        {
          id: Number(id),
          watchedAt: watchedDates.at(-1) ?? new Date(0),
          plays: watchedDates.length,
          watchedDates,
        },
      ]),
    ),
    shows: new Map(
      Object.entries(shows).map(([id, episodes]) => [
        Number(id),
        {
          id: Number(id),
          watchedAt: episodes.at(-1)?.watchedAt ?? new Date(0),
          episodes: episodes.map((episode, index) => ({
            ...episode,
            episodeId: index,
            plays: 1,
          })),
          watchedDates: episodes.map(({ watchedAt }) => watchedAt),
          playsPerSeason: new Map(),
        },
      ]),
    ),
  };
}

describe('util: deriveYirMilestones', () => {
  it('should be empty without plays in the year', () => {
    const history = createHistory({
      movies: { 1: [new Date(2025, 5, 1)] },
    });

    expect(deriveYirMilestones({ history, year: 2026 })).toEqual([]);
  });

  it('should drop the first and the latest play', () => {
    const history = createHistory({
      movies: { 1: [day(0, 5), day(2, 5)] },
      shows: { 9: [{ season: 2, watchedAt: day(1, 1) }] },
    });

    expect(deriveYirMilestones({ history, year: 2026 })).toEqual([]);
  });

  it('should include round numbers in order and ignore other years', () => {
    const dates = Array.from(
      { length: 260 },
      (_, index) => day(0, 1, 0).getTime() + index * 60_000,
    ).map((time) => new Date(time));
    const history = createHistory({
      movies: { 1: [new Date(2025, 11, 31)] },
      shows: {
        5: dates.map((watchedAt) => ({ season: 3, watchedAt })),
      },
    });

    const result = deriveYirMilestones({ history, year: 2026 });

    expect(result.map(({ ordinal }) => ordinal)).toEqual([100, 250]);
    expect(result.at(1)).toMatchObject({ kind: 'episode', id: 5, season: 3 });
  });

  it('should count every rewatch of an episode', () => {
    const rewatch = day(5, 1);
    const lastWatch = day(5, 2);
    const history = createHistory({
      movies: {
        1: Array.from({ length: 98 }, (_, index) => day(0, 1 + (index % 28))),
      },
    });
    const withRewatch: UserHistory = {
      ...history,
      shows: new Map([
        [
          9,
          {
            id: 9,
            watchedAt: lastWatch,
            episodes: [
              { season: 3, episodeId: 1, watchedAt: lastWatch, plays: 2 },
            ],
            watchedDates: [rewatch, lastWatch],
            playsPerSeason: new Map(),
          },
        ],
      ]),
    };

    expect(deriveYirMilestones({ history: withRewatch, year: 2026 })).toEqual([
      expect.objectContaining({
        ordinal: 100,
        kind: 'episode',
        id: 9,
        season: 3,
        watchedAt: lastWatch,
      }),
    ]);
  });

  it('should number the day of the year from 1 in local time', () => {
    const dates = [
      ...Array.from({ length: 99 }, () => day(0, 1, 0)),
      day(1, 1, 23),
    ];
    const history = createHistory({
      shows: { 5: dates.map((watchedAt) => ({ season: 1, watchedAt })) },
    });

    const result = deriveYirMilestones({ history, year: 2026 });

    expect(result.map(({ dayOfYear }) => dayOfYear)).toEqual([32]);
  });
});
