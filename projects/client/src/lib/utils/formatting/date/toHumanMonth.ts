import type { AvailableLanguage } from '$lib/features/i18n/index.ts';
import { createDateFormatCache } from './_internal/createDateFormatCache.ts';

const monthFormats = {
  short: createDateFormatCache({ month: 'short' }),
  long: createDateFormatCache({ month: 'long' }),
};

export function toHumanMonth(
  date: Date,
  locale: AvailableLanguage = 'en',
  format: 'short' | 'long' = 'long',
) {
  return monthFormats[format](locale).format(date);
}
