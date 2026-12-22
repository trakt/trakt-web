import type { ReviewDetailState } from '../models/ReviewDetailState.ts';
import { mapToYirDetail } from './mapToYirDetail.ts';
import { REVIEW_PREPARING_STATUS } from './REVIEW_PREPARING_STATUS.ts';

type ReviewDetailResponse = {
  body: ReviewDetailState | null;
  status: number;
};

export async function toReviewDetailState(
  response: Response,
): Promise<ReviewDetailResponse> {
  if (response.status === REVIEW_PREPARING_STATUS) {
    return { body: { detail: null, isPreparing: true }, status: 200 };
  }

  if (!response.ok) return { body: null, status: response.status };

  return {
    body: {
      detail: mapToYirDetail(await response.json()),
      isPreparing: false,
    },
    status: 200,
  };
}
