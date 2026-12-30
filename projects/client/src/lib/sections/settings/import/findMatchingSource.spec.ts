import { strToU8, zipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { findMatchingSource } from './findMatchingSource.ts';

const toFile = (content: string, name: string) => new File([content], name);

const toZip = (entries: Record<string, string>, name: string) =>
  new File(
    [
      zipSync(
        Object.fromEntries(
          Object.entries(entries).map(([path, text]) => [path, strToU8(text)]),
        ),
      ) as BlobPart,
    ],
    name,
  );

const TRAKT_HISTORY = JSON.stringify([
  {
    watched_at: '2024-10-25T20:00:00Z',
    action: 'watch',
    type: 'movie',
    movie: { title: 'Arrival', year: 2016, ids: { trakt: 210803 } },
  },
]);

const LETTERBOXD_WATCHED = [
  'Date,Name,Year,Letterboxd URI',
  '2024-10-25,Arrival,2016,https://boxd.it/a8Xw',
].join('\n');

const IMDB_RATINGS = [
  'Const,Your Rating,Date Rated,Title,Title Type,Year',
  'tt2543164,9,2024-10-25,Arrival,Movie,2016',
].join('\n');

const TV_TIME = [
  'ts,show_name,episode_id,episode_season_number,episode_number,episode_name',
  '1685620800,Breaking Bad,4325452,3,8,I See You',
].join('\n');

const TRAKT_CSV = [
  'imdb_id,type,watched_at',
  'tt2543164,movie,2024-10-25T20:00:00Z',
].join('\n');

describe('findMatchingSource', () => {
  it('should send a trakt export dropped on TV Time to the json import', async () => {
    const files = [
      toZip({ 'watched-history-1.json': TRAKT_HISTORY }, 'trakt-export.zip'),
    ];

    expect(await findMatchingSource({ files, failedSource: 'tvtime' })).toBe(
      'trakt-json',
    );
  });

  it('should recognise a letterboxd export', async () => {
    const files = [toZip({ 'watched.csv': LETTERBOXD_WATCHED }, 'export.zip')];

    expect(
      await findMatchingSource({ files, failedSource: 'trakt-json' }),
    ).toBe('letterboxd');
  });

  it.each(['tvtime', 'trakt-csv'] as const)(
    'should send a loose letterboxd watchlist dropped on %s to letterboxd',
    async (failedSource) => {
      const files = [toFile(LETTERBOXD_WATCHED, 'watchlist.csv')];

      expect(await findMatchingSource({ files, failedSource })).toBe(
        'letterboxd',
      );
    },
  );

  it('should not offer the csv import for an unknown letterboxd file', async () => {
    const files = [toFile(LETTERBOXD_WATCHED, 'films.csv')];

    expect(
      await findMatchingSource({ files, failedSource: 'letterboxd' }),
    ).toBeNull();
  });

  it('should recognise an imdb export', async () => {
    const files = [toFile(IMDB_RATINGS, 'ratings.csv')];

    expect(await findMatchingSource({ files, failedSource: 'tvtime' })).toBe(
      'imdb',
    );
  });

  it('should prefer TV Time over the generic csv import', async () => {
    const files = [toFile(TV_TIME, 'seen_episode.csv')];

    expect(await findMatchingSource({ files, failedSource: 'imdb' })).toBe(
      'tvtime',
    );
  });

  it('should fall back to the generic csv import', async () => {
    const files = [toFile(TRAKT_CSV, 'history.csv')];

    expect(await findMatchingSource({ files, failedSource: 'imdb' })).toBe(
      'trakt-csv',
    );
  });

  it('should send a generic csv with ratings to the csv import', async () => {
    const csv = [
      'imdb_id,type,watched_at,watchlisted_at,rating',
      'tt2543164,movie,2024-10-25T20:00:00Z,2024-10-01T20:00:00Z,9',
    ].join('\n');

    expect(
      await findMatchingSource({
        files: [toFile(csv, 'history.csv')],
        failedSource: 'imdb',
      }),
    ).toBe('trakt-csv');
  });

  it('should find nothing for a file no import can read', async () => {
    const files = [toFile('hello,world\n1,2', 'notes.csv')];

    expect(
      await findMatchingSource({ files, failedSource: 'tvtime' }),
    ).toBeNull();
  });
});
