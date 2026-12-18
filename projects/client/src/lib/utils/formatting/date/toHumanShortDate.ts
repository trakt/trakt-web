import type { AvailableLanguage } from '$lib/features/i18n/index.ts';
import { createDateFormatCache } from './_internal/createDateFormatCache.ts';

const shortDateFormat = createDateFormatCache({
  month: 'short',
  day: 'numeric',
});

export function toHumanShortDate(
  date: Date,
  locale: AvailableLanguage = 'en',
): string {
  return shortDateFormat(locale).format(date);
}
