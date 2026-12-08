import * as m from '$lib/features/i18n/messages.ts';
import type { HoardTier } from './toHoardTier.ts';

export const HOARD_QUIPS: Partial<Record<HoardTier, Array<() => string>>> = {
  sabbatical: [
    m.text_hoard_quip_sabbatical_1,
    m.text_hoard_quip_sabbatical_2,
    m.text_hoard_quip_sabbatical_3,
  ],
  legendary: [
    m.text_hoard_quip_legendary_1,
    m.text_hoard_quip_legendary_2,
    m.text_hoard_quip_legendary_3,
  ],
};
