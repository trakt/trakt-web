import { toUtcDayKey } from '$lib/utils/date/toUtcDayKey.ts';
import { isTrendingShareImage } from './isTrendingShareImage.ts';

type StampShareDateProps = {
  url: URL;
  date: Date;
};

export function stampShareDate({ url, date }: StampShareDateProps): URL {
  if (!isTrendingShareImage(url)) return url;

  const stamped = new URL(url);
  stamped.searchParams.set('date', toUtcDayKey(date));

  return stamped;
}
