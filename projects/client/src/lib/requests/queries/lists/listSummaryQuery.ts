import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { time } from '$lib/utils/timing/time.ts';
import { mapToMediaListSummary } from '../../_internal/mapToMediaListSummary.ts';
import { InvalidateAction } from '../../models/InvalidateAction.ts';
import { MediaListSummarySchema } from '../../models/MediaListSummary.ts';

type ListSummaryParams = {
  listId: string;
  withPosters?: boolean;
} & ApiParams;

const listSummaryRequest = ({
  fetch,
  listId,
  withPosters,
}: ListSummaryParams) =>
  api({ fetch }).lists.summary({
    params: {
      id: listId,
    },
    query: withPosters ? { extended: 'images' } : undefined,
  });

export const listSummaryQuery = defineQuery({
  key: 'listSummary',
  invalidations: [InvalidateAction.List.Like],
  dependencies: (params) => [params.listId, params.withPosters],
  request: listSummaryRequest,
  mapper: (response) => mapToMediaListSummary(response.body),
  schema: MediaListSummarySchema,
  ttl: time.minutes(30),
  enabled: (params) => Boolean(params.listId),
});
