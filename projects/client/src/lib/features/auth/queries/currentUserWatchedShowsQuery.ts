import { defineInfiniteQuery } from '$lib/features/query/defineQuery.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';
import type { PaginationParams } from '$lib/requests/models/PaginationParams.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { z } from 'zod';
import type { ApiParams } from '$lib/requests/api.ts';
import { currentUserApi } from '$lib/requests/currentUserApi.ts';
import { time } from '$lib/utils/timing/time.ts';
import {
  MediaPlayHistorySchema,
  WatchedMediaSchema,
} from './_internal/WatchedHistorySchema.ts';
import { getFirstWatchedAt } from './_internal/getFirstWatchedAt.ts';
import { getLastWatchedAt } from './_internal/getLastWatchedAt.ts';

export const WatchedEpisodeSchema = MediaPlayHistorySchema.extend({
  season: z.number(),
  episodeId: z.number(),
  firstWatchedAt: z.date().optional(),
});

export const WatchedShowSchema = WatchedMediaSchema.omit({
  plays: true,
}).extend({
  episodes: z.array(WatchedEpisodeSchema),
  watchedDates: z.array(z.date()),
  playsPerSeason: z.map(z.number(), z.number()),
});
export type WatchedShow = z.infer<typeof WatchedShowSchema>;

export function mapWatchedShowResponse([showId, seasons]: [
  string,
  Record<string, Record<string, string[]>>,
]): WatchedShow {
  const id = Number(showId);

  const episodes = Object.entries(seasons).flatMap(([seasonId, episodeMap]) =>
    Object.entries(episodeMap).map(([episodeId, timestamps]) => {
      const seasonNumber = Number(
        assertDefined(
          seasonId.split('|').at(1),
          'Expected season key to contain season number',
        ),
      );

      return {
        season: seasonNumber,
        episodeId: Number(episodeId),
        watchedAt: getLastWatchedAt(timestamps),
        firstWatchedAt: getFirstWatchedAt(timestamps),
        plays: timestamps.length,
      };
    }),
  );

  const playsPerSeason = episodes.reduce(
    (acc, { season }) => acc.set(season, (acc.get(season) ?? 0) + 1),
    new Map<number, number>(),
  );

  const watchedDates = Object.values(seasons)
    .flatMap((episodeMap) => Object.values(episodeMap))
    .flatMap((timestamps) =>
      timestamps.map((timestamp) => new Date(timestamp)),
    );
  const watchedAt = watchedDates.reduce(
    (max, date) => (date > max ? date : max),
    new Date(0),
  );

  return {
    id,
    watchedAt,
    episodes,
    watchedDates,
    playsPerSeason,
  };
}

type CurrentUserWatchedShowsParams = PaginationParams &
  ApiParams & {
    slurm?: string;
    startAt?: string;
    endAt?: string;
  };

const currentUserWatchedShowsRequest = ({
  fetch,
  page = 1,
  limit,
  slurm,
  startAt,
  endAt,
}: CurrentUserWatchedShowsParams) => {
  const pagination = {
    page,
    limit,
  };

  return currentUserApi({
    fetch,
    slurm,
    query: { start_at: startAt, end_at: endAt },
  }).users.watched.minimal.shows({
    params: { id: 'me' },
    query: {
      specials: true,
      extended: 'min',
      season_numbers: true,
      ...pagination,
    },
  });
};

export const currentUserWatchedShowsQuery = defineInfiniteQuery({
  key: 'currentUserWatchedShows',
  invalidations: [
    InvalidateAction.MarkAsWatched('show'),
    InvalidateAction.MarkAsWatched('episode'),
  ],
  dependencies: (params) => [
    params.limit,
    params.slurm,
    params.startAt,
    params.endAt,
  ],
  request: currentUserWatchedShowsRequest,
  mapper: (response, { page = 1 }) => ({
    entries: Object.entries(response.body).map(mapWatchedShowResponse),
    page: extractPageMeta(response.headers, page),
  }),
  schema: PaginatableSchemaFactory(WatchedShowSchema),
  ttl: time.hours(12),
});
