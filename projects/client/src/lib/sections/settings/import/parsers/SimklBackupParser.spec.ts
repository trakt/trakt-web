import { describe, expect, it } from 'vitest';
import { SimklBackupParser } from './SimklBackupParser.ts';

const SHOW_IDS = { simkl: 1, imdb: 'tt0000001', tmdb: '101', tvdb: '201' };
const MOVIE_IDS = { simkl: 2, imdb: 'tt0000002', tmdb: '102', tvdb: '202' };

function makeEntry(overrides: Record<string, unknown>) {
  return {
    added_to_watchlist_at: '2024-01-01T00:00:00Z',
    last_watched_at: null,
    user_rated_at: null,
    user_rating: null,
    status: 'completed',
    ...overrides,
  };
}

function makeMovie(overrides: Record<string, unknown> = {}) {
  return makeEntry({
    movie: { title: 'Made Up Movie', year: 2001, ids: MOVIE_IDS },
    ...overrides,
  });
}

function makeShow(overrides: Record<string, unknown> = {}) {
  return makeEntry({
    show: { title: 'Made Up Show', year: 1999, ids: SHOW_IDS },
    ...overrides,
  });
}

describe('SimklBackupParser', () => {
  describe('matches', () => {
    it('accepts a backup with movies, shows and anime lists', () => {
      expect(
        SimklBackupParser.matches({
          movies: [makeMovie()],
          shows: [makeShow()],
          anime: [],
        }),
      ).toBe(true);
    });

    it('accepts a backup with a single list', () => {
      expect(SimklBackupParser.matches({ shows: [makeShow()] })).toBe(true);
    });

    it('accepts a backup with empty lists', () => {
      expect(SimklBackupParser.matches({ movies: [], shows: [] })).toBe(true);
    });

    it('rejects an array', () => {
      expect(SimklBackupParser.matches([makeMovie()])).toBe(false);
    });

    it('rejects an object without a list', () => {
      expect(SimklBackupParser.matches({ id: { imdb: 'tt1' } })).toBe(false);
    });

    it('rejects a list holding entries without a movie or show', () => {
      expect(SimklBackupParser.matches({ movies: [{ imdb_id: 'tt1' }] })).toBe(
        false,
      );
    });

    it('rejects a list that is not an array', () => {
      expect(SimklBackupParser.matches({ movies: { movie: {} } })).toBe(false);
    });

    it('rejects non-objects', () => {
      expect(SimklBackupParser.matches(undefined)).toBe(false);
      expect(SimklBackupParser.matches(null)).toBe(false);
      expect(SimklBackupParser.matches('movies')).toBe(false);
    });
  });

  describe('parse - movies', () => {
    it('maps a completed movie to a dated play', () => {
      const result = SimklBackupParser.parse({
        movies: [makeMovie({ last_watched_at: '2024-03-04T05:06:07Z' })],
      });

      expect(result).toEqual([
        {
          action: 'history',
          type: 'movie',
          ids: {
            imdb: 'tt0000002',
            tmdb: 102,
            trakt: undefined,
            tvdb: undefined,
          },
          title: 'Made Up Movie',
          year: 2001,
          watched_at: '2024-03-04T05:06:07.000Z',
        },
      ]);
    });

    it('keeps a completed movie without a date undated', () => {
      const [item] = SimklBackupParser.parse({ movies: [makeMovie()] });

      expect(item?.action).toBe('history');
      expect(item?.watched_at).toBeUndefined();
    });

    it('reads the epoch placeholder date of a movie as unknown', () => {
      const [item] = SimklBackupParser.parse({
        movies: [makeMovie({ last_watched_at: '1970-01-01T00:00:01Z' })],
      });

      expect(item?.watched_at).toBe('unknown');
    });

    it('maps plan to watch to the watchlist', () => {
      const result = SimklBackupParser.parse({
        movies: [makeMovie({ status: 'plantowatch' })],
      });

      expect(result.map((item) => item.action)).toEqual(['watchlist']);
    });

    it('does not mark a plan to watch movie as watched', () => {
      const result = SimklBackupParser.parse({
        movies: [
          makeMovie({
            status: 'plantowatch',
            last_watched_at: '2024-03-04T05:06:07Z',
          }),
        ],
      });

      expect(result.map((item) => item.action)).toEqual(['watchlist']);
    });

    it('maps a rating with its date', () => {
      const result = SimklBackupParser.parse({
        movies: [
          makeMovie({
            status: 'plantowatch',
            user_rating: 7,
            user_rated_at: '2024-05-06T07:08:09Z',
          }),
        ],
      });

      expect(result.find((item) => item.action === 'ratings')).toMatchObject({
        type: 'movie',
        rating: 7,
        rated_at: '2024-05-06T07:08:09.000Z',
      });
    });

    it.each([0, 11, null])('ignores the out of range rating %s', (rating) => {
      const result = SimklBackupParser.parse({
        movies: [makeMovie({ user_rating: rating })],
      });

      expect(result.some((item) => item.action === 'ratings')).toBe(false);
    });

    it('emits one play per entry for a rewatched movie', () => {
      const result = SimklBackupParser.parse({
        movies: [
          makeMovie({ last_watched_at: '2023-01-01T00:00:00Z' }),
          makeMovie({
            last_watched_at: '2024-01-01T00:00:00Z',
            is_rewatch: true,
          }),
        ],
      });

      expect(result.map((item) => item.watched_at)).toEqual([
        '2023-01-01T00:00:00.000Z',
        '2024-01-01T00:00:00.000Z',
      ]);
    });

    it('drops the tvdb id of a movie', () => {
      const [item] = SimklBackupParser.parse({
        movies: [makeMovie({ last_watched_at: '2024-03-04T05:06:07Z' })],
      });

      expect(item?.ids.tvdb).toBeUndefined();
    });

    it('keeps title and year when a movie has no usable id', () => {
      const result = SimklBackupParser.parse({
        movies: [
          makeMovie({
            movie: { title: 'Idless', year: 1990, ids: { simkl: 9 } },
          }),
        ],
      });

      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({ title: 'Idless', year: 1990 });
    });

    it('drops a movie with neither ids nor a year', () => {
      const result = SimklBackupParser.parse({
        movies: [makeMovie({ movie: { title: 'Idless', ids: { simkl: 9 } } })],
      });

      expect(result).toEqual([]);
    });
  });

  describe('parse - shows', () => {
    const seasons = [
      {
        number: 0,
        episodes: [{ number: 1, watched_at: '2020-01-01T00:00:00Z' }],
      },
      {
        number: 2,
        episodes: [
          { number: 1, watched_at: '2021-02-03T04:05:06Z' },
          { number: 2, watched_at: '2021-02-04T04:05:06Z' },
        ],
      },
    ];

    it('maps listed episodes to positional episode plays', () => {
      const result = SimklBackupParser.parse({
        shows: [makeShow({ status: 'watching', seasons })],
      });

      expect(result).toHaveLength(3);
      expect(result[1]).toEqual({
        action: 'history',
        type: 'episode',
        ids: {},
        showTvdb: 201,
        showImdb: 'tt0000001',
        showTmdb: 101,
        title: 'Made Up Show',
        season: 2,
        episode: 1,
        watched_at: '2021-02-03T04:05:06.000Z',
      });
    });

    it('reads the epoch placeholder date of an episode as unknown', () => {
      const result = SimklBackupParser.parse({
        shows: [
          makeShow({
            status: 'watching',
            seasons: [
              {
                number: 1,
                episodes: [
                  { number: 1, watched_at: '1970-01-01T00:00:01Z' },
                  { number: 2, watched_at: '1971-01-01T00:00:00Z' },
                ],
              },
            ],
          }),
        ],
      });

      expect(result.map((item) => item.watched_at)).toEqual([
        'unknown',
        '1971-01-01T00:00:00.000Z',
      ]);
    });

    it('keeps specials as season zero', () => {
      const [special] = SimklBackupParser.parse({
        shows: [makeShow({ status: 'watching', seasons })],
      });

      expect(special).toMatchObject({ season: 0, episode: 1 });
    });

    it('imports the plays of a show on hold', () => {
      const result = SimklBackupParser.parse({
        shows: [makeShow({ status: 'hold', seasons })],
      });

      expect(result.every((item) => item.type === 'episode')).toBe(true);
    });

    it('does not add a show level play next to listed episodes', () => {
      const result = SimklBackupParser.parse({
        shows: [
          makeShow({
            seasons,
            last_watched_at: '2021-02-04T04:05:06Z',
          }),
        ],
      });

      expect(result.some((item) => item.type === 'show')).toBe(false);
    });

    it('maps a completed show without listed episodes to one show play', () => {
      const result = SimklBackupParser.parse({
        shows: [makeShow({ last_watched_at: '2022-03-04T05:06:07Z' })],
      });

      expect(result).toEqual([
        {
          action: 'history',
          type: 'show',
          ids: {
            imdb: 'tt0000001',
            tmdb: 101,
            tvdb: 201,
            trakt: undefined,
          },
          title: 'Made Up Show',
          year: 1999,
          watched_at: '2022-03-04T05:06:07.000Z',
        },
      ]);
    });

    it.each(['watching', 'hold', 'notinteresting'])(
      'imports no history for a %s show without listed episodes',
      (status) => {
        const result = SimklBackupParser.parse({
          shows: [makeShow({ status })],
        });

        expect(result).toEqual([]);
      },
    );

    it('maps plan to watch to a show watchlist item', () => {
      const result = SimklBackupParser.parse({
        shows: [makeShow({ status: 'plantowatch' })],
      });

      expect(result).toMatchObject([{ action: 'watchlist', type: 'show' }]);
    });

    it('keeps the plays of a plan to watch show next to its watchlist item', () => {
      const result = SimklBackupParser.parse({
        shows: [makeShow({ status: 'plantowatch', seasons })],
      });

      expect(result.map((item) => item.action)).toEqual([
        'history',
        'history',
        'history',
        'watchlist',
      ]);
    });

    it('maps a show rating', () => {
      const result = SimklBackupParser.parse({
        shows: [
          makeShow({
            status: 'watching',
            user_rating: 10,
            user_rated_at: '2024-05-06T07:08:09Z',
          }),
        ],
      });

      expect(result).toMatchObject([
        { action: 'ratings', type: 'show', rating: 10 },
      ]);
    });

    it('resolves episodes by the show tmdb id when it is the only show id', () => {
      const result = SimklBackupParser.parse({
        shows: [
          makeShow({
            status: 'watching',
            show: {
              title: 'Tmdb Only',
              year: 2010,
              ids: { simkl: 3, tmdb: '303' },
            },
            seasons,
          }),
        ],
      });

      expect(result.length).toBeGreaterThan(0);
      expect(
        result.every(
          (item) => item.type === 'episode' && item.showTmdb === 303,
        ),
      ).toBe(true);
    });

    it('falls back to a show play when episodes have no show id to resolve by', () => {
      const result = SimklBackupParser.parse({
        shows: [
          makeShow({
            show: { title: 'No Ids', year: 2010, ids: { simkl: 3 } },
            seasons,
          }),
        ],
      });

      expect(result).toMatchObject([
        { action: 'history', type: 'show', title: 'No Ids', year: 2010 },
      ]);
    });

    it('skips an episode without a number', () => {
      const result = SimklBackupParser.parse({
        shows: [
          makeShow({
            status: 'watching',
            seasons: [
              {
                number: 1,
                episodes: [
                  { watched_at: '2021-02-03T04:05:06Z' },
                  { number: 2, watched_at: '2021-02-03T04:05:06Z' },
                ],
              },
            ],
          }),
        ],
      });

      expect(result).toMatchObject([{ season: 1, episode: 2 }]);
    });
  });

  describe('parse - anime', () => {
    it('reads a series like a show', () => {
      const result = SimklBackupParser.parse({
        anime: [
          makeShow({
            anime_type: 'tv',
            status: 'watching',
            seasons: [
              {
                number: 1,
                episodes: [{ number: 1, watched_at: '2021-02-03T04:05:06Z' }],
              },
            ],
          }),
        ],
      });

      expect(result).toMatchObject([
        { type: 'episode', showTvdb: 201, season: 1, episode: 1 },
      ]);
    });

    it('reads an anime movie as a movie by its tmdb id', () => {
      const result = SimklBackupParser.parse({
        anime: [
          makeShow({
            anime_type: 'movie',
            last_watched_at: '2024-03-04T05:06:07Z',
            seasons: [
              {
                number: 1,
                episodes: [{ number: 1, watched_at: '2024-03-04T05:06:07Z' }],
              },
            ],
          }),
        ],
      });

      expect(result).toEqual([
        {
          action: 'history',
          type: 'movie',
          ids: {
            imdb: 'tt0000001',
            tmdb: 101,
            trakt: undefined,
            tvdb: undefined,
          },
          title: 'Made Up Show',
          year: 1999,
          watched_at: '2024-03-04T05:06:07.000Z',
        },
      ]);
    });
  });
});
