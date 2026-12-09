import type { AvailableLocale } from '$lib/features/i18n/index.ts';
import { toDateFnsLocale } from '$lib/utils/formatting/date/toDateFnsLocale.ts';
import { format } from 'date-fns/format';
import { toClockDateFnsLocale } from './toClockDateFnsLocale.ts';

const FORMAT_STRINGS = {
  short: 'PP',
  long: 'PPP',
  'long-with-time': 'PPP p',
  'short-with-time': 'PP p',
} as const;

type ToHumanDayProps = {
  date: Date;
  locale: AvailableLocale;
  format?: keyof typeof FORMAT_STRINGS;
  is24Hour?: boolean;
};

export function toHumanDay({
  date,
  locale: localeKey,
  format: formatOption = 'long',
  is24Hour,
}: ToHumanDayProps): string {
  const locale = toClockDateFnsLocale(toDateFnsLocale(localeKey), is24Hour);
  const formatString = FORMAT_STRINGS[formatOption];

  return format(date, formatString, {
    locale,
  });
}
