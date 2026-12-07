import { HOARD_TIER_NIGHTS } from './HOARD_TIER_NIGHTS.ts';
import { toHoardNights } from './toHoardNights.ts';
import type { HoardTier } from './toHoardTier.ts';

const DAY_MS = 24 * 60 * 60 * 1000;

export function toHoardTrack({
  tier,
  minutes,
  minutesPerNight,
  now,
}: {
  tier: HoardTier;
  minutes: number;
  minutesPerNight: number;
  now: Date;
}): { progress: number; end: Date } {
  const nights = toHoardNights(minutes, minutesPerNight);
  const endNights =
    tier === 'legendary' ? nights : Math.max(nights, HOARD_TIER_NIGHTS[tier]);

  return {
    progress: endNights > 0 ? nights / endNights : 1,
    end: new Date(now.getTime() + endNights * DAY_MS),
  };
}
