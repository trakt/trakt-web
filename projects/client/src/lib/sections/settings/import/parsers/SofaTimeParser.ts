import { z } from 'zod';
import type { ImportIds, UniversalImportItem } from '../ImportTypes.ts';
import { isValidItem } from './utils/isValidItem.ts';
import { toImportIds } from './utils/toImportIds.ts';
import { toImportISOString } from './utils/toImportISOString.ts';

const SofaTimeEntrySchema = z.object({
  tmdb: z.number().nullish(),
  imdb: z.string().nullish(),
  title: z.string().nullish(),
  release_date: z.string().nullish(),
  addedDate: z.string().nullish(),
  rating: z.number().nullish(),
  seasons: z
    .array(
      z.object({
        number: z.number(),
        episodes: z
          .array(
            z.object({
              number: z.number(),
              addedDate: z.string().nullish(),
              rating: z.number().nullish(),
            }),
          )
          .nullish(),
      }),
    )
    .nullish(),
  sofatime_catalog_v1: z
    .object({
      seasons: z
        .array(
          z.object({
            episodes: z
              .array(
                z.object({
                  tmdbId: z.number().nullish(),
                  season: z.number().nullish(),
                  number: z.number().nullish(),
                }),
              )
              .nullish(),
          }),
        )
        .nullish(),
    })
    .nullish()
    .catch(undefined),
});

type SofaTimeEntry = z.infer<typeof SofaTimeEntrySchema>;

type SofaTimeList = 'watched' | 'watchlist';
type SofaTimeMedia = 'movie' | 'show';

type ImportItemBase = Pick<
  UniversalImportItem,
  'type' | 'ids' | 'title' | 'year'
>;

const FILE_NAME = /^(watched|watchlist)(Movie|Show)(?![A-Za-z])/;

function toFileKind(
  filename: string,
): { list: SofaTimeList; media: SofaTimeMedia } | null {
  const basename = filename.split('/').at(-1) ?? '';
  const [, list, media] = FILE_NAME.exec(basename) ?? [];
  if (!list || !media) return null;

  return {
    list: list as SofaTimeList,
    media: media.toLowerCase() as SofaTimeMedia,
  };
}

function toBase(entry: SofaTimeEntry, media: SofaTimeMedia): ImportItemBase {
  const year = Number.parseInt(entry.release_date ?? '', 10);

  return {
    type: media,
    ids: toImportIds({ imdb: entry.imdb, tmdb: entry.tmdb }),
    title: entry.title ?? undefined,
    year: Number.isInteger(year) ? year : undefined,
  };
}

function toRatingItems(
  base: Omit<UniversalImportItem, 'action'>,
  rating?: number | null,
): UniversalImportItem[] {
  if (rating == null || rating < 1 || rating > 10) return [];
  return [{ ...base, action: 'ratings', rating }];
}

function toEpisodeKey(season?: number | null, episode?: number | null): string {
  return `${season}x${episode}`;
}

function toEpisodeIdsByNumber(entry: SofaTimeEntry): Map<string, ImportIds> {
  return new Map(
    (entry.sofatime_catalog_v1?.seasons ?? [])
      .flatMap((season) => season.episodes ?? [])
      .map((episode) => [
        toEpisodeKey(episode.season, episode.number),
        toImportIds({ tmdb: episode.tmdbId }),
      ]),
  );
}

function toEpisodeItems(
  entry: SofaTimeEntry,
  base: ImportItemBase,
): UniversalImportItem[] {
  const idsByNumber = toEpisodeIdsByNumber(entry);

  return (entry.seasons ?? []).flatMap((season) =>
    (season.episodes ?? []).flatMap((episode): UniversalImportItem[] => {
      const ids = idsByNumber.get(toEpisodeKey(season.number, episode.number));
      const watched: UniversalImportItem = {
        action: 'history',
        type: 'episode',
        ids: {},
        showImdb: base.ids.imdb,
        showTmdb: base.ids.tmdb,
        title: base.title,
        season: season.number,
        episode: episode.number,
        watched_at: toImportISOString(episode.addedDate ?? undefined),
      };
      const ratings = ids
        ? toRatingItems(
            { type: 'episode', ids, title: base.title },
            episode.rating,
          )
        : [];

      return [watched, ...ratings];
    }),
  );
}

function toWatchedItems(
  entry: SofaTimeEntry,
  base: ImportItemBase,
): UniversalImportItem[] {
  if (base.type === 'show') return toEpisodeItems(entry, base);

  return [
    {
      ...base,
      action: 'history',
      watched_at: toImportISOString(entry.addedDate ?? undefined),
    },
  ];
}

export const SofaTimeParser = {
  matches(filename: string): boolean {
    return toFileKind(filename) !== null;
  },

  parse(filename: string, raw: unknown): UniversalImportItem[] {
    const kind = toFileKind(filename);
    if (!kind || !Array.isArray(raw)) return [];

    return raw
      .flatMap((value) => SofaTimeEntrySchema.safeParse(value).data ?? [])
      .flatMap((entry): UniversalImportItem[] => {
        const base = toBase(entry, kind.media);
        if (kind.list === 'watchlist') {
          return [{ ...base, action: 'watchlist' }];
        }
        return [
          ...toWatchedItems(entry, base),
          ...toRatingItems(base, entry.rating),
        ];
      })
      .filter(isValidItem);
  },
};
