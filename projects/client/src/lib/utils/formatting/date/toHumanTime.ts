import type { AvailableLocale } from '$lib/features/i18n/index.ts';
import { LOCALE_MAP } from '$lib/utils/formatting/date/LOCALE_MAP.ts';
import { format } from 'date-fns/format';
import { toClockDateFnsLocale } from './toClockDateFnsLocale.ts';

type ToHumanTimeProps = {
  date: Date;
  locale: AvailableLocale;
  is24Hour?: boolean;
};

export function toHumanTime({
  date,
  locale,
  is24Hour,
}: ToHumanTimeProps): string {
  return format(date, 'p', {
    locale: toClockDateFnsLocale(LOCALE_MAP[locale], is24Hour),
  });
}
