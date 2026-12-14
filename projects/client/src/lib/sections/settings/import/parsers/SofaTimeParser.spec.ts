import { describe, expect, it } from 'vitest';
import { SofaTimeParser } from './SofaTimeParser.ts';

const movie = {
  tmdb: 101,
  imdb: 'tt0000001',
  title: 'Made Up Movie',
  type: 'movie',
  addedDate: '2024-03-04T05:06:07Z',
  release_date: '2001-06-25T00:00:00Z',
};

const show = {
  tmdb: 201,
  imdb: 'tt0000002',
  title: 'Made Up Show',
  type: 'tv',
  addedDate: '2024-03-04T05:06:07Z',
  release_date: '1999-01-01T00:00:00Z',
  seasons: [
    {
      number: 1,
      episodes: [
        { number: 1, addedDate: '2024-01-02T03:04:05Z', rating: 8 },
        { number: 2, addedDate: '2024-01-03T03:04:05Z' },
      ],
    },
  ],
  sofatime_catalog_v1: {
    seasons: [
      {},
      {
        episodes: [
          { tmdbId: 9001, season: 1, number: 1 },
          { tmdbId: 9002, season: 1, number: 2 },
          { tmdbId: 9003, season: 1, number: 3 },
        ],
      },
    ],
  },
};

describe('SofaTimeParser', () => {
  it.each([
    ['watchedMovie_(2024_01_01).json', true],
    ['export/watchlistShow_(2024_01_01).json', true],
    ['watched-history-1.json', false],
    ['watchedMovies.json', false],
    ['stopWatchingShow_(2024_01_01).json', false],
  ])('matches %s: %s', (filename, expected) => {
    expect(SofaTimeParser.matches(filename)).toBe(expected);
  });

  it('turns a watched movie into a play and a rating', () => {
    const base = {
      type: 'movie',
      ids: { imdb: 'tt0000001', tmdb: 101 },
      title: 'Made Up Movie',
      year: 2001,
    };

    expect(
      SofaTimeParser.parse('watchedMovie_(1).json', [{ ...movie, rating: 9 }]),
    ).toMatchObject([
      { ...base, action: 'history', watched_at: '2024-03-04T05:06:07.000Z' },
      { ...base, action: 'ratings', rating: 9 },
    ]);
  });

  it('adds watchlist files to the watchlist only', () => {
    expect(
      SofaTimeParser.parse('watchlistMovie_(1).json', [movie]),
    ).toMatchObject([{ action: 'watchlist', type: 'movie' }]);
    expect(
      SofaTimeParser.parse('watchlistShow_(1).json', [show]),
    ).toMatchObject([{ action: 'watchlist', type: 'show' }]);
  });

  it('imports only the watched episodes of a show, matched by show and number', () => {
    const history = SofaTimeParser.parse('watchedShow_(1).json', [show]).filter(
      ({ action }) => action === 'history',
    );

    expect(history).toMatchObject([
      {
        type: 'episode',
        showImdb: 'tt0000002',
        showTmdb: 201,
        season: 1,
        episode: 1,
        watched_at: '2024-01-02T03:04:05.000Z',
      },
      { season: 1, episode: 2, watched_at: '2024-01-03T03:04:05.000Z' },
    ]);
  });

  it('rates the show, and an episode by its own tmdb id', () => {
    const ratings = SofaTimeParser.parse('watchedShow_(1).json', [
      { ...show, rating: 7 },
    ]).filter(({ action }) => action === 'ratings');

    expect(ratings).toMatchObject([
      { type: 'episode', ids: { tmdb: 9001 }, rating: 8 },
      { type: 'show', ids: { tmdb: 201 }, rating: 7 },
    ]);
    expect(ratings[0]?.season).toBeUndefined();
  });

  it('skips broken entries and keeps the valid ones', () => {
    const items = SofaTimeParser.parse('watchedShow_(1).json', [
      null,
      { ...show, seasons: 'none' },
      { ...show, seasons: [{ number: 1, episodes: {} }] },
      { ...show, sofatime_catalog_v1: 'none' },
    ]);

    expect(items).toHaveLength(2);
    expect(items.every(({ action }) => action === 'history')).toBe(true);
  });

  it('returns nothing for a file that is not a list', () => {
    expect(SofaTimeParser.parse('watchedMovie_(1).json', {})).toEqual([]);
  });
});
