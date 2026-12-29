import type { AvailableLanguage } from '$lib/features/i18n/index.ts';
import { toHumanMonth } from '$lib/utils/formatting/date/toHumanMonth.ts';
import { setMonth } from 'date-fns/setMonth';

type ToYirMonthNameParams = {
  /** Zero based, as in the monthly distributions. */
  month: number;
  locale: AvailableLanguage;
  format?: 'short' | 'long';
};

export function toYirMonthName({
  month,
  locale,
  format,
}: ToYirMonthNameParams): string {
  return toHumanMonth(setMonth(new Date(0), month), locale, format);
}
