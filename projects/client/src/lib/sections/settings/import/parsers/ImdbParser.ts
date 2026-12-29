import type { UniversalImportItem } from '../ImportTypes.ts';
import type { FileParser } from './ParserInterface.ts';
import { isValidItem } from './utils/isValidItem.ts';
import { parseCsvFile } from './utils/parseCsvFile.ts';
import { toImportISOString } from './utils/toImportISOString.ts';

type ImdbRatingsRow = {
  Const?: string;
  'Your Rating'?: string;
  'Date Rated'?: string;
  Title?: string;
  Year?: string;
  'Title Type'?: string;
};

type ImdbWatchlistRow = {
  Const?: string;
  Created?: string;
  Title?: string;
  Year?: string;
  'Title Type'?: string;
};

const imdbTitleTypeMap: Record<string, UniversalImportItem['type']> = {
  movie: 'movie',
  tvmovie: 'movie',
  tvseries: 'show',
  tvminiseries: 'show',
  tvepisode: 'episode',
};

function toImportType(titleType?: string): UniversalImportItem['type'] {
  const normalized = (titleType ?? '').toLowerCase().replace(/\s+/g, '');
  return imdbTitleTypeMap[normalized] ?? 'movie';
}

function parseRatingsRow(row: ImdbRatingsRow): UniversalImportItem[] {
  if (!row.Const?.startsWith('tt')) return [];
  if (!row['Your Rating']) return [];

  const type = toImportType(row['Title Type']);
  const rating = Number(row['Your Rating']);
  const ratedAt = toImportISOString(row['Date Rated']);

  const ratingItem: UniversalImportItem = {
    action: 'ratings',
    type,
    ids: { imdb: row.Const },
    title: row.Title,
    year: row.Year ? parseInt(row.Year, 10) : undefined,
    rating,
    rated_at: ratedAt,
  };

  const historyItem: UniversalImportItem = {
    action: 'history',
    type,
    ids: { imdb: row.Const },
    title: row.Title,
    year: row.Year ? parseInt(row.Year, 10) : undefined,
    watched_at: ratedAt,
  };

  return [ratingItem, historyItem];
}

function parseWatchlistRow(row: ImdbWatchlistRow): UniversalImportItem | null {
  if (!row.Const?.startsWith('tt')) return null;

  return {
    action: 'watchlist',
    type: toImportType(row['Title Type']),
    ids: { imdb: row.Const },
    title: row.Title,
    year: row.Year ? parseInt(row.Year, 10) : undefined,
  };
}

const WATCHLIST_ONLY_COLUMNS = ['Position', 'Created'];

function isWatchlistFile(rows: unknown[]): boolean {
  const first = rows.at(0) as Record<string, unknown>;
  return WATCHLIST_ONLY_COLUMNS.some((column) => column in first);
}

function isRatingsFile(rows: unknown[]): boolean {
  if (isWatchlistFile(rows)) return false;

  const first = rows.at(0) as Record<string, unknown>;
  return Boolean(first['Your Rating']);
}

async function parseImdbFile(file: File): Promise<UniversalImportItem[]> {
  const rows = await parseCsvFile(file);

  if (rows.length === 0) return [];

  if (isRatingsFile(rows)) {
    return (rows as ImdbRatingsRow[])
      .flatMap(parseRatingsRow)
      .filter(isValidItem);
  }

  return (rows as ImdbWatchlistRow[])
    .map(parseWatchlistRow)
    .filter((item): item is UniversalImportItem => item !== null)
    .filter(isValidItem);
}

export const ImdbParser: FileParser = {
  name: 'IMDb',

  canParse(files) {
    return files.every((f) => f.name.toLowerCase().endsWith('.csv'));
  },

  async parse(files) {
    const results = await Promise.all(files.map(parseImdbFile));
    return results.flat();
  },
};
