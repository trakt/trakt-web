import { defineQuery } from '$lib/features/query/defineQuery.ts';
import type { ApiParams } from '$lib/requests/api.ts';
import { fetchReviewResource } from '../../_internal/fetchReviewResource.ts';
import { toReviewDetailState } from '../../_internal/toReviewDetailState.ts';
import { toReviewTtl } from '../../_internal/toReviewTtl.ts';
import { InvalidateAction } from '../../models/InvalidateAction.ts';
import { ReviewDetailStateSchema } from '../../models/ReviewDetailState.ts';
import type { YirYear } from '../../models/YirYear.ts';

export type YirDetailParams = {
  slug: string;
  year: YirYear;
  slurm?: string;
} & ApiParams;

const yirDetailRequest = async ({
  fetch,
  slug,
  year,
  slurm,
}: YirDetailParams) => {
  const response = await fetchReviewResource({
    fetch,
    path: `/users/${slug}/yir/${year}`,
    slurm,
  });

  return toReviewDetailState(response);
};

export const yirDetailQuery = defineQuery({
  key: 'yirDetail',
  invalidations: [InvalidateAction.Yir.PersonaReady],
  dependencies: (params) => [params.slug, params.year, params.slurm],
  request: yirDetailRequest,
  mapper: (response) => response.body,
  schema: ReviewDetailStateSchema.nullable(),
  ttl: toReviewTtl,
});
