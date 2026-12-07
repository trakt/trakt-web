import { languageTag } from '$lib/features/i18n/index.ts';
import * as m from '$lib/features/i18n/messages.ts';
import type { CleanupReason } from '$lib/requests/models/CleanupReason.ts';
import { toTraktRating } from '$lib/utils/formatting/number/toTraktRating.ts';
import { toPluralMessage } from '$lib/utils/formatting/string/toPluralMessage.ts';

const MINUTES_PER_DAY = 24 * 60;

export function toCleanupReasonText(reason: CleanupReason): string {
  switch (reason.type) {
    case 'age':
      return toPluralMessage(
        reason.years,
        ({ count }) => m.text_cleanup_reason_age_one({ years: count }),
        ({ count }) => m.text_cleanup_reason_age_other({ years: count }),
      );
    case 'rating':
      return m.text_cleanup_reason_trakt_rating({
        rating: toTraktRating(reason.rating / 10, languageTag()),
      });
    case 'ended':
      return reason.status === 'canceled'
        ? toPluralMessage(
            reason.seasons,
            m.text_cleanup_reason_canceled_one,
            m.text_cleanup_reason_canceled_other,
          )
        : toPluralMessage(
            reason.seasons,
            m.text_cleanup_reason_ended_one,
            m.text_cleanup_reason_ended_other,
          );
    case 'runtime':
      return m.text_cleanup_reason_runtime({
        days: Math.floor(reason.minutes / MINUTES_PER_DAY),
      });
    case 'taste':
      return m.text_cleanup_reason_taste();
  }
}
