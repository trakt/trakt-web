import type { HistoryAddRequest } from '@trakt/api';
import {
  DEFAULT_EPISODE_MATCH_MODE,
  type EpisodeMatchMode,
  type ImportType,
  type UniversalImportItem,
} from '../ImportTypes.ts';
import {
  type IdPriority,
  MOVIE_IDS,
  pickIds,
  type ResolvedIds,
  SEASON_IDS,
  SHOW_IDS,
  toEpisodeIdPriority,
} from './pickIds.ts';
import { isPositionalItem } from '../isPositionalItem.ts';

type HistoryEntry =
  | { ids: ResolvedIds; watched_at?: string }
  | { title: string; year: number; watched_at?: string };

function toHistoryEntry(
  { ids, watched_at }: UniversalImportItem,
  priority: IdPriority,
): HistoryEntry | null {
  const resolvedIds = pickIds(ids, priority);
  if (resolvedIds) return { ids: resolvedIds, watched_at };
  return null;
}

// Only shows fall back to {title, year}: server-side text matching is too fuzzy
// for movies and mismatches pollute history, so unresolved movies are dropped
// instead (resolveMovieIds runs before this).
function toHistoryShow(item: UniversalImportItem): HistoryEntry | null {
  const entry = toHistoryEntry(item, SHOW_IDS);
  if (entry) return entry;

  const { title, year, watched_at } = item;
  if (title && year) return { title, year, watched_at };
  return null;
}

// Prefer the episode's own id over positional resolution: the export's episode
// id is the exact identity of what was watched and survives season/episode
// renumbering divergence between TVDB and Trakt. Positional (show id +
// season/number) is the fallback for episodes carrying no own id.
function hasEpisodeId(item: UniversalImportItem): boolean {
  return pickIds(item.ids, toEpisodeIdPriority(item)) != null;
}

type PositionalEpisode = { number: number; watched_at?: string };
type ShowIds = { tvdb?: number; imdb?: string; tmdb?: number };
type ShowGroup = { ids: ShowIds; seasons: Map<number, PositionalEpisode[]> };
type PositionalShow = {
  ids: ShowIds;
  seasons: Array<{ number: number; episodes: PositionalEpisode[] }>;
};

function toShowIds(item: UniversalImportItem): ShowIds {
  return {
    ...(item.showTvdb != null ? { tvdb: item.showTvdb } : {}),
    ...(item.showImdb != null ? { imdb: item.showImdb } : {}),
    ...(item.showTmdb != null ? { tmdb: item.showTmdb } : {}),
  };
}

function toShowKey(item: UniversalImportItem): string {
  if (item.showTvdb != null) return `tvdb:${item.showTvdb}`;
  if (item.showImdb != null) return `imdb:${item.showImdb}`;
  return `tmdb:${item.showTmdb}`;
}

// Fold positional episodes into `shows`: one entry per show carrying its
// watched seasons -> episodes-by-number, each keeping its own watched_at. The
// show id block merges tvdb, imdb and/or tmdb across items so shows missing a
// TVDB id still resolve. Keyed on tvdb (else imdb, else tmdb) so the same show
// grouped from two serializations - one carrying imdb, one not - collapses into
// one entry.
function toPositionalShows(
  items: ReadonlyArray<
    UniversalImportItem & { season: number; episode: number }
  >,
): PositionalShow[] {
  const byShow = items.reduce((shows, item) => {
    const key = toShowKey(item);
    const group = shows.get(key) ?? {
      ids: {} as ShowIds,
      seasons: new Map<number, PositionalEpisode[]>(),
    };
    const episodes = group.seasons.get(item.season) ?? [];
    group.seasons.set(item.season, [
      ...episodes,
      { number: item.episode, watched_at: item.watched_at },
    ]);
    return shows.set(key, {
      ids: { ...group.ids, ...toShowIds(item) },
      seasons: group.seasons,
    });
  }, new Map<string, ShowGroup>());

  return [...byShow.values()].map(({ ids, seasons }) => ({
    ids,
    seasons: [...seasons].map(([number, episodes]) => ({ number, episodes })),
  }));
}

export function buildHistoryPayload(
  items: ReadonlyArray<UniversalImportItem>,
  episodeMatch: EpisodeMatchMode = DEFAULT_EPISODE_MATCH_MODE,
): HistoryAddRequest {
  const episodeItems = items.filter((item) => item.type === 'episode');

  // 'id' (default): the episode's own id wins; positional is the fallback for
  // episodes that carry no own id. 'positional': every episode with a
  // positional key resolves by show + season/number (incl. id-carrying ones),
  // and only episodes lacking a positional key fall back to their id.
  const preferPositional = episodeMatch === 'positional';
  const positionalEpisodes = episodeItems
    .filter(isPositionalItem)
    .filter((item) => preferPositional || !hasEpisodeId(item));
  const positionalSet = new Set<UniversalImportItem>(positionalEpisodes);
  const idEpisodes = episodeItems.filter(
    (item) => !positionalSet.has(item) && hasEpisodeId(item),
  );

  const collect = (
    type: ImportType,
    map: (item: UniversalImportItem) => HistoryEntry | null,
  ) =>
    items
      .filter((item) => item.type === type)
      .flatMap((item) => map(item) ?? []);

  return {
    movies: collect('movie', (item) => toHistoryEntry(item, MOVIE_IDS)),
    shows: [
      ...collect('show', toHistoryShow),
      ...toPositionalShows(positionalEpisodes),
    ],
    seasons: collect('season', (item) => toHistoryEntry(item, SEASON_IDS)),
    episodes: idEpisodes.flatMap(
      (item) => toHistoryEntry(item, toEpisodeIdPriority(item)) ?? [],
    ),
  } as HistoryAddRequest;
}
