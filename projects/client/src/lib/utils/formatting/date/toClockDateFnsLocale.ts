import type { Locale } from 'date-fns/locale';

export function toClockDateFnsLocale(
  locale: Locale,
  is24Hour?: boolean,
): Locale {
  if (is24Hour === undefined) return locale;

  const time = () => (is24Hour ? 'HH:mm' : 'h:mm a');

  return { ...locale, formatLong: { ...locale.formatLong, time } };
}
