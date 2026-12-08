import { HOARD_TIER_NIGHTS } from './HOARD_TIER_NIGHTS.ts';
import type { HoardLevelDown } from './HoardLevelDown.ts';
import type { HoardTier } from './toHoardTier.ts';
import { WATCHLIST_ITEM_LIMIT } from './WATCHLIST_ITEM_LIMIT.ts';

type BandedTier = Exclude<HoardTier, 'legendary'>;

const LOWER_TIER: Record<BandedTier, HoardTier | 'empty'> = {
  cozy: 'empty',
  binger: 'cozy',
  marathoner: 'binger',
  sabbatical: 'marathoner',
};

const FLOOR_NIGHTS: Record<BandedTier, number> = {
  cozy: 0,
  binger: HOARD_TIER_NIGHTS.cozy - 1,
  marathoner: HOARD_TIER_NIGHTS.binger - 1,
  sabbatical: HOARD_TIER_NIGHTS.marathoner - 1,
};

export function toHoardLevelDown({
  tier,
  nights,
  itemCount,
}: {
  tier: HoardTier;
  nights: number;
  itemCount: number;
}): HoardLevelDown | null {
  if (tier === 'legendary') {
    const overItems = itemCount >= WATCHLIST_ITEM_LIMIT;
    const overNights = nights > HOARD_TIER_NIGHTS.sabbatical;

    if (overItems && overNights) return null;

    return overItems
      ? { unit: 'titles', count: itemCount - WATCHLIST_ITEM_LIMIT + 1 }
      : {
          unit: 'nights',
          target: 'sabbatical',
          count: nights - HOARD_TIER_NIGHTS.sabbatical,
          progress: null,
        };
  }

  const floor = FLOOR_NIGHTS[tier];
  const progress =
    tier === 'cozy' ? 1 - nights / HOARD_TIER_NIGHTS.cozy : floor / nights;

  return {
    unit: 'nights',
    target: LOWER_TIER[tier],
    count: nights - floor,
    progress: Math.min(1, Math.max(0, progress)),
  };
}
