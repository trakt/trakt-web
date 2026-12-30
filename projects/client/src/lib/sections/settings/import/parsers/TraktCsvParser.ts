import type {
  ImportAction,
  ImportIds,
  ImportType,
  UniversalImportItem,
} from '../ImportTypes.ts';
import type { FileParser } from './ParserInterface.ts';
import { isValidItem } from './utils/isValidItem.ts';
import { parseCsvFile } from './utils/parseCsvFile.ts';
import { toImportISOString } from './utils/toImportISOString.ts';

type TraktCsvRow = {
  id?: string;
  type?: string;
  media_type?: string;
  action?: string;
  title?: string;
  name?: string;
  year?: string;
  // Trakt exports use bare names; older/custom exports may use _id suffix
  trakt?: string;
  trakt_id?: string;
  imdb?: string;
  imdb_id?: string;
  tmdb?: string;
  tmdb_id?: string;
  tvdb?: string;
  tvdb_id?: string;
  watched_at?: string;
  date_watched?: string;
  listed_at?: string;
  watchlisted_at?: string;
  rating?: string;
  rated_at?: string;
  season?: string;
  episode?: string;
};

function normalizeRowKeys(row: Record<string, unknown>): TraktCsvRow {
  return Object.fromEntries(
    Object.entries(row).map(([key, value]) => [
      key.toLowerCase().trim(),
      value != null ? String(value) : undefined,
    ]),
  ) as TraktCsvRow;
}

function toWatchedAt(value?: string): string | undefined {
  if (value === 'unknown') return 'unknown';
  return toImportISOString(value);
}

const ACTION_TYPE_VALUES = new Set([
  'watch',
  'watched',
  'history',
  'rating',
  'ratings',
  'watchlist',
]);

function toActionValue(row: TraktCsvRow): string | undefined {
  if (row.action) return row.action;
  const type = row.type?.trim().toLowerCase();
  return type && ACTION_TYPE_VALUES.has(type) ? type : undefined;
}

function inferAction(row: TraktCsvRow): ImportAction {
  const action = toActionValue(row);
  if (action) {
    const normalized = action.toLowerCase();
    if (normalized === 'watchlist') return 'watchlist';
    if (normalized === 'ratings' || normalized === 'rating') return 'ratings';
    return 'history';
  }
  if (row.rated_at || row.rating) return 'ratings';
  if (row.listed_at || row.watchlisted_at) return 'watchlist';
  return 'history';
}

function toType(value?: string): ImportType {
  const normalized = (value ?? 'movie').toLowerCase();
  if (
    normalized === 'show' ||
    normalized === 'series' ||
    normalized === 'tv series'
  )
    return 'show';
  if (normalized === 'season') return 'season';
  if (normalized === 'episode') return 'episode';
  return 'movie';
}

function toInt(value?: string): number | undefined {
  if (!value) return undefined;
  const n = parseInt(value, 10);
  return isNaN(n) || n === 0 ? undefined : n;
}

const ID_PREFIXES: Record<string, keyof ImportIds> = {
  trakt: 'trakt',
  trakt_id: 'trakt',
  imdb: 'imdb',
  imdb_id: 'imdb',
  tmdb: 'tmdb',
  tmdb_id: 'tmdb',
  tvdb: 'tvdb',
  tvdb_id: 'tvdb',
};

function parsePrefixedId(value?: string): ImportIds {
  const raw = value?.trim();
  if (!raw) return {};

  if (raw.toLowerCase().startsWith('tt')) return { imdb: raw };

  const [prefix = '', ...rest] = raw.split(':');
  const key = ID_PREFIXES[prefix.trim().toLowerCase()];
  const idValue = rest.join(':').trim();
  if (!key || !idValue) return {};
  if (key === 'imdb') return { imdb: idValue };
  return { [key]: toInt(idValue) };
}

function extractIds(row: TraktCsvRow) {
  const prefixed = parsePrefixedId(row.id);

  return {
    trakt: toInt(row.trakt ?? row.trakt_id) ?? prefixed.trakt,
    imdb: (row.imdb ?? row.imdb_id) || prefixed.imdb,
    tmdb: toInt(row.tmdb ?? row.tmdb_id) ?? prefixed.tmdb,
    tvdb: toInt(row.tvdb ?? row.tvdb_id) ?? prefixed.tvdb,
  };
}

function hasAnyId(ids: ReturnType<typeof extractIds>): boolean {
  return (
    Boolean(ids.trakt) ||
    Boolean(ids.imdb) ||
    Boolean(ids.tmdb) ||
    Boolean(ids.tvdb)
  );
}

type BaseItem = Omit<UniversalImportItem, 'action'>;

function isNumberedEpisode(base: BaseItem): boolean {
  return (
    base.type === 'episode' &&
    Number.isInteger(base.season) &&
    Number.isInteger(base.episode)
  );
}

const SHOW_ID_KEYS = ['imdb', 'tmdb', 'tvdb'] as const;

type ShowIdKeys = ReadonlySet<(typeof SHOW_ID_KEYS)[number]>;

const NO_SHOW_IDS: ShowIdKeys = new Set();

type BuildBaseItemParams = {
  row: TraktCsvRow;
  ids: ReturnType<typeof extractIds>;
  showIdKeys: ShowIdKeys;
};

