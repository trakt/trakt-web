import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { fetchOptionalJson } from '$lib/requests/_internal/fetchOptionalJson.ts';
import type { ApiParams } from '$lib/requests/api.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { time } from '$lib/utils/timing/time.ts';
import { z } from 'zod';

const UnreadShareCountResponseSchema = z.object({ count: z.number() });

export type UnreadShareCountResponseInput = z.input<
  typeof UnreadShareCountResponseSchema
>;

const unreadShareCountRequest = ({ fetch }: ApiParams) =>
  fetchOptionalJson({
    fetch,
    path: '/v3/shares/unread-count',
    schema: UnreadShareCountResponseSchema,
    unavailable: [],
  });

export const unreadShareCountQuery = defineQuery({
  key: 'unreadShareCount',
  invalidations: [
    InvalidateAction.Share.Click,
    InvalidateAction.Share.Send,
    InvalidateAction.User.Follow,
  ],
  dependencies: [],
  request: unreadShareCountRequest,
  mapper: (response) => response.body?.count ?? 0,
  schema: z.number(),
  ttl: time.minutes(2),
  refetchInterval: time.minutes(5),
});
