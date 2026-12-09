import type { AvailableLanguage } from '$lib/features/i18n/index.ts';
import { toHumanDuration } from '$lib/utils/formatting/date/toHumanDuration.ts';

const MINUTES_PER_DAY = 24 * 60;

type StatDurationParams = {
  minutes: number;
  span: 'month' | 'lifetime';
  locale?: AvailableLanguage;
};

/**
 * Watch time for a stat row, kept to two units at most so the column stays
 * narrow: a month reads "14h 10m" (or "2d 3h"), a lifetime reads in days.
 * Zero would format to an empty string, so it falls back to a plain 0.
 */
export function toStatDuration({
  minutes,
  span,
  locale,
}: StatDurationParams): string {
  const clampAt =
    span === 'lifetime'
      ? 'day'
      : minutes >= MINUTES_PER_DAY
        ? 'hour'
        : undefined;

  return toHumanDuration({ minutes, clampAt }, locale) || '0';
}
