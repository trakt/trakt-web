import { createFormatCache } from '../../_internal/createFormatCache.ts';

export function createRelativeTimeFormatCache(
  options: Intl.RelativeTimeFormatOptions,
) {
  return createFormatCache(
    (intlLocale) => new Intl.RelativeTimeFormat(intlLocale, options),
  );
}
