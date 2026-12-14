import * as m from '$lib/features/i18n/messages.ts';
import type { HoardTier } from './toHoardTier.ts';

const TIER_NAMES: Record<HoardTier, () => string> = {
  cozy: m.text_hoard_tier_cozy,
  binger: m.text_hoard_tier_binger,
  marathoner: m.text_hoard_tier_marathoner,
  sabbatical: m.text_hoard_tier_sabbatical,
  legendary: m.text_hoard_tier_legendary,
};

export function toHoardTierName(tier: HoardTier, short = false): string {
  if (short && tier === 'legendary') {
    return m.text_hoard_tier_legendary_short();
  }

  return TIER_NAMES[tier]();
}
