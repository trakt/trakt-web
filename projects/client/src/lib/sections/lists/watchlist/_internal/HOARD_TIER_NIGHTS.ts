import type { HoardTier } from './toHoardTier.ts';

const DAYS_PER_YEAR = 365;

export const HOARD_TIER_NIGHTS: Record<
  Exclude<HoardTier, 'legendary'>,
  number
> = {
  cozy: 91,
  binger: DAYS_PER_YEAR,
  marathoner: 5 * DAYS_PER_YEAR,
  sabbatical: 40 * DAYS_PER_YEAR,
};
