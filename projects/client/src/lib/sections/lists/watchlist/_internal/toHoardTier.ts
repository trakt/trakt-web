import { HOARD_TIER_NIGHTS } from './HOARD_TIER_NIGHTS.ts';
import { toHoardNights } from './toHoardNights.ts';

export type HoardTier =
  | 'cozy'
  | 'binger'
  | 'marathoner'
  | 'sabbatical'
  | 'legendary';

const WATCHLIST_ITEM_LIMIT = 5000;

export function toHoardTier({
  minutes,
  itemCount,
  minutesPerNight,
}: {
  minutes: number;
  itemCount: number;
  minutesPerNight: number;
}): HoardTier {
  if (itemCount >= WATCHLIST_ITEM_LIMIT) {
    return 'legendary';
  }

  const nights = toHoardNights(minutes, minutesPerNight);
  if (nights < HOARD_TIER_NIGHTS.cozy) return 'cozy';
  if (nights < HOARD_TIER_NIGHTS.binger) return 'binger';
  if (nights < HOARD_TIER_NIGHTS.marathoner) return 'marathoner';
  if (nights <= HOARD_TIER_NIGHTS.sabbatical) return 'sabbatical';
  return 'legendary';
}
