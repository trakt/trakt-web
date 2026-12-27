import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { type ApiParams, rawApiFetch } from '$lib/requests/api.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { MediaType } from '$lib/requests/models/MediaType.ts';
import { time } from '$lib/utils/timing/time.ts';
import { movieResponseSchema, showResponseSchema } from '@trakt/api';
import { z } from 'zod';
import { mapToMovieEntry } from '../../_internal/mapToMovieEntry.ts';
import { mapToShowEntry } from '../../_internal/mapToShowEntry.ts';
import { WatchTogetherTitleSchema } from '../../models/WatchTogetherTitle.ts';

const MovieResponse = z.object({
  type: z.literal('movie'),
  movie: movieResponseSchema,
});

const ShowResponse = z.object({
  type: z.literal('show'),
  show: showResponseSchema,
});

const BecauseResponseSchema = z.discriminatedUnion('type', [
  MovieResponse.extend({ user_id: z.number() }),
  ShowResponse.extend({ user_id: z.number() }),
]);

const reasons = {
  on_watchlist: z.array(z.number()),
  loved_by: z.array(z.number()),
  because: z.array(BecauseResponseSchema),
};

const WatchTogetherResponseSchema = z.object({
  items: z.array(
    z.discriminatedUnion('type', [
      MovieResponse.extend(reasons),
      ShowResponse.extend(reasons),
    ]),
  ),
});

type WatchTogetherParams = {
  friendIds: ReadonlyArray<number>;
  type?: MediaType;
} & ApiParams;

const toMediaEntry = (
  response: z.infer<typeof MovieResponse> | z.infer<typeof ShowResponse>,
) =>
  response.type === 'movie'
    ? mapToMovieEntry(response.movie)
    : mapToShowEntry(response.show);

const watchTogetherRequest = async ({
  fetch,
  friendIds,
  type,
}: WatchTogetherParams) => {
  const searchParams = new URLSearchParams({
    friend_ids: friendIds.join(','),
    ...(type ? { type } : {}),
  });
  const response = await rawApiFetch({
    fetch,
    path: `/v3/recommendations/together?${searchParams}`,
  });

  if (!response.ok) {
    throw new Error(`Watch together request failed: ${response.status}`);
  }

  return {
    body: WatchTogetherResponseSchema.parse(await response.json()),
    status: 200,
  };
};

export const watchTogetherQuery = defineQuery({
  key: 'watchTogether',
  invalidations: [
    InvalidateAction.Watchlisted('movie'),
    InvalidateAction.Watchlisted('show'),
    InvalidateAction.MarkAsWatched('movie'),
    InvalidateAction.MarkAsWatched('show'),
    InvalidateAction.MarkAsWatched('episode'),
    InvalidateAction.HideRecommended('movie'),
    InvalidateAction.HideRecommended('show'),
    InvalidateAction.Rated('movie'),
    InvalidateAction.Rated('show'),
    InvalidateAction.Drop('movie'),
    InvalidateAction.Drop('show'),
    InvalidateAction.Restore,
    InvalidateAction.User.Follow,
    InvalidateAction.User.Block,
  ],
  dependencies: (params: WatchTogetherParams) => [
    params.friendIds.join(','),
    params.type,
  ],
  request: watchTogetherRequest,
  mapper: (response) =>
    response.body.items.map((item) => ({
      media: toMediaEntry(item),
      onWatchlist: item.on_watchlist,
      lovedBy: item.loved_by,
      because: item.because.map((source) => ({
        userId: source.user_id,
        media: toMediaEntry(source),
      })),
    })),
  schema: WatchTogetherTitleSchema.array(),
  ttl: time.minutes(30),
});
