import { TO_RATE_PARAM, TO_RATE_VALUE } from './isToRateActive.ts';

export function toToRateUrl(current: URL, active: boolean): URL {
  const url = new URL(current);

  if (active) {
    url.searchParams.set(TO_RATE_PARAM, TO_RATE_VALUE);
    return url;
  }

  url.searchParams.delete(TO_RATE_PARAM);
  return url;
}
