import {
  getIntlLocale,
  type AvailableLocale,
} from '$lib/features/i18n/index.ts';

export function toHistoryDayLabel(date: Date, locale: AvailableLocale): string {
  return new Intl.DateTimeFormat(getIntlLocale(locale), {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(date);
}
