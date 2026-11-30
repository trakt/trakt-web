import * as m from '$lib/features/i18n/messages.ts';
import { seasonLabel } from '$lib/utils/intl/seasonLabel.ts';

export function toRecapScope(caughtUpSeason: number) {
  return caughtUpSeason === 1
    ? seasonLabel(caughtUpSeason)
    : m.text_recap_scope_seasons({ number: caughtUpSeason });
}
