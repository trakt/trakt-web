import { defineInfiniteQuery } from '$lib/features/query/defineQuery.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';
import type { PaginationParams } from '$lib/requests/models/PaginationParams.ts';
import { z } from 'zod';
import type { ApiParams } from '$lib/requests/api.ts';
import { currentUserApi } from '$lib/requests/_internal/currentUserApi.ts';
import { time } from '$lib/utils/timing/time.ts';
import { WatchedMediaSchema } from './_internal/WatchedHistorySchema.ts';
import { getLastWatchedAt } from './_internal/getLastWatchedAt.ts';

export const WatchMovieSchema = WatchedMediaSchema.extend({
  watchedDates: z.array(z.date()),
});
export type WatchedMovie = z.infer<typeof WatchMovieSchema>;

export function mapWatchedMovieResponse([id, timestamps]: [
  string,
  string[],
]): WatchedMovie {
  return {
    id: Number(id),
    watchedAt: getLastWatchedAt(timestamps),
    plays: timestamps.length,
    watchedDates: timestamps.map((t) => new Date(t)),
  };
}

type CurrentUserWatchedMoviesParams = PaginationParams &
  ApiParams & {
    slurm?: string;
    startAt?: string;
    endAt?: string;
  };

const currentUserWatchedMoviesRequest = ({
  fetch,
  page = 1,
  limit,
  slurm,
  startAt,
  endAt,
}: CurrentUserWatchedMoviesParams) => {
  const pagination = {
    page,
    limit,
  };

  return currentUserApi({
    fetch,
    slurm,
    query: { start_at: startAt, end_at: endAt },
  }).users.watched.minimal.movies({
    params: { id: 'me' },
    query: {
      extended: 'min',
      ...pagination,
    },
  });
};

export const currentUserWatchedMoviesQuery = defineInfiniteQuery({
  key: 'currentUserWatchedMovies',
  invalidations: [InvalidateAction.MarkAsWatched('movie')],
  dependencies: (params) => [
    params.limit,
    params.slurm,
    params.startAt,
    params.endAt,
  ],
  request: currentUserWatchedMoviesRequest,
  mapper: (response, { page = 1 }) => ({
    entries: Object.entries(response.body).map(mapWatchedMovieResponse),
    page: extractPageMeta(response.headers, page),
  }),
  schema: PaginatableSchemaFactory(WatchMovieSchema),
  ttl: time.hours(12),
});
