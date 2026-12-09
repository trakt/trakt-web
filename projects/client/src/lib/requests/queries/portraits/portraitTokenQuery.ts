import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { fetchPortraitToken } from '$lib/requests/_internal/fetchPortraitToken.ts';
import type { ApiParams } from '$lib/requests/api.ts';
import { time } from '$lib/utils/timing/time.ts';
import { z } from 'zod';

const portraitTokenRequest = async ({ fetch }: ApiParams) => ({
  status: 200 as const,
  body: await fetchPortraitToken({ fetch }),
});

export const portraitTokenQuery = defineQuery({
  key: 'portraitToken',
  invalidations: [],
  dependencies: () => [],
  request: portraitTokenRequest,
  mapper: (response) => response.body,
  schema: z.string().nullable(),
  ttl: time.minutes(30),
});
