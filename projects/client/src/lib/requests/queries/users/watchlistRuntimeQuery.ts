import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { type ApiParams, rawApiFetch } from '$lib/requests/api.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { time } from '$lib/utils/timing/time.ts';
import { z } from 'zod';

const PACE_FLOOR_MINUTES = 15;

const toMinutes = (header: string | null) => {
  const minutes = Number.parseInt(header ?? '', 10);
  return Number.isNaN(minutes) ? null : minutes;
};

const watchlistRuntimeRequest = async ({ fetch }: ApiParams) => {
  const response = await rawApiFetch({
    fetch,
    path: '/users/me/watchlist?page=1&limit=1',
  });

  const headers = response.ok ? response.headers : null;
  const pace = toMinutes(headers?.get('x-watch-pace') ?? null);

  return {
    body: {
      runtime: toMinutes(headers?.get('x-list-total-runtime') ?? null),
      pace: pace != null && pace >= PACE_FLOOR_MINUTES ? pace : null,
    },
    status: 200 as const,
  };
};

export const watchlistRuntimeQuery = defineQuery({
  key: 'watchlistRuntime',
  invalidations: [
    InvalidateAction.Watchlisted('movie'),
    InvalidateAction.Watchlisted('show'),
    InvalidateAction.MarkAsWatched('movie'),
    InvalidateAction.MarkAsWatched('show'),
    InvalidateAction.MarkAsWatched('episode'),
  ],
  dependencies: () => [],
  request: watchlistRuntimeRequest,
  mapper: (response) => response.body,
  schema: z.object({
    runtime: z.number().nullable(),
    pace: z.number().nullable(),
  }),
  ttl: time.hours(1),
});
