import { HOARD_TIER_NIGHTS } from './HOARD_TIER_NIGHTS.ts';
import { toHoardNights } from './toHoardNights.ts';
import { WATCHLIST_ITEM_LIMIT } from './WATCHLIST_ITEM_LIMIT.ts';

export type HoardTier =
  | 'cozy'
  | 'binger'
  | 'marathoner'
  | 'sabbatical'
  | 'legendary';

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
