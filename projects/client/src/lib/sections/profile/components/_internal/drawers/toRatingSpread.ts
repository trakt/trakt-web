import type { RatingDistribution } from '$lib/requests/models/UserStats.ts';

const RATINGS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

type RatingBar = {
  rating: number;
  count: number;
  isMode: boolean;
};

/**
 * The 1 to 10 distribution as bars, lowest rating first, with the rating
 * given most often marked. Ties go to the higher rating.
 */
export function toRatingSpread(
  distribution: RatingDistribution,
): ReadonlyArray<RatingBar> {
  const counts = RATINGS.map((rating) => distribution[rating]);
  const peak = Math.max(...counts);
  const mode =
    peak > 0
      ? RATINGS.findLast((rating) => distribution[rating] === peak)
      : undefined;

  return RATINGS.map((rating) => ({
    rating,
    count: distribution[rating],
    isMode: rating === mode,
  }));
}
