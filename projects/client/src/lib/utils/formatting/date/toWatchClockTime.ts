import type { AvailableLanguage } from '$lib/features/i18n/index.ts';
import { toHourCycle } from './toHourCycle.ts';

type ToWatchClockTimeParams = {
  date: Date;
  locale: AvailableLanguage;
  is24Hour: boolean;
};

export function toWatchClockTime({
  date,
  locale,
  is24Hour,
}: ToWatchClockTimeParams): string {
  return date.toLocaleTimeString(locale, {
    hour: 'numeric',
    minute: '2-digit',
    hourCycle: toHourCycle(is24Hour),
  });
}
