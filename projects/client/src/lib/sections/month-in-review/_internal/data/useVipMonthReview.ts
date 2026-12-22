import { refetchQuery } from '$lib/features/query/refetchQuery.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import { mirDetailQuery } from '$lib/requests/queries/users/mirDetailQuery.ts';
import type { PreparingState } from '$lib/sections/review/PreparingState.ts';
import { pollWhilePreparing } from '$lib/sections/review/pollWhilePreparing.ts';
import { REVIEW_PREPARING_POLL } from '$lib/sections/review/REVIEW_PREPARING_POLL.ts';
import { useOwnerRatings } from '$lib/sections/review/useOwnerRatings.ts';
import { toLoadingState } from '$lib/utils/requests/toLoadingState.ts';
import type { QueryObserverResult } from '@tanstack/query-core';
import { combineLatest, map, type Observable } from 'rxjs';
import type { MonthReviewParams } from './MonthReviewParams.ts';
import type { MonthReviewSource } from './MonthReviewSource.ts';
import { toAdjacentMonth } from './toAdjacentMonth.ts';
import { toMonthReviewFromDetail } from './toMonthReviewFromDetail.ts';
import { withRatingsOverlay } from './withRatingsOverlay.ts';

type VipMonthReviewSource = MonthReviewSource & {
  preparing: Observable<PreparingState | null>;
};

const isFirstLoad = (query: QueryObserverResult) =>
  toLoadingState(query) && !query.isFetchedAfterMount;

export function useVipMonthReview(
  params: Observable<MonthReviewParams>,
): VipMonthReviewSource {
  const ratings = useOwnerRatings(
    params.pipe(
      map(({ isEnabled, withRatings, slurm }) => ({
        isEnabled: isEnabled && withRatings,
        slurm,
      })),
    ),
  );
  const current = useQuery(
    params.pipe(
      map(({ slug, year, month, isEnabled, slurm }) => ({
        ...mirDetailQuery({ slug, year, month, slurm }),
        enabled: isEnabled,
      })),
    ),
  );
  const previous = useQuery(
    params.pipe(
      map(({ slug, year, month, isEnabled, slurm }) => ({
        ...mirDetailQuery({
          slug,
          ...toAdjacentMonth({ year, month, offset: -1 }),
          slurm,
        }),
        enabled: isEnabled,
      })),
    ),
  );

  const review = combineLatest([params, current, previous]).pipe(
    map(([$params, $current, $previous]) =>
      $params.isEnabled && $current.data?.detail
        ? toMonthReviewFromDetail({
            detail: $current.data.detail,
            previous: $previous.data?.detail,
          })
        : null,
    ),
  );

  const preparing = pollWhilePreparing({
    ...REVIEW_PREPARING_POLL,
    query: current,
    isPreparing: combineLatest([params, current]).pipe(
      map(
        ([$params, $current]) =>
          $params.isEnabled && $current.data?.isPreparing === true,
      ),
    ),
    onReady: () => refetchQuery(previous),
  });

  return {
    preparing,
    review: withRatingsOverlay({ review, ratings, params }),
    isLoading: combineLatest([current, previous]).pipe(
      map(([$current, $previous]) => [$current, $previous].some(isFirstLoad)),
    ),
  };
}
