import {
  type AvailableLocale,
  getIntlLocale,
} from '$lib/features/i18n/index.ts';
import { createRelativeTimeFormatCache } from './_internal/createRelativeTimeFormatCache.ts';

const MS_PER_MINUTE = 1000 * 60;
const MS_PER_HOUR = MS_PER_MINUTE * 60;
const MS_PER_DAY = MS_PER_HOUR * 24;
const MAX_DAYS = 6;
const MAX_WEEKS = 3;
const MAX_MONTHS = 6;
const DAYS_PER_WEEK = 7;
const DAYS_PER_MONTH = 30;

const getFormatter = createRelativeTimeFormatCache({
  numeric: 'auto',
  style: 'narrow',
});

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isSameDay(a: Date, b: Date) {
  return startOfDay(a).getTime() === startOfDay(b).getTime();
}

export function toHumanTimeSince(
  now: Date,
  date: Date,
  locale: AvailableLocale = 'en',
): string {
  const rtf = getFormatter(getIntlLocale(locale));

  const past = date > now ? now : date;
  const elapsed = now.getTime() - past.getTime();

  if (isSameDay(now, past)) {
    const hours = Math.floor(elapsed / MS_PER_HOUR);

    return hours === 0
      ? rtf.format(-Math.floor(elapsed / MS_PER_MINUTE), 'minute')
      : rtf.format(-hours, 'hour');
  }

  const calendarDays = Math.round(
    (startOfDay(now).getTime() - startOfDay(past).getTime()) / MS_PER_DAY,
  );

  if (calendarDays <= MAX_DAYS) {
    return rtf.format(-calendarDays, 'day');
  }

  const weeks = Math.floor(calendarDays / DAYS_PER_WEEK);
  if (weeks <= MAX_WEEKS) {
    return rtf.format(-weeks, 'week');
  }

  const months = Math.round(calendarDays / DAYS_PER_MONTH);
  if (months <= MAX_MONTHS) {
    return rtf.format(-months, 'month');
  }

  return date.getFullYear().toString();
}
