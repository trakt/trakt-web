import { useOwnerHistory } from '$lib/sections/review/useOwnerHistory.ts';
import { useOwnerRatings } from '$lib/sections/review/useOwnerRatings.ts';
import { combineLatest, map, type Observable } from 'rxjs';
import type { MonthReviewParams } from './MonthReviewParams.ts';
import type { MonthReviewSource } from './MonthReviewSource.ts';
import { toMonthReviewFromWatched } from '$lib/sections/month-in-review/toMonthReviewFromWatched.ts';
import { toMonthRange } from './toMonthRange.ts';
import { withRatingsOverlay } from './withRatingsOverlay.ts';

export function useFreeMonthReview(
  params: Observable<MonthReviewParams>,
): MonthReviewSource {
  const history = useOwnerHistory(
    params.pipe(
      map(({ year, month, isEnabled, slurm }) => ({
        ...toMonthRange({ year, month }),
        isEnabled,
        slurm,
      })),
    ),
  );
  const ratings = useOwnerRatings(
    params.pipe(
      map(({ isEnabled, withRatings, slurm }) => ({
        isEnabled: isEnabled && withRatings,
        slurm,
      })),
    ),
  );

  const review = combineLatest([params, history]).pipe(
    map(([$params, $history]) =>
      $params.isEnabled && $history
        ? toMonthReviewFromWatched({
            history: $history,
            year: $params.year,
            month: $params.month,
          })
        : null,
    ),
  );

  return {
    review: withRatingsOverlay({ review, ratings, params }),
    isLoading: combineLatest([params, history]).pipe(
      map(([$params, $history]) => $params.isEnabled && $history === null),
    ),
  };
}
