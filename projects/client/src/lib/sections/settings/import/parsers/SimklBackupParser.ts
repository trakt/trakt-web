import type { UniversalImportItem } from '../ImportTypes.ts';
import { isValidItem } from './utils/isValidItem.ts';
import { toImportIds } from './utils/toImportIds.ts';
import { toImportISOString } from './utils/toImportISOString.ts';

type SimklIds = {
  imdb?: string;
  tmdb?: string | number;
  tvdb?: string | number;
};

type SimklMedia = {
  title?: string;
  year?: number;
  ids?: SimklIds;
};

type SimklEpisode = {
  number?: number;
  watched_at?: string | null;
};

type SimklSeason = {
  number?: number;
  episodes?: SimklEpisode[];
};

type SimklEntry = {
  status?: string;
  anime_type?: string;
  last_watched_at?: string | null;
  user_rating?: number | null;
  user_rated_at?: string | null;
  movie?: SimklMedia;
  show?: SimklMedia;
  seasons?: SimklSeason[];
};

const SIMKL_LISTS = ['movies', 'shows', 'anime'] as const;

const PLACEHOLDER_DATE_CUTOFF = Date.parse('1971-01-01T00:00:00Z');

type SimklBackup = Partial<Record<(typeof SIMKL_LISTS)[number], SimklEntry[]>>;

type ImportItemBase = Pick<
  UniversalImportItem,
  'type' | 'ids' | 'title' | 'year'
>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isEntry(value: unknown): value is SimklEntry {
  return isRecord(value) && (isRecord(value.movie) || isRecord(value.show));
}

function isBackup(raw: unknown): raw is SimklBackup {
  if (!isRecord(raw)) return false;

  const lists = SIMKL_LISTS.filter((list) => list in raw);
  return (
    lists.length > 0 &&
    lists.every((list) => {
      const entries = raw[list];
      return Array.isArray(entries) && entries.every(isEntry);
    })
  );
}

function toWatchedAt(value?: string | null): string | undefined {
  const iso = toImportISOString(value ?? undefined);
  if (iso === undefined) return undefined;
  return Date.parse(iso) < PLACEHOLDER_DATE_CUTOFF ? 'unknown' : iso;
}

function toBase(entry: SimklEntry): ImportItemBase {
  const media = entry.movie ?? entry.show;
  const isMovie = entry.movie !== undefined || entry.anime_type === 'movie';

  return {
    type: isMovie ? 'movie' : 'show',
    ids: toImportIds({
      imdb: media?.ids?.imdb,
      tmdb: media?.ids?.tmdb,
      tvdb: isMovie ? undefined : media?.ids?.tvdb,
    }),
    title: media?.title,
    year: media?.year,
  };
}

function toEpisodeItems(
  entry: SimklEntry,
  base: ImportItemBase,
): UniversalImportItem[] {
  const { tvdb: showTvdb, imdb: showImdb, tmdb: showTmdb } = base.ids;
  if (showTvdb == null && showImdb == null && showTmdb == null) return [];

  return (entry.seasons ?? []).flatMap((season) =>
    (season.episodes ?? []).map((episode) => ({
      action: 'history' as const,
      type: 'episode' as const,
      ids: {},
      showTvdb,
      showImdb,
      showTmdb,
      title: base.title,
      season: season.number,
      episode: episode.number,
      watched_at: toWatchedAt(episode.watched_at),
    })),
  );
}

function toHistoryItems(
  entry: SimklEntry,
  base: ImportItemBase,
): UniversalImportItem[] {
  const episodes = base.type === 'show' ? toEpisodeItems(entry, base) : [];
  if (episodes.length > 0) return episodes;
  if (entry.status !== 'completed') return [];

  return [
    {
      ...base,
      action: 'history',
      watched_at: toWatchedAt(entry.last_watched_at),
    },
  ];
}

function toWatchlistItems(
  entry: SimklEntry,
  base: ImportItemBase,
): UniversalImportItem[] {
  return entry.status === 'plantowatch'
    ? [{ ...base, action: 'watchlist' }]
    : [];
}

function toRatingItems(
  entry: SimklEntry,
  base: ImportItemBase,
): UniversalImportItem[] {
  const rating = entry.user_rating;
  if (rating == null || rating < 1 || rating > 10) return [];

  return [
    {
      ...base,
      action: 'ratings',
      rating,
      rated_at: toImportISOString(entry.user_rated_at ?? undefined),
    },
  ];
}

function parseEntry(entry: SimklEntry): UniversalImportItem[] {
  const base = toBase(entry);

  return [
    ...toHistoryItems(entry, base),
    ...toWatchlistItems(entry, base),
    ...toRatingItems(entry, base),
  ];
}

export const SimklBackupParser = {
  matches: isBackup,

  parse(backup: SimklBackup): UniversalImportItem[] {
    return SIMKL_LISTS.flatMap((list) => backup[list] ?? [])
      .flatMap(parseEntry)
      .filter(isValidItem);
  },
};
