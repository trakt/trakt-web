import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { isUnknownDate } from '$lib/utils/date/isUnknownDate.ts';

export function getFirstWatchedAt(timestamps: string[]): Date {
  const dates = timestamps.toSorted().map((timestamp) => new Date(timestamp));

  return assertDefined(
    dates.find((date) => !isUnknownDate(date)) ?? dates.at(0),
    'Expected at least one timestamp',
  );
}
