const STEPS: ReadonlyArray<{
  unit: Intl.RelativeTimeFormatUnit;
  seconds: number;
}> = [
  { unit: 'year', seconds: 365 * 24 * 60 * 60 },
  { unit: 'month', seconds: 30 * 24 * 60 * 60 },
  { unit: 'week', seconds: 7 * 24 * 60 * 60 },
  { unit: 'day', seconds: 24 * 60 * 60 },
  { unit: 'hour', seconds: 60 * 60 },
  { unit: 'minute', seconds: 60 },
];

/**
 * How long ago, in the language's narrowest form ("2d ago", "1w ago"), for
 * tight rows where the full phrase ("2 days ago") would push the name out.
 */
export function toCompactTimeAgo(
  now: Date,
  date: Date,
  /** Any BCP 47 tag - a bare language ("en") is enough for Intl. */
  locale: string,
): string {
  const elapsed = Math.max(0, (now.getTime() - date.getTime()) / 1000);
  const step = STEPS.find(({ seconds }) => elapsed >= seconds);
  const formatter = new Intl.RelativeTimeFormat(locale, { style: 'narrow' });

  if (!step) return formatter.format(0, 'minute');

  return formatter.format(-Math.floor(elapsed / step.seconds), step.unit);
}
