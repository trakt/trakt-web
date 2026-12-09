import type { AvailableLocale } from '$lib/features/i18n/index.ts';
import { format } from 'date-fns/format';
import { formatRelative } from 'date-fns/formatRelative';
import { toClockDateFnsLocale } from '../toClockDateFnsLocale.ts';
import { toDateFnsLocale } from '../toDateFnsLocale.ts';
import { isInRelativeRange } from './isInRelativeRange.ts';

type ToRelativeOrFormattedDateProps = {
  today: Date;
  date: Date;
  localeKey: AvailableLocale;
  pattern: string;
  is24Hour?: boolean;
};

export function toRelativeOrFormattedDate({
  today,
  date,
  localeKey,
  pattern,
  is24Hour,
}: ToRelativeOrFormattedDateProps): string {
  const locale = toClockDateFnsLocale(toDateFnsLocale(localeKey), is24Hour);

  if (isInRelativeRange(today, date)) {
    return formatRelative(date, today, { locale });
  }

  return format(date, pattern, { locale });
}
