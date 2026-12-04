import { describe, expect, it } from 'vitest';
import type { UniversalImportItem } from '../ImportTypes.ts';
import { buildHistoryPayload } from './buildHistoryPayload.ts';

const watched_at = '2024-01-01T00:00:00.000Z';

describe('buildHistoryPayload', () => {
  describe('movies', () => {
    it('should add a movie by resolved ids', () => {
      const item: UniversalImportItem = {
        action: 'history',
        type: 'movie',
        ids: { imdb: 'tt1234567' },
        watched_at,
      };

      const result = buildHistoryPayload([item]);

      expect(result.movies).toEqual([
        {
          ids: { imdb: 'tt1234567' },
          watched_at,
        },
      ]);
      expect(result.shows).toHaveLength(0);
      expect(result.episodes).toHaveLength(0);
    });

    it('should skip an unresolved movie instead of sending title+year', () => {
      const item: UniversalImportItem = {
        action: 'history',
        type: 'movie',
        ids: {},
        title: 'Inception',
        year: 2010,
        watched_at,
      };

      expect(buildHistoryPayload([item]).movies).toHaveLength(0);
    });

    it('should skip a movie with no ids and no title/year', () => {
      const item: UniversalImportItem = {
        action: 'history',
        type: 'movie',
        ids: {},
        watched_at,
      };

      expect(buildHistoryPayload([item]).movies).toHaveLength(0);
    });
  });

  describe('shows', () => {
    it('should add a show by resolved ids', () => {
      const item: UniversalImportItem = {
        action: 'history',
        type: 'show',
        ids: { tvdb: 81189 },
        watched_at,
      };

      const result = buildHistoryPayload([item]);

      expect(result.shows).toEqual([{ ids: { tvdb: 81189 }, watched_at }]);
    });

    it('should fall back to title+year when no ids resolve', () => {
      const item: UniversalImportItem = {
        action: 'history',
        type: 'show',
        ids: {},
        title: 'Breaking Bad',
        year: 2008,
        watched_at,
      };

      expect(buildHistoryPayload([item]).shows).toEqual([
        { title: 'Breaking Bad', year: 2008, watched_at },
      ]);
    });
  });

  describe('episodes', () => {
    it('should resolve an episode positionally via show + season + number', () => {
      const item: UniversalImportItem = {
        action: 'history',
        type: 'episode',
        ids: {},
        showTvdb: 9001,
        season: 2,
        episode: 1,
        watched_at,
      };

      const result = buildHistoryPayload([item]);

      expect(result.shows).toEqual([
        {
          ids: { tvdb: 9001 },
          seasons: [{ number: 2, episodes: [{ number: 1, watched_at }] }],
        },
      ]);
      expect(result.episodes).toHaveLength(0);
    });

    it('should resolve positionally via show imdb when the show has no tvdb', () => {
      const item: UniversalImportItem = {
        action: 'history',
        type: 'episode',
        ids: {},
        showImdb: 'tt1234567',
        season: 1,
        episode: 1,
        watched_at,
      };

      const result = buildHistoryPayload([item]);

      expect(result.shows).toEqual([
        {
          ids: { imdb: 'tt1234567' },
          seasons: [{ number: 1, episodes: [{ number: 1, watched_at }] }],
        },
      ]);
      expect(result.episodes).toHaveLength(0);
    });

    it('should resolve positionally via show tmdb when the show has no tvdb or imdb', () => {
      const items: UniversalImportItem[] = [
        {
          action: 'history',
          type: 'episode',
          ids: {},
          showTmdb: 5000,
          season: 1,
          episode: 1,
          watched_at,
        },
        {
          action: 'history',
          type: 'episode',
          ids: {},
          showTmdb: 5000,
          season: 1,
          episode: 2,
          watched_at,
        },
      ];

      const result = buildHistoryPayload(items);

      expect(result.shows).toEqual([
        {
          ids: { tmdb: 5000 },
          seasons: [
            {
              number: 1,
              episodes: [
                { number: 1, watched_at },
                { number: 2, watched_at },
              ],
            },
          ],
        },
      ]);
      expect(result.episodes).toHaveLength(0);
    });

    it('should keep shows with different tmdb ids apart', () => {
      const items: UniversalImportItem[] = [5000, 5001].map((showTmdb) => ({
        action: 'history',
        type: 'episode',
        ids: {},
        showTmdb,
        season: 1,
        episode: 1,
        watched_at,
      }));

      expect(buildHistoryPayload(items).shows?.map((show) => show.ids)).toEqual(
        [{ tmdb: 5000 }, { tmdb: 5001 }],
      );
    });

    it('should merge one show when items carry differing show ids', () => {
      const items: UniversalImportItem[] = [
        {
          action: 'history',
          type: 'episode',
          ids: {},
          showTvdb: 9001,
          season: 1,
          episode: 1,
          watched_at,
        },
        {
          action: 'history',
          type: 'episode',
          ids: {},
          showTvdb: 9001,
          showImdb: 'tt1234567',
          season: 1,
          episode: 2,
          watched_at,
        },
      ];

      const result = buildHistoryPayload(items);

      expect(result.shows).toEqual([
        {
          ids: { tvdb: 9001, imdb: 'tt1234567' },
          seasons: [
            {
              number: 1,
              episodes: [
                { number: 1, watched_at },
                { number: 2, watched_at },
              ],
            },
          ],
        },
      ]);
    });

    it('should group positional episodes by show and season', () => {
      const items: UniversalImportItem[] = [
        {
          action: 'history',
          type: 'episode',
          ids: {},
          showTvdb: 9001,
          season: 1,
          episode: 1,
          watched_at,
        },
        {
          action: 'history',
          type: 'episode',
          ids: {},
          showTvdb: 9001,
          season: 1,
          episode: 2,
          watched_at,
        },
        {
          action: 'history',
          type: 'episode',
          ids: {},
          showTvdb: 9001,
          season: 2,
          episode: 1,
          watched_at,
        },
      ];

      const result = buildHistoryPayload(items);

      expect(result.shows).toEqual([
        {
          ids: { tvdb: 9001 },
          seasons: [
            {
              number: 1,
              episodes: [
                { number: 1, watched_at },
                { number: 2, watched_at },
              ],
            },
            { number: 2, episodes: [{ number: 1, watched_at }] },
          ],
        },
      ]);
      expect(result.episodes).toHaveLength(0);
    });

    it('should prefer the episode id over positional resolution', () => {
      const item: UniversalImportItem = {
        action: 'history',
        type: 'episode',
        ids: { tvdb: 4321 },
        showTvdb: 9001,
        season: 2,
        episode: 1,
        watched_at,
      };

      const result = buildHistoryPayload([item]);

      expect(result.episodes).toEqual([{ ids: { tvdb: 4321 }, watched_at }]);
      expect(result.shows).toHaveLength(0);
    });

    it('should resolve positionally over the episode id in positional mode', () => {
      const item: UniversalImportItem = {
        action: 'history',
        type: 'episode',
        ids: { tvdb: 4321 },
        showTvdb: 9001,
        season: 2,
        episode: 1,
        watched_at,
      };

      const result = buildHistoryPayload([item], 'positional');

      expect(result.episodes).toHaveLength(0);
      expect(result.shows).toEqual([
        {
          ids: { tvdb: 9001 },
          seasons: [{ number: 2, episodes: [{ number: 1, watched_at }] }],
        },
      ]);
    });

    it('should fall back to the episode id in positional mode when no positional key', () => {
      const item: UniversalImportItem = {
        action: 'history',
        type: 'episode',
        ids: { tvdb: 4321 },
        watched_at,
      };

      const result = buildHistoryPayload([item], 'positional');

      expect(result.episodes).toEqual([{ ids: { tvdb: 4321 }, watched_at }]);
      expect(result.shows).toHaveLength(0);
    });

    it('should add an episode by its id when not positionally resolvable', () => {
      const item: UniversalImportItem = {
        action: 'history',
        type: 'episode',
        ids: { tvdb: 4321 },
        watched_at,
      };

      const result = buildHistoryPayload([item]);

      expect(result.episodes).toEqual([{ ids: { tvdb: 4321 }, watched_at }]);
      expect(result.shows).toHaveLength(0);
    });

    it('should resolve an episode carrying only an imdb id as an episode', () => {
      const item: UniversalImportItem = {
        action: 'history',
        type: 'episode',
        ids: { imdb: 'tt9999999' },
        watched_at,
      };

      const result = buildHistoryPayload([item]);

      expect(result.episodes).toEqual([
        {
          ids: { imdb: 'tt9999999' },
          watched_at,
        },
      ]);
      expect(result.shows).toEqual([]);
    });

    it('should skip an episode with no usable ids', () => {
      const item: UniversalImportItem = {
        action: 'history',
        type: 'episode',
        ids: {},
        watched_at,
      };

      const result = buildHistoryPayload([item]);

      expect(result.episodes).toHaveLength(0);
      expect(result.shows).toHaveLength(0);
    });
  });

  describe('seasons', () => {
    it('should map a season item into the seasons bucket', () => {
      const result = buildHistoryPayload([
        {
          action: 'history',
          type: 'season',
          ids: { tvdb: 12345 },
          watched_at: '2026-08-14T10:47:49.000Z',
        },
      ]);

      expect(result.seasons).toEqual([
        {
          ids: { tvdb: 12345 },
          watched_at: '2026-08-14T10:47:49.000Z',
        },
      ]);
      expect(result.shows).toEqual([]);
      expect(result.movies).toEqual([]);
    });

    it('should resolve a season by tmdb id', () => {
      const result = buildHistoryPayload([
        {
          action: 'history',
          type: 'season',
          ids: { tmdb: 67324 },
        },
      ]);

      expect(result.seasons).toEqual([
        {
          ids: { tmdb: 67324 },
          watched_at: undefined,
        },
      ]);
    });

    it('should drop a season carrying only an imdb id', () => {
      const result = buildHistoryPayload([
        {
          action: 'history',
          type: 'season',
          ids: { imdb: 'tt0306414' },
        },
      ]);

      expect(result.seasons).toEqual([]);
    });
  });

  describe('episodes carrying positional numbers', () => {
    it('should not treat a tmdb id as an episode id when season and episode are present', () => {
      const result = buildHistoryPayload([
        {
          action: 'history',
          type: 'episode',
          ids: { tmdb: 1396 },
          season: 1,
          episode: 1,
          watched_at,
        },
      ]);

      expect(result.episodes).toEqual([]);
      expect(result.shows).toEqual([]);
    });

    it('should not treat an imdb id as an episode id when season and episode are present', () => {
      const result = buildHistoryPayload([
        {
          action: 'history',
          type: 'episode',
          ids: { imdb: 'tt0903747' },
          season: 3,
          episode: 7,
          watched_at,
        },
      ]);

      expect(result.episodes).toEqual([]);
    });

    it('should still resolve a tmdb episode id when no positional numbers are given', () => {
      const result = buildHistoryPayload([
        {
          action: 'history',
          type: 'episode',
          ids: { tmdb: 66452 },
          watched_at,
        },
      ]);

      expect(result.episodes).toEqual([{ ids: { tmdb: 66452 }, watched_at }]);
    });

    it('should keep resolving a tvdb episode id alongside positional numbers', () => {
      const result = buildHistoryPayload([
        {
          action: 'history',
          type: 'episode',
          ids: { tvdb: 4133781 },
          season: 1,
          episode: 1,
          watched_at,
        },
      ]);

      expect(result.episodes).toEqual([{ ids: { tvdb: 4133781 }, watched_at }]);
    });
  });
});
