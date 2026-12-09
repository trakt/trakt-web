import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { describe, expect, it } from 'vitest';
import { tallyYirSeen } from './tallyYirSeen.ts';

const at = (iso: string) => new Date(`${iso}T12:00:00`);

const history: UserHistory = {
  movies: new Map([
    [
      1,
      {
        id: 1,
        plays: 1,
        watchedAt: at('2026-02-10'),
        watchedDates: [at('2026-02-10')],
      },
    ],
  ]),
  shows: new Map([
    [
      10,
      {
        id: 10,
        watchedAt: at('2026-04-01'),
        watchedDates: [at('2026-04-01')],
        playsPerSeason: new Map([[2, 1]]),
        episodes: [
          { season: 2, episodeId: 200, plays: 1, watchedAt: at('2026-04-01') },
        ],
      },
    ],
  ]),
};

const movie = (id: number) => ({
  type: 'movie' as const,
  id,
  slug: `movie-${id}`,
  title: `Movie ${id}`,
});

const season = (id: number, number: number) => ({
  type: 'show' as const,
  id,
  slug: `show-${id}`,
  title: `Show ${id}`,
  season: number,
});

describe('util: tallyYirSeen', () => {
  it('should count seen films and seasons out of the total', () => {
    const result = tallyYirSeen({
      history,
      credits: [movie(1), movie(2), season(10, 2), season(10, 3)],
      year: 2026,
    });

    expect(result).toEqual({ seen: 2, total: 4 });
  });

  it('should count a release listed twice only once', () => {
    const result = tallyYirSeen({
      history,
      credits: [movie(1), movie(1), season(10, 2), season(10, 2)],
      year: 2026,
    });

    expect(result).toEqual({ seen: 2, total: 2 });
  });

  it('should report nothing seen for an unwatched list', () => {
    const result = tallyYirSeen({
      history,
      credits: [movie(3), season(11, 1)],
      year: 2026,
    });

    expect(result).toEqual({ seen: 0, total: 2 });
  });
});
