import { defineQuery } from '$lib/features/query/defineQuery.ts';
import type { ApiParams } from '$lib/requests/api.ts';
import { fetchReviewResource } from '../../_internal/fetchReviewResource.ts';
import { toReviewDetailState } from '../../_internal/toReviewDetailState.ts';
import { toReviewTtl } from '../../_internal/toReviewTtl.ts';
import { ReviewDetailStateSchema } from '../../models/ReviewDetailState.ts';

export type MirDetailParams = {
  slug: string;
  year: number;
  month: number;
  slurm?: string;
} & ApiParams;

// MIR shares the YIR data shape. It uses rawApiFetch (not the typed SDK) so the
// optional WebView `slurm` token can ride the query string; the endpoint
// returns the same rich payload the YIR mapper consumes.
const mirDetailRequest = async ({
  fetch,
  slug,
  year,
  month,
  slurm,
}: MirDetailParams) => {
  const response = await fetchReviewResource({
    fetch,
    path: `/users/${slug}/mir/${year}/${month}`,
    slurm,
  });

  if (response.status === 426) {
    return { body: null, status: 204 };
  }

  return toReviewDetailState(response);
};

export const mirDetailQuery = defineQuery({
  key: 'mirDetail',
  invalidations: [],
  dependencies: (params) => [
    params.slug,
    params.year,
    params.month,
    params.slurm,
  ],
  request: mirDetailRequest,
  mapper: (response) => response.body,
  schema: ReviewDetailStateSchema.nullable(),
  ttl: toReviewTtl,
});