function buildBaseItem({
  row,
  ids,
  showIdKeys,
}: BuildBaseItemParams): BaseItem {
  const base: BaseItem = {
    type: toType(row.media_type || row.type),
    ids,
    title: row.title ?? row.name ?? undefined,
    year: row.year ? parseInt(row.year, 10) : undefined,
    season: row.season ? parseInt(row.season, 10) : undefined,
    episode: row.episode ? parseInt(row.episode, 10) : undefined,
  };

  if (!isNumberedEpisode(base)) return base;

  if (row.media_type) {
    return {
      ...base,
      ids: { tmdb: ids.tmdb },
      showTvdb: ids.tvdb,
      showImdb: ids.imdb,
      showTmdb: ids.tmdb,
    };
  }

  return {
    ...base,
    ids: {
      trakt: ids.trakt,
      imdb: showIdKeys.has('imdb') ? undefined : ids.imdb,
      tmdb: showIdKeys.has('tmdb') ? undefined : ids.tmdb,
      tvdb: showIdKeys.has('tvdb') ? undefined : ids.tvdb,
    },
    showTvdb: showIdKeys.has('tvdb') ? ids.tvdb : undefined,
    showImdb: showIdKeys.has('imdb') ? ids.imdb : undefined,
    showTmdb: showIdKeys.has('tmdb') ? ids.tmdb : undefined,
  };
}

type RowItemContext = {
  base: BaseItem;
  row: TraktCsvRow;
  watchedAt: string | undefined;
  rating: number | undefined;
  ratedAt: string | undefined;
  listedAt: string | undefined;
};

function buildExplicitActionItems(ctx: RowItemContext): UniversalImportItem[] {
  const { base, row, watchedAt, rating, ratedAt } = ctx;
  const action = inferAction(row);
  return [
    {
      ...base,
      action,
      watched_at: watchedAt,
      rating: action === 'ratings' ? rating : undefined,
      rated_at: action === 'ratings' ? ratedAt : undefined,
    },
  ];
}

function buildInferredItems(ctx: RowItemContext): UniversalImportItem[] {
  const { base, row, watchedAt, rating, ratedAt, listedAt } = ctx;
  const items: UniversalImportItem[] = [];

  if (watchedAt) {
    items.push({ ...base, action: 'history', watched_at: watchedAt });
  }

  if (rating != null && !isNaN(rating)) {
    items.push({ ...base, action: 'ratings', rating, rated_at: ratedAt });
  }

  if (listedAt) {
    items.push({ ...base, action: 'watchlist' });
  }

  if (items.length === 0) {
    items.push({
      ...base,
      action: inferAction(row),
      watched_at: watchedAt,
      rating,
      rated_at: ratedAt,
    });
  }

  return items;
}

// An episode id names one episode, so an id seen on two different episode
// numbers can only be the id of the show.
function findShowIdKeys(rows: ReadonlyArray<TraktCsvRow>): ShowIdKeys {
  const episodes = rows
    .map((row) =>
      buildBaseItem({ row, ids: extractIds(row), showIdKeys: NO_SHOW_IDS }),
    )
    .filter(isNumberedEpisode);

  return new Set(
    SHOW_ID_KEYS.filter((key) => {
      const numberById = new Map<string | number, string>();
      return episodes.some(({ ids, season, episode }) => {
        const id = ids[key];
        if (!id) return false;
        const number = `${season}x${episode}`;
        const known = numberById.get(id) ?? number;
        numberById.set(id, known);
        return known !== number;
      });
    }),
  );
}

// Without this, a Letterboxd watchlist has no date or action to go by and would
// be imported as watched, and 0.5-5 ratings would be read as 1-10.
function isLetterboxdExport(rows: ReadonlyArray<TraktCsvRow>): boolean {
  return 'letterboxd uri' in (rows.at(0) ?? {});
}

function parseTraktCsvRow(
  row: TraktCsvRow,
  showIdKeys: ShowIdKeys,
): UniversalImportItem[] {
  const ids = extractIds(row);
  const title = row.title ?? row.name ?? undefined;
  const year = row.year ? parseInt(row.year, 10) : undefined;

  if (!hasAnyId(ids) && (!title || !year)) return [];

  const ctx: RowItemContext = {
    base: buildBaseItem({ row, ids, showIdKeys }),
    row,
    watchedAt: toWatchedAt(row.watched_at ?? row.date_watched),
    rating: row.rating ? parseInt(row.rating, 10) : undefined,
    ratedAt: toImportISOString(row.rated_at),
    listedAt: row.listed_at ?? row.watchlisted_at,
  };

  if (toActionValue(row)) return buildExplicitActionItems(ctx);
  return buildInferredItems(ctx);
}

export const TraktCsvParser: FileParser = {
  name: 'CSV File',

  canParse(files) {
    const [file] = files;
    return files.length === 1 && file?.name.endsWith('.csv') === true;
  },

  async parse(files) {
    const [file] = files;
    if (!file) return [];
    const rows = (await parseCsvFile(file)) as Record<string, unknown>[];
    const normalizedRows = rows.map(normalizeRowKeys);
    if (isLetterboxdExport(normalizedRows)) return [];

    const showIdKeys = findShowIdKeys(normalizedRows);
    return normalizedRows
      .flatMap((row) => parseTraktCsvRow(row, showIdKeys))
      .filter(isValidItem);
  },
};
