import { time } from '$lib/utils/timing/time.ts';
import type { ReviewDetailState } from '../models/ReviewDetailState.ts';

export function toReviewTtl(state: ReviewDetailState | Nil): number {
  if (state?.isPreparing) return 0;
  if (state?.detail?.stats.all.playCounts.total === 0) return 0;

  return time.hours(1);
}
