import { languageTag } from '$lib/features/i18n/index.ts';
import type { RecapScenes } from '$lib/requests/models/RecapScenes.ts';
import { toHumanDuration } from '$lib/utils/formatting/date/toHumanDuration.ts';
import { toRecapCards } from './toRecapCards.ts';

export function toRecapLengthLabel(recaps: ReadonlyArray<RecapScenes>) {
  const seconds = toRecapCards(recaps).reduce(
    (total, card) => total + card.seconds,
    0,
  );

  return toHumanDuration(
    { minutes: Math.max(1, Math.round(seconds / 60)), unitDisplay: 'short' },
    languageTag(),
  );
}
