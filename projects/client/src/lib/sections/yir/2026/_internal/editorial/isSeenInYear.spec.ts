import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { describe, expect, it } from 'vitest';
import { isSeenInYear } from './isSeenInYear.ts';

const at = (iso: string) => new Date(`${iso}T12:00:00`);

const history: UserHistory = {
  movies: new Map([
    [
      1,
      {
        id: 1,
        plays: 2,
        watchedAt: at('2026-03-02'),
        watchedDates: [at('2025-12-30'), at('2026-03-02')],
      },
    ],
    [
      2,
      {
        id: 2,
        plays: 1,
        watchedAt: at('2025-06-01'),
        watchedDates: [at('2025-06-01')],
      },
    ],
  ]),
  shows: new Map([
    [
      10,
      {
        id: 10,
        watchedAt: at('2026-05-01'),
        watchedDates: [at('2025-01-04'), at('2026-05-01')],
        playsPerSeason: new Map([
          [2, 1],
          [3, 1],
        ]),
        episodes: [
          { season: 2, episodeId: 200, plays: 1, watchedAt: at('2025-01-04') },
          { season: 3, episodeId: 300, plays: 1, watchedAt: at('2026-05-01') },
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

describe('util: isSeenInYear', () => {
  it('should count a film with a play during the year', () => {
    expect(isSeenInYear({ history, credit: movie(1), year: 2026 })).toBe(true);
  });

  it('should not count a film only played in another year', () => {
    expect(isSeenInYear({ history, credit: movie(2), year: 2026 })).toBe(false);
  });

  it('should not count a film that was never played', () => {
    expect(isSeenInYear({ history, credit: movie(3), year: 2026 })).toBe(false);
  });

  it('should count a season with an episode played during the year', () => {
    expect(isSeenInYear({ history, credit: season(10, 3), year: 2026 })).toBe(
      true,
    );
  });

  it('should not count another season of the same show', () => {
    expect(isSeenInYear({ history, credit: season(10, 2), year: 2026 })).toBe(
      false,
    );
  });

  it('should not count a show that was never played', () => {
    expect(isSeenInYear({ history, credit: season(11, 1), year: 2026 })).toBe(
      false,
    );
  });
});
