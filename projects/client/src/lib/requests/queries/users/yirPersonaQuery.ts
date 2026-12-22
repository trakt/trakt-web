import { defineQuery } from '$lib/features/query/defineQuery.ts';
import type { ApiParams } from '$lib/requests/api.ts';
import { time } from '$lib/utils/timing/time.ts';
import { fetchReviewResource } from '../../_internal/fetchReviewResource.ts';
import { toYirPersonaState } from '../../_internal/toYirPersonaState.ts';
import { InvalidateAction } from '../../models/InvalidateAction.ts';
import { YirPersonaStateSchema } from '../../models/YirPersonaState.ts';

export type YirPersonaParams = {
  slug: string;
  year: number;
  slurm?: string;
} & ApiParams;

const yirPersonaRequest = async ({
  fetch,
  slug,
  year,
  slurm,
}: YirPersonaParams) => {
  const response = await fetchReviewResource({
    fetch,
    path: `/users/${slug}/yir/${year}/persona`,
    slurm,
  });

  return { body: await toYirPersonaState(response), status: 200 };
};

export const yirPersonaQuery = defineQuery({
  key: 'yirPersona',
  invalidations: [
    InvalidateAction.Vip.Updated,
    InvalidateAction.Yir.ReviewReady,
  ],
  dependencies: (params) => [params.slug, params.year, params.slurm],
  request: yirPersonaRequest,
  mapper: (response) => response.body,
  schema: YirPersonaStateSchema,
  ttl: (state) => (state?.persona ? time.hours(1) : 0),
});
