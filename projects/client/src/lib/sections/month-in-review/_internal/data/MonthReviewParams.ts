export type MonthReviewParams = {
  slug: string;
  year: number;
  month: number;
  isEnabled: boolean;
  withRatings: boolean;
  slurm?: string;
};
