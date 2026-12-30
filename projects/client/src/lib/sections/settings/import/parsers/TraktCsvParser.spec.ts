import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TraktCsvParser } from './TraktCsvParser.ts';
import { parseCsvFile } from './utils/parseCsvFile.ts';

vi.mock('./utils/parseCsvFile.ts', () => ({ parseCsvFile: vi.fn() }));

const mockParseCsvFile = vi.mocked(parseCsvFile);

const dummyFile = new File([''], 'trakt.csv', { type: 'text/csv' });

beforeEach(() => {
  mockParseCsvFile.mockResolvedValue([]);
});

describe('TraktCsvParser', () => {
  describe('canParse', () => {
    it('accepts a single csv file', () => {
      expect(TraktCsvParser.canParse([dummyFile])).toBe(true);
    });

    it('rejects non-csv files', () => {
      expect(TraktCsvParser.canParse([new File([''], 'data.json')])).toBe(
        false,
      );
    });

    it('rejects multiple files', () => {
      expect(TraktCsvParser.canParse([dummyFile, dummyFile])).toBe(false);
    });
  });

  describe('parse', () => {
    it('returns empty array for empty file', async () => {
      const result = await TraktCsvParser.parse([dummyFile]);
      expect(result).toHaveLength(0);
    });

    it('should leave a letterboxd watchlist to the letterboxd import', async () => {
      mockParseCsvFile.mockResolvedValue([
        {
          Date: '2026-11-02',
          Name: 'Dune',
          Year: '2021',
          'Letterboxd URI': 'https://boxd.it/a1',
        },
      ]);

      expect(await TraktCsvParser.parse([dummyFile])).toEqual([]);
    });

    it('returns empty array when no files provided', async () => {
      const result = await TraktCsvParser.parse([]);
      expect(result).toHaveLength(0);
    });

    describe('action field (explicit)', () => {
      it('emits a single history item when action=history', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            action: 'history',
            type: 'movie',
            title: 'Inception',
            year: '2010',
            imdb: 'tt1375666',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result).toHaveLength(1);
        expect(result[0]).toMatchObject({
          action: 'history',
          type: 'movie',
          ids: { imdb: 'tt1375666' },
          title: 'Inception',
          year: 2010,
          watched_at: '2024-01-15T12:00:00.000Z',
        });
      });

      it('emits a single watchlist item when action=watchlist', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            action: 'watchlist',
            type: 'movie',
            title: 'Dune',
            year: '2021',
            trakt: '12345',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result).toHaveLength(1);
        expect(result[0]).toMatchObject({
          action: 'watchlist',
          ids: { trakt: 12345 },
        });
      });

      it('emits a single ratings item when action=ratings', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            action: 'ratings',
            type: 'movie',
            title: 'Inception',
            year: '2010',
            imdb: 'tt1375666',
            rating: '9',
            rated_at: '2024-02-01T00:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result).toHaveLength(1);
        expect(result[0]).toMatchObject({
          action: 'ratings',
          rating: 9,
          rated_at: '2024-02-01T00:00:00.000Z',
        });
      });

      it('emits a single ratings item when action=rating (singular)', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            action: 'rating',
            type: 'movie',
            title: 'Inception',
            year: '2010',
            imdb: 'tt1375666',
            rating: '8',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result).toHaveLength(1);
        expect(result[0]?.action).toBe('ratings');
      });

      it('does not include rating fields on a history action item', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            action: 'history',
            type: 'movie',
            title: 'Inception',
            year: '2010',
            imdb: 'tt1375666',
            rating: '8',
            rated_at: '2024-01-01T00:00:00.000Z',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result).toHaveLength(1);
        expect(result[0]?.rating).toBeUndefined();
        expect(result[0]?.rated_at).toBeUndefined();
      });
    });

    describe('no action field (inferred)', () => {
      it('emits a history item when watched_at is present', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'movie',
            title: 'Inception',
            year: '2010',
            imdb: 'tt1375666',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result).toHaveLength(1);
        expect(result[0]?.action).toBe('history');
        expect(result[0]?.watched_at).toBe('2024-01-15T12:00:00.000Z');
      });

      it('emits a ratings item when rating is present', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'movie',
            title: 'Inception',
            year: '2010',
            imdb: 'tt1375666',
            rating: '9',
            rated_at: '2024-02-01T00:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result).toHaveLength(1);
        expect(result[0]?.action).toBe('ratings');
        expect(result[0]?.rating).toBe(9);
      });

      it('emits both history and ratings items when both fields are present', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'movie',
            title: 'Inception',
            year: '2010',
            imdb: 'tt1375666',
            watched_at: '2024-01-15T12:00:00.000Z',
            rating: '9',
            rated_at: '2024-02-01T00:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result).toHaveLength(2);
        expect(result.map((i) => i.action).sort()).toEqual([
          'history',
          'ratings',
        ]);
      });

      it('emits a watchlist item when listed_at is present', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'movie',
            title: 'Dune',
            year: '2021',
            imdb: 'tt1160419',
            listed_at: '2024-03-01T00:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result).toHaveLength(1);
        expect(result[0]?.action).toBe('watchlist');
      });

      it('emits a watchlist item when watchlisted_at is present', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'movie',
            title: 'Dune',
            year: '2021',
            imdb: 'tt1160419',
            watchlisted_at: '2024-03-01T00:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result).toHaveLength(1);
        expect(result[0]?.action).toBe('watchlist');
      });
    });

    describe('ID fields', () => {
      it('reads trakt_id as fallback for trakt', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'movie',
            title: 'Inception',
            year: '2010',
            trakt_id: '16662',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result[0]?.ids.trakt).toBe(16662);
      });

      it('reads imdb_id as fallback for imdb', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'movie',
            title: 'Inception',
            year: '2010',
            imdb_id: 'tt1375666',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result[0]?.ids.imdb).toBe('tt1375666');
      });

      it('reads tmdb_id as fallback for tmdb', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'movie',
            title: 'Inception',
            year: '2010',
            tmdb_id: '27205',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result[0]?.ids.tmdb).toBe(27205);
      });

      it('reads tvdb_id as fallback for tvdb', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'episode',
            title: 'Breaking Bad',
            year: '2008',
            tvdb_id: '81189',
            season: '1',
            episode: '1',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result[0]?.ids.tvdb).toBe(81189);
      });

      it.each([
        ['imdb_id:tt0000001', { imdb: 'tt0000001' }],
        ['imdb:tt0000001', { imdb: 'tt0000001' }],
        ['tmdb_id:123', { tmdb: 123 }],
        ['tmdb:123', { tmdb: 123 }],
        ['trakt_id:45', { trakt: 45 }],
        ['trakt:45', { trakt: 45 }],
        ['tvdb_id:678', { tvdb: 678 }],
        ['tvdb:678', { tvdb: 678 }],
        ['TMDB_ID: 123', { tmdb: 123 }],
        ['tt0000001', { imdb: 'tt0000001' }],
      ])('reads %s from the id column', async (id, expected) => {
        mockParseCsvFile.mockResolvedValue([
          {
            id,
            type: 'show',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result).toHaveLength(1);
        expect(result[0]?.ids).toMatchObject(expected);
      });

      it('lets separate id columns win over the id column', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            id: 'imdb_id:tt0000009',
            type: 'movie',
            imdb: 'tt0000001',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
          {
            id: 'tmdb_id:999',
            type: 'movie',
            tmdb_id: '123',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result[0]?.ids.imdb).toBe('tt0000001');
        expect(result[1]?.ids.tmdb).toBe(123);
      });

      it('fills ids the separate columns lack from the id column', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            id: 'tmdb_id:123',
            type: 'movie',
            imdb: 'tt0000001',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result[0]?.ids).toMatchObject({ imdb: 'tt0000001', tmdb: 123 });
      });

      it('drops rows whose id column has an unknown prefix or no value', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            id: 'slug:made-up-film',
            type: 'movie',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
          {
            id: 'tmdb_id:',
            type: 'movie',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
          { id: '', type: 'movie', watched_at: '2024-01-15T12:00:00.000Z' },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result).toHaveLength(0);
      });

      it('filters out rows with no ids and no title+year', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'movie',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result).toHaveLength(0);
      });

      it('accepts rows with title+year even without ids', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'movie',
            title: 'Inception',
            year: '2010',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result).toHaveLength(1);
        expect(result[0]?.title).toBe('Inception');
        expect(result[0]?.year).toBe(2010);
      });
    });

    describe('type field', () => {
      it('maps show to show type', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'show',
            title: 'Breaking Bad',
            year: '2008',
            trakt: '1388',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result[0]?.type).toBe('show');
      });

      it('maps series to show type', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'series',
            title: 'Breaking Bad',
            year: '2008',
            trakt: '1388',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result[0]?.type).toBe('show');
      });

      it('maps episode to episode type with season/episode fields', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'episode',
            title: 'Breaking Bad',
            year: '2008',
            trakt: '62315',
            season: '5',
            episode: '14',
            watched_at: '2024-06-01T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result[0]).toMatchObject({
          type: 'episode',
          season: 5,
          episode: 14,
        });
      });

      it('defaults to movie for missing/unknown type', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            title: 'Inception',
            year: '2010',
            imdb: 'tt1375666',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result[0]?.type).toBe('movie');
      });
    });

    describe('media_type column', () => {
      it('reads the kind from media_type and the action from type', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'watch',
            media_type: 'movie',
            title: 'Made Up Film',
            year: '2010',
            imdb: 'tt0000001',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
          {
            type: 'rating',
            media_type: 'show',
            title: 'Made Up Show',
            year: '2008',
            tmdb: '5000',
            rating: '8',
          },
          {
            type: 'watchlist',
            media_type: 'movie',
            title: 'Another Made Up Film',
            year: '2012',
            tmdb: '6000',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result).toHaveLength(3);
        expect(result[0]).toMatchObject({ action: 'history', type: 'movie' });
        expect(result[1]).toMatchObject({
          action: 'ratings',
          type: 'show',
          rating: 8,
        });
        expect(result[2]).toMatchObject({ action: 'watchlist', type: 'movie' });
      });

      it('reads the action from type even without media_type', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'watchlist',
            title: 'Made Up Film',
            year: '2010',
            imdb: 'tt0000001',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result).toHaveLength(1);
        expect(result[0]).toMatchObject({
          action: 'watchlist',
          type: 'movie',
        });
      });

      it('lets an action column win over an action value in type', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            action: 'ratings',
            type: 'watch',
            media_type: 'movie',
            title: 'Made Up Film',
            year: '2010',
            imdb: 'tt0000001',
            rating: '7',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result[0]).toMatchObject({ action: 'ratings', rating: 7 });
      });

      it('turns an episode row with a show imdb id into a positional episode', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'watch',
            media_type: 'episode',
            title: 'Made Up Show',
            imdb: 'tt0000002',
            tvdb: '4000',
            trakt: '99',
            season: '2',
            episode: '5',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result).toHaveLength(1);
        expect(result[0]).toMatchObject({
          action: 'history',
          type: 'episode',
          showImdb: 'tt0000002',
          showTvdb: 4000,
          season: 2,
          episode: 5,
        });
        expect(result[0]?.ids.tvdb).toBeUndefined();
        expect(result[0]?.ids.trakt).toBeUndefined();
        expect(result[0]?.ids.imdb).toBeUndefined();
      });

      it('keeps own ids on episode rows when there is no media_type column', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'episode',
            title: 'Made Up Show',
            tvdb: '4000',
            season: '2',
            episode: '5',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result[0]?.ids.tvdb).toBe(4000);
        expect(result[0]?.showTvdb).toBeUndefined();
      });

      it('keeps own ids on a media_type episode row missing a season or episode number', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'watch',
            media_type: 'episode',
            tvdb: '4000',
            episode: '5',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
          {
            type: 'watch',
            media_type: 'episode',
            tvdb: '4001',
            season: '2',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result.map((item) => item.ids.tvdb)).toEqual([4000, 4001]);
        expect(result.map((item) => item.showTvdb)).toEqual([
          undefined,
          undefined,
        ]);
      });

      it('keeps ids on a media_type show row that carries season and episode columns', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'watch',
            media_type: 'show',
            tvdb: '4000',
            season: '1',
            episode: '1',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result[0]).toMatchObject({ type: 'show', ids: { tvdb: 4000 } });
        expect(result[0]?.showTvdb).toBeUndefined();
      });

      it('turns an episode row with only a show tmdb id into a positional episode', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'watch',
            media_type: 'episode',
            tmdb: '5000',
            trakt: '99',
            season: '2',
            episode: '5',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result).toHaveLength(1);
        expect(result[0]).toMatchObject({
          action: 'history',
          type: 'episode',
          showTmdb: 5000,
          season: 2,
          episode: 5,
        });
        expect(result[0]?.showTvdb).toBeUndefined();
        expect(result[0]?.showImdb).toBeUndefined();
        expect(result[0]?.ids.trakt).toBeUndefined();
      });

      it('carries every show id of a media_type episode row', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'watch',
            media_type: 'episode',
            imdb: 'tt0000002',
            tmdb: '5000',
            tvdb: '4000',
            season: '1',
            episode: '1',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result[0]).toMatchObject({
          showImdb: 'tt0000002',
          showTmdb: 5000,
          showTvdb: 4000,
        });
      });

      it('reads an id shared by several episode rows as the show id', async () => {
        mockParseCsvFile.mockResolvedValue([
          { type: 'episode', tmdb_id: '5000', season: '2', episode: '7' },
          { type: 'episode', tmdb_id: '5000', season: '2', episode: '6' },
          { type: 'episode', tmdb_id: '5001', season: '1', episode: '1' },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result).toHaveLength(3);
        expect(result.map((item) => item.showTmdb)).toEqual([5000, 5000, 5001]);
        expect(result.map((item) => item.ids)).toEqual([{}, {}, {}]);
      });

      it('keeps own ids when an episode is listed twice', async () => {
        mockParseCsvFile.mockResolvedValue([
          { type: 'episode', tvdb: '4000', season: '2', episode: '5' },
          { type: 'episode', tvdb: '4000', season: '2', episode: '5' },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result.map((item) => item.ids.tvdb)).toEqual([4000, 4000]);
        expect(result[0]?.showTvdb).toBeUndefined();
      });

      it('keeps own ids on rows with a trakt id', async () => {
        mockParseCsvFile.mockResolvedValue([
          { type: 'episode', trakt: '1', tmdb: '5', season: '1', episode: '1' },
          { type: 'episode', trakt: '2', tmdb: '5', season: '1', episode: '2' },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result.map((item) => item.ids.trakt)).toEqual([1, 2]);
      });

      it('keeps episode tvdb ids when only the imdb id is the show id', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'episode',
            imdb: 'tt0000002',
            tvdb: '4001',
            season: '1',
            episode: '1',
          },
          {
            type: 'episode',
            imdb: 'tt0000002',
            tvdb: '4002',
            season: '1',
            episode: '2',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result.map((item) => item.ids)).toEqual([
          { tvdb: 4001 },
          { tvdb: 4002 },
        ]);
        expect(result.map((item) => item.showImdb)).toEqual([
          'tt0000002',
          'tt0000002',
        ]);
        expect(result[0]?.showTvdb).toBeUndefined();
      });

      it('keeps a tmdb episode row without media_type on its own ids', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'episode',
            tmdb: '5000',
            season: '2',
            episode: '5',
            title: 'Made Up Show',
            year: '2008',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result[0]?.showTmdb).toBeUndefined();
        expect(result[0]?.ids.tmdb).toBe(5000);
      });
    });

    describe('title field', () => {
      it('uses name as fallback for title', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'movie',
            name: 'Inception',
            year: '2010',
            imdb: 'tt1375666',
            watched_at: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result[0]?.title).toBe('Inception');
      });
    });

    describe('date fields', () => {
      it('uses date_watched as fallback for watched_at', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'movie',
            title: 'Inception',
            year: '2010',
            imdb: 'tt1375666',
            date_watched: '2024-05-10T10:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result[0]?.watched_at).toBe('2024-05-10T10:00:00.000Z');
      });

      it('passes through unknown as watched_at', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            type: 'movie',
            title: 'Inception',
            year: '2010',
            imdb: 'tt1375666',
            watched_at: 'unknown',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result[0]?.watched_at).toBe('unknown');
      });
    });

    describe('header normalization', () => {
      it('normalizes uppercase header keys', async () => {
        mockParseCsvFile.mockResolvedValue([
          {
            TYPE: 'movie',
            TITLE: 'Inception',
            YEAR: '2010',
            IMDB: 'tt1375666',
            WATCHED_AT: '2024-01-15T12:00:00.000Z',
          },
        ]);

        const result = await TraktCsvParser.parse([dummyFile]);

        expect(result).toHaveLength(1);
        expect(result[0]).toMatchObject({
          type: 'movie',
          title: 'Inception',
          ids: { imdb: 'tt1375666' },
        });
      });
    });
  });
});
