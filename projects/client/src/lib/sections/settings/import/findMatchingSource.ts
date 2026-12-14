import type { ImportSource } from './ImportTypes.ts';
import { getParser } from './parsers/getParser.ts';

// Strictest reader first: the JSON and CSV readers accept files made by others.
const SOURCES_BY_STRICTNESS: ReadonlyArray<ImportSource> = [
  'imdb',
  'letterboxd',
  'tvtime',
  'trakt-json',
  'trakt-csv',
];

type FindMatchingSourceParams = {
  files: ReadonlyArray<File>;
  failedSource: ImportSource;
};

async function canImport(source: ImportSource, files: ReadonlyArray<File>) {
  const parser = getParser(source);
  if (!parser.canParse(files)) return false;

  try {
    const items = await parser.parse(files);
    // TV Time accepts any CSV with an imdb_id column but only reads its ratings.
    return source === 'tvtime'
      ? items.some(({ action }) => action !== 'ratings')
      : items.length > 0;
  } catch {
    return false;
  }
}

export async function findMatchingSource({
  files,
  failedSource,
}: FindMatchingSourceParams): Promise<ImportSource | null> {
  for (const source of SOURCES_BY_STRICTNESS) {
    if (source !== failedSource && (await canImport(source, files))) {
      return source;
    }
  }
  return null;
}
