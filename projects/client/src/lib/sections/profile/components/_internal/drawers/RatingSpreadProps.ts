import type { RatingDistribution } from '$lib/requests/models/UserStats.ts';

export type RatingSpreadProps = {
  distribution: RatingDistribution;
  /** Read out in place of the bars. */
  label: string;
};
