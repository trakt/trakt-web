import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { describe, expect, it } from 'vitest';
import type { YirAward } from './YirAward.ts';
import { tallyYirAwards } from './tallyYirAwards.ts';

const at = (iso: string) => new Date(`${iso}T12:00:00`);

const history: UserHistory = {
  movies: new Map([
    [
      1,
      {
        id: 1,
        plays: 1,
        watchedAt: at('2026-03-02'),
        watchedDates: [at('2026-03-02')],
      },
    ],
  ]),
  shows: new Map([
    [
      10,
      {
        id: 10,
        plays: 1,
        watchedAt: at('2026-05-01'),
        episodes: [{ season: 2, number: 1, watchedAt: at('2026-05-01') }],
      },
    ],
  ]),
} as unknown as UserHistory;

const poster = 'https://example.com/p.jpg' as HttpsUrl;

const movieAward = (id: YirAward['id'], movieId: number): YirAward => ({
  id,
  isTvOnly: false,
  winner: {
    type: 'movie',
    id: movieId,
    slug: `movie-${movieId}`,
    title: 'Film',
    year: 2026,
    poster,
  },
  stat: { kind: 'rating', value: 8 },
});

const showAward = (season: number): YirAward => ({
  id: 'most-binged',
  isTvOnly: true,
  winner: {
    type: 'show',
    id: 10,
    slug: 'show',
    title: 'Show',
    season,
    year: 2026,
    poster,
  },
  stat: { kind: 'plays-per-watcher', value: 3 },
});

describe('util: tallyYirAwards', () => {
  it('should count seen films and the winning season of shows', () => {
    const awards = [
      movieAward('highest-rated-movie', 1),
      movieAward('most-watched-movie', 2),
      showAward(2),
    ];

    expect(tallyYirAwards({ history, awards, year: 2026 })).toEqual({
      seen: 2,
      total: 3,
    });
  });

  it('should not count a show watched in another season', () => {
    expect(
      tallyYirAwards({ history, awards: [showAward(3)], year: 2026 }),
    ).toEqual({ seen: 0, total: 1 });
  });

  it('should leave the most anticipated pick out of the tally', () => {
    const awards = [movieAward('most-anticipated', 1)];

    expect(tallyYirAwards({ history, awards, year: 2026 })).toEqual({
      seen: 0,
      total: 0,
    });
  });
});
