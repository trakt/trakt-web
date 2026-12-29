import { createFormatCache } from '../../_internal/createFormatCache.ts';

export function createDateFormatCache(options: Intl.DateTimeFormatOptions) {
  return createFormatCache(
    (intlLocale) => new Intl.DateTimeFormat(intlLocale, options),
  );
}
