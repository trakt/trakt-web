import type { AvailableLanguage } from '$lib/features/i18n/index.ts';
import { toHourCycle } from './toHourCycle.ts';

export function toHumanClockTime(
  date: Date,
  locale: AvailableLanguage = 'en',
  is24Hour?: boolean,
): string {
  return date.toLocaleTimeString(locale, {
    hour: 'numeric',
    minute: '2-digit',
    hourCycle: toHourCycle(is24Hour),
  });
}
