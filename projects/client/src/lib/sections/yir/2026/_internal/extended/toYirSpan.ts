const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

type YirSpan = Readonly<{ unit: 'days' | 'hours'; value: number }>;

/** A window in whole days, or whole hours (at least one) under a day. */
export function toYirSpan(spanMs: number): YirSpan {
  if (spanMs >= DAY_MS) {
    return { unit: 'days', value: Math.round(spanMs / DAY_MS) };
  }

  return { unit: 'hours', value: Math.max(1, Math.round(spanMs / HOUR_MS)) };
}
