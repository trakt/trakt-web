import * as m from '$lib/features/i18n/messages.ts';
import { differenceInCalendarDays } from 'date-fns/differenceInCalendarDays';

type AirsInLabelProps = {
  now: Date;
  airDate: Date;
};

/**
 * How soon an unaired episode lands, worded for a pill. Nothing once the air
 * time has passed: from then on the ratings and stats speak for themselves.
 */
export function toAirsInLabel({
  now,
  airDate,
}: AirsInLabelProps): string | undefined {
  if (airDate.getTime() <= now.getTime()) {
    return undefined;
  }

  const days = differenceInCalendarDays(airDate, now);

  if (days <= 0) {
    return m.tag_text_airs_today();
  }

  if (days === 1) {
    return m.tag_text_airs_tomorrow();
  }

  return m.tag_text_airs_in_days({ count: days });
}
