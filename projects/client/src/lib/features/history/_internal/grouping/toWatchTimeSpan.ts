import type { AvailableLanguage } from '$lib/features/i18n/index.ts';
import { toWatchClockTime } from '$lib/utils/formatting/date/toWatchClockTime.ts';

type ToWatchTimeSpanParams = {
  from: Date;
  to: Date;
  locale: AvailableLanguage;
  is24Hour: boolean;
  isSpaced?: boolean;
};

function toMinute(date: Date) {
  return Math.floor(date.getTime() / 60_000);
}

export function toWatchTimeSpan({
  from,
  to,
  locale,
  is24Hour,
  isSpaced = false,
}: ToWatchTimeSpanParams): string {
  if (toMinute(from) === toMinute(to)) {
    return toWatchClockTime({ date: from, locale, is24Hour });
  }

  if (isSpaced) {
    return `${toWatchClockTime({ date: from, locale, is24Hour })} – ${toWatchClockTime({ date: to, locale, is24Hour })}`;
  }

  const span = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
    hourCycle: is24Hour ? 'h23' : 'h12',
  }).formatRange(from, to);

  return span.replace(/(\d)\s*([–-])\s*(\d)/u, '$1$2$3');
}
