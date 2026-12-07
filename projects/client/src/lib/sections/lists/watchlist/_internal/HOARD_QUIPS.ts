import * as m from '$lib/features/i18n/messages.ts';
import type { HoardTier } from './toHoardTier.ts';

export const HOARD_QUIPS: Record<HoardTier, Array<() => string>> = {
  cozy: [],
  binger: [
    m.text_hoard_quip_binger_1,
    m.text_hoard_quip_binger_2,
    m.text_hoard_quip_binger_3,
  ],
  marathoner: [
    m.text_hoard_quip_marathoner_1,
    m.text_hoard_quip_marathoner_2,
    m.text_hoard_quip_marathoner_3,
  ],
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
