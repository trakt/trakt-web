import { defineQuery } from '$lib/features/query/defineQuery.ts';
import type { ApiParams } from '$lib/requests/api.ts';
import { time } from '$lib/utils/timing/time.ts';
import { fetchReviewResource } from '../../_internal/fetchReviewResource.ts';
import { dummyYirPersonaResult } from '../../_internal/dummyYirPersonaResult.ts';
import { mapToYirPersonaResult } from '../../_internal/mapToYirPersonaResult.ts';
import { InvalidateAction } from '../../models/InvalidateAction.ts';
import type { YirPersonaId } from '../../models/YirPersonaId.ts';
import { YirPersonaStateSchema } from '../../models/YirPersonaState.ts';

const PREPARING_STATUS = 202;
const NOT_FOUND_STATUS = 404;

export type YirPersonaParams = {
  slug: string;
  year: number;
  slurm?: string;
  preview?: {
    persona: YirPersonaId;
    runnerUp?: YirPersonaId | null;
  };
} & ApiParams;

const yirPersonaRequest = async ({
  fetch,
  slug,
  year,
  slurm,
  preview,
}: YirPersonaParams) => {
  if (preview) {
    return {
      body: {
        persona: dummyYirPersonaResult(preview),
        isPreparing: false,
        isRetryable: false,
      },
      status: 200,
    };
  }

  const response = await fetchReviewResource({
    fetch,
    path: `/users/${slug}/yir/${year}/persona`,
    slurm,
  });

  if (response.status === PREPARING_STATUS) {
    return {
      body: { persona: null, isPreparing: true, isRetryable: false },
      status: 200,
    };
  }

  return response.ok
    ? {
        body: {
          persona: mapToYirPersonaResult(await response.json()),
          isPreparing: false,
          isRetryable: false,
        },
        status: 200,
      }
    : {
        body: {
          persona: null,
          isPreparing: false,
          isRetryable: response.status !== NOT_FOUND_STATUS,
        },
        status: 200,
      };
};

export const yirPersonaQuery = defineQuery({
  key: 'yirPersona',
  invalidations: [InvalidateAction.Vip.Updated],
  dependencies: (params) => [
    params.slug,
    params.year,
    params.slurm,
    params.preview?.persona,
    params.preview?.runnerUp,
  ],
  request: yirPersonaRequest,
  mapper: (response) => response.body,
  schema: YirPersonaStateSchema,
  ttl: time.hours(1),
});
